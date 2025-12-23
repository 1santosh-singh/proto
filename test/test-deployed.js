// Test deployed API endpoints
import axios from 'axios';

// Replace with your actual API URL from CDK output
const API_URL = 'https://YOUR-API-ID.execute-api.us-east-1.amazonaws.com/prod';

console.log('🚀 Testing Deployed DevPilot API\n');

// Test 1: Health Check
async function testHealth() {
  console.log('1️⃣ Testing Health Endpoint...');
  
  try {
    const response = await axios.get(`${API_URL}/health`);
    console.log('✅ Health check passed!');
    console.log(`   Status: ${response.data.status}`);
    console.log(`   Timestamp: ${response.data.timestamp}`);
  } catch (error) {
    console.log('❌ Health check failed:', error.message);
  }
  
  console.log('');
}

// Test 2: Repository Analysis
async function testAnalyze() {
  console.log('2️⃣ Testing Repository Analysis...');
  
  try {
    const response = await axios.post(`${API_URL}/api/analyze`, {
      repoUrl: 'https://github.com/facebook/react'
    }, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 30000 // 30 second timeout
    });
    
    console.log('✅ Analysis successful!');
    console.log(`   Repository: ${response.data.repoName}`);
    console.log(`   Stars: ${response.data.stars}`);
    console.log(`   Language: ${response.data.language}`);
    console.log(`   Easy Issues: ${response.data.easyIssues?.length || 0}`);
    console.log(`   Medium Issues: ${response.data.mediumIssues?.length || 0}`);
    console.log(`   Hard Issues: ${response.data.hardIssues?.length || 0}`);
    console.log(`   Cached: ${response.data.cached}`);
    console.log(`   Analysis Date: ${response.data.timestamp}`);
    
    // Test caching - call again immediately
    console.log('\n   Testing cache...');
    const cachedResponse = await axios.post(`${API_URL}/api/analyze`, {
      repoUrl: 'https://github.com/facebook/react'
    }, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 10000
    });
    
    if (cachedResponse.data.cached) {
      console.log('   ✅ Cache working - second request was instant!');
    } else {
      console.log('   ⚠️  Cache not working - second request was fresh');
    }
    
  } catch (error) {
    console.log('❌ Analysis failed:', error.response?.data?.message || error.message);
  }
  
  console.log('');
}

// Test 3: Mentor Chat
async function testChat() {
  console.log('3️⃣ Testing Mentor Chat...');
  
  try {
    const response = await axios.post(`${API_URL}/api/mentor/chat`, {
      message: 'How do I start contributing to open source?',
      issue: {
        number: 123,
        title: 'Update documentation',
        difficulty: 'Easy',
        estimatedTime: '1-2 hours',
        skillsRequired: ['Documentation', 'Markdown']
      }
    }, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 15000
    });
    
    console.log('✅ Chat successful!');
    console.log(`   Response length: ${response.data.response.length} characters`);
    console.log(`   Contains guidance: ${response.data.response.includes('step') ? 'Yes' : 'No'}`);
    console.log(`   Contains code examples: ${response.data.response.includes('```') ? 'Yes' : 'No'}`);
    console.log(`   Timestamp: ${response.data.timestamp}`);
    
    // Show first 200 characters of response
    console.log(`   Preview: "${response.data.response.substring(0, 200)}..."`);
    
  } catch (error) {
    console.log('❌ Chat failed:', error.response?.data?.message || error.message);
  }
  
  console.log('');
}

// Test 4: Error Handling
async function testErrorHandling() {
  console.log('4️⃣ Testing Error Handling...');
  
  // Test invalid repository
  try {
    const response = await axios.post(`${API_URL}/api/analyze`, {
      repoUrl: 'https://github.com/nonexistent/repository-that-does-not-exist'
    }, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 10000
    });
    
    console.log('⚠️  Expected error but got success');
  } catch (error) {
    if (error.response?.status === 404) {
      console.log('✅ 404 error handling works!');
      console.log(`   Message: ${error.response.data.message}`);
    } else {
      console.log('✅ Error caught:', error.response?.data?.message || error.message);
    }
  }
  
  // Test empty chat message
  try {
    const response = await axios.post(`${API_URL}/api/mentor/chat`, {
      message: ''
    }, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 5000
    });
    
    console.log('⚠️  Expected error but got success');
  } catch (error) {
    if (error.response?.status === 400) {
      console.log('✅ 400 error handling works!');
      console.log(`   Message: ${error.response.data.message}`);
    } else {
      console.log('✅ Error caught:', error.response?.data?.message || error.message);
    }
  }
  
  console.log('');
}

// Performance test
async function testPerformance() {
  console.log('5️⃣ Testing Performance...');
  
  const startTime = Date.now();
  
  try {
    // Test with a smaller repository for faster response
    const response = await axios.post(`${API_URL}/api/analyze`, {
      repoUrl: 'https://github.com/sindresorhus/awesome'
    }, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 30000
    });
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    console.log('✅ Performance test completed!');
    console.log(`   Response time: ${duration}ms`);
    console.log(`   Status: ${duration < 10000 ? 'Fast' : duration < 20000 ? 'Acceptable' : 'Slow'}`);
    
  } catch (error) {
    console.log('❌ Performance test failed:', error.message);
  }
  
  console.log('');
}

// Run all tests
async function runTests() {
  if (API_URL.includes('YOUR-API-ID')) {
    console.log('❌ Please update API_URL with your actual API Gateway URL');
    console.log('   Get it from: npx cdk deploy output');
    return;
  }
  
  console.log(`Testing API at: ${API_URL}\n`);
  
  await testHealth();
  await testAnalyze();
  await testChat();
  await testErrorHandling();
  await testPerformance();
  
  console.log('🎉 API testing complete!');
  console.log('\n💡 Next steps:');
  console.log('   1. Share API URL with frontend team');
  console.log('   2. Monitor CloudWatch logs for any issues');
  console.log('   3. Set up monitoring and alerts');
  console.log('   4. Consider adding rate limiting for production');
}

// Handle errors
process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled promise rejection:', error);
  process.exit(1);
});

// Run tests
runTests().catch(console.error);