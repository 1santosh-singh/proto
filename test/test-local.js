// Local testing without AWS - simulates Lambda environment
import { handler as analyzeHandler } from '../lambda/analyzeRepo/index.js';
import { handler as chatHandler } from '../lambda/mentorChat/index.js';

// Mock environment variables
process.env.AWS_REGION = 'us-east-1';
process.env.DYNAMODB_TABLE = 'DevPilotCache';
process.env.GITHUB_TOKEN = 'your_github_token_here'; // Replace with real token

console.log('🧪 Testing DevPilot Lambda Functions Locally\n');

// Test 1: Analyze Repository
async function testAnalyze() {
  console.log('1️⃣ Testing Repository Analysis...');
  
  const event = {
    body: JSON.stringify({
      repoUrl: 'https://github.com/microsoft/vscode'
    })
  };
  
  try {
    const result = await analyzeHandler(event, {});
    const response = JSON.parse(result.body);
    
    console.log('✅ Analysis successful!');
    console.log(`   Repository: ${response.repoName}`);
    console.log(`   Stars: ${response.stars}`);
    console.log(`   Easy Issues: ${response.easyIssues?.length || 0}`);
    console.log(`   Medium Issues: ${response.mediumIssues?.length || 0}`);
    console.log(`   Hard Issues: ${response.hardIssues?.length || 0}`);
    console.log(`   Cached: ${response.cached}`);
    
  } catch (error) {
    console.log('❌ Analysis failed:', error.message);
  }
  
  console.log('');
}

// Test 2: Chat with Mentor
async function testChat() {
  console.log('2️⃣ Testing Mentor Chat...');
  
  const event = {
    body: JSON.stringify({
      message: 'How do I start contributing?',
      issue: {
        number: 123,
        title: 'Update documentation',
        difficulty: 'Easy',
        estimatedTime: '1-2 hours'
      }
    })
  };
  
  try {
    const result = await chatHandler(event, {});
    const response = JSON.parse(result.body);
    
    console.log('✅ Chat successful!');
    console.log(`   Response length: ${response.response.length} characters`);
    console.log(`   Contains steps: ${response.response.includes('step') ? 'Yes' : 'No'}`);
    console.log(`   Contains code: ${response.response.includes('```') ? 'Yes' : 'No'}`);
    
  } catch (error) {
    console.log('❌ Chat failed:', error.message);
  }
  
  console.log('');
}

// Test 3: Error Handling
async function testErrorHandling() {
  console.log('3️⃣ Testing Error Handling...');
  
  const event = {
    body: JSON.stringify({
      repoUrl: 'https://github.com/nonexistent/repo'
    })
  };
  
  try {
    const result = await analyzeHandler(event, {});
    const response = JSON.parse(result.body);
    
    if (response.error) {
      console.log('✅ Error handling works!');
      console.log(`   Error message: ${response.message}`);
    } else {
      console.log('⚠️  Expected error but got success');
    }
    
  } catch (error) {
    console.log('✅ Error caught properly:', error.message);
  }
  
  console.log('');
}

// Run all tests
async function runTests() {
  console.log('Starting local tests...\n');
  
  await testAnalyze();
  await testChat();
  await testErrorHandling();
  
  console.log('🎉 Local testing complete!');
  console.log('\n💡 Next steps:');
  console.log('   1. Deploy to AWS: cd infrastructure && npx cdk deploy');
  console.log('   2. Test deployed API with test-deployed.js');
  console.log('   3. Give API URL to frontend team');
}

// Handle unhandled promises
process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled promise rejection:', error);
  process.exit(1);
});

// Run tests
runTests().catch(console.error);