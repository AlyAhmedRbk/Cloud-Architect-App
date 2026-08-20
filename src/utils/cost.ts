import type { ArchitectureNode, CostEstimate } from '@/types';
import { getServiceById } from '@/data';

export function calculateCostEstimate(nodes: ArchitectureNode[]): CostEstimate {
  const costMap = new Map<string, { serviceName: string; cost: number }>();
  let total = 0;

  for (const node of nodes) {
    const service = getServiceById(node.data.serviceId);
    if (!service) continue;

    const existing = costMap.get(service.id);
    if (existing) {
      existing.cost += service.monthlyCost;
    } else {
      costMap.set(service.id, {
        serviceName: `${service.shortName} (${service.provider.toUpperCase()})`,
        cost: service.monthlyCost,
      });
    }
    total += service.monthlyCost;
  }

  const items = Array.from(costMap.entries()).map(([serviceId, data]) => ({
    serviceId,
    serviceName: data.serviceName,
    cost: data.cost,
  }));

  return {
    items: items.sort((a, b) => b.cost - a.cost),
    total: Math.round(total * 100) / 100,
    currency: 'USD',
  };
}
