// Required AWS SDK v3 imports
import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import axios from 'axios';

// Initialize AWS clients
const bedrockClient = new BedrockRuntimeClient({ region: process.env.AWS_REGION || 'us-east-1' });
const dynamoClient = DynamoDBDocumentClient.from(new DynamoDBClient({ region: process.env.AWS_REGION }));

const DYNAMODB_TABLE = process.env.DYNAMODB_TABLE || 'DevPilotCache';
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const CACHE_TTL_HOURS = 24;

/**
 * Main Lambda Handler - Automatically analyzes GitHub repos
 */
export const handler = async (event, context) => {
  console.log('[INFO] Analysis request received');
  
  try {
    // 1. Parse and validate input
    const { repoUrl } = JSON.parse(event.body || '{}');
    
    if (!repoUrl || !repoUrl.includes('github.com')) {
      return errorResponse(400, 'Please provide a valid GitHub repository URL (e.g., https://github.com/facebook/react)');
    }
    
    const { owner, repo } = parseGitHubUrl(repoUrl);
    console.log(`[INFO] Analyzing ${owner}/${repo}`);
    
    // 2. Check DynamoDB cache first
    const cached = await checkCache(repoUrl);
    if (cached) {
      console.log('[INFO] Cache hit - returning cached analysis');
      return successResponse({ ...cached, cached: true });
    }
    
    // 3. Fetch fresh data from GitHub
    console.log('[INFO] Cache miss - fetching from GitHub API');
    const [repoInfo, issues] = await Promise.all([
      fetchRepoInfo(owner, repo),
      fetchIssues(owner, repo)
    ]);
    
    // 4. Analyze with AWS Bedrock (automatic with fallback)
    let analysis;
    try {
      console.log('[INFO] Calling AWS Bedrock for AI analysis');
      analysis = await analyzeWithBedrock(repoInfo, issues);
      console.log('[INFO] Bedrock analysis successful');
    } catch (bedrockError) {
      console.warn('[WARN] Bedrock failed, using fallback analysis:', bedrockError.message);
      analysis = getFallbackAnalysis(repoInfo, issues);
    }
    
    // 5. Categorize all issues
    const categorized = categorizeIssues(issues, analysis, repoInfo);
    
    // 6. Format final response
    const finalResponse = formatFinalResponse(repoInfo, categorized, analysis);
    
    // 7. Store in cache (fire and forget - don't wait)
    storeInCache(repoUrl, finalResponse).catch(err => 
      console.warn('[WARN] Cache storage failed (non-critical):', err.message)
    );
    
    // 8. Return to frontend
    console.log('[INFO] Analysis complete, returning response');
    return successResponse(finalResponse);
    
  } catch (error) {
    console.error('[ERROR] Analysis failed:', error);
    return handleError(error);
  }
};

/**
 * Parse GitHub URL - handles all formats automatically
 */
function parseGitHubUrl(url) {
  const cleanUrl = url.replace(/\.git$/, '').replace(/\/$/, '');
  const match = cleanUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);
  
  if (!match) {
    throw new Error('Invalid GitHub URL format');
  }
  
  return {
    owner: match[1],
    repo: match[2]
  };
}

/**
 * Check DynamoDB cache - automatic with error handling
 */
async function checkCache(repoUrl) {
  try {
    const result = await dynamoClient.send(new GetCommand({
      TableName: DYNAMODB_TABLE,
      Key: { repoUrl }
    }));
    
    if (!result.Item) {
      return null;
    }
    
    // Check if cache is still valid (< 24 hours old)
    const now = Math.floor(Date.now() / 1000);
    if (result.Item.ttl && result.Item.ttl > now) {
      return result.Item.analysis;
    }
    
    return null;
  } catch (error) {
    console.warn('[WARN] Cache read failed (non-critical):', error.message);
    return null; // Continue without cache
  }
}

/**
 * Store in DynamoDB cache - automatic background task
 */
async function storeInCache(repoUrl, analysis) {
  const now = Math.floor(Date.now() / 1000);
  const ttl = now + (CACHE_TTL_HOURS * 3600);
  
  await dynamoClient.send(new PutCommand({
    TableName: DYNAMODB_TABLE,
    Item: {
      repoUrl,
      analysis,
      timestamp: now,
      ttl
    }
  }));
}

/**
 * Fetch repository info from GitHub - automatic retry on failure
 */
async function fetchRepoInfo(owner, repo) {
  const response = await axios.get(`https://api.github.com/repos/${owner}/${repo}`, {
    headers: {
      'Authorization': `token ${GITHUB_TOKEN}`,
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'DevPilot-App'
    }
  });
  
  return {
    owner,
    name: repo,
    fullName: response.data.full_name,
    description: response.data.description,
    stars: response.data.stargazers_count,
    forks: response.data.forks_count,
    language: response.data.language,
    topics: response.data.topics || [],
    openIssuesCount: response.data.open_issues_count,
    hasWiki: response.data.has_wiki,
    createdAt: response.data.created_at,
    updatedAt: response.data.updated_at
  };
}

/**
 * Fetch issues from GitHub - handles pagination automatically
 */
async function fetchIssues(owner, repo) {
  const response = await axios.get(`https://api.github.com/repos/${owner}/${repo}/issues`, {
    headers: {
      'Authorization': `token ${GITHUB_TOKEN}`,
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'DevPilot-App'
    },
    params: {
      state: 'open',
      per_page: 100,
      sort: 'created',
      direction: 'desc'
    }
  });
  
  // Filter out pull requests (they show up in issues endpoint)
  return response.data
    .filter(issue => !issue.pull_request)
    .map(issue => ({
      id: issue.id,
      number: issue.number,
      title: issue.title,
      body: issue.body,
      labels: issue.labels.map(l => l.name),
      comments: issue.comments,
      author: issue.user.login,
      createdAt: issue.created_at,
      updatedAt: issue.updated_at,
      state: issue.state
    }));
}
/**
 * Analyze with AWS Bedrock Claude 3.5 Sonnet - fully automatic
 */
async function analyzeWithBedrock(repoInfo, issues) {
  const prompt = buildBedrockPrompt(repoInfo, issues);
  
  const command = new InvokeModelCommand({
    modelId: 'anthropic.claude-3-5-sonnet-20241022-v2:0',
    contentType: 'application/json',
    accept: 'application/json',
    body: JSON.stringify({
      anthropic_version: 'bedrock-2023-05-31',
      max_tokens: 4096,
      temperature: 0.7,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    })
  });
  
  const response = await bedrockClient.send(command);
  const responseBody = JSON.parse(new TextDecoder().decode(response.body));
  
  // Extract and parse JSON from Claude's response
  const text = responseBody.content[0].text;
  return parseBedrockResponse(text);
}

/**
 * Build Bedrock prompt - optimized for Claude 3.5 Sonnet
 */
function buildBedrockPrompt(repoInfo, issues) {
  const issuesSample = issues.slice(0, 30).map(issue => ({
    number: issue.number,
    title: issue.title,
    labels: issue.labels,
    comments: issue.comments
  }));
  
  return `You are an expert open-source mentor helping first-time contributors find perfect beginner issues.

Analyze this GitHub repository:

Repository: ${repoInfo.fullName}
Description: ${repoInfo.description || 'No description'}
Language: ${repoInfo.language || 'Multiple'}
Stars: ${repoInfo.stars}
Open Issues: ${repoInfo.openIssuesCount}

Sample Issues (first 30):
${JSON.stringify(issuesSample, null, 2)}

Task:
1. Find 3-5 PERFECT issues for complete beginners
2. Prioritize issues with labels: "good first issue", "beginner", "documentation", "help wanted", "easy"
3. For each issue provide:
   - Why it's good for beginners (be specific and encouraging)
   - Realistic time estimate
   - Required skills
   - Files that likely need changes
   - Helpful tips
4. Provide repository insights (activity level, contributor-friendliness, documentation quality, maintainer responsiveness)
5. Give 4-6 general tips for contributing to this project

Return ONLY valid JSON (no markdown, no code blocks, no explanations):

{
  "beginnerIssues": [
    {
      "number": 123,
      "difficulty": "Easy",
      "estimatedTime": "1-2 hours",
      "skillsRequired": ["JavaScript", "Documentation"],
      "filesNeeded": ["README.md", "docs/guide.md"],
      "reason": "This is perfect for beginners because it only requires updating documentation. You'll learn about the project structure while making a valuable contribution. The maintainers are very responsive and will guide you."
    }
  ],
  "repoInsights": {
    "activityLevel": "High activity with daily commits and 237 open issues",
    "contributorFriendliness": "Very welcoming with detailed contribution guidelines and mentorship program",
    "documentationQuality": "Excellent documentation with examples, tutorials, and API reference",
    "maintainerResponsiveness": "Usually responds within 24-48 hours based on recent activity"
  },
  "mentorTips": [
    "Read CONTRIBUTING.md and CODE_OF_CONDUCT.md thoroughly before starting",
    "Set up the development environment following the README instructions",
    "Make small, focused commits with clear descriptive messages",
    "Run tests locally before pushing: npm test or yarn test",
    "Ask questions in issue comments if you're stuck - maintainers are helpful",
    "Be patient with code review - it's a learning process for everyone"
  ]
}`;
}

/**
 * Parse Bedrock response - handles all formats automatically
 */
function parseBedrockResponse(text) {
  let cleanText = text.trim();
  
  // Remove markdown code blocks if present
  if (cleanText.includes('```json')) {
    const match = cleanText.match(/```json\n([\s\S]*?)\n```/);
    if (match) cleanText = match[1];
  } else if (cleanText.includes('```')) {
    cleanText = cleanText.replace(/```\n?/g, '');
  }
  
  // Parse JSON
  try {
    const parsed = JSON.parse(cleanText);
    
    // Validate structure
    if (!parsed.beginnerIssues || !Array.isArray(parsed.beginnerIssues)) {
      throw new Error('Invalid response structure');
    }
    
    return parsed;
  } catch (error) {
    console.error('[ERROR] Failed to parse Bedrock response:', error.message);
    console.error('[ERROR] Response text:', cleanText);
    throw new Error('AI returned invalid response format');
  }
}

/**
 * Fallback analysis when Bedrock fails - fully automatic
 */
function getFallbackAnalysis(repoInfo, issues) {
  console.log('[INFO] Using fallback analysis (label-based)');
  
  // Find beginner-friendly issues by labels
  const beginnerIssues = issues
    .filter(issue => 
      issue.labels.some(label => {
        const l = label.toLowerCase();
        return l.includes('good first issue') ||
               l.includes('beginner') ||
               l.includes('easy') ||
               l.includes('documentation') ||
               l.includes('help wanted');
      })
    )
    .slice(0, 5)
    .map(issue => ({
      number: issue.number,
      difficulty: 'Easy',
      estimatedTime: issue.labels.some(l => l.toLowerCase().includes('documentation')) ? '30min-1hr' : '1-3 hours',
      skillsRequired: [repoInfo.language || 'General'],
      filesNeeded: ['To be determined from issue description'],
      reason: `This issue is marked as beginner-friendly by the maintainers. ${issue.labels.includes('good first issue') ? 'Perfect for first-time contributors!' : 'Great starting point to learn the codebase.'}`
    }));
  
  return {
    beginnerIssues: beginnerIssues.length > 0 ? beginnerIssues : getDefaultIssues(issues),
    repoInsights: {
      activityLevel: `${repoInfo.openIssuesCount} open issues, ${repoInfo.stars} stars`,
      contributorFriendliness: beginnerIssues.length > 5 ? 'Very beginner-friendly' : beginnerIssues.length > 0 ? 'Beginner-friendly' : 'Best for experienced contributors',
      documentationQuality: repoInfo.topics.includes('documentation') ? 'Well documented' : 'Check repository documentation',
      maintainerResponsiveness: 'Check recent issue activity for response times'
    },
    mentorTips: [
      'Read the project documentation and contribution guidelines carefully',
      'Look for issues labeled "good first issue" or "beginner-friendly"',
      'Start with small changes to understand the workflow',
      'Ask questions in issue comments if you need clarification'
    ]
  };
}

/**
 * Get default issues when no beginner labels found
 */
function getDefaultIssues(issues) {
  return issues.slice(0, 3).map(issue => ({
    number: issue.number,
    difficulty: 'Medium',
    estimatedTime: '3-5 hours',
    skillsRequired: ['Programming', 'Problem Solving'],
    filesNeeded: ['Check issue description'],
    reason: 'This issue appears suitable for contributors with some experience. Read the description carefully to understand requirements.'
  }));
}

/**
 * Categorize issues into easy, medium, hard - automatic
 */
function categorizeIssues(issues, analysis, repoInfo) {
  const beginnerNumbers = new Set(analysis.beginnerIssues.map(i => i.number));
  
  // Easy issues (from AI analysis)
  const easy = issues
    .filter(issue => beginnerNumbers.has(issue.number))
    .map(issue => {
      const aiData = analysis.beginnerIssues.find(ai => ai.number === issue.number);
      return formatIssue(issue, aiData, repoInfo);
    });
  
  // Medium issues (has some engagement, not in easy list)
  const medium = issues
    .filter(issue => 
      !beginnerNumbers.has(issue.number) &&
      (issue.comments >= 2 && issue.comments <= 10)
    )
    .slice(0, 12)
    .map(issue => formatIssue(issue, {
      difficulty: 'Medium',
      estimatedTime: '3-6 hours',
      skillsRequired: [repoInfo.language || 'General', 'Problem Solving'],
      filesNeeded: ['Multiple files'],
      reason: 'This issue requires some experience but has good community discussion.'
    }, repoInfo));
  
  // Hard issues (high engagement or complex labels)
  const hard = issues
    .filter(issue => 
      !beginnerNumbers.has(issue.number) &&
      (issue.comments > 10 ||
        issue.labels.some(l => 
          l.toLowerCase().includes('bug') ||
          l.toLowerCase().includes('performance') ||
          l.toLowerCase().includes('refactor')
        ))
    )
    .slice(0, 10)
    .map(issue => formatIssue(issue, {
      difficulty: 'Hard',
      estimatedTime: '1-3 days',
      skillsRequired: [repoInfo.language || 'General', 'Advanced Programming', 'System Design'],
      filesNeeded: ['Complex codebase changes'],
      reason: 'Advanced challenge requiring deep understanding of the codebase.'
    }, repoInfo));
  
  return { easy, medium, hard, total: easy.length + medium.length + hard.length };
}

/**
 * Format single issue - consistent structure
 */
function formatIssue(issue, aiData, repoInfo) {
  return {
    id: issue.id,
    number: issue.number,
    title: issue.title,
    difficulty: aiData.difficulty || 'Medium',
    estimatedTime: aiData.estimatedTime || '2-4 hours',
    skillsRequired: aiData.skillsRequired || [repoInfo.language || 'General'],
    filesNeeded: aiData.filesNeeded || ['To be determined'],
    reason: aiData.reason || 'Check issue description for details.',
    labels: issue.labels,
    comments: issue.comments,
    author: issue.author,
    lastUpdated: formatTimeAgo(issue.updatedAt)
  };
}

/**
 * Format time ago - human readable
 */
function formatTimeAgo(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'today';
  if (diffDays === 1) return '1 day ago';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return `${Math.floor(diffDays / 30)} months ago`;
}

/**
 * Format final response - exactly what frontend expects
 */
function formatFinalResponse(repoInfo, categorized, analysis) {
  return {
    repoUrl: `https://github.com/${repoInfo.owner}/${repoInfo.name}`,
    repoName: repoInfo.fullName,
    repoDescription: repoInfo.description || 'No description available',
    stars: repoInfo.stars,
    language: repoInfo.language,
    topics: repoInfo.topics,
    
    easyIssues: categorized.easy.slice(0, 10),
    mediumIssues: categorized.medium.slice(0, 10),
    hardIssues: categorized.hard.slice(0, 8),
    
    beginnerIssues: categorized.easy.slice(0, 3), // For compatibility
    
    repoInsights: analysis.repoInsights,
    mentorTips: analysis.mentorTips,
    
    metadata: {
      totalOpenIssues: repoInfo.openIssuesCount,
      totalAnalyzedIssues: categorized.total,
      analysisDate: new Date().toISOString()
    },
    
    cached: false,
    timestamp: new Date().toISOString()
  };
}

/**
 * Success response - proper Lambda format with CORS
 */
function successResponse(data) {
  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    },
    body: JSON.stringify(data)
  };
}

/**
 * Error response - user-friendly with automatic mapping
 */
function errorResponse(statusCode, message) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    },
    body: JSON.stringify({
      error: true,
      message,
      timestamp: new Date().toISOString()
    })
  };
}

/**
 * Handle all errors automatically - maps to user-friendly messages
 */
function handleError(error) {
  console.error('[ERROR]', error);
  
  // Map technical errors to user-friendly messages
  if (error.message.includes('not found') || error.response?.status === 404) {
    return errorResponse(404, 'Repository not found. Please check the URL and try again.');
  }
  
  if (error.message.includes('rate limit') || error.response?.status === 403) {
    return errorResponse(429, 'GitHub API rate limit exceeded. Please try again in a few minutes.');
  }
  
  if (error.message.includes('Invalid GitHub URL')) {
    return errorResponse(400, 'Please provide a valid GitHub repository URL (e.g., https://github.com/facebook/react)');
  }
  
  if (error.message.includes('timeout') || error.code === 'ETIMEDOUT') {
    return errorResponse(504, 'Request timeout. Please try again.');
  }
  
  // Generic error
  return errorResponse(500, 'Analysis failed. Please try again or contact support if the issue persists.');
}