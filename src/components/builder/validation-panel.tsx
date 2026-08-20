'use client';

import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, AlertCircle, AlertTriangle, Info, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useArchitectureStore } from '@/store/architecture-store';
import { useUIStore } from '@/store/ui-store';
import { validateArchitecture } from '@/utils/validation';
import type { ValidationSeverity } from '@/types';
import { cn } from '@/lib/utils';

const severityConfig: Record<ValidationSeverity, {
  icon: React.ElementType;
  badgeClass: string;
  textClass: string;
  label: string;
}> = {
  error: {
    icon: AlertCircle,
    badgeClass: 'bg-destructive/10 text-destructive border-destructive/20',
    textClass: 'text-destructive',
    label: 'Error',
  },
  warning: {
    icon: AlertTriangle,
    badgeClass: 'bg-yellow-600/10 text-yellow-600 dark:text-yellow-400 border-yellow-600/20',
    textClass: 'text-yellow-600 dark:text-yellow-400',
    label: 'Warning',
  },
  recommendation: {
    icon: Info,
    badgeClass: 'bg-blue-600/10 text-blue-600 dark:text-blue-400 border-blue-600/20',
    textClass: 'text-blue-600 dark:text-blue-400',
    label: 'Recommendation',
  },
  success: {
    icon: CheckCircle2,
    badgeClass: 'bg-green-600/10 text-green-600 dark:text-green-400 border-green-600/20',
    textClass: 'text-green-600 dark:text-green-400',
    label: 'Success',
  },
};

export function ValidationPanel() {
  const nodes = useArchitectureStore((s) => s.nodes);
  const edges = useArchitectureStore((s) => s.edges);
  const validationOpen = useUIStore((s) => s.validationOpen);
  const setValidationOpen = useUIStore((s) => s.setValidationOpen);

  const results = useMemo(() => validateArchitecture(nodes, edges), [nodes, edges]);

  return (
    <AnimatePresence>
      {validationOpen && (
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 250 }}
          className="fixed right-0 top-12 bottom-0 w-80 bg-card border-l border-border z-20 flex flex-col shadow-lg"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold">Architecture Validation</h3>
              <Badge variant="secondary" className="text-[10px] h-5">
                {results.length}
              </Badge>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setValidationOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <ScrollArea className="flex-1 custom-scrollbar">
            <div className="p-3 space-y-2">
              {results.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400 mb-3" />
                  <p className="text-sm font-medium">All checks passed</p>
                </div>
              ) : (
                results.map((result) => {
                  const config = severityConfig[result.severity];
                  const Icon = config.icon;
                  return (
                    <div
                      key={result.id}
                      className="flex items-start gap-2.5 p-3 rounded-lg border border-border bg-background"
                    >
                      <Icon className={cn('w-4 h-4 mt-0.5 shrink-0', config.textClass)} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <Badge
                            variant="outline"
                            className={cn('text-[10px] h-4 border', config.badgeClass)}
                          >
                            {config.label}
                          </Badge>
                        </div>
                        <p className="text-xs text-foreground leading-relaxed">
                          {result.message}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </ScrollArea>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
