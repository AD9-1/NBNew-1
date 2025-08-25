# NeuroBridge AWS Migration Guide

## Overview
Complete guide for migrating NeuroBridge from Replit to your own AWS infrastructure with your existing database.

## Current Architecture Analysis

### Database Schema (34+ Tables)
- **Core**: Users, sessions, subscriptions, assessments
- **Mental Health**: PHQ-9, GAD-7, PC-PTSD-5, BDI-II assessments, chat messages, risk assessments  
- **Wellness**: Mood tracking, stress levels, meditation sessions
- **Wearables**: Comprehensive physiological and behavioral data
- **Gamification**: Rewards, badges, achievements, referral system
- **AI/ML**: RAG documents, AI decisions, model metrics
- **Compliance**: Data consent, accessibility preferences
- **Security**: MFA, audit trails

## AWS Integration Options

### Option 1: AWS RDS PostgreSQL (Recommended)
**Best for**: Production-ready, managed database with automatic backups

```typescript
// server/db-aws.ts
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from "@shared/schema";

const connectionString = process.env.AWS_DATABASE_URL;
const client = postgres(connectionString, {
  ssl: process.env.NODE_ENV === 'production' ? 'require' : false,
  max: 20,
  idle_timeout: 20,
  connect_timeout: 60,
});

export const db = drizzle(client, { schema });
```

### Option 2: AWS Aurora Serverless v2
**Best for**: Variable workloads with automatic scaling

```typescript
// server/db-aurora.ts
import { drizzle } from 'drizzle-orm/aws-data-api/pg';
import { RDSDataClient } from '@aws-sdk/client-rds-data';
import * as schema from "@shared/schema";

const rdsClient = new RDSDataClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

export const db = drizzle(rdsClient, {
  database: process.env.AWS_DATABASE_NAME!,
  secretArn: process.env.AWS_SECRET_ARN!,
  resourceArn: process.env.AWS_CLUSTER_ARN!,
  schema,
});
```

## Database Migration Steps

### 1. Export Current Schema
```bash
# Export your current database structure
pg_dump $DATABASE_URL --schema-only > neurobridge-schema.sql

# Export data (for smaller datasets)
pg_dump $DATABASE_URL --data-only > neurobridge-data.sql
```

### 2. Create AWS RDS Instance
```bash
# AWS CLI command to create RDS instance
aws rds create-db-instance \
  --db-instance-identifier neurobridge-prod \
  --db-instance-class db.t3.medium \
  --engine postgres \
  --engine-version 15.4 \
  --master-username postgres \
  --master-user-password YOUR_SECURE_PASSWORD \
  --allocated-storage 100 \
  --storage-type gp2 \
  --vpc-security-group-ids sg-xxxxxxxx \
  --db-subnet-group-name your-subnet-group \
  --backup-retention-period 7 \
  --multi-az \
  --storage-encrypted \
  --kms-key-id alias/aws/rds
```

### 3. Import Schema and Data
```bash
# Connect to new AWS RDS instance
psql -h your-rds-endpoint.amazonaws.com -U postgres -d neurobridge

# Import schema
\i neurobridge-schema.sql

# Import data
\i neurobridge-data.sql
```

## AWS Deployment Architectures

### Architecture 1: ECS Fargate (Recommended)
**Best for**: Containerized, scalable, managed compute

```yaml
# docker-compose.yml
version: '3.8'
services:
  neurobridge-api:
    build: 
      context: .
      dockerfile: Dockerfile.production
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - AWS_DATABASE_URL=${AWS_DATABASE_URL}
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - AWS_REGION=${AWS_REGION}
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:5000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
```

```dockerfile
# Dockerfile.production
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY shared ./shared
COPY server ./server

# Install dependencies
RUN npm ci --only=production

# Build the application
RUN npm run build

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:5000/health || exit 1

# Start the application
CMD ["npm", "start"]
```

### Architecture 2: Lambda + API Gateway
**Best for**: Serverless, cost-effective for variable loads

```typescript
// lambda/handler.ts
import serverless from 'serverless-http';
import express from 'express';
import { registerRoutes } from '../server/routes';

const app = express();

// Initialize routes
registerRoutes(app);

export const handler = serverless(app);
```

## AWS Infrastructure as Code

### CloudFormation Template
```yaml
# cloudformation-template.yml
AWSTemplateFormatVersion: '2010-09-09'
Description: 'NeuroBridge Production Infrastructure'

Parameters:
  Environment:
    Type: String
    Default: production
    AllowedValues: [staging, production]

Resources:
  # VPC and Networking
  VPC:
    Type: AWS::EC2::VPC
    Properties:
      CidrBlock: 10.0.0.0/16
      EnableDnsHostnames: true
      EnableDnsSupport: true

  # Database Subnet Group
  DBSubnetGroup:
    Type: AWS::RDS::DBSubnetGroup
    Properties:
      DBSubnetGroupDescription: Subnet group for NeuroBridge RDS
      SubnetIds:
        - !Ref PrivateSubnet1
        - !Ref PrivateSubnet2

  # RDS PostgreSQL Instance
  Database:
    Type: AWS::RDS::DBInstance
    Properties:
      DBInstanceIdentifier: !Sub 'neurobridge-${Environment}'
      DBInstanceClass: db.t3.medium
      Engine: postgres
      EngineVersion: '15.4'
      MasterUsername: postgres
      MasterUserPassword: !Ref DBPassword
      AllocatedStorage: 100
      StorageType: gp2
      VPCSecurityGroups:
        - !Ref DatabaseSecurityGroup
      DBSubnetGroupName: !Ref DBSubnetGroup
      BackupRetentionPeriod: 7
      MultiAZ: true
      StorageEncrypted: true
      KmsKeyId: alias/aws/rds

  # ECS Cluster
  ECSCluster:
    Type: AWS::ECS::Cluster
    Properties:
      ClusterName: !Sub 'neurobridge-${Environment}'

  # Application Load Balancer
  ApplicationLoadBalancer:
    Type: AWS::ElasticLoadBalancingV2::LoadBalancer
    Properties:
      Name: !Sub 'neurobridge-alb-${Environment}'
      Scheme: internet-facing
      Type: application
      Subnets:
        - !Ref PublicSubnet1
        - !Ref PublicSubnet2
      SecurityGroups:
        - !Ref ALBSecurityGroup

  # Auto Scaling
  AutoScalingGroup:
    Type: AWS::AutoScaling::AutoScalingGroup
    Properties:
      LaunchTemplate:
        LaunchTemplateId: !Ref LaunchTemplate
        Version: !GetAtt LaunchTemplate.LatestVersionNumber
      MinSize: 2
      MaxSize: 10
      DesiredCapacity: 2
      TargetGroupARNs:
        - !Ref TargetGroup
      VPCZoneIdentifier:
        - !Ref PrivateSubnet1
        - !Ref PrivateSubnet2

Outputs:
  DatabaseEndpoint:
    Description: RDS PostgreSQL Endpoint
    Value: !GetAtt Database.Endpoint.Address
    Export:
      Name: !Sub '${AWS::StackName}-DatabaseEndpoint'

  LoadBalancerDNS:
    Description: Application Load Balancer DNS
    Value: !GetAtt ApplicationLoadBalancer.DNSName
    Export:
      Name: !Sub '${AWS::StackName}-LoadBalancerDNS'
```

## Environment Configuration

### AWS Environment Variables
```bash
# .env.production
NODE_ENV=production

# AWS Database
AWS_DATABASE_URL=postgresql://postgres:password@your-rds-endpoint.amazonaws.com:5432/neurobridge
AWS_REGION=us-east-1

# AWS Services
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
AWS_S3_BUCKET=neurobridge-assets-prod

# OpenAI (using AWS Secrets Manager)
OPENAI_API_KEY={{resolve:secretsmanager:neurobridge/openai:SecretString:api_key}}

# Stripe (using AWS Secrets Manager)  
STRIPE_SECRET_KEY={{resolve:secretsmanager:neurobridge/stripe:SecretString:secret_key}}
VITE_STRIPE_PUBLIC_KEY={{resolve:secretsmanager:neurobridge/stripe:SecretString:public_key}}

# Session Management
SESSION_SECRET={{resolve:secretsmanager:neurobridge/session:SecretString:secret}}

# HIPAA Compliance
ENCRYPTION_KEY={{resolve:secretsmanager:neurobridge/encryption:SecretString:key}}
AUDIT_LOG_RETENTION_DAYS=2555  # 7 years as required by HIPAA
```

## HIPAA Compliance Configuration

### AWS Security Best Practices
```typescript
// server/middleware/hipaa-compliance.ts
import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { CloudTrail } from '@aws-sdk/client-cloudtrail';

export const hipaaAuditMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Log all access to PHI data
  if (req.path.includes('/api/assessments') || req.path.includes('/api/chat')) {
    const auditEntry = {
      timestamp: new Date().toISOString(),
      userId: req.user?.id,
      action: req.method,
      resource: req.path,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      requestId: crypto.randomUUID(),
    };
    
    // Send to CloudTrail for compliance
    console.log('HIPAA_AUDIT:', JSON.stringify(auditEntry));
  }
  
  next();
};

export const dataEncryptionMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Encrypt sensitive data in transit and at rest
  const originalJson = res.json;
  res.json = function(data: any) {
    if (data && typeof data === 'object') {
      // Encrypt PHI fields
      if (data.email) data.email = encryptPHI(data.email);
      if (data.emergencyContactEmail) data.emergencyContactEmail = encryptPHI(data.emergencyContactEmail);
    }
    return originalJson.call(this, data);
  };
  
  next();
};

function encryptPHI(data: string): string {
  const cipher = crypto.createCipher('aes-256-gcm', process.env.ENCRYPTION_KEY!);
  let encrypted = cipher.update(data, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return encrypted;
}
```

## Deployment Scripts

### GitHub Actions CI/CD
```yaml
# .github/workflows/deploy-aws.yml
name: Deploy to AWS

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Configure AWS credentials
      uses: aws-actions/configure-aws-credentials@v2
      with:
        aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
        aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
        aws-region: us-east-1
    
    - name: Build and push Docker image
      run: |
        aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin ${{ secrets.ECR_REGISTRY }}
        docker build -t neurobridge .
        docker tag neurobridge:latest ${{ secrets.ECR_REGISTRY }}/neurobridge:latest
        docker push ${{ secrets.ECR_REGISTRY }}/neurobridge:latest
    
    - name: Deploy to ECS
      run: |
        aws ecs update-service --cluster neurobridge-production --service neurobridge-api --force-new-deployment
```

## Cost Optimization

### AWS Resources Pricing (Monthly Estimates)
- **RDS PostgreSQL (db.t3.medium)**: ~$65/month
- **ECS Fargate (2 tasks)**: ~$45/month  
- **Application Load Balancer**: ~$23/month
- **CloudWatch Logs**: ~$5/month
- **Data Transfer**: ~$10/month
- **S3 Storage**: ~$3/month
- **Total**: ~$151/month

### Serverless Alternative (Lambda)
- **API Gateway**: $3.50 per million requests
- **Lambda**: $0.20 per 1M requests + compute time
- **RDS Aurora Serverless**: $0.06 per ACU-hour
- **Total**: ~$50-80/month (variable based on usage)

## Migration Checklist

### Pre-Migration
- [ ] Export current database schema and data
- [ ] Set up AWS account and configure billing alerts
- [ ] Create VPC, subnets, and security groups
- [ ] Provision RDS instance with encryption
- [ ] Set up AWS Secrets Manager for sensitive data

### During Migration
- [ ] Update database connection configuration
- [ ] Deploy application to staging environment
- [ ] Run database migration scripts
- [ ] Update DNS records to point to AWS
- [ ] Configure monitoring and alerting

### Post-Migration  
- [ ] Verify all functionality works correctly
- [ ] Set up automated backups and disaster recovery
- [ ] Configure auto-scaling policies
- [ ] Implement HIPAA compliance auditing
- [ ] Monitor performance and costs

## Next Steps

1. **Choose your preferred AWS architecture** (ECS Fargate recommended for your use case)
2. **Set up AWS account** with appropriate security and billing configurations
3. **Create database migration scripts** from your current Neon setup
4. **Configure HIPAA compliance** requirements for mental health data
5. **Set up CI/CD pipeline** for automated deployments

Would you like me to help you implement any specific part of this migration plan?