import { awsServices } from './aws-services';
import { azureServices } from './azure-services';
import { gcpServices } from './gcp-services';
import { architectureTemplates } from './templates';
import type { CloudProvider, CloudService, ArchitectureTemplate, ServiceCategory } from '@/types';

export const allServices: CloudService[] = [
  ...awsServices,
  ...azureServices,
  ...gcpServices,
];

export const serviceMap = new Map<string, CloudService>(
  allServices.map(s => [s.id, s])
);

export const getServicesByProvider = (provider: CloudProvider): CloudService[] =>
  allServices.filter(s => s.provider === provider);

export const getServicesByCategory = (provider: CloudProvider, category: ServiceCategory): CloudService[] =>
  allServices.filter(s => s.provider === provider && s.category === category);

export const getServiceById = (id: string): CloudService | undefined =>
  serviceMap.get(id);

export const getTemplatesByProvider = (provider: CloudProvider): ArchitectureTemplate[] =>
  architectureTemplates.filter(t => t.provider === provider);

export const getTemplateById = (id: string): ArchitectureTemplate | undefined =>
  architectureTemplates.find(t => t.id === id);

export { architectureTemplates };
