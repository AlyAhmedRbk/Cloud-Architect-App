import type { ArchitectureNode, ArchitectureEdge, ArchitectureStats, ServiceCategory, CloudProvider } from '@/types';

export function calculateStats(nodes: ArchitectureNode[], edges: ArchitectureEdge[]): ArchitectureStats {
  const byCategory: Record<string, number> = {};
  const byProvider: Record<string, number> = {};

  const allCategories: ServiceCategory[] = [
    'compute', 'storage', 'database', 'networking', 'security',
    'containers', 'serverless', 'messaging', 'monitoring', 'analytics', 'ai-ml', 'devops',
  ];
  const allProviders: CloudProvider[] = ['aws', 'azure', 'gcp'];

  for (const cat of allCategories) byCategory[cat] = 0;
  for (const prov of allProviders) byProvider[prov] = 0;

  for (const node of nodes) {
    byCategory[node.data.category] = (byCategory[node.data.category] || 0) + 1;
    byProvider[node.data.provider] = (byProvider[node.data.provider] || 0) + 1;
  }

  return {
    totalServices: nodes.length,
    totalConnections: edges.length,
    byCategory: byCategory as Record<ServiceCategory, number>,
    byProvider: byProvider as Record<CloudProvider, number>,
  };
}