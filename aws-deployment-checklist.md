# NeuroBridge AWS Deployment Checklist

## 🚀 Complete AWS Integration & Deployment Guide

### Pre-Deployment Requirements
- [ ] AWS Account with billing alerts configured
- [ ] Domain name purchased and DNS access
- [ ] SSL certificate in AWS Certificate Manager
- [ ] Database backup exported from current environment

## 📋 Step-by-Step Deployment Process

### Phase 1: AWS Infrastructure Setup (1-2 hours)

1. **Create AWS Infrastructure**
   ```bash
   # Deploy main infrastructure
   aws cloudformation create-stack \
     --stack-name neurobridge-infrastructure \
     --template-body file://aws-cloudformation.yml \
     --parameters \
       ParameterKey=Environment,ParameterValue=production \
       ParameterKey=DatabasePassword,ParameterValue=YOUR_SECURE_PASSWORD \
       ParameterKey=DomainName,ParameterValue=neurobridge.com \
       ParameterKey=CertificateArn,ParameterValue=arn:aws:acm:... \
     --capabilities CAPABILITY_IAM
   ```

2. **Set up Monitoring & Compliance**
   ```bash
   # Deploy monitoring stack
   aws cloudformation create-stack \
     --stack-name neurobridge-monitoring \
     --template-body file://aws-monitoring-setup.yml \
     --parameters \
       ParameterKey=Environment,ParameterValue=production \
       ParameterKey=AlertEmail,ParameterValue=admin@neurobridge.com \
     --capabilities CAPABILITY_IAM
   ```

3. **Configure Secrets & Environment Variables**
   ```bash
   # Run the secrets setup script
   chmod +x aws-secrets-setup.sh
   ./aws-secrets-setup.sh
   ```

### Phase 2: Database Migration (30 minutes - 2 hours)

4. **Export Current Database**
   ```bash
   # Export schema and data
   pg_dump $DATABASE_URL --schema-only > neurobridge-schema.sql
   pg_dump $DATABASE_URL --data-only > neurobridge-data.sql
   ```

5. **Import to AWS RDS**
   ```bash
   # Get RDS endpoint from CloudFormation output
   RDS_ENDPOINT=$(aws cloudformation describe-stacks \
     --stack-name neurobridge-infrastructure \
     --query 'Stacks[0].Outputs[?OutputKey==`DatabaseEndpoint`].OutputValue' \
     --output text)
   
   # Import schema and data
   psql -h $RDS_ENDPOINT -U postgres -d neurobridge < neurobridge-schema.sql
   psql -h $RDS_ENDPOINT -U postgres -d neurobridge < neurobridge-data.sql
   ```

### Phase 3: Application Deployment (30 minutes)

6. **Update Application Configuration**
   ```bash
   # Copy and customize environment template
   cp .env.aws-template .env.production
   # Edit .env.production with your values
   ```

7. **Build and Deploy Docker Image**
   ```bash
   # Get ECR registry URL
   ECR_REGISTRY=$(aws sts get-caller-identity --query Account --output text).dkr.ecr.us-east-1.amazonaws.com
   
   # Login to ECR
   aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin $ECR_REGISTRY
   
   # Create ECR repository
   aws ecr create-repository --repository-name neurobridge --region us-east-1
   
   # Build and push image
   docker build -f Dockerfile.production -t neurobridge .
   docker tag neurobridge:latest $ECR_REGISTRY/neurobridge:latest
   docker push $ECR_REGISTRY/neurobridge:latest
   ```

8. **Deploy ECS Service**
   ```bash
   # Update task definition with your account ID
   sed -i 's/YOUR_ACCOUNT_ID/'$(aws sts get-caller-identity --query Account --output text)'/g' aws-ecs-task-definition.json
   
   # Register task definition
   aws ecs register-task-definition \
     --cli-input-json file://aws-ecs-task-definition.json
   
   # Create ECS service
   aws ecs create-service \
     --cluster neurobridge-production \
     --service-name neurobridge-api \
     --task-definition neurobridge-production \
     --desired-count 2 \
     --load-balancers targetGroupArn=arn:aws:elasticloadbalancing:...,containerName=neurobridge-api,containerPort=5000 \
     --network-configuration "awsvpcConfiguration={subnets=[subnet-xxx,subnet-yyy],securityGroups=[sg-zzz],assignPublicIp=ENABLED}"
   ```

### Phase 4: DNS & SSL Configuration (15 minutes)

9. **Configure DNS**
   ```bash
   # Get Load Balancer DNS
   ALB_DNS=$(aws cloudformation describe-stacks \
     --stack-name neurobridge-infrastructure \
     --query 'Stacks[0].Outputs[?OutputKey==`LoadBalancerDNS`].OutputValue' \
     --output text)
   
   # Create DNS CNAME record pointing to ALB
   # neurobridge.com -> $ALB_DNS
   ```

10. **Verify SSL Certificate**
    - Ensure SSL certificate is validated and attached to load balancer
    - Test HTTPS connection: `curl -I https://neurobridge.com/health`

### Phase 5: Testing & Validation (30 minutes)

11. **Health Checks**
    ```bash
    # Test application health
    curl https://neurobridge.com/health
    
    # Test API endpoints
    curl https://neurobridge.com/api/health
    ```

12. **Security Validation**
    - [ ] HTTPS enforced (HTTP redirects to HTTPS)
    - [ ] Security headers present
    - [ ] Rate limiting functional
    - [ ] HIPAA audit logs working

13. **Performance Testing**
    ```bash
    # Basic load test
    ab -n 100 -c 10 https://neurobridge.com/health
    ```

### Phase 6: Monitoring Setup (15 minutes)

14. **Verify Monitoring**
    - [ ] CloudWatch dashboard accessible
    - [ ] Alerts configured and tested
    - [ ] Log aggregation working
    - [ ] Compliance checks running

15. **Set up CI/CD**
    ```bash
    # Configure GitHub Actions secrets
    gh secret set AWS_ACCESS_KEY_ID --body "AKIA..."
    gh secret set AWS_SECRET_ACCESS_KEY --body "..."
    gh secret set ECR_REGISTRY --body "$ECR_REGISTRY"
    ```

## 🔒 HIPAA Compliance Verification

### Required Checks
- [ ] **Database Encryption**: RDS encryption at rest enabled
- [ ] **Data Transmission**: All traffic uses HTTPS/TLS
- [ ] **Access Logging**: All PHI access logged to CloudWatch
- [ ] **Backup Retention**: 7+ year retention configured
- [ ] **Network Security**: VPC with private subnets for database
- [ ] **Audit Trail**: Comprehensive logging for all PHI access
- [ ] **Emergency Access**: Emergency access procedures documented

### Compliance Automation
```bash
# Test automated compliance checks
aws lambda invoke \
  --function-name neurobridge-compliance-check-production \
  --payload '{}' \
  response.json
cat response.json
```

## 📊 Cost Optimization

### Monthly Cost Estimates
- **Production Environment**: ~$151/month
  - RDS PostgreSQL (db.t3.medium): $65
  - ECS Fargate (2 tasks): $45  
  - Application Load Balancer: $23
  - CloudWatch + Logs: $18

- **Staging Environment**: ~$75/month
  - RDS PostgreSQL (db.t3.micro): $25
  - ECS Fargate (1 task): $23
  - ALB: $23
  - CloudWatch: $4

### Cost Optimization Tips
- Use Spot instances for non-critical workloads
- Set up auto-scaling for ECS tasks
- Configure log retention policies
- Monitor unused resources with AWS Cost Explorer

## 🚨 Troubleshooting

### Common Issues
1. **ECS Task Won't Start**
   - Check CloudWatch logs: `/ecs/neurobridge`
   - Verify secrets are accessible
   - Check security group rules

2. **Database Connection Issues**
   - Verify RDS security group allows ECS access
   - Check database credentials in Secrets Manager
   - Test connection from ECS task

3. **Load Balancer Health Checks Failing**
   - Verify application is listening on port 5000
   - Check health endpoint returns 200 status
   - Review target group configuration

4. **SSL Certificate Issues**
   - Ensure certificate covers your domain
   - Verify DNS validation is complete
   - Check certificate is attached to ALB listener

### Emergency Contacts
- **AWS Support**: Enterprise support recommended for production
- **Database Issues**: Monitor RDS performance insights
- **Security Incidents**: CloudWatch alerts + SNS notifications

## 📈 Post-Deployment Tasks

### Immediate (First 24 hours)
- [ ] Monitor application logs for errors
- [ ] Verify all user flows work correctly
- [ ] Test payment processing (Stripe)
- [ ] Validate data synchronization

### First Week
- [ ] Performance optimization based on metrics
- [ ] User acceptance testing
- [ ] Backup and disaster recovery testing
- [ ] Security penetration testing

### Ongoing
- [ ] Monthly compliance reports
- [ ] Quarterly security assessments
- [ ] Performance optimization reviews
- [ ] Cost optimization analysis

---

## 🎯 Success Criteria

Your deployment is successful when:
- ✅ Application accessible via HTTPS
- ✅ All health checks passing
- ✅ Database migration completed successfully
- ✅ HIPAA compliance checks all passing
- ✅ Monitoring and alerting functional
- ✅ CI/CD pipeline operational
- ✅ SSL certificate valid and auto-renewing
- ✅ All user authentication flows working
- ✅ Payment processing functional
- ✅ Performance within acceptable ranges

**Estimated Total Deployment Time**: 4-6 hours
**Prerequisites Completion Time**: 1-2 hours  
**Total Project Duration**: 1-2 days including testing