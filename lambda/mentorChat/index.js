import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';

const bedrockClient = new BedrockRuntimeClient({ region: process.env.AWS_REGION || 'us-east-1' });

/**
 * Chat Lambda Handler - Automatic AI mentorship
 */
export const handler = async (event, context) => {
  console.log('[INFO] Chat request received');
  
  try {
    const { message, issue, conversationHistory } = JSON.parse(event.body || '{}');
    
    if (!message || message.trim().length === 0) {
      return errorResponse(400, 'Message cannot be empty');
    }
    
    if (message.length > 1000) {
      return errorResponse(400, 'Message too long (max 1000 characters)');
    }
    
    console.log(`[INFO] Generating response for issue #${issue?.number || 'unknown'}`);
    
    // Try Bedrock first, fallback to templates
    let response;
    try {
      response = await chatWithBedrock(issue, message, conversationHistory || []);
      console.log('[INFO] Bedrock chat successful');
    } catch (bedrockError) {
      console.warn('[WARN] Bedrock chat failed, using template:', bedrockError.message);
      response = getTemplateResponse(message, issue);
    }
    
    return successResponse({
      response,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('[ERROR] Chat failed:', error);
    return handleError(error);
  }
};

/**
 * Chat with Bedrock Claude - automatic conversation
 */
async function chatWithBedrock(issue, userMessage, conversationHistory) {
  const command = new InvokeModelCommand({
    modelId: 'anthropic.claude-3-5-sonnet-20241022-v2:0',
    contentType: 'application/json',
    accept: 'application/json',
    body: JSON.stringify({
      anthropic_version: 'bedrock-2023-05-31',
      max_tokens: 2048,
      temperature: 0.7,
      system: buildSystemPrompt(issue),
      messages: formatConversationHistory(conversationHistory, userMessage)
    })
  });
  
  const response = await bedrockClient.send(command);
  const responseBody = JSON.parse(new TextDecoder().decode(response.body));
  
  return responseBody.content[0].text;
}

/**
 * Build system prompt for chat
 */
function buildSystemPrompt(issue) {
  if (!issue || !issue.number) {
    return `You are a friendly, encouraging AI mentor helping developers learn open-source contribution.

Your role:
- Provide clear, step-by-step guidance
- Explain concepts simply (assume beginner level)
- Be encouraging and positive
- Give specific, actionable advice
- Use markdown formatting for code examples

Be helpful, patient, and supportive!`;
  }
  
  return `You are a friendly, encouraging AI mentor helping a first-time open-source contributor.

Context:
- They're working on GitHub issue #${issue.number}: "${issue.title}"
- Difficulty: ${issue.difficulty || 'Unknown'}
- Estimated time: ${issue.estimatedTime || 'Unknown'}
- Skills needed: ${issue.skillsRequired?.join(', ') || 'General'}
- Files to change: ${issue.filesNeeded?.join(', ') || 'To be determined'}

Your role:
- Provide step-by-step guidance (break complex tasks into small steps)
- Explain concepts simply (assume beginner level)
- Be encouraging and positive (celebrate progress)
- Give specific, actionable advice (not vague suggestions)
- Include code examples when helpful (use proper markdown formatting)
- Suggest what to do next (keep momentum going)

Guidelines:
- Use simple language and avoid jargon
- For Git commands, explain what each does
- For coding questions, provide clear examples
- Encourage them to ask follow-up questions
- Remind them that everyone was a beginner once

Be helpful, patient, and supportive!`;
}

/**
 * Format conversation history for Bedrock
 */
function formatConversationHistory(history, newMessage) {
  const messages = [];
  
  // Add previous conversation
  for (const msg of history) {
    messages.push({
      role: msg.role === 'assistant' ? 'assistant' : 'user',
      content: msg.content
    });
  }
  
  // Add new user message
  messages.push({
    role: 'user',
    content: newMessage
  });
  
  return messages;
}

/**
 * Template responses when Bedrock fails - automatic fallback
 */
function getTemplateResponse(message, issue) {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('start') || lowerMessage.includes('begin')) {
    return `Great! Let's get you started${issue ? ` with issue #${issue.number}` : ''}. Here's your step-by-step guide:

1. **Fork the repository** - Click the "Fork" button on GitHub
2. **Clone your fork locally:**
   \`\`\`bash
   git clone https://github.com/YOUR_USERNAME/REPO_NAME.git
   cd REPO_NAME
   \`\`\`
3. **Create a new branch:**
   \`\`\`bash
   git checkout -b fix-issue-${issue?.number || 'number'}
   \`\`\`
4. **Make your changes** in the files mentioned in the issue
5. **Test your changes** - Make sure everything works!
6. **Commit and push:**
   \`\`\`bash
   git add .
   git commit -m "Fix: brief description of what you fixed"
   git push origin fix-issue-${issue?.number || 'number'}
   \`\`\`
7. **Create a Pull Request** on GitHub

Need help with any specific step? Just ask! 😊`;
  }
  
  if (lowerMessage.includes('test')) {
    return `Testing is crucial! Here's how to test your changes:

🧪 **General testing approach:**
- Look for a \`package.json\` file and check the "scripts" section
- Common test commands:
  \`\`\`bash
  npm test
  # or
  yarn test
  # or
  pytest  # for Python projects
  \`\`\`
- Make sure ALL tests pass before submitting your PR
- If you added new features, add tests for them too

📋 **Pro tips:**
- Run tests locally before pushing
- Check the README or CONTRIBUTING.md for specific testing instructions
- If tests fail, read the error messages carefully - they usually tell you what's wrong
- Don't be afraid to ask maintainers for help if you're stuck!

What specific part of testing would you like help with?`;
  }
  
  if (lowerMessage.includes('commit') || lowerMessage.includes('message')) {
    return `Great commit messages make you look professional! Here's how to write them:

📝 **Good commit message format:**
\`\`\`
Type: Brief description (50 chars or less)

Optional longer explanation if needed (wrap at 72 chars)
- What changed
- Why it changed
- Any side effects

Fixes #${issue?.number || 'issue-number'}
\`\`\`

🏷️ **Common types:**
- \`Fix:\` for bug fixes
- \`Add:\` for new features
- \`Update:\` for improvements
- \`Docs:\` for documentation changes
- \`Refactor:\` for code restructuring
- \`Test:\` for adding tests

**Examples:**
- \`Fix: correct typo in README installation section\`
- \`Add: validation for email input field\`
- \`Docs: update API usage examples\`

Keep it clear, concise, and descriptive! 🚀`;
  }
  
  if (lowerMessage.includes('pr') || lowerMessage.includes('pull request')) {
    return `Creating a great Pull Request is key to getting merged! Here's how:

📋 **PR Description Template:**
\`\`\`markdown
## What does this PR do?
Brief description of the changes

## Why is this needed?
Explain the problem this solves

## How to test
Steps to verify the changes work

## Related issues
Fixes #${issue?.number || 'issue-number'}

## Checklist
- [ ] Code follows project style guidelines
- [ ] Tests pass locally
- [ ] Documentation updated if needed
- [ ] Self-reviewed the changes
\`\`\`

✨ **Pro tips:**
- Reference the issue number in your PR description
- Add screenshots if your changes affect the UI
- Be responsive to review feedback
- Don't take criticism personally - it's about the code, not you!
- Thank reviewers for their time

Ready to submit? You've got this! 💪`;
  }
  
  // Generic helpful response
  return `I'm here to help you succeed! 🚀

Based on your question about "${message}", here are some resources:

💡 **Common first contribution steps:**
- **Fork and clone** - Get the code on your machine
- **Create a branch** - Keep your changes organized
- **Make changes** - Follow the issue description
- **Test locally** - Make sure it works
- **Commit and push** - Share your changes
- **Create PR** - Submit for review

🤔 **Need specific help with:**
- Getting started? Ask "How do I start?"
- Testing? Ask "How do I test my changes?"
- Git/commits? Ask "How do I write good commit messages?"
- Pull requests? Ask "How do I create a PR?"

What would you like to know more about? Feel free to ask anything! 😊`;
}

/**
 * Success response with CORS
 */
function successResponse(data) {
  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    },
    body: JSON.stringify(data)
  };
}

/**
 * Error response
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
 * Handle errors
 */
function handleError(error) {
  console.error('[ERROR]', error);
  return errorResponse(500, 'Chat service temporarily unavailable. Please try again.');
}