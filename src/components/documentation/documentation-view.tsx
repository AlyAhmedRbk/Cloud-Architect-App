'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, ChevronRight, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/store/ui-store';

type SectionId =
  | 'what-is-cloud-architecture'
  | 'cloud-provider-overview'
  | 'what-is-a-vpc'
  | 'what-is-a-load-balancer'
  | 'what-is-a-database'
  | 'what-is-serverless'
  | 'high-availability'
  | 'horizontal-scaling'
  | 'fault-tolerance'
  | 'microservices'
  | 'aws-overview'
  | 'azure-overview'
  | 'gcp-overview';

interface DocSection {
  id: SectionId;
  title: string;
  category: string;
  content: {
    paragraphs: string[];
    keyPoints: string[];
    relatedServices?: string[];
    learnMore?: string;
  };
}

const sections: DocSection[] = [
  // ---- Getting Started ----
  {
    id: 'what-is-cloud-architecture',
    title: 'What is Cloud Architecture?',
    category: 'Getting Started',
    content: {
      paragraphs: [
        'Cloud architecture refers to the structural design of software systems that leverage cloud computing resources. It encompasses the components, relationships, and principles that guide how applications are deployed, scaled, and managed across distributed cloud infrastructure.',
        'Unlike traditional on-premises architecture, cloud architecture takes advantage of on-demand resources, pay-as-you-go pricing, and global distribution. It involves designing systems that can dynamically scale, recover from failures automatically, and serve users across multiple geographic regions.',
        'A well-designed cloud architecture considers factors such as availability, performance, security, cost optimization, and operational excellence. These pillars form the foundation of frameworks like the AWS Well-Architected Framework, and they apply broadly across all major cloud providers.',
      ],
      keyPoints: [
        'Cloud architecture designs systems for distributed, on-demand computing resources',
        'Key pillars: availability, performance, security, cost, and operations',
        'Enables rapid scaling, global deployment, and disaster recovery',
        'Shifts from capital expenditure (CapEx) to operational expenditure (OpEx)',
      ],
      relatedServices: ['EC2', 'Virtual Machines', 'Compute Engine', 'Lambda', 'Functions', 'Cloud Functions'],
    },
  },
  {
    id: 'cloud-provider-overview',
    title: 'Cloud Provider Overview',
    category: 'Getting Started',
    content: {
      paragraphs: [
        'The three major cloud providers — Amazon Web Services (AWS), Microsoft Azure, and Google Cloud Platform (GCP) — each offer comprehensive suites of infrastructure and platform services. While they share many core capabilities, each provider has unique strengths, service naming conventions, and ecosystems.',
        'AWS is the oldest and most mature cloud platform, with the broadest service catalog spanning over 200 fully featured services. It leads in market share and offers the most extensive global infrastructure with regions on every continent. Azure is deeply integrated with the Microsoft ecosystem, making it the preferred choice for enterprises running Windows Server, Active Directory, and .NET applications. GCP excels in data analytics, machine learning, and containerized workloads, leveraging Google\'s expertise in these areas.',
        'When choosing a provider, organizations typically consider factors such as existing technology investments, compliance requirements, geographic presence, pricing models, and the specific services needed for their workloads. Many enterprises adopt a multi-cloud strategy to avoid vendor lock-in and leverage the best services from each provider.',
      ],
      keyPoints: [
        'AWS: Broadest service catalog, market leader, extensive global presence',
        'Azure: Deep Microsoft integration, strong enterprise features, hybrid cloud focus',
        'GCP: Strengths in data analytics, ML/AI, and Kubernetes',
        'Multi-cloud strategies help avoid vendor lock-in',
      ],
      learnMore: '#',
    },
  },

  // ---- Core Concepts ----
  {
    id: 'what-is-a-vpc',
    title: 'What is a VPC?',
    category: 'Core Concepts',
    content: {
      paragraphs: [
        'A Virtual Private Cloud (VPC) is an isolated virtual network within a cloud provider\'s infrastructure that gives you full control over your network environment, including IP address ranges, subnets, route tables, and network gateways. Think of it as your own private data center within the cloud.',
        'Within a VPC, you create subnets that are either public (accessible from the internet via an Internet Gateway) or private (isolated from direct internet access). Public subnets typically host load balancers, web servers, and API gateways, while private subnets house application servers, databases, and other backend services. This separation is fundamental to building secure, well-architected cloud applications.',
        'VPCs also support security groups (stateful firewalls at the instance level) and network access control lists (stateless firewalls at the subnet level). Together, these provide defense-in-depth network security. For cross-VPC or cross-account communication, VPC peering and transit gateways enable secure connectivity without routing traffic over the public internet.',
      ],
      keyPoints: [
        'VPCs provide isolated virtual networks with complete IP address control',
        'Public subnets expose resources to the internet; private subnets keep them internal',
        'Security groups and NACLs provide layered network security',
        'VPC peering enables secure cross-network communication',
        'NAT Gateways allow private resources to access the internet outbound',
      ],
      relatedServices: ['VPC', 'Virtual Network', 'VPC Network', 'Subnet', 'Route Table', 'Security Group', 'Internet Gateway'],
      learnMore: '#',
    },
  },
  {
    id: 'what-is-a-load-balancer',
    title: 'What is a Load Balancer?',
    category: 'Core Concepts',
    content: {
      paragraphs: [
        'A load balancer distributes incoming network traffic across multiple targets — such as servers, containers, or functions — to ensure no single resource is overwhelmed. It acts as a traffic cop, routing client requests to available servers that can handle them efficiently.',
        'Load balancers operate at different layers of the OSI model. Layer 4 (transport layer) load balancers make routing decisions based on IP addresses, ports, and protocols (TCP/UDP). Layer 7 (application layer) load balancers can inspect HTTP headers, URLs, cookies, and other application-level data to make more intelligent routing decisions, enabling features like path-based routing and A/B testing.',
        'Modern cloud load balancers also provide health checking (automatically removing unhealthy targets), SSL/TLS termination (decrypting HTTPS traffic so backend servers don\'t have to), and integration with auto-scaling groups to dynamically adjust capacity based on traffic patterns. Application Load Balancers can also route traffic to different services based on the request path, host header, or query parameters.',
      ],
      keyPoints: [
        'Distributes traffic across multiple targets to prevent overload',
        'Layer 4 load balancers: IP and port-based routing (TCP/UDP)',
        'Layer 7 load balancers: HTTP header, URL, and content-based routing',
        'Health checking automatically removes unhealthy instances',
        'SSL/TLS termination offloads encryption from backend servers',
      ],
      relatedServices: ['ALB', 'Application Gateway', 'HTTP(S) Load Balancer', 'NLB', 'Network Load Balancer', 'ELB'],
      learnMore: '#',
    },
  },
  {
    id: 'what-is-a-database',
    title: 'What is a Database?',
    category: 'Core Concepts',
    content: {
      paragraphs: [
        'In cloud architecture, databases are managed services that store, organize, and retrieve data for your applications. Cloud providers offer both relational databases (SQL) and non-relational databases (NoSQL), each suited to different use cases and data models.',
        'Relational databases like Amazon RDS, Azure SQL Database, and Google Cloud SQL manage structured data with predefined schemas using SQL. They support ACID transactions, complex joins, and strong consistency, making them ideal for financial systems, inventory management, and applications with complex data relationships. Cloud-managed relational databases handle patching, backups, replication, and high availability automatically.',
        'NoSQL databases like Amazon DynamoDB, Azure Cosmos DB, and Google Firestore offer flexible schemas and are designed for massive horizontal scalability. They handle unstructured or semi-structured data, support key-value, document, graph, and wide-column data models, and can scale to handle millions of requests per second. Choosing between SQL and NoSQL depends on your data model, consistency requirements, and scalability needs.',
      ],
      keyPoints: [
        'SQL databases: structured data, ACID transactions, complex queries',
        'NoSQL databases: flexible schemas, horizontal scaling, high throughput',
        'Cloud-managed databases automate backups, patching, and replication',
        'Choose SQL for complex relationships; NoSQL for scale and flexibility',
        'In-memory caches (Redis, ElastiCache) reduce database load for frequent reads',
      ],
      relatedServices: ['RDS', 'DynamoDB', 'Azure SQL', 'Cosmos DB', 'Cloud SQL', 'Firestore', 'ElastiCache', 'Redis'],
      learnMore: '#',
    },
  },
  {
    id: 'what-is-serverless',
    title: 'What is Serverless?',
    category: 'Core Concepts',
    content: {
      paragraphs: [
        'Serverless computing is an execution model where the cloud provider dynamically allocates and manages the compute infrastructure. Despite the name, servers still exist — but you never provision, manage, or think about them. You simply write your function code, and the platform handles everything else: scaling, patching, availability, and fault tolerance.',
        'In a serverless architecture, you pay only for the actual compute time your code consumes, measured in milliseconds. There are no idle costs when no requests are being processed. This makes serverless extremely cost-effective for workloads with variable or unpredictable traffic patterns. Functions automatically scale from zero to thousands of concurrent executions based on incoming request volume.',
        'Common serverless use cases include API backends, event processing (reacting to file uploads, database changes, or IoT signals), scheduled tasks, data transformation pipelines, and chatbot logic. Serverless works best for stateless, short-running operations. For long-running processes or workloads requiring persistent connections, containers or virtual machines are often more appropriate.',
      ],
      keyPoints: [
        'No server provisioning or management — focus only on code',
        'Pay-per-execution billing with automatic scaling from zero',
        'Ideal for event-driven, intermittent, or variable workloads',
        'Cold starts can add latency for infrequently invoked functions',
        'Best for stateless, short-running operations (seconds to minutes)',
      ],
      relatedServices: ['Lambda', 'Azure Functions', 'Cloud Functions', 'API Gateway', 'EventBridge', 'SQS', 'SNS'],
      learnMore: '#',
    },
  },

  // ---- Architecture Patterns ----
  {
    id: 'high-availability',
    title: 'High Availability',
    category: 'Architecture Patterns',
    content: {
      paragraphs: [
        'High Availability (HA) is a design approach that ensures a system remains operational with minimal downtime, even when individual components fail. In cloud architecture, HA is achieved by eliminating single points of failure and distributing workloads across multiple, independent resources.',
        'The foundation of HA is redundancy — running multiple instances of critical components across different failure domains. This means deploying servers in multiple Availability Zones (isolated data centers within a region), replicating databases with automatic failover, and using managed load balancers that can route around failed instances. Most cloud providers guarantee 99.99% availability for their managed services when configured across multiple AZs.',
        'Beyond infrastructure redundancy, HA architectures employ health monitoring, automated recovery, and graceful degradation. Health checks continuously monitor service endpoints, triggering automatic replacement of failed instances via auto-scaling groups. Circuit breakers prevent cascading failures by temporarily stopping calls to struggling services. Together, these patterns create resilient systems that recover from failures without human intervention.',
      ],
      keyPoints: [
        'Eliminate single points of failure through redundancy',
        'Deploy across multiple Availability Zones for infrastructure resilience',
        'Use managed load balancers with automatic health checking',
        'Implement auto-scaling to automatically replace failed instances',
        'Target 99.99% availability ("four nines") for production systems',
      ],
      relatedServices: ['ALB', 'Auto Scaling', 'RDS Multi-AZ', 'Route 53', 'CloudWatch', 'Azure Monitor'],
      learnMore: '#',
    },
  },
  {
    id: 'horizontal-scaling',
    title: 'Horizontal Scaling',
    category: 'Architecture Patterns',
    content: {
      paragraphs: [
        'Horizontal scaling (scaling out) involves adding more instances of a resource to handle increased load, as opposed to vertical scaling (scaling up), which means adding more power (CPU, RAM) to an existing instance. Horizontal scaling is the preferred approach in cloud architecture because it provides virtually unlimited capacity and better fault tolerance.',
        'In a horizontally scaled architecture, incoming traffic is distributed across multiple identical instances via a load balancer. When traffic increases, auto-scaling policies automatically add new instances to the pool; when traffic decreases, instances are removed to save costs. This elastic scaling model is one of the fundamental advantages of cloud computing over traditional infrastructure.',
        'For horizontal scaling to work effectively, applications should be stateless — meaning any instance can handle any request without relying on local state. Session data and other shared state must be externalized to a distributed cache (like Redis) or a managed database. This statelessness is what enables instances to be added or removed freely without disrupting the user experience.',
      ],
      keyPoints: [
        'Add more instances to handle increased load (scale out/in)',
        'Preferred over vertical scaling for unlimited capacity potential',
        'Requires stateless application design with externalized session data',
        'Auto-scaling policies automate capacity adjustments based on metrics',
        'Load balancers distribute traffic across the instance pool',
      ],
      relatedServices: ['EC2', 'Auto Scaling', 'EKS', 'ECS', 'AKS', 'GKE', 'ElastiCache', 'ALB'],
      learnMore: '#',
    },
  },
  {
    id: 'fault-tolerance',
    title: 'Fault Tolerance',
    category: 'Architecture Patterns',
    content: {
      paragraphs: [
        'Fault tolerance is the ability of a system to continue operating correctly even when one or more of its components fail. While high availability focuses on minimizing downtime, fault tolerance focuses on ensuring that failures do not cause data loss or service degradation during the recovery process.',
        'A fault-tolerant architecture employs several key strategies. Data redundancy ensures that every piece of critical data is replicated across multiple storage systems or geographic regions. Multi-AZ deployments ensure that if an entire data center goes offline, another can immediately take over. Retry logic with exponential backoff handles transient failures gracefully, while idempotent operations ensure that retried requests produce the same result as the original.',
        'Circuit breakers are a critical fault-tolerance pattern. When a downstream service begins to fail, the circuit breaker "trips" and stops sending requests to it, preventing cascading failures across the system. After a cooldown period, the circuit breaker allows a limited number of test requests through; if they succeed, normal traffic resumes. This pattern is essential in microservices architectures where services depend on each other.',
      ],
      keyPoints: [
        'System continues operating correctly despite component failures',
        'Data redundancy and multi-region replication prevent data loss',
        'Circuit breakers prevent cascading failures across services',
        'Retry logic with exponential backoff handles transient failures',
        'Idempotent operations ensure safe request retries',
      ],
      relatedServices: ['S3 Cross-Region Replication', 'RDS Read Replicas', 'Route 53 Health Checks', 'CloudFront', 'Azure Front Door'],
      learnMore: '#',
    },
  },
  {
    id: 'microservices',
    title: 'Microservices',
    category: 'Architecture Patterns',
    content: {
      paragraphs: [
        'Microservices is an architectural style that structures an application as a collection of small, loosely coupled, independently deployable services. Each service owns a specific business capability, maintains its own data store, and communicates with other services through well-defined APIs or asynchronous messaging.',
        'Compared to a monolithic architecture where all functionality lives in a single codebase, microservices offer significant advantages in large, complex applications. Teams can develop, test, and deploy services independently, enabling faster release cycles. Each service can be built with the most appropriate technology stack and scaled independently based on its own resource requirements. This independence also improves fault isolation — a failure in one service does not necessarily bring down the entire system.',
        'However, microservices introduce complexity in areas like service discovery, inter-service communication, distributed data management, and observability. API gateways handle request routing, authentication, and rate limiting at the edge. Service meshes provide advanced traffic management, mutual TLS, and distributed tracing. Event-driven communication through message queues (like SQS, Service Bus, or Pub/Sub) helps decouple services and improve resilience. These supporting patterns are essential for a successful microservices implementation.',
      ],
      keyPoints: [
        'Decomposes applications into small, independently deployable services',
        'Each service owns its data and communicates via APIs or events',
        'Enables independent scaling, technology choices, and deployment',
        'API gateways centralize routing, auth, and rate limiting',
        'Requires robust observability: logging, metrics, and distributed tracing',
      ],
      relatedServices: ['ECS', 'EKS', 'AKS', 'GKE', 'API Gateway', 'SQS', 'Service Bus', 'Pub/Sub', 'App Mesh', 'Istio'],
      learnMore: '#',
    },
  },

  // ---- Cloud Providers ----
  {
    id: 'aws-overview',
    title: 'AWS Overview',
    category: 'Cloud Providers',
    content: {
      paragraphs: [
        'Amazon Web Services (AWS) launched in 2006 as the first major cloud computing platform and has since grown into the world\'s most comprehensive cloud provider. AWS offers over 200 fully featured services across compute, storage, networking, databases, machine learning, analytics, security, and more, serving millions of active customers worldwide.',
        'AWS organizes its global infrastructure into Regions (geographic areas, like us-east-1 or eu-west-1), Availability Zones (isolated data centers within a region), and Edge Locations (for content delivery via CloudFront). This structure enables low-latency access for users worldwide and supports architectures with multi-region redundancy for disaster recovery.',
        'Key AWS services include EC2 for virtual machines, S3 for object storage, RDS for managed relational databases, Lambda for serverless functions, and CloudFormation for infrastructure as code. The AWS Well-Architected Framework provides guidance across five pillars: operational excellence, security, reliability, performance efficiency, and cost optimization.',
      ],
      keyPoints: [
        'Market leader with the broadest service catalog (200+ services)',
        '33 geographic Regions with 100+ Availability Zones globally',
        'Strong ecosystem with extensive third-party integrations',
        'Pay-as-you-go pricing with Reserved Instances and Savings Plans',
        'Well-Architected Framework guides best practices across 5 pillars',
      ],
      relatedServices: ['EC2', 'S3', 'RDS', 'Lambda', 'CloudFormation', 'CloudWatch', 'IAM', 'VPC'],
      learnMore: '#',
    },
  },
  {
    id: 'azure-overview',
    title: 'Azure Overview',
    category: 'Cloud Providers',
    content: {
      paragraphs: [
        'Microsoft Azure is the second-largest cloud provider, known for its deep integration with the Microsoft ecosystem and strong enterprise features. Azure provides over 200 products and cloud services, with particular strengths in hybrid cloud scenarios, Windows-based workloads, and enterprise identity management through Azure Active Directory (now Microsoft Entra ID).',
        'Azure\'s global infrastructure spans 60+ regions with availability zones in many of them. A key differentiator is Azure Arc, which extends Azure management and services to on-premises, multi-cloud, and edge environments. This makes Azure particularly appealing for organizations with existing on-premises investments that want a gradual, hybrid migration path to the cloud.',
        'Notable Azure services include Virtual Machines for compute, Blob Storage for object storage, Azure SQL Database, Azure Functions for serverless, Azure Kubernetes Service (AKS) for container orchestration, and Azure DevOps for CI/CD pipelines. Azure also offers a growing portfolio of AI services through Azure OpenAI Service and Azure Cognitive Services.',
      ],
      keyPoints: [
        'Second-largest cloud provider with strong enterprise focus',
        'Excellent hybrid cloud support through Azure Arc and Azure Stack',
        'Deep integration with Microsoft 365, Active Directory, and .NET',
        '60+ regions with global presence',
        'Growing AI/ML portfolio through Azure OpenAI Service',
      ],
      relatedServices: ['Virtual Machines', 'Blob Storage', 'Azure SQL', 'Functions', 'AKS', 'App Service', 'Azure DevOps', 'Entra ID'],
      learnMore: '#',
    },
  },
  {
    id: 'gcp-overview',
    title: 'GCP Overview',
    category: 'Cloud Providers',
    content: {
      paragraphs: [
        'Google Cloud Platform (GCP) is the third-largest cloud provider and is recognized for its strengths in data analytics, machine learning, and open-source technologies. GCP leverages the same infrastructure that powers Google\'s consumer products like Search, YouTube, and Gmail, delivering high performance and global scale.',
        'GCP\'s global network is one of its key technical differentiators. Google operates one of the world\'s largest and fastest private networks, with extensive fiber optic infrastructure connecting its data centers. This network advantage translates to lower latency and higher throughput for GCP customers, particularly for data-intensive and globally distributed workloads.',
        'Key GCP services include Compute Engine for VMs, Cloud Storage for object storage, BigQuery for serverless data analytics, Cloud Run for containerized serverless workloads, and Google Kubernetes Engine (GKE) for container orchestration. GCP was also the original creator of Kubernetes, and its managed Kubernetes service is widely regarded as one of the most advanced in the industry. Google\'s Vertex AI platform provides a comprehensive suite of ML tools, including access to foundation models like Gemini.',
      ],
      keyPoints: [
        'Industry leader in data analytics and machine learning capabilities',
        'Premium global network infrastructure for low-latency performance',
        'Original creator and maintainer of Kubernetes (GKE)',
        'BigQuery offers serverless, petabyte-scale analytics',
        'Strong commitment to open-source technologies',
      ],
      relatedServices: ['Compute Engine', 'Cloud Storage', 'BigQuery', 'Cloud Run', 'GKE', 'Vertex AI', 'Cloud Functions', 'Pub/Sub'],
      learnMore: '#',
    },
  },
];

const categories = ['Getting Started', 'Core Concepts', 'Architecture Patterns', 'Cloud Providers'] as const;

export function DocumentationView() {
  const { setCurrentView } = useUIStore();
  const [activeSection, setActiveSection] = useState<SectionId | null>(null);

  const sectionsByCategory = categories.map((cat) => ({
    name: cat,
    sections: sections.filter((s) => s.category === cat),
  }));

  const scrollToSection = (id: SectionId) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <BookOpen className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">
                Cloud Architecture Documentation
              </h1>
              <p className="mt-1 text-muted-foreground">
                Learn the fundamentals of cloud computing and architecture patterns.
              </p>
            </div>
          </div>
        </motion.div>

        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Sidebar Navigation - Desktop Only */}
          <aside className="hidden lg:block lg:w-64 xl:w-72">
            <nav className="sticky top-8 space-y-6">
              {sectionsByCategory.map((cat) => (
                <div key={cat.name}>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {cat.name}
                  </h3>
                  <ul className="space-y-0.5">
                    {cat.sections.map((section) => (
                      <li key={section.id}>
                        <button
                          onClick={() => scrollToSection(section.id)}
                          className={cn(
                            'flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground',
                            activeSection === section.id
                              ? 'bg-accent font-medium text-accent-foreground'
                              : 'text-muted-foreground'
                          )}
                        >
                          <ChevronRight
                            className={cn(
                              'h-3 w-3 shrink-0 transition-transform',
                              activeSection === section.id && 'rotate-90'
                            )}
                          />
                          {section.title}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </aside>

          {/* Main Content */}
          <main className="min-w-0 flex-1 max-w-3xl">
            {/* Mobile Accordion Navigation */}
            <div className="mb-8 lg:hidden">
              <Accordion type="single" collapsible className="w-full">
                {sectionsByCategory.map((cat) => (
                  <AccordionItem key={cat.name} value={cat.name}>
                    <AccordionTrigger className="text-sm font-semibold">
                      {cat.name}
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-1 pl-1">
                        {cat.sections.map((section) => (
                          <button
                            key={section.id}
                            onClick={() => scrollToSection(section.id)}
                            className="block w-full rounded-md px-3 py-2 text-left text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                          >
                            {section.title}
                          </button>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>

            {/* Documentation Content */}
            <div className="space-y-12">
              {sectionsByCategory.map((cat, catIndex) => (
                <div key={cat.name}>
                  {catIndex > 0 && <Separator className="mb-12" />}
                  <motion.h2
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="mb-6 text-xl font-bold text-foreground"
                  >
                    {cat.name}
                  </motion.h2>
                  <div className="space-y-10">
                    {cat.sections.map((section, secIndex) => (
                      <motion.section
                        key={section.id}
                        id={section.id}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: '-80px' }}
                        transition={{
                          duration: 0.4,
                          delay: secIndex * 0.05,
                        }}
                        className="scroll-mt-8"
                      >
                        <h3 className="mb-4 text-lg font-semibold text-foreground">
                          {section.title}
                        </h3>

                        {/* Paragraphs */}
                        <div className="space-y-4">
                          {section.content.paragraphs.map((p, pIdx) => (
                            <p
                              key={pIdx}
                              className="text-sm leading-relaxed text-muted-foreground"
                            >
                              {p}
                            </p>
                          ))}
                        </div>

                        {/* Key Points */}
                        <div className="mt-6 rounded-lg border border-border bg-muted/40 p-4">
                          <h4 className="mb-3 text-sm font-semibold text-foreground">
                            Key Points
                          </h4>
                          <ul className="space-y-2">
                            {section.content.keyPoints.map((point, i) => (
                              <li
                                key={i}
                                className="flex items-start gap-2 text-sm text-muted-foreground"
                              >
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                                {point}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Related Services */}
                        {section.content.relatedServices &&
                          section.content.relatedServices.length > 0 && (
                            <div className="mt-4">
                              <h4 className="mb-2 text-sm font-semibold text-foreground">
                                Related Services
                              </h4>
                              <div className="flex flex-wrap gap-1.5">
                                {section.content.relatedServices.map(
                                  (service) => (
                                    <Badge
                                      key={service}
                                      variant="secondary"
                                      className="text-xs"
                                    >
                                      {service}
                                    </Badge>
                                  )
                                )}
                              </div>
                            </div>
                          )}

                        {/* Learn More */}
                        {section.content.learnMore && (
                          <div className="mt-4">
                            <a
                              href={section.content.learnMore}
                              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                            >
                              Learn More
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </div>
                        )}
                      </motion.section>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
export default DocumentationView;
