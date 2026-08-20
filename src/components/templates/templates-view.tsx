'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { FilterX, Eye, ArrowRight, Shield, DollarSign, Layers } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/store/ui-store';
import { useArchitectureStore } from '@/store/architecture-store';
import { architectureTemplates, getTemplatesByProvider, getServiceById } from '@/data';
import { TemplatePreview } from '@/components/templates/template-preview';
import type { CloudProvider, ArchitectureTemplate } from '@/types';

const providerColors: Record<CloudProvider, string> = {
  aws: '#FF9900',
  azure: '#0078D4',
  gcp: '#4285F4',
};

const providerLabels: Record<CloudProvider, string> = {
  aws: 'AWS',
  azure: 'Azure',
  gcp: 'GCP',
};

const complexityConfig = {
  simple: { label: 'Simple', color: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25' },
  moderate: { label: 'Moderate', color: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25' },
  complex: { label: 'Complex', color: 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/25' },
};

export function TemplatesView() {
  const { selectedProvider, setSelectedProvider, setCurrentView } = useUIStore();
  const loadTemplate = useArchitectureStore((s) => s.loadTemplate);
  const [activeFilter, setActiveFilter] = useState<'all' | CloudProvider>('all');
  const [previewTemplate, setPreviewTemplate] = useState<ArchitectureTemplate | null>(null);

  const filteredTemplates =
    activeFilter === 'all'
      ? architectureTemplates
      : getTemplatesByProvider(activeFilter);

  const handleOpenInBuilder = (template: ArchitectureTemplate) => {
    loadTemplate(template.nodes, template.edges, template.provider, template.name);
    setSelectedProvider(template.provider);
    setCurrentView('builder');
    toast.success(`Loaded template: ${template.name}`);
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
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Architecture Templates
          </h1>
          <p className="mt-2 text-muted-foreground">
            Start with a pre-built architecture pattern and customize it for your needs.
            Choose a provider to filter templates.
          </p>
        </motion.div>

        {/* Provider Filter Tabs */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mb-8"
        >
          <Tabs
            value={activeFilter}
            onValueChange={(v) => setActiveFilter(v as 'all' | CloudProvider)}
          >
            <TabsList className="grid w-full max-w-md grid-cols-4">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="aws">AWS</TabsTrigger>
              <TabsTrigger value="azure">Azure</TabsTrigger>
              <TabsTrigger value="gcp">GCP</TabsTrigger>
            </TabsList>
          </Tabs>
        </motion.div>

        {/* Templates Grid */}
        {filteredTemplates.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <FilterX className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-foreground">
              No templates found for this provider.
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Try selecting a different provider or choose &quot;All&quot; to see all templates.
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredTemplates.map((template, index) => {
              const comp = complexityConfig[template.complexity];
              const visibleServiceNames = template.services.slice(0, 5).map((id) => getServiceById(id)?.shortName ?? id);
              const extraCount = template.services.length - 5;

              return (
                <motion.div
                  key={template.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ duration: 0.4, delay: index * 0.08 }}
                >
                  <Card className="flex h-full flex-col transition-shadow hover:shadow-lg">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold leading-tight text-foreground">
                          {template.name}
                        </h3>
                        <Badge
                          variant="outline"
                          className="shrink-0 border-0 text-xs font-semibold text-white"
                          style={{
                            backgroundColor: providerColors[template.provider],
                          }}
                        >
                          {providerLabels[template.provider]}
                        </Badge>
                      </div>
                      <Badge
                        variant="outline"
                        className={cn('w-fit text-xs', comp.color)}
                      >
                        {comp.label}
                      </Badge>
                    </CardHeader>

                    <TemplatePreview template={template} />

                    <CardContent className="flex flex-1 flex-col gap-4 pb-4">
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {template.description}
                      </p>

                      {/* Services */}
                      <div className="flex flex-wrap gap-1.5">
                        {visibleServiceNames.map((name) => (
                          <Badge
                            key={name}
                            variant="secondary"
                            className="text-xs"
                          >
                            {name}
                          </Badge>
                        ))}
                        {extraCount > 0 && (
                          <Badge variant="secondary" className="text-xs">
                            +{extraCount} more
                          </Badge>
                        )}
                      </div>

                      {/* Stats Row */}
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <DollarSign className="h-3.5 w-3.5" />
                          <span className="font-medium text-foreground">
                            ${template.estimatedCost.toLocaleString()}
                          </span>
                          <span>/mo</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <Shield className="h-3.5 w-3.5" />
                          <span className="font-medium text-foreground">
                            {template.securityScore}
                          </span>
                          <span>/100</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <Layers className="h-3.5 w-3.5" />
                          <span className="font-medium text-foreground">
                            {template.nodes.length}
                          </span>
                          <span>services</span>
                        </div>
                      </div>

                      {/* Security Score Bar */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>Security Score</span>
                          <span>{template.securityScore}/100</span>
                        </div>
                        <Progress
                          value={template.securityScore}
                          className={cn(
                            'h-1.5',
                            template.securityScore >= 80
                              ? '[&>div]:bg-emerald-500'
                              : template.securityScore >= 60
                                ? '[&>div]:bg-amber-500'
                                : '[&>div]:bg-red-500'
                          )}
                        />
                      </div>
                    </CardContent>

                    <CardFooter className="gap-2 pt-2">
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => handleOpenInBuilder(template)}
                      >
                        <ArrowRight className="mr-1.5 h-3.5 w-3.5" />
                        Open in Builder
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setPreviewTemplate(template)}
                      >
                        <Eye className="mr-1.5 h-3.5 w-3.5" />
                        Preview
                      </Button>
                    </CardFooter>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Preview Dialog */}
      <Dialog
        open={!!previewTemplate}
        onOpenChange={(open) => !open && setPreviewTemplate(null)}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          {previewTemplate && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  {previewTemplate.name}
                  <Badge
                    variant="outline"
                    className="border-0 text-xs font-semibold text-white"
                    style={{
                      backgroundColor: providerColors[previewTemplate.provider],
                    }}
                  >
                    {providerLabels[previewTemplate.provider]}
                  </Badge>
                  <Badge
                    variant="outline"
                    className={cn(
                      'text-xs',
                      complexityConfig[previewTemplate.complexity].color
                    )}
                  >
                    {complexityConfig[previewTemplate.complexity].label}
                  </Badge>
                </DialogTitle>
                <DialogDescription>{previewTemplate.description}</DialogDescription>
              </DialogHeader>

              <div className="space-y-6 pt-2">
                {/* Stats */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="rounded-lg bg-muted p-4 text-center">
                    <div className="text-2xl font-bold text-foreground">
                      ${previewTemplate.estimatedCost.toLocaleString()}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Est. Monthly Cost
                    </div>
                  </div>
                  <div className="rounded-lg bg-muted p-4 text-center">
                    <div className="text-2xl font-bold text-foreground">
                      {previewTemplate.securityScore}/100
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Security Score
                    </div>
                  </div>
                  <div className="rounded-lg bg-muted p-4 text-center">
                    <div className="text-2xl font-bold text-foreground">
                      {previewTemplate.nodes.length}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Services
                    </div>
                  </div>
                </div>

                {/* Security Score Bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-foreground">Security Score</span>
                    <span className="text-muted-foreground">{previewTemplate.securityScore}/100</span>
                  </div>
                  <Progress
                    value={previewTemplate.securityScore}
                    className={cn(
                      'h-2.5',
                      previewTemplate.securityScore >= 80
                        ? '[&>div]:bg-emerald-500'
                        : previewTemplate.securityScore >= 60
                          ? '[&>div]:bg-amber-500'
                          : '[&>div]:bg-red-500'
                    )}
                  />
                </div>

                {/* Services List */}
                <div className="space-y-2">
                  <h4 className="font-medium text-foreground">
                    Services Included ({previewTemplate.services.length})
                  </h4>
                  <ScrollArea className="max-h-48">
                    <div className="flex flex-wrap gap-2">
                      {previewTemplate.services.map((service) => (
                        <Badge key={service} variant="secondary" className="text-xs">
                          {getServiceById(service)?.shortName ?? service}
                        </Badge>
                      ))}
                    </div>
                  </ScrollArea>
                </div>

                {/* Architecture Details */}
                <div className="space-y-2">
                  <h4 className="font-medium text-foreground">
                    Architecture Details
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-md border border-border bg-muted/50 p-3">
                      <div className="text-muted-foreground">Nodes</div>
                      <div className="font-semibold text-foreground">
                        {previewTemplate.nodes.length}
                      </div>
                    </div>
                    <div className="rounded-md border border-border bg-muted/50 p-3">
                      <div className="text-muted-foreground">Connections</div>
                      <div className="font-semibold text-foreground">
                        {previewTemplate.edges.length}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action */}
                <Button
                  className="w-full"
                  onClick={() => {
                    handleOpenInBuilder(previewTemplate);
                    setPreviewTemplate(null);
                  }}
                >
                  <ArrowRight className="mr-2 h-4 w-4" />
                  Open in Builder
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
export default TemplatesView;
