import { v4 as uuidv4 } from 'uuid';
import type { ArchitectureNode, ArchitectureEdge, ValidationResult, CloudService, ServiceCategory } from '@/types';
import { serviceMap } from '@/data';

const COMPUTE_CATEGORIES: ServiceCategory[] = ['compute', 'serverless', 'containers'];
const NETWORKING_SERVICES = new Set(['vpc', 'vnet', 'alb', 'nlb', 'app-gateway', 'cloud-lb', 'cloudfront', 'front-door', 'cloud-cdn', 'api-gateway', 'route53', 'dns', 'cloud-dns']);

export function validateArchitecture(nodes: ArchitectureNode[], edges: ArchitectureEdge[]): ValidationResult[] {
  const results: ValidationResult[] = [];

  if (nodes.length === 0) {
    results.push({
      id: uuidv4(),
      severity: 'warning',
      message: 'Architecture canvas is empty. Add services to get started.',
    });
    return results;
  }

  const nodeMap = new Map(nodes.map(n => [n.id, n]));
  const serviceIds = new Set(nodes.map(n => n.data.serviceId));
  const nodeDegrees = new Map<string, { in: number; out: number }>();

  for (const node of nodes) {
    nodeDegrees.set(node.id, { in: 0, out: 0 });
  }

  for (const edge of edges) {
    const source = nodeDegrees.get(edge.source);
    const target = nodeDegrees.get(edge.target);
    if (source) source.out++;
    if (target) target.in++;
  }

  // Check for isolated nodes
  for (const node of nodes) {
    const degree = nodeDegrees.get(node.id);
    if (degree && degree.in === 0 && degree.out === 0 && nodes.length > 1) {
      results.push({
        id: uuidv4(),
        severity: 'warning',
        message: `"${node.data.label}" is not connected to any other service.`,
        nodeId: node.id,
        serviceId: node.data.serviceId,
      });
    }
  }

  // Check for compute without security
  const computeNodes = nodes.filter(n => COMPUTE_CATEGORIES.includes(n.data.category));
  const securityNodes = nodes.filter(n => n.data.category === 'security');
  if (computeNodes.length > 0 && securityNodes.length === 0) {
    results.push({
      id: uuidv4(),
      severity: 'recommendation',
      message: 'No security services detected. Consider adding IAM, KMS, or equivalent for access control.',
    });
  }

  // Check for databases without compute
  const dbNodes = nodes.filter(n => n.data.category === 'database');
  const hasComputeConnectedToDb = edges.some(e => {
    const source = nodeMap.get(e.source);
    const target = nodeMap.get(e.target);
    return (
      (source && COMPUTE_CATEGORIES.includes(source.data.category) && target && target.data.category === 'database') ||
      (target && COMPUTE_CATEGORIES.includes(target.data.category) && source && source.data.category === 'database')
    );
  });
  if (dbNodes.length > 0 && !hasComputeConnectedToDb) {
    results.push({
      id: uuidv4(),
      severity: 'warning',
      message: 'Database services are not connected to any compute layer.',
    });
  }

  // Check for load balancers
  const hasLoadBalancer = nodes.some(n => {
    const shortId = n.data.serviceId.split('-').slice(1).join('-');
    return shortId === 'alb' || shortId === 'nlb' || shortId === 'app-gateway' || shortId === 'cloud-lb';
  });
  if (computeNodes.length >= 2 && !hasLoadBalancer) {
    results.push({
      id: uuidv4(),
      severity: 'recommendation',
      message: 'Multiple compute services detected without a load balancer. Consider adding one for traffic distribution.',
    });
  }

  // Check for monitoring
  const hasMonitoring = nodes.some(n => n.data.category === 'monitoring');
  if (nodes.length >= 5 && !hasMonitoring) {
    results.push({
      id: uuidv4(),
      severity: 'recommendation',
      message: 'No monitoring service detected. Consider adding CloudWatch, Azure Monitor, or equivalent.',
    });
  }

  // Success: well-structured architecture
  if (computeNodes.length > 0 && dbNodes.length > 0 && edges.length >= 2) {
    results.push({
      id: uuidv4(),
      severity: 'success',
      message: 'Architecture contains compute and database layers with active connections.',
    });
  }

  // Check for VPC/networking
  const hasVPC = nodes.some(n => {
    const shortId = n.data.serviceId.split('-').slice(1).join('-');
    return shortId === 'vpc' || shortId === 'vnet';
  });
  if (computeNodes.length > 0 && !hasVPC) {
    results.push({
      id: uuidv4(),
      severity: 'recommendation',
      message: 'No VPC/Virtual Network detected. Consider adding one for network isolation.',
    });
  }

  // Check for CDN with compute (good practice)
  const hasCDN = nodes.some(n => {
    const shortId = n.data.serviceId.split('-').slice(1).join('-');
    return shortId === 'cloudfront' || shortId === 'front-door' || shortId === 'cloud-cdn';
  });
  if (hasCDN && hasLoadBalancer) {
    results.push({
      id: uuidv4(),
      severity: 'success',
      message: 'Architecture uses CDN with load balancing for optimized content delivery.',
    });
  }

  // Check for multi-AZ/high availability
  if (computeNodes.length >= 2) {
    results.push({
      id: uuidv4(),
      severity: 'success',
      message: 'Architecture contains redundant compute resources for high availability.',
    });
  }

  return results;
}
