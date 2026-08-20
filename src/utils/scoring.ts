import type { ArchitectureNode, ArchitectureEdge, ArchitectureScore, ServiceCategory } from '@/types';

export function calculateArchitectureScore(
  nodes: ArchitectureNode[],
  edges: ArchitectureEdge[]
): ArchitectureScore {
  if (nodes.length === 0) {
    return { overall: 0, security: 0, availability: 0, performance: 0, scalability: 0, costEfficiency: 0 };
  }

  const nodeMap = new Map(nodes.map(n => [n.id, n]));
  const categories = new Set(nodes.map(n => n.data.category));
  const degrees = new Map<string, { in: number; out: number }>();
  for (const node of nodes) degrees.set(node.id, { in: 0, out: 0 });
  for (const edge of edges) {
    const s = degrees.get(edge.source);
    const t = degrees.get(edge.target);
    if (s) s.out++;
    if (t) t.in++;
  }

  // Security scoring
  let security = 40;
  if (categories.has('security')) security += 20;
  const securityServices = nodes.filter(n => n.data.category === 'security').length;
  if (securityServices >= 2) security += 10;
  if (categories.has('networking')) security += 10;
  const hasKMS = nodes.some(n => n.data.serviceId.includes('kms') || n.data.serviceId.includes('key-vault') || n.data.serviceId.includes('secret'));
  if (hasKMS) security += 10;
  if (categories.has('monitoring')) security += 5;
  security = Math.min(100, security);

  // Availability scoring
  let availability = 35;
  const computeCount = nodes.filter(n => ['compute', 'serverless', 'containers'].includes(n.data.category)).length;
  if (computeCount >= 2) availability += 25;
  if (computeCount >= 3) availability += 10;
  const hasLB = nodes.some(n => n.data.serviceId.includes('alb') || n.data.serviceId.includes('nlb') || n.data.serviceId.includes('app-gateway') || n.data.serviceId.includes('cloud-lb'));
  if (hasLB) availability += 15;
  const hasCDN = nodes.some(n => n.data.serviceId.includes('cloudfront') || n.data.serviceId.includes('front-door') || n.data.serviceId.includes('cloud-cdn'));
  if (hasCDN) availability += 10;
  if (categories.has('monitoring')) availability += 5;
  availability = Math.min(100, availability);

  // Performance scoring
  let performance = 30;
  if (hasCDN) performance += 20;
  if (hasLB) performance += 15;
  if (categories.has('database')) performance += 15;
  const hasCache = nodes.some(n => n.data.serviceId.includes('elasticache') || n.data.serviceId.includes('redis'));
  if (hasCache) performance += 10;
  if (categories.has('storage')) performance += 10;
  performance = Math.min(100, performance);

  // Scalability scoring
  let scalability = 30;
  const hasServerless = categories.has('serverless') || categories.has('containers');
  if (hasServerless) scalability += 25;
  if (hasLB) scalability += 15;
  if (computeCount >= 2) scalability += 15;
  if (categories.has('messaging')) scalability += 10;
  if (categories.has('database')) scalability += 5;
  scalability = Math.min(100, scalability);

  // Cost efficiency
  let costEfficiency = 50;
  if (hasServerless) costEfficiency += 20;
  if (categories.has('serverless') && !categories.has('compute')) costEfficiency += 10;
  const totalServices = nodes.length;
  if (totalServices >= 3 && totalServices <= 8) costEfficiency += 10;
  if (categories.has('monitoring')) costEfficiency += 5;
  costEfficiency = Math.min(100, costEfficiency);

  const overall = Math.round(
    security * 0.25 +
    availability * 0.25 +
    performance * 0.2 +
    scalability * 0.15 +
    costEfficiency * 0.15
  );

  return {
    overall,
    security,
    availability,
    performance,
    scalability,
    costEfficiency,
  };
}
