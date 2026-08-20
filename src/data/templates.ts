import type { ArchitectureTemplate, ArchitectureNode, ArchitectureEdge, CloudProvider, CloudService } from '@/types';
import { awsServices } from './aws-services';
import { azureServices } from './azure-services';
import { gcpServices } from './gcp-services';

const awsServiceMap = new Map<string, CloudService>(awsServices.map(s => [s.id, s]));
const azureServiceMap = new Map<string, CloudService>(azureServices.map(s => [s.id, s]));
const gcpServiceMap = new Map<string, CloudService>(gcpServices.map(s => [s.id, s]));

function getServiceMap(provider: CloudProvider) {
  switch (provider) {
    case 'aws': return awsServiceMap;
    case 'azure': return azureServiceMap;
    case 'gcp': return gcpServiceMap;
  }
}

function makeNode(
  templateId: string,
  serviceId: string,
  provider: CloudProvider,
  label: string,
  x: number,
  y: number,
): ArchitectureNode {
  const svc = getServiceMap(provider).get(serviceId)!;
  return {
    id: `node-${templateId}-${label.toLowerCase().replace(/\s+/g, '-')}`,
    type: 'cloudService',
    position: { x, y },
    data: {
      serviceId: svc.id,
      label,
      provider: svc.provider,
      category: svc.category,
      shortName: svc.shortName,
      description: svc.description,
      icon: svc.icon,
      color: svc.color,
      config: { ...svc.defaultConfig },
    },
  };
}

function makeEdge(
  templateId: string,
  sourceLabel: string,
  targetLabel: string,
  animated = true,
  edgeLabel?: string,
): ArchitectureEdge {
  return {
    id: `edge-${templateId}-${sourceLabel.toLowerCase().replace(/\s+/g, '-')}-to-${targetLabel.toLowerCase().replace(/\s+/g, '-')}`,
    source: `node-${templateId}-${sourceLabel.toLowerCase().replace(/\s+/g, '-')}`,
    target: `node-${templateId}-${targetLabel.toLowerCase().replace(/\s+/g, '-')}`,
    animated,
    type: 'architecture',
    ...(edgeLabel ? { label: edgeLabel } : {}),
  };
}

export const architectureTemplates: ArchitectureTemplate[] = [
  // =========================================================
  // AWS TEMPLATES
  // =========================================================

  // 1. Three-Tier Web Application
  {
    id: 'aws-three-tier-web-app',
    name: 'Three-Tier Web Application',
    provider: 'aws',
    description: 'Classic three-tier architecture with CDN, load balancer, compute fleet, and relational database. Ideal for traditional web applications requiring high availability.',
    complexity: 'moderate',
    services: ['aws-cloudfront', 'aws-alb', 'aws-ec2', 'aws-rds', 'aws-vpc'],
    estimatedCost: 125,
    securityScore: 78,
    nodes: [
      makeNode('aws-three-tier-web-app', 'aws-vpc', 'aws', 'VPC', 620, 160),
      makeNode('aws-three-tier-web-app', 'aws-cloudfront', 'aws', 'CloudFront', 300, 40),
      makeNode('aws-three-tier-web-app', 'aws-alb', 'aws', 'ALB', 300, 200),
      makeNode('aws-three-tier-web-app', 'aws-ec2', 'aws', 'EC2 Web-1', 180, 380),
      makeNode('aws-three-tier-web-app', 'aws-ec2', 'aws', 'EC2 Web-2', 420, 380),
      makeNode('aws-three-tier-web-app', 'aws-rds', 'aws', 'RDS MySQL', 300, 560),
    ],
    edges: [
      makeEdge('aws-three-tier-web-app', 'CloudFront', 'ALB'),
      makeEdge('aws-three-tier-web-app', 'ALB', 'EC2 Web-1'),
      makeEdge('aws-three-tier-web-app', 'ALB', 'EC2 Web-2'),
      makeEdge('aws-three-tier-web-app', 'EC2 Web-1', 'RDS MySQL'),
      makeEdge('aws-three-tier-web-app', 'EC2 Web-2', 'RDS MySQL'),
    ],
  },

  // 2. High-Availability Web Application
  {
    id: 'aws-ha-web-app',
    name: 'High-Availability Web Application',
    provider: 'aws',
    description: 'Multi-AZ architecture with CDN, network load balancer, compute in separate availability zones, multi-AZ database, and caching layer for maximum uptime.',
    complexity: 'complex',
    services: ['aws-cloudfront', 'aws-nlb', 'aws-ec2', 'aws-rds', 'aws-elasticache', 'aws-vpc'],
    estimatedCost: 210,
    securityScore: 85,
    nodes: [
      makeNode('aws-ha-web-app', 'aws-vpc', 'aws', 'VPC', 640, 200),
      makeNode('aws-ha-web-app', 'aws-cloudfront', 'aws', 'CloudFront', 300, 30),
      makeNode('aws-ha-web-app', 'aws-nlb', 'aws', 'NLB', 300, 180),
      makeNode('aws-ha-web-app', 'aws-ec2', 'aws', 'EC2 AZ-a', 140, 370),
      makeNode('aws-ha-web-app', 'aws-ec2', 'aws', 'EC2 AZ-b', 460, 370),
      makeNode('aws-ha-web-app', 'aws-rds', 'aws', 'RDS Multi-AZ', 300, 550),
      makeNode('aws-ha-web-app', 'aws-elasticache', 'aws', 'ElastiCache', 560, 550),
    ],
    edges: [
      makeEdge('aws-ha-web-app', 'CloudFront', 'NLB'),
      makeEdge('aws-ha-web-app', 'NLB', 'EC2 AZ-a'),
      makeEdge('aws-ha-web-app', 'NLB', 'EC2 AZ-b'),
      makeEdge('aws-ha-web-app', 'EC2 AZ-a', 'RDS Multi-AZ'),
      makeEdge('aws-ha-web-app', 'EC2 AZ-b', 'RDS Multi-AZ'),
      makeEdge('aws-ha-web-app', 'EC2 AZ-a', 'ElastiCache'),
      makeEdge('aws-ha-web-app', 'EC2 AZ-b', 'ElastiCache'),
    ],
  },

  // 3. Serverless API
  {
    id: 'aws-serverless-api',
    name: 'Serverless REST API',
    provider: 'aws',
    description: 'Fully serverless API architecture using API Gateway, Lambda functions, and DynamoDB. Automatically scales with zero idle cost and built-in monitoring.',
    complexity: 'simple',
    services: ['aws-api-gateway', 'aws-lambda', 'aws-dynamodb', 'aws-cloudwatch'],
    estimatedCost: 31,
    securityScore: 75,
    nodes: [
      makeNode('aws-serverless-api', 'aws-api-gateway', 'aws', 'API Gateway', 300, 50),
      makeNode('aws-serverless-api', 'aws-lambda', 'aws', 'Lambda', 300, 230),
      makeNode('aws-serverless-api', 'aws-dynamodb', 'aws', 'DynamoDB', 300, 420),
      makeNode('aws-serverless-api', 'aws-cloudwatch', 'aws', 'CloudWatch', 570, 230),
    ],
    edges: [
      makeEdge('aws-serverless-api', 'API Gateway', 'Lambda'),
      makeEdge('aws-serverless-api', 'Lambda', 'DynamoDB'),
      makeEdge('aws-serverless-api', 'Lambda', 'CloudWatch', false, 'logs & metrics'),
    ],
  },

  // 4. Static Website
  {
    id: 'aws-static-website',
    name: 'Static Website with CDN',
    provider: 'aws',
    description: 'Cost-effective static website hosting on S3 with CloudFront CDN for global delivery and Route 53 for DNS management.',
    complexity: 'simple',
    services: ['aws-s3', 'aws-cloudfront', 'aws-route53'],
    estimatedCost: 15,
    securityScore: 70,
    nodes: [
      makeNode('aws-static-website', 'aws-route53', 'aws', 'Route 53', 560, 50),
      makeNode('aws-static-website', 'aws-cloudfront', 'aws', 'CloudFront', 300, 50),
      makeNode('aws-static-website', 'aws-s3', 'aws', 'S3 Bucket', 300, 230),
    ],
    edges: [
      makeEdge('aws-static-website', 'Route 53', 'CloudFront', false, 'DNS'),
      makeEdge('aws-static-website', 'CloudFront', 'S3 Bucket'),
    ],
  },

  // 5. Microservices on ECS
  {
    id: 'aws-microservices',
    name: 'Microservices on ECS',
    provider: 'aws',
    description: 'Containerized microservices architecture with ECS orchestration, multiple backing stores, and message queues for asynchronous communication.',
    complexity: 'complex',
    services: ['aws-alb', 'aws-ecs', 'aws-s3', 'aws-dynamodb', 'aws-sqs', 'aws-sns', 'aws-cloudwatch'],
    estimatedCost: 110,
    securityScore: 80,
    nodes: [
      makeNode('aws-microservices', 'aws-alb', 'aws', 'ALB', 300, 30),
      makeNode('aws-microservices', 'aws-ecs', 'aws', 'ECS Cluster', 300, 200),
      makeNode('aws-microservices', 'aws-s3', 'aws', 'S3 Assets', 60, 400),
      makeNode('aws-microservices', 'aws-dynamodb', 'aws', 'DynamoDB', 240, 400),
      makeNode('aws-microservices', 'aws-sqs', 'aws', 'SQS Queue', 420, 400),
      makeNode('aws-microservices', 'aws-sns', 'aws', 'SNS Topics', 580, 200),
      makeNode('aws-microservices', 'aws-cloudwatch', 'aws', 'CloudWatch', 580, 400),
    ],
    edges: [
      makeEdge('aws-microservices', 'ALB', 'ECS Cluster'),
      makeEdge('aws-microservices', 'ECS Cluster', 'S3 Assets'),
      makeEdge('aws-microservices', 'ECS Cluster', 'DynamoDB'),
      makeEdge('aws-microservices', 'ECS Cluster', 'SQS Queue'),
      makeEdge('aws-microservices', 'ECS Cluster', 'SNS Topics'),
      makeEdge('aws-microservices', 'SNS Topics', 'SQS Queue', false, 'fanout'),
      makeEdge('aws-microservices', 'ECS Cluster', 'CloudWatch', false, 'logs'),
    ],
  },

  // 6. Event-Driven Architecture
  {
    id: 'aws-event-driven',
    name: 'Event-Driven Architecture',
    provider: 'aws',
    description: 'Fully event-driven system using EventBridge for routing, SNS for fanout, SQS for queuing, Lambda for processing, and DynamoDB for persistence.',
    complexity: 'complex',
    services: ['aws-eventbridge', 'aws-sns', 'aws-sqs', 'aws-lambda', 'aws-dynamodb', 'aws-cloudwatch'],
    estimatedCost: 28,
    securityScore: 76,
    nodes: [
      makeNode('aws-event-driven', 'aws-eventbridge', 'aws', 'EventBridge', 300, 30),
      makeNode('aws-event-driven', 'aws-sns', 'aws', 'SNS', 300, 180),
      makeNode('aws-event-driven', 'aws-sqs', 'aws', 'SQS', 300, 340),
      makeNode('aws-event-driven', 'aws-lambda', 'aws', 'Lambda', 300, 500),
      makeNode('aws-event-driven', 'aws-dynamodb', 'aws', 'DynamoDB', 300, 660),
      makeNode('aws-event-driven', 'aws-cloudwatch', 'aws', 'CloudWatch', 580, 500),
    ],
    edges: [
      makeEdge('aws-event-driven', 'EventBridge', 'SNS'),
      makeEdge('aws-event-driven', 'SNS', 'SQS', false, 'fanout'),
      makeEdge('aws-event-driven', 'SQS', 'Lambda'),
      makeEdge('aws-event-driven', 'Lambda', 'DynamoDB'),
      makeEdge('aws-event-driven', 'Lambda', 'CloudWatch', false, 'logs & metrics'),
    ],
  },

  // 7. Data Pipeline
  {
    id: 'aws-data-pipeline',
    name: 'Serverless Data Pipeline',
    provider: 'aws',
    description: 'Serverless ETL pipeline ingesting data from S3, transforming with Lambda, storing in DynamoDB, with EventBridge orchestration and CloudWatch monitoring.',
    complexity: 'moderate',
    services: ['aws-s3', 'aws-lambda', 'aws-dynamodb', 'aws-cloudwatch', 'aws-eventbridge'],
    estimatedCost: 26,
    securityScore: 74,
    nodes: [
      makeNode('aws-data-pipeline', 'aws-s3', 'aws', 'S3 Raw Data', 200, 40),
      makeNode('aws-data-pipeline', 'aws-lambda', 'aws', 'Lambda Transform', 200, 220),
      makeNode('aws-data-pipeline', 'aws-dynamodb', 'aws', 'DynamoDB', 200, 410),
      makeNode('aws-data-pipeline', 'aws-eventbridge', 'aws', 'EventBridge', 500, 220),
      makeNode('aws-data-pipeline', 'aws-cloudwatch', 'aws', 'CloudWatch', 500, 410),
    ],
    edges: [
      makeEdge('aws-data-pipeline', 'S3 Raw Data', 'Lambda Transform', true, 'S3 Event'),
      makeEdge('aws-data-pipeline', 'Lambda Transform', 'DynamoDB'),
      makeEdge('aws-data-pipeline', 'S3 Raw Data', 'EventBridge', true, 'trigger'),
      makeEdge('aws-data-pipeline', 'EventBridge', 'Lambda Transform', false, 'schedule'),
      makeEdge('aws-data-pipeline', 'Lambda Transform', 'CloudWatch', false, 'logs'),
    ],
  },

  // =========================================================
  // AZURE TEMPLATES
  // =========================================================

  // 8. Azure Web Application
  {
    id: 'azure-web-app',
    name: 'Azure Web Application',
    provider: 'azure',
    description: 'Enterprise web application with Front Door for global routing, Application Gateway for WAF and load balancing, App Service instances, and Azure SQL database.',
    complexity: 'moderate',
    services: ['azure-front-door', 'azure-app-gateway', 'azure-app-service', 'azure-sql', 'azure-vnet'],
    estimatedCost: 145,
    securityScore: 82,
    nodes: [
      makeNode('azure-web-app', 'azure-front-door', 'azure', 'Front Door', 300, 30),
      makeNode('azure-web-app', 'azure-app-gateway', 'azure', 'App Gateway', 300, 190),
      makeNode('azure-web-app', 'azure-vnet', 'azure', 'VNet', 620, 190),
      makeNode('azure-web-app', 'azure-app-service', 'azure', 'App Svc Web-1', 160, 370),
      makeNode('azure-web-app', 'azure-app-service', 'azure', 'App Svc Web-2', 440, 370),
      makeNode('azure-web-app', 'azure-sql', 'azure', 'Azure SQL', 300, 550),
    ],
    edges: [
      makeEdge('azure-web-app', 'Front Door', 'App Gateway'),
      makeEdge('azure-web-app', 'App Gateway', 'App Svc Web-1'),
      makeEdge('azure-web-app', 'App Gateway', 'App Svc Web-2'),
      makeEdge('azure-web-app', 'App Svc Web-1', 'Azure SQL'),
      makeEdge('azure-web-app', 'App Svc Web-2', 'Azure SQL'),
    ],
  },

  // 9. Azure Serverless
  {
    id: 'azure-serverless',
    name: 'Azure Serverless API',
    provider: 'azure',
    description: 'Serverless API architecture using App Service for hosting, Azure Functions for business logic, Cosmos DB for data storage, and Azure Monitor for observability.',
    complexity: 'simple',
    services: ['azure-app-service', 'azure-functions', 'azure-cosmosdb', 'azure-monitor'],
    estimatedCost: 55,
    securityScore: 73,
    nodes: [
      makeNode('azure-serverless', 'azure-app-service', 'azure', 'App Service', 300, 50),
      makeNode('azure-serverless', 'azure-functions', 'azure', 'Functions', 300, 230),
      makeNode('azure-serverless', 'azure-cosmosdb', 'azure', 'Cosmos DB', 300, 420),
      makeNode('azure-serverless', 'azure-monitor', 'azure', 'Monitor', 580, 230),
    ],
    edges: [
      makeEdge('azure-serverless', 'App Service', 'Functions'),
      makeEdge('azure-serverless', 'Functions', 'Cosmos DB'),
      makeEdge('azure-serverless', 'Functions', 'Monitor', false, 'telemetry'),
    ],
  },

  // 10. Azure Microservices on AKS
  {
    id: 'azure-microservices',
    name: 'Azure Microservices on AKS',
    provider: 'azure',
    description: 'Kubernetes-based microservices architecture with Application Gateway ingress, AKS for orchestration, Azure SQL, Blob Storage, and Service Bus messaging.',
    complexity: 'complex',
    services: ['azure-app-gateway', 'azure-aks', 'azure-sql', 'azure-blob-storage', 'azure-service-bus'],
    estimatedCost: 160,
    securityScore: 84,
    nodes: [
      makeNode('azure-microservices', 'azure-app-gateway', 'azure', 'App Gateway', 300, 30),
      makeNode('azure-microservices', 'azure-aks', 'azure', 'AKS Cluster', 300, 210),
      makeNode('azure-microservices', 'azure-sql', 'azure', 'Azure SQL', 100, 410),
      makeNode('azure-microservices', 'azure-blob-storage', 'azure', 'Blob Storage', 310, 410),
      makeNode('azure-microservices', 'azure-service-bus', 'azure', 'Service Bus', 520, 410),
    ],
    edges: [
      makeEdge('azure-microservices', 'App Gateway', 'AKS Cluster'),
      makeEdge('azure-microservices', 'AKS Cluster', 'Azure SQL'),
      makeEdge('azure-microservices', 'AKS Cluster', 'Blob Storage'),
      makeEdge('azure-microservices', 'AKS Cluster', 'Service Bus', true, 'async'),
    ],
  },

  // 11. Azure Data Analytics
  {
    id: 'azure-data-analytics',
    name: 'Azure Data Analytics Pipeline',
    provider: 'azure',
    description: 'Data analytics pipeline ingesting from Blob Storage, processing with Azure Functions, and writing to both Cosmos DB for operational data and Azure SQL for analytics.',
    complexity: 'moderate',
    services: ['azure-blob-storage', 'azure-functions', 'azure-cosmosdb', 'azure-sql'],
    estimatedCost: 75,
    securityScore: 76,
    nodes: [
      makeNode('azure-data-analytics', 'azure-blob-storage', 'azure', 'Blob Storage', 200, 40),
      makeNode('azure-data-analytics', 'azure-functions', 'azure', 'Functions', 200, 230),
      makeNode('azure-data-analytics', 'azure-cosmosdb', 'azure', 'Cosmos DB', 100, 440),
      makeNode('azure-data-analytics', 'azure-sql', 'azure', 'Azure SQL', 350, 440),
    ],
    edges: [
      makeEdge('azure-data-analytics', 'Blob Storage', 'Functions', true, 'blob trigger'),
      makeEdge('azure-data-analytics', 'Functions', 'Cosmos DB'),
      makeEdge('azure-data-analytics', 'Functions', 'Azure SQL'),
    ],
  },

  // =========================================================
  // GCP TEMPLATES
  // =========================================================

  // 12. GCP Web Application
  {
    id: 'gcp-web-app',
    name: 'GCP Web Application',
    provider: 'gcp',
    description: 'Modern web application with Cloud CDN for global delivery, Cloud Load Balancing, Cloud Run serverless containers, and Cloud SQL for persistent storage.',
    complexity: 'moderate',
    services: ['gcp-cloud-cdn', 'gcp-cloud-lb', 'gcp-cloud-run', 'gcp-cloud-sql', 'gcp-vpc'],
    estimatedCost: 80,
    securityScore: 79,
    nodes: [
      makeNode('gcp-web-app', 'gcp-cloud-cdn', 'gcp', 'Cloud CDN', 300, 30),
      makeNode('gcp-web-app', 'gcp-cloud-lb', 'gcp', 'Cloud LB', 300, 190),
      makeNode('gcp-web-app', 'gcp-vpc', 'gcp', 'VPC', 600, 190),
      makeNode('gcp-web-app', 'gcp-cloud-run', 'gcp', 'Cloud Run-1', 160, 370),
      makeNode('gcp-web-app', 'gcp-cloud-run', 'gcp', 'Cloud Run-2', 440, 370),
      makeNode('gcp-web-app', 'gcp-cloud-sql', 'gcp', 'Cloud SQL', 300, 550),
    ],
    edges: [
      makeEdge('gcp-web-app', 'Cloud CDN', 'Cloud LB'),
      makeEdge('gcp-web-app', 'Cloud LB', 'Cloud Run-1'),
      makeEdge('gcp-web-app', 'Cloud LB', 'Cloud Run-2'),
      makeEdge('gcp-web-app', 'Cloud Run-1', 'Cloud SQL'),
      makeEdge('gcp-web-app', 'Cloud Run-2', 'Cloud SQL'),
    ],
  },

  // 13. GCP Serverless
  {
    id: 'gcp-serverless',
    name: 'GCP Serverless API',
    provider: 'gcp',
    description: 'Serverless API on GCP with Cloud Load Balancing routing to Cloud Functions backed by Firestore. Integrated with Cloud Monitoring for observability.',
    complexity: 'simple',
    services: ['gcp-cloud-lb', 'gcp-cloud-functions', 'gcp-firestore', 'gcp-monitoring'],
    estimatedCost: 20,
    securityScore: 74,
    nodes: [
      makeNode('gcp-serverless', 'gcp-cloud-lb', 'gcp', 'Cloud LB', 300, 50),
      makeNode('gcp-serverless', 'gcp-cloud-functions', 'gcp', 'Cloud Functions', 300, 230),
      makeNode('gcp-serverless', 'gcp-firestore', 'gcp', 'Firestore', 300, 420),
      makeNode('gcp-serverless', 'gcp-monitoring', 'gcp', 'Monitoring', 580, 230),
    ],
    edges: [
      makeEdge('gcp-serverless', 'Cloud LB', 'Cloud Functions'),
      makeEdge('gcp-serverless', 'Cloud Functions', 'Firestore'),
      makeEdge('gcp-serverless', 'Cloud Functions', 'Monitoring', false, 'traces & logs'),
    ],
  },

  // 14. GCP Data Pipeline
  {
    id: 'gcp-data-pipeline',
    name: 'GCP Data Pipeline with Analytics',
    provider: 'gcp',
    description: 'End-to-end data pipeline ingesting from Cloud Storage, processing with Cloud Functions, loading into BigQuery for analytics, with Pub/Sub messaging and Cloud Build CI/CD.',
    complexity: 'complex',
    services: ['gcp-cloud-storage', 'gcp-cloud-functions', 'gcp-bigquery', 'gcp-pubsub', 'gcp-cloud-build'],
    estimatedCost: 34,
    securityScore: 77,
    nodes: [
      makeNode('gcp-data-pipeline', 'gcp-cloud-storage', 'gcp', 'Cloud Storage', 180, 40),
      makeNode('gcp-data-pipeline', 'gcp-cloud-functions', 'gcp', 'Cloud Functions', 180, 220),
      makeNode('gcp-data-pipeline', 'gcp-bigquery', 'gcp', 'BigQuery', 100, 420),
      makeNode('gcp-data-pipeline', 'gcp-pubsub', 'gcp', 'Pub/Sub', 380, 220),
      makeNode('gcp-data-pipeline', 'gcp-cloud-build', 'gcp', 'Cloud Build', 380, 420),
    ],
    edges: [
      makeEdge('gcp-data-pipeline', 'Cloud Storage', 'Cloud Functions', true, 'trigger'),
      makeEdge('gcp-data-pipeline', 'Cloud Functions', 'BigQuery'),
      makeEdge('gcp-data-pipeline', 'Cloud Functions', 'Pub/Sub', true, 'publish'),
      makeEdge('gcp-data-pipeline', 'Cloud Build', 'Cloud Functions', false, 'deploy'),
    ],
  },
];
