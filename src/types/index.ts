export type CloudProvider = 'aws' | 'azure' | 'gcp';

export type ServiceCategory =
  | 'compute'
  | 'storage'
  | 'database'
  | 'networking'
  | 'security'
  | 'containers'
  | 'serverless'
  | 'messaging'
  | 'monitoring'
  | 'analytics'
  | 'ai-ml'
  | 'devops';

export type ValidationSeverity = 'error' | 'warning' | 'recommendation' | 'success';

export type ViewType = 'landing' | 'builder' | 'templates' | 'architectures' | 'documentation' | 'settings';

export interface CloudService {
  id: string;
  name: string;
  provider: CloudProvider;
  category: ServiceCategory;
  shortName: string;
  description: string;
  documentationUrl: string;
  color: string;
  icon: string;
  defaultConfig: ServiceConfig;
  allowedConnections: string[];
  monthlyCost: number;
  metadata: Record<string, string>;
}

export interface ServiceConfig {
  region: string;
  instanceType?: string;
  availabilityZone?: string;
  capacity?: string;
  engine?: string;
  tier?: string;
  protocol?: string;
  [key: string]: string | undefined;
}

export interface ArchitectureNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: {
    serviceId: string;
    label: string;
    provider: CloudProvider;
    category: ServiceCategory;
    shortName: string;
    description: string;
    icon: string;
    color: string;
    config: ServiceConfig;
  };
  selected?: boolean;
  dragging?: boolean;
}

export interface ArchitectureEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  label?: string;
  type?: string;
  animated?: boolean;
  selected?: boolean;
}

export interface Architecture {
  id: string;
  name: string;
  provider: CloudProvider;
  description: string;
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  createdAt: string;
  updatedAt: string;
}

export interface ArchitectureTemplate {
  id: string;
  name: string;
  provider: CloudProvider;
  description: string;
  complexity: 'simple' | 'moderate' | 'complex';
  services: string[];
  estimatedCost: number;
  securityScore: number;
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
}

export interface ValidationResult {
  id: string;
  severity: ValidationSeverity;
  message: string;
  nodeId?: string;
  serviceId?: string;
}

export interface ArchitectureScore {
  overall: number;
  security: number;
  availability: number;
  performance: number;
  scalability: number;
  costEfficiency: number;
}

export interface CostEstimate {
  items: { serviceId: string; serviceName: string; cost: number }[];
  total: number;
  currency: string;
}

export interface ArchitectureStats {
  totalServices: number;
  totalConnections: number;
  byCategory: Record<ServiceCategory, number>;
  byProvider: Record<CloudProvider, number>;
}

export interface HistoryEntry {
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  timestamp: number;
}

export interface CommandItem {
  id: string;
  label: string;
  icon: string;
  shortcut?: string;
  action: () => void;
  category?: string;
}

export interface SearchableItem {
  id: string;
  type: 'service' | 'template' | 'architecture' | 'documentation';
  title: string;
  description: string;
  provider?: CloudProvider;
  action: () => void;
}
