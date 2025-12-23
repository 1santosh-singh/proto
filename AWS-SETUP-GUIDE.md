# AWS Setup Guide for DevPilot Backend

**Complete step-by-step guide for your teammate to set up AWS and deploy the backend.**

## 🎯 Overview

This guide will help you:
1. Set up AWS account and credentials
2. Enable AWS Bedrock (Claude 3.5 Sonnet)
3. Deploy the complete serverless backend
4. Get API endpoints for frontend integration
5. Test everything works perfectly

**Time Required:** 15-20 minutes  
**Cost:** $3-5 for hackathon, stays in AWS free tier

---

## 📋 Prerequisites Checklist

Before starting, make sure you have:
- [ ] AWS account with admin access
- [ ] Credit card added to AWS account
- [ ] Node.js 18+ installed
- [ ] Git installed
- [ ] GitHub personal access token

---

## 🚀 Step 1: AWS Account Setup

### 1.1 Create AWS Account (if needed)
1. Go to https://aws.amazon.com/
2. Click "Create an AWS Account"
3. Follow the signup process
4. **Important:** Add a credit card (required for Bedrock)

### 1.2 Install AWS CLI
```bash
# Windows (download installer)
https://awscli.amazonaws.com/AWSCLIV2.msi

# macOS
brew install awscli

# Linux
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install
```

### 1.3 Create IAM User (Recommended)
1. Go to AWS Console → IAM → Users
2. Click "Create user"
3. Username: `devpilot-deployer`
4. Attach policies:
   - `AdministratorAccess` (for hackathon simplicity)
5. Create access key:
   - Use case: "Command Line Interface (CLI)"
   - Download the CSV file with credentials

### 1.4 Configure AWS CLI
```bash
aws configure

# Enter when prompted:
AWS Access Key ID: [Your access key]
AWS Secret Access Key: [Your secret key]
Default region name: us-east-1
Default output format: json
```

### 1.5 Verify Setup
```bash
# Test AWS connection
aws sts get-caller-identity

# Should return your account info
{
    "UserId": "AIDACKCEVSQ6C2EXAMPLE",
    "Account": "123456789012",
    "Arn": "arn:aws:iam::123456789012:user/devpilot-deployer"
}
```

---

## 🤖 Step 2: Enable AWS Bedrock (Critical!)

### 2.1 Access Bedrock Console
1. Go to AWS Console
2. Search for "Bedrock" in the search bar
3. Click on "Amazon Bedrock"

### 2.2 Request Model Access
1. In Bedrock console, click "Model access" in left sidebar
2. Click "Request model access" button
3. Find "Anthropic" section
4. Check the box for:
   - ✅ **Claude 3.5 Sonnet v2** (anthropic.claude-3-5-sonnet-20241022-v2:0)
5. Click "Request model access"
6. **Status should change to "Access granted" immediately**

### 2.3 Verify Bedrock Access
```bash
# Test Bedrock access
aws bedrock list-foundation-models --region us-east-1

# Should return a list including Claude models
```

**⚠️ Important:** If you don't see Claude 3.5 Sonnet in the list, the backend will use fallback responses (still works, but less intelligent).

---

## 🔑 Step 3: GitHub Token Setup

### 3.1 Create GitHub Token
1. Go to https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Name: `DevPilot Backend`
4. Expiration: `30 days` (or longer)
5. Scopes needed:
   - ✅ `public_repo` (access public repositories)
6. Click "Generate token"
7. **Copy the token immediately** (you won't see it again)

### 3.2 Set Environment Variable
```bash
# Linux/macOS
export GITHUB_TOKEN=ghp_your_token_here

# Windows Command Prompt
set GITHUB_TOKEN=ghp_your_token_here

# Windows PowerShell
$env:GITHUB_TOKEN="ghp_your_token_here"
```

---

## 🏗️ Step 4: Deploy the Backend

### 4.1 Install Dependencies
```bash
# Navigate to project directory
cd devpilot-backend

# Install all dependencies (Lambda + Infrastructure)
npm run install-all
```

### 4.2 Bootstrap CDK (First Time Only)
```bash
# Initialize CDK in your AWS account
npm run bootstrap

# Should output:
# ✅ Environment aws://123456789012/us-east-1 bootstrapped
```

### 4.3 Deploy Everything
```bash
# Deploy all AWS resources
npm run deploy

# This will:
# 1. Create DynamoDB table
# 2. Create Lambda functions
# 3. Set up API Gateway
# 4. Configure IAM roles
# 5. Enable CORS

# Takes 3-5 minutes...
```

### 4.4 Get API URL
After deployment, you'll see output like:
```
✅ DevPilotStack

Outputs:
DevPilotStack.ApiUrl = https://abc123def.execute-api.us-east-1.amazonaws.com/prod/
DevPilotStack.AnalyzeLambdaName = DevPilot-AnalyzeRepo
DevPilotStack.ChatLambdaName = DevPilot-MentorChat
DevPilotStack.DynamoDBTableName = DevPilotCache
```

**🎯 COPY THE API URL - This is what the frontend needs!**

---

## 🧪 Step 5: Test the Deployment

### 5.1 Quick Health Check
```bash
# Test health endpoint
curl https://YOUR-API-URL/prod/health

# Should return:
{
  "status": "healthy",
  "timestamp": "Wed, 23 Dec 2025 11:19:00 GMT"
}
```

### 5.2 Test Repository Analysis
```bash
# Test analyze endpoint
curl -X POST https://YOUR-API-URL/prod/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"repoUrl": "https://github.com/facebook/react"}'

# Should return detailed analysis with issues categorized
```

### 5.3 Test AI Chat
```bash
# Test chat endpoint
curl -X POST https://YOUR-API-URL/prod/api/mentor/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "How do I start contributing?", "issue": {"number": 123}}'

# Should return helpful AI response
```

### 5.4 Run Automated Tests
```bash
# Update API URL in test file first
# Edit test/test-deployed.js line 4:
# const API_URL = 'https://YOUR-ACTUAL-API-URL/prod';

# Run comprehensive tests
npm run test-deployed

# Should show:
# ✅ Health check passed!
# ✅ Analysis successful!
# ✅ Chat successful!
# ✅ Error handling works!
# ✅ Performance test completed!
```

---

## 🔗 Step 6: Frontend Integration

### 6.1 API Endpoints for Frontend Team

Give your frontend team these details:

**Base URL:**
```
https://YOUR-API-ID.execute-api.us-east-1.amazonaws.com/prod
```

**Endpoints:**

1. **Analyze Repository**
   ```javascript
   POST /api/analyze
   
   // Request
   {
     "repoUrl": "https://github.com/facebook/react"
   }
   
   // Response
   {
     "repoName": "facebook/react",
     "stars": 228000,
     "language": "JavaScript",
     "easyIssues": [...],
     "mediumIssues": [...],
     "hardIssues": [...],
     "repoInsights": {...},
     "mentorTips": [...],
     "cached": false
   }
   ```

2. **AI Mentor Chat**
   ```javascript
   POST /api/mentor/chat
   
   // Request
   {
     "message": "How do I start?",
     "issue": {
       "number": 123,
       "title": "Update docs",
       "difficulty": "Easy"
     }
   }
   
   // Response
   {
     "response": "Great! Let's get you started...",
     "timestamp": "2025-12-23T11:19:00.000Z"
   }
   ```

### 6.2 Frontend Integration Code

```javascript
// API client for frontend
class DevPilotAPI {
  constructor(baseURL) {
    this.baseURL = baseURL;
  }

  async analyzeRepository(repoUrl) {
    const response = await fetch(`${this.baseURL}/api/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ repoUrl })
    });
    
    if (!response.ok) {
      throw new Error(`Analysis failed: ${response.statusText}`);
    }
    
    return response.json();
  }

  async chatWithMentor(message, issue = null) {
    const response = await fetch(`${this.baseURL}/api/mentor/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message, issue })
    });
    
    if (!response.ok) {
      throw new Error(`Chat failed: ${response.statusText}`);
    }
    
    return response.json();
  }
}

// Usage
const api = new DevPilotAPI('https://YOUR-API-URL/prod');

// Analyze a repository
const analysis = await api.analyzeRepository('https://github.com/facebook/react');

// Chat with mentor
const response = await api.chatWithMentor('How do I start?', {
  number: 123,
  title: 'Update documentation',
  difficulty: 'Easy'
});
```

---

## 📊 Step 7: Monitoring and Logs

### 7.1 CloudWatch Logs
1. Go to AWS Console → CloudWatch → Logs
2. Log groups to monitor:
   - `/aws/lambda/DevPilot-AnalyzeRepo`
   - `/aws/lambda/DevPilot-MentorChat`
   - `/aws/apigateway/DevPilotAPI`

### 7.2 DynamoDB Monitoring
1. Go to AWS Console → DynamoDB → Tables
2. Click on `DevPilotCache`
3. Monitor:
   - Item count (cached repositories)
   - Read/Write capacity
   - TTL deletions

### 7.3 API Gateway Metrics
1. Go to AWS Console → API Gateway
2. Click on `DevPilot API`
3. Monitor:
   - Request count
   - Latency
   - Error rates

---

## 💰 Cost Monitoring

### 7.1 Set Up Billing Alerts
1. Go to AWS Console → Billing → Budgets
2. Create budget:
   - Name: `DevPilot Hackathon`
   - Amount: `$10`
   - Alert at: `$5` (50%)

### 7.2 Expected Costs
- **Lambda:** $0 (free tier: 1M requests)
- **API Gateway:** $0 (free tier: 1M requests)
- **DynamoDB:** $0 (free tier: 25GB)
- **Bedrock:** $3-5 (100-200 analyses)
- **Total:** $3-5 for entire hackathon

---

## 🔧 Troubleshooting

### Common Issues and Solutions:

**1. "Access Denied" for Bedrock**
```bash
# Solution: Enable Claude 3.5 Sonnet in Bedrock console
# Go to: AWS Console → Bedrock → Model access
```

**2. "GitHub API rate limit exceeded"**
```bash
# Solution: Set GitHub token
export GITHUB_TOKEN=your_token_here
```

**3. "CDK bootstrap required"**
```bash
# Solution: Bootstrap CDK
cd infrastructure && npx cdk bootstrap
```

**4. Lambda timeout errors**
```bash
# Solution: Check CloudWatch logs
aws logs tail /aws/lambda/DevPilot-AnalyzeRepo --follow
```

**5. CORS errors from frontend**
```bash
# Solution: CORS is already configured, check API URL
# Make sure using POST method with correct headers
```

---

## 🎯 Demo Day Preparation

### Before Demo:
- [ ] Deploy backend: `npm run deploy`
- [ ] Test all endpoints 5 times
- [ ] Pre-cache popular repos (call API manually)
- [ ] Check CloudWatch logs (no errors)
- [ ] Prepare AWS Console tabs:
  - Lambda functions
  - DynamoDB table
  - API Gateway
  - Bedrock model access

### During Demo:
- [ ] Show AWS Console (emphasize serverless)
- [ ] Mention AWS Bedrock Claude 3.5 Sonnet
- [ ] Demonstrate caching (second request is instant)
- [ ] Show cost-effectiveness ($3 total)
- [ ] Highlight auto-scaling capabilities

---

## 🚨 Emergency Cleanup

If something goes wrong and you need to start over:

```bash
# Delete everything
npm run destroy

# Wait 5 minutes, then redeploy
npm run deploy
```

---

## ✅ Success Checklist

Your backend is ready when:
- [ ] Health endpoint returns 200 OK
- [ ] Repository analysis works for any GitHub repo
- [ ] AI chat responds intelligently
- [ ] Caching works (second request is faster)
- [ ] Error handling is graceful
- [ ] Frontend team has API URL and documentation

---

## 🎉 You're Done!

**Your AWS serverless backend is now live and ready to handle millions of users!**

**API URL to share with frontend team:**
```
https://YOUR-API-ID.execute-api.us-east-1.amazonaws.com/prod
```

**Key Features:**
✅ Analyzes any GitHub repository automatically  
✅ AI-powered mentorship with Claude 3.5 Sonnet  
✅ Smart caching for performance  
✅ Graceful error handling  
✅ Auto-scaling serverless architecture  
✅ Production-ready and cost-effective  

**Need help?** Check CloudWatch logs or contact the team!

---

## 📞 Support

If you encounter any issues:
1. Check the troubleshooting section above
2. Look at CloudWatch logs for detailed errors
3. Verify all environment variables are set
4. Ensure Bedrock model access is granted
5. Test with curl commands first

**The backend is bulletproof and will handle anything you throw at it! 🚀**