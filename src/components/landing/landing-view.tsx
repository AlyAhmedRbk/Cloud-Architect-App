'use client';

import { motion } from 'framer-motion';
import {
  MousePointerClick,
  Cloud,
  LayoutGrid,
  Library,
  Share2,
  ShieldCheck,
  DollarSign,
  Award,
  ArrowRight,
  Server,
  Database,
  Globe,
  Zap,
  Layers,
  Network,
  Cpu,
  ChevronRight,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useUIStore } from '@/store/ui-store';
import type { CloudProvider } from '@/types';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: 'easeOut' as const },
  }),
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.1 },
  },
};

/* -------------------------------------------------------------------------- */
/*  Animated Architecture Diagram (Hero)                                     */
/* -------------------------------------------------------------------------- */

function ArchitectureDiagram() {
  return (
    <div className="relative w-full max-w-xl mx-auto">
      <svg viewBox="0 0 480 320" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
        {/* Flow lines with animation */}
        <style>{`
          .flow-line-animated {
            stroke-dasharray: 8 4;
            animation: flowDash 1.2s linear infinite;
          }
          @keyframes flowDash {
            to { stroke-dashoffset: -24; }
          }
          .node-box {
            filter: drop-shadow(0 2px 4px rgba(0,0,0,0.12));
          }
          @keyframes pulse-glow {
            0%, 100% { opacity: 0.15; }
            50% { opacity: 0.35; }
          }
          .bg-glow {
            animation: pulse-glow 3s ease-in-out infinite;
          }
        `}</style>

        {/* Background glows */}
        <circle cx="240" cy="160" r="120" fill="#FF9900" className="bg-glow" style={{ animationDelay: '0s' }} />
        <circle cx="240" cy="160" r="80" fill="#0078D4" className="bg-glow" style={{ animationDelay: '1s' }} />

        {/* CloudFront box */}
        <g className="node-box">
          <rect x="180" y="20" width="120" height="44" rx="8" fill="#FF9900" />
          <text x="240" y="48" textAnchor="middle" fill="white" fontSize="14" fontWeight="600" fontFamily="system-ui, sans-serif">CloudFront</text>
        </g>

        {/* Line: CloudFront -> ALB */}
        <line x1="240" y1="64" x2="240" y2="110" stroke="#FF9900" strokeWidth="2" className="flow-line-animated" />
        <polygon points="236,108 244,108 240,116" fill="#FF9900" />

        {/* ALB box */}
        <g className="node-box">
          <rect x="180" y="116" width="120" height="44" rx="8" fill="#FF9900" opacity="0.85" />
          <text x="240" y="144" textAnchor="middle" fill="white" fontSize="14" fontWeight="600" fontFamily="system-ui, sans-serif">ALB</text>
        </g>

        {/* Line: ALB -> EC2-1 */}
        <line x1="210" y1="160" x2="130" y2="200" stroke="#FF9900" strokeWidth="2" className="flow-line-animated" />
        <polygon points="127,196 135,196 127,204" fill="#FF9900" />

        {/* Line: ALB -> EC2-2 */}
        <line x1="270" y1="160" x2="350" y2="200" stroke="#FF9900" strokeWidth="2" className="flow-line-animated" />
        <polygon points="353,196 345,196 353,204" fill="#FF9900" />

        {/* EC2-1 box */}
        <g className="node-box">
          <rect x="60" y="200" width="120" height="44" rx="8" fill="#FF9900" opacity="0.7" />
          <text x="120" y="228" textAnchor="middle" fill="white" fontSize="14" fontWeight="600" fontFamily="system-ui, sans-serif">EC2</text>
        </g>

        {/* EC2-2 box */}
        <g className="node-box">
          <rect x="300" y="200" width="120" height="44" rx="8" fill="#FF9900" opacity="0.7" />
          <text x="360" y="228" textAnchor="middle" fill="white" fontSize="14" fontWeight="600" fontFamily="system-ui, sans-serif">EC2</text>
        </g>

        {/* Line: EC2-1 -> RDS */}
        <line x1="120" y1="244" x2="210" y2="276" stroke="#FF9900" strokeWidth="2" className="flow-line-animated" />
        <polygon points="207,272 215,272 207,280" fill="#FF9900" />

        {/* Line: EC2-2 -> RDS */}
        <line x1="360" y1="244" x2="270" y2="276" stroke="#FF9900" strokeWidth="2" className="flow-line-animated" />
        <polygon points="273,272 265,272 273,280" fill="#FF9900" />

        {/* RDS box */}
        <g className="node-box">
          <rect x="180" y="276" width="120" height="44" rx="8" fill="#FF9900" opacity="0.55" />
          <text x="240" y="304" textAnchor="middle" fill="white" fontSize="14" fontWeight="600" fontFamily="system-ui, sans-serif">RDS</text>
        </g>
      </svg>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Hero Section                                                              */
/* -------------------------------------------------------------------------- */

function HeroSection() {
  const { setCurrentView } = useUIStore();

  return (
    <section className="relative overflow-hidden pb-20 md:pb-28">
      {/* Subtle gradient background */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-muted/50 via-background to-background" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 lg:pt-32">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Text Content */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="text-center lg:text-left"
          >
            <motion.div variants={fadeUp}>
              <Badge variant="secondary" className="mb-6 px-4 py-1.5 text-sm font-medium">
                Multi-Cloud Architecture Designer
              </Badge>
            </motion.div>
            <motion.h1
              variants={fadeUp}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-tight"
            >
              Design Cloud Architectures{' '}
              <span className="text-primary">Visually</span>
            </motion.h1>
            <motion.p
              variants={fadeUp}
              className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0 leading-relaxed"
            >
              Build, visualize, and validate cloud architectures across AWS, Azure, and GCP with an interactive drag-and-drop canvas.
            </motion.p>
            <motion.div variants={fadeUp} className="mt-8 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button
                size="lg"
                onClick={() => setCurrentView('builder')}
                className="text-base px-8 h-12"
              >
                Start Designing
                <ArrowRight className="ml-1 size-4" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => setCurrentView('templates')}
                className="text-base px-8 h-12"
              >
                Explore Templates
              </Button>
            </motion.div>
          </motion.div>

          {/* Diagram */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: 'easeOut' as const }}
          >
            <ArchitectureDiagram />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Supported Clouds Section                                                  */
/* -------------------------------------------------------------------------- */

const providers: {
  name: string;
  color: string;
  description: string;
  services: string[];
  provider: CloudProvider;
}[] = [
  {
    name: 'Amazon Web Services',
    color: '#FF9900',
    provider: 'aws',
    description: 'The most comprehensive and broadly adopted cloud platform, with over 200 fully featured services.',
    services: ['EC2', 'S3', 'Lambda', 'RDS', 'VPC'],
  },
  {
    name: 'Microsoft Azure',
    color: '#0078D4',
    provider: 'azure',
    description: 'Enterprise-grade cloud computing with deep integration across Microsoft products and services.',
    services: ['Virtual Machines', 'Functions', 'Cosmos DB', 'App Service'],
  },
  {
    name: 'Google Cloud Platform',
    color: '#4285F4',
    provider: 'gcp',
    description: 'High-performance infrastructure with industry-leading data analytics and machine learning capabilities.',
    services: ['Compute Engine', 'Cloud Run', 'Firestore', 'BigQuery'],
  },
];

function SupportedCloudsSection() {
  const { setCurrentView, setSelectedProvider } = useUIStore();

  const handleProviderClick = (provider: CloudProvider) => {
    setSelectedProvider(provider);
    setCurrentView('builder');
  };

  return (
    <section className="py-20 md:py-28 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={staggerContainer}
          className="text-center mb-14"
        >
          <motion.h2
            variants={fadeUp}
            className="text-3xl sm:text-4xl font-bold text-foreground"
          >
            Supported Cloud Providers
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Design architectures for all major cloud platforms with a unified, consistent interface.
          </motion.p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {providers.map((p, i) => (
            <motion.div
              key={p.name}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              custom={i}
              variants={fadeUp}
            >
              <Card
                className="h-full border-l-4 cursor-pointer hover:shadow-md transition-shadow"
                style={{ borderLeftColor: p.color }}
                onClick={() => handleProviderClick(p.provider)}
              >
                <CardHeader>
                  <CardTitle className="text-xl flex items-center gap-3">
                    <Cloud className="size-5" style={{ color: p.color }} />
                    {p.name}
                  </CardTitle>
                  <CardDescription>{p.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {p.services.map((s) => (
                      <Badge key={s} variant="secondary" className="text-xs">
                        {s}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Features Section                                                          */
/* -------------------------------------------------------------------------- */

const features = [
  {
    icon: MousePointerClick,
    title: 'Visual Builder',
    description: 'Intuitive drag-and-drop canvas to place, connect, and arrange cloud services with precision.',
  },
  {
    icon: Cloud,
    title: 'Multi-Cloud Support',
    description: 'Seamlessly design across AWS, Azure, and GCP in a single unified workspace.',
  },
  {
    icon: LayoutGrid,
    title: 'Templates',
    description: 'Start from pre-built architecture templates for common patterns and best practices.',
  },
  {
    icon: Library,
    title: 'Service Library',
    description: 'Browse and search from 60+ cloud services organized by category and provider.',
  },
  {
    icon: Share2,
    title: 'Export & Share',
    description: 'Export your architecture as JSON or share it with your team for collaboration.',
  },
  {
    icon: ShieldCheck,
    title: 'Architecture Validation',
    description: 'Real-time validation catches misconfigurations, security issues, and anti-patterns.',
  },
  {
    icon: DollarSign,
    title: 'Cost Estimation',
    description: 'Get instant cost estimates based on selected services and configurations.',
  },
  {
    icon: Award,
    title: 'Smart Scoring',
    description: 'Evaluate your architecture across security, availability, performance, and scalability.',
  },
];

function FeaturesSection() {
  return (
    <section className="py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={staggerContainer}
          className="text-center mb-14"
        >
          <motion.h2
            variants={fadeUp}
            className="text-3xl sm:text-4xl font-bold text-foreground"
          >
            Everything You Need to Design Cloud Architecture
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            A comprehensive toolkit that covers every step of the architecture design process.
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          variants={staggerContainer}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {features.map((feature) => (
            <motion.div key={feature.title} variants={fadeUp}>
              <Card className="h-full hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="mb-2 flex size-10 items-center justify-center rounded-lg bg-primary/10">
                    <feature.icon className="size-5 text-primary" />
                  </div>
                  <CardTitle className="text-base">{feature.title}</CardTitle>
                  <CardDescription className="text-sm leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  How It Works Section                                                      */
/* -------------------------------------------------------------------------- */

const steps = [
  {
    number: 1,
    title: 'Choose Provider',
    description: 'Select your cloud provider to load the relevant service catalog and start building.',
    icon: Cloud,
  },
  {
    number: 2,
    title: 'Add Services',
    description: 'Drag services from the library onto the canvas and configure their settings.',
    icon: Layers,
  },
  {
    number: 3,
    title: 'Connect Architecture',
    description: 'Link services together to define data flows, dependencies, and network topology.',
    icon: Network,
  },
  {
    number: 4,
    title: 'Export & Share',
    description: 'Validate your design, review scores and costs, then export or share with your team.',
    icon: Share2,
  },
];

function HowItWorksSection() {
  return (
    <section className="py-20 md:py-28 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={staggerContainer}
          className="text-center mb-14"
        >
          <motion.h2
            variants={fadeUp}
            className="text-3xl sm:text-4xl font-bold text-foreground"
          >
            How It Works
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            From concept to complete architecture in four straightforward steps.
          </motion.p>
        </motion.div>

        {/* Desktop: horizontal layout with connecting lines */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          variants={staggerContainer}
          className="hidden md:grid md:grid-cols-4 md:gap-0 relative"
        >
          {/* Connecting lines (desktop only) */}
          <div className="absolute top-10 left-[12.5%] right-[12.5%] h-px bg-border z-0" />

          {steps.map((step, i) => (
            <motion.div
              key={step.number}
              variants={fadeUp}
              custom={i}
              className="relative z-10 flex flex-col items-center px-4"
            >
              {/* Number circle */}
              <div className="flex size-20 items-center justify-center rounded-full border-2 border-primary bg-background shadow-sm">
                <div className="flex flex-col items-center">
                  <span className="text-xs font-medium text-muted-foreground">Step</span>
                  <span className="text-xl font-bold text-primary">{step.number}</span>
                </div>
              </div>
              <h3 className="mt-5 text-lg font-semibold text-foreground">{step.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground text-center leading-relaxed max-w-[220px]">
                {step.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* Mobile: vertical layout with arrows */}
        <div className="flex flex-col gap-6 md:hidden">
          {steps.map((step, i) => (
            <motion.div
              key={step.number}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-40px' }}
              variants={fadeUp}
              custom={i}
              className="flex gap-4 items-start"
            >
              <div className="flex flex-col items-center shrink-0">
                <div className="flex size-12 items-center justify-center rounded-full border-2 border-primary bg-background shadow-sm">
                  <span className="text-base font-bold text-primary">{step.number}</span>
                </div>
                {i < steps.length - 1 && (
                  <div className="w-px flex-1 bg-border mt-2 mb-[-20px]" />
                )}
              </div>
              <div className="pt-1">
                <h3 className="text-base font-semibold text-foreground">{step.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Architecture Examples Section                                             */
/* -------------------------------------------------------------------------- */

const templateExamples = [
  {
    name: 'Three-Tier Web App',
    provider: 'AWS' as const,
    providerColor: '#FF9900',
    complexity: 'Moderate',
    serviceCount: 7,
    estimatedCost: 320,
    description: 'Classic web architecture with load balancer, application servers, and database tier.',
  },
  {
    name: 'Serverless API',
    provider: 'AWS' as const,
    providerColor: '#FF9900',
    complexity: 'Simple',
    serviceCount: 5,
    estimatedCost: 85,
    description: 'Event-driven API with Lambda functions, API Gateway, and DynamoDB.',
  },
  {
    name: 'Microservices',
    provider: 'Azure' as const,
    providerColor: '#0078D4',
    complexity: 'Complex',
    serviceCount: 12,
    estimatedCost: 780,
    description: 'Containerized microservices with Azure Kubernetes Service and service mesh.',
  },
  {
    name: 'Event-Driven',
    provider: 'GCP' as const,
    providerColor: '#4285F4',
    complexity: 'Moderate',
    serviceCount: 8,
    estimatedCost: 210,
    description: 'Event-driven architecture using Pub/Sub, Cloud Functions, and Cloud Storage.',
  },
  {
    name: 'Data Pipeline',
    provider: 'GCP' as const,
    providerColor: '#4285F4',
    complexity: 'Complex',
    serviceCount: 10,
    estimatedCost: 950,
    description: 'End-to-end data pipeline with ingestion, transformation, and analytics layers.',
  },
  {
    name: 'Static Website',
    provider: 'AWS' as const,
    providerColor: '#FF9900',
    complexity: 'Simple',
    serviceCount: 4,
    estimatedCost: 15,
    description: 'Low-cost static site with CloudFront CDN, S3 hosting, and Route 53 DNS.',
  },
];

function ArchitectureExamplesSection() {
  const { setCurrentView } = useUIStore();

  return (
    <section className="py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={staggerContainer}
          className="text-center mb-14"
        >
          <motion.h2
            variants={fadeUp}
            className="text-3xl sm:text-4xl font-bold text-foreground"
          >
            Architecture Templates
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Get started quickly with battle-tested architecture patterns for every use case.
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          variants={staggerContainer}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {templateExamples.map((t) => (
            <motion.div key={t.name} variants={fadeUp}>
              <Card className="h-full hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge
                      variant="secondary"
                      className="text-xs font-semibold"
                      style={{
                        backgroundColor: `${t.providerColor}18`,
                        color: t.providerColor,
                        borderColor: `${t.providerColor}30`,
                      }}
                    >
                      {t.provider}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {t.complexity}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg">{t.name}</CardTitle>
                  <CardDescription className="text-sm leading-relaxed">
                    {t.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Cpu className="size-3.5" />
                      {t.serviceCount} services
                    </span>
                    <span className="flex items-center gap-1.5">
                      <DollarSign className="size-3.5" />
                      ~${t.estimatedCost}/mo
                    </span>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => setCurrentView('builder')}
                  >
                    Open in Builder
                    <ChevronRight className="ml-1 size-3.5" />
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Footer                                                                    */
/* -------------------------------------------------------------------------- */

function Footer() {
  const { setCurrentView } = useUIStore();

  return (
    <footer className="border-t bg-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Column 1: Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <Server className="size-5 text-primary" />
              <span className="font-bold text-lg text-foreground">Cloud Architect</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              A visual cloud architecture designer that helps teams build, validate, and share infrastructure designs across all major cloud providers.
            </p>
          </div>

          {/* Column 2: Product */}
          <div>
            <h4 className="font-semibold text-sm text-foreground mb-4">Product</h4>
            <ul className="space-y-2.5">
              {[
                { label: 'Architecture Builder', view: 'builder' as const },
                { label: 'Templates', view: 'templates' as const },
                { label: 'Documentation', view: 'documentation' as const },
                { label: 'Library', view: 'builder' as const },
              ].map((item) => (
                <li key={item.label}>
                  <button
                    onClick={() => setCurrentView(item.view)}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Cloud Providers */}
          <div>
            <h4 className="font-semibold text-sm text-foreground mb-4">Cloud Providers</h4>
            <ul className="space-y-2.5">
              <li>
                <span className="text-sm text-muted-foreground">Amazon Web Services</span>
              </li>
              <li>
                <span className="text-sm text-muted-foreground">Microsoft Azure</span>
              </li>
              <li>
                <span className="text-sm text-muted-foreground">Google Cloud Platform</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Resources */}
          <div>
            <h4 className="font-semibold text-sm text-foreground mb-4">Resources</h4>
            <ul className="space-y-2.5">
              <li>
                <button
                  onClick={() => setCurrentView('documentation')}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Documentation
                </button>
              </li>
              <li>
                <span className="text-sm text-muted-foreground">GitHub</span>
              </li>
              <li>
                <span className="text-sm text-muted-foreground">About</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-sm text-muted-foreground text-center">
            &copy; 2024 Cloud Architect. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

/* -------------------------------------------------------------------------- */
/*  Landing View (main export)                                                */
/* -------------------------------------------------------------------------- */

export function LandingView() {
  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1">
        <HeroSection />
        <SupportedCloudsSection />
        <FeaturesSection />
        <HowItWorksSection />
        <ArchitectureExamplesSection />
      </main>
      <Footer />
    </div>
  );
}

export default LandingView;
