#!/bin/bash

# AWS Secrets Manager Setup Script for NeuroBridge
# Run this script to set up all required secrets in AWS Secrets Manager

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🔐 Setting up AWS Secrets Manager for NeuroBridge${NC}"

# Check if AWS CLI is configured
if ! aws sts get-caller-identity &> /dev/null; then
    echo -e "${RED}❌ AWS CLI not configured. Please run 'aws configure' first.${NC}"
    exit 1
fi

# Get AWS account ID and region
AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
AWS_REGION=${AWS_REGION:-us-east-1}

echo -e "${YELLOW}📍 Using AWS Account: ${AWS_ACCOUNT_ID}${NC}"
echo -e "${YELLOW}📍 Using AWS Region: ${AWS_REGION}${NC}"

# Function to create or update secret
create_secret() {
    local secret_name=$1
    local secret_value=$2
    local description=$3
    
    if aws secretsmanager describe-secret --secret-id "$secret_name" --region "$AWS_REGION" &> /dev/null; then
        echo -e "${YELLOW}⚠️  Secret $secret_name already exists. Updating...${NC}"
        aws secretsmanager update-secret \
            --secret-id "$secret_name" \
            --secret-string "$secret_value" \
            --description "$description" \
            --region "$AWS_REGION" > /dev/null
        echo -e "${GREEN}✅ Updated secret: $secret_name${NC}"
    else
        echo -e "${YELLOW}🆕 Creating new secret: $secret_name${NC}"
        aws secretsmanager create-secret \
            --name "$secret_name" \
            --secret-string "$secret_value" \
            --description "$description" \
            --region "$AWS_REGION" > /dev/null
        echo -e "${GREEN}✅ Created secret: $secret_name${NC}"
    fi
}

# Prompt for secrets
echo -e "\n${YELLOW}Please provide the following secrets:${NC}"

# Database URL
read -p "🗄️  Enter your AWS RDS PostgreSQL connection string: " -s DATABASE_URL
echo
create_secret "neurobridge/database" "{\"url\":\"$DATABASE_URL\"}" "NeuroBridge PostgreSQL database connection string"

# OpenAI API Key
read -p "🤖 Enter your OpenAI API key: " -s OPENAI_API_KEY
echo
create_secret "neurobridge/openai" "{\"api_key\":\"$OPENAI_API_KEY\"}" "OpenAI API key for NeuroBridge AI functionality"

# Stripe Keys
read -p "💳 Enter your Stripe Secret Key: " -s STRIPE_SECRET_KEY
echo
read -p "💳 Enter your Stripe Public Key: " STRIPE_PUBLIC_KEY
create_secret "neurobridge/stripe" "{\"secret_key\":\"$STRIPE_SECRET_KEY\",\"public_key\":\"$STRIPE_PUBLIC_KEY\"}" "Stripe payment processing keys"

# Session Secret
SESSION_SECRET=$(openssl rand -base64 32)
create_secret "neurobridge/session" "{\"secret\":\"$SESSION_SECRET\"}" "Session encryption secret for NeuroBridge"

# Encryption Key for HIPAA compliance
ENCRYPTION_KEY=$(openssl rand -base64 32)
create_secret "neurobridge/encryption" "{\"key\":\"$ENCRYPTION_KEY\"}" "HIPAA-compliant encryption key for sensitive data"

# JWT Secret
JWT_SECRET=$(openssl rand -base64 32)
create_secret "neurobridge/jwt" "{\"secret\":\"$JWT_SECRET\"}" "JWT token signing secret"

# Create IAM role for ECS tasks
echo -e "\n${YELLOW}🔑 Creating IAM roles for ECS...${NC}"

# ECS Task Role (for application to access AWS services)
cat > trust-policy.json << EOF
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "ecs-tasks.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
EOF

# Create ECS Task Role
aws iam create-role \
    --role-name neurobridgeTaskRole \
    --assume-role-policy-document file://trust-policy.json \
    --description "ECS Task Role for NeuroBridge application" || true

# Task role policy for secrets access
cat > task-role-policy.json << EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "secretsmanager:GetSecretValue"
            ],
            "Resource": [
                "arn:aws:secretsmanager:${AWS_REGION}:${AWS_ACCOUNT_ID}:secret:neurobridge/*"
            ]
        },
        {
            "Effect": "Allow",
            "Action": [
                "logs:CreateLogGroup",
                "logs:CreateLogStream",
                "logs:PutLogEvents"
            ],
            "Resource": "arn:aws:logs:${AWS_REGION}:${AWS_ACCOUNT_ID}:*"
        },
        {
            "Effect": "Allow",
            "Action": [
                "s3:GetObject",
                "s3:PutObject",
                "s3:DeleteObject"
            ],
            "Resource": "arn:aws:s3:::neurobridge-assets-prod/*"
        }
    ]
}
EOF

aws iam put-role-policy \
    --role-name neurobridgeTaskRole \
    --policy-name NeurobridgeTaskPolicy \
    --policy-document file://task-role-policy.json

# ECS Execution Role (for ECS to pull images and write logs)
aws iam create-role \
    --role-name neurobridgeExecutionRole \
    --assume-role-policy-document file://trust-policy.json \
    --description "ECS Execution Role for NeuroBridge" || true

aws iam attach-role-policy \
    --role-name neurobridgeExecutionRole \
    --policy-arn arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy

# Create CloudWatch log group
aws logs create-log-group \
    --log-group-name /ecs/neurobridge \
    --region "$AWS_REGION" || true

# Create S3 bucket for assets
aws s3 mb s3://neurobridge-assets-prod --region "$AWS_REGION" || true

# Enable S3 bucket encryption
aws s3api put-bucket-encryption \
    --bucket neurobridge-assets-prod \
    --server-side-encryption-configuration '{
        "Rules": [
            {
                "ApplyServerSideEncryptionByDefault": {
                    "SSEAlgorithm": "AES256"
                }
            }
        ]
    }' || true

# Clean up temporary files
rm -f trust-policy.json task-role-policy.json

echo -e "\n${GREEN}🎉 AWS Secrets Manager setup complete!${NC}"
echo -e "${GREEN}📋 Summary of created resources:${NC}"
echo -e "   • Secrets: neurobridge/database, neurobridge/openai, neurobridge/stripe"
echo -e "   • IAM Roles: neurobridgeTaskRole, neurobridgeExecutionRole"
echo -e "   • CloudWatch Log Group: /ecs/neurobridge"
echo -e "   • S3 Bucket: neurobridge-assets-prod"

echo -e "\n${YELLOW}Next steps:${NC}"
echo -e "1. Update your ECS task definition with the correct role ARNs"
echo -e "2. Deploy your application using the provided CI/CD pipeline"
echo -e "3. Configure your domain and SSL certificate"

echo -e "\n${YELLOW}Role ARNs for your task definition:${NC}"
echo -e "Task Role ARN: arn:aws:iam::${AWS_ACCOUNT_ID}:role/neurobridgeTaskRole"
echo -e "Execution Role ARN: arn:aws:iam::${AWS_ACCOUNT_ID}:role/neurobridgeExecutionRole"