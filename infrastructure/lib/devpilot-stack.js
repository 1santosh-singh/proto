const cdk = require('aws-cdk-lib');
const lambda = require('aws-cdk-lib/aws-lambda');
const apigateway = require('aws-cdk-lib/aws-apigateway');
const dynamodb = require('aws-cdk-lib/aws-dynamodb');
const iam = require('aws-cdk-lib/aws-iam');
const logs = require('aws-cdk-lib/aws-logs');
const { Construct } = require('constructs');

class DevPilotStack extends cdk.Stack {
  constructor(scope, id, props) {
    super(scope, id, props);

    // 1. DynamoDB Table for caching
    const cacheTable = new dynamodb.Table(this, 'DevPilotCache', {
      tableName: 'DevPilotCache',
      partitionKey: {
        name: 'repoUrl',
        type: dynamodb.AttributeType.STRING
      },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      timeToLiveAttribute: 'ttl',
      removalPolicy: cdk.RemovalPolicy.DESTROY, // For hackathon - change to RETAIN for production
      pointInTimeRecovery: false // Keep costs low
    });

    // 2. Lambda Execution Role with Bedrock permissions
    const lambdaRole = new iam.Role(this, 'DevPilotLambdaRole', {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole')
      ],
      inlinePolicies: {
        BedrockAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: [
                'bedrock:InvokeModel',
                'bedrock:InvokeModelWithResponseStream'
              ],
              resources: [
                `arn:aws:bedrock:${this.region}::foundation-model/anthropic.claude-3-5-sonnet-20241022-v2:0`
              ]
            })
          ]
        })
      }
    });

    // Grant DynamoDB permissions to role
    cacheTable.grantReadWriteData(lambdaRole);

    // 3. analyzeRepo Lambda Function
    const analyzeLambda = new lambda.Function(this, 'AnalyzeRepoFunction', {
      functionName: 'DevPilot-AnalyzeRepo',
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset('../lambda/analyzeRepo'),
      role: lambdaRole,
      timeout: cdk.Duration.seconds(60),
      memorySize: 1024,
      environment: {
        DYNAMODB_TABLE: cacheTable.tableName,
        GITHUB_TOKEN: process.env.GITHUB_TOKEN || '',
        AWS_REGION: this.region,
        CACHE_TTL_HOURS: '24'
      },
      logRetention: logs.RetentionDays.SEVEN_DAYS
    });

    // 4. mentorChat Lambda Function
    const chatLambda = new lambda.Function(this, 'MentorChatFunction', {
      functionName: 'DevPilot-MentorChat',
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset('../lambda/mentorChat'),
      role: lambdaRole,
      timeout: cdk.Duration.seconds(30),
      memorySize: 512,
      environment: {
        AWS_REGION: this.region
      },
      logRetention: logs.RetentionDays.SEVEN_DAYS
    });

    // 5. API Gateway
    const api = new apigateway.RestApi(this, 'DevPilotAPI', {
      restApiName: 'DevPilot API',
      description: 'AI-powered open-source onboarding platform',
      deployOptions: {
        stageName: 'prod',
        throttlingRateLimit: 100,
        throttlingBurstLimit: 200,
        loggingLevel: apigateway.MethodLoggingLevel.INFO,
        dataTraceEnabled: true
      },
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: [
          'Content-Type',
          'X-Amz-Date',
          'Authorization',
          'X-Api-Key',
          'X-Amz-Security-Token'
        ]
      }
    });

    // 6. API Resources and Methods
    const apiResource = api.root.addResource('api');
    
    // POST /api/analyze
    const analyzeResource = apiResource.addResource('analyze');
    analyzeResource.addMethod('POST', new apigateway.LambdaIntegration(analyzeLambda));
    
    // POST /api/mentor/chat
    const mentorResource = apiResource.addResource('mentor');
    const chatResource = mentorResource.addResource('chat');
    chatResource.addMethod('POST', new apigateway.LambdaIntegration(chatLambda));
    
    // GET /health (simple health check)
    const healthResource = api.root.addResource('health');
    healthResource.addMethod('GET', new apigateway.MockIntegration({
      integrationResponses: [{
        statusCode: '200',
        responseTemplates: {
          'application/json': '{"status": "healthy", "timestamp": "$context.requestTime"}'
        }
      }],
      requestTemplates: {
        'application/json': '{"statusCode": 200}'
      }
    }), {
      methodResponses: [{ statusCode: '200' }]
    });

    // 7. Stack Outputs
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'API Gateway URL - Give this to frontend team',
      exportName: 'DevPilotApiUrl'
    });

    new cdk.CfnOutput(this, 'DynamoDBTableName', {
      value: cacheTable.tableName,
      description: 'DynamoDB Cache Table Name'
    });

    new cdk.CfnOutput(this, 'AnalyzeLambdaName', {
      value: analyzeLambda.functionName,
      description: 'Analyze Repository Lambda Function'
    });

    new cdk.CfnOutput(this, 'ChatLambdaName', {
      value: chatLambda.functionName,
      description: 'Mentor Chat Lambda Function'
    });
  }
}

module.exports = { DevPilotStack };