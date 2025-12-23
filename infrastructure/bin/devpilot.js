#!/usr/bin/env node
require('source-map-support/register');
const cdk = require('aws-cdk-lib');
const { DevPilotStack } = require('../lib/devpilot-stack');

const app = new cdk.App();
new DevPilotStack(app, 'DevPilotStack', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION || 'us-east-1',
  },
});