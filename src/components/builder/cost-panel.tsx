'use client';

import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useArchitectureStore } from '@/store/architecture-store';
import { useUIStore } from '@/store/ui-store';
import { calculateCostEstimate } from '@/utils/cost';

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function CostPanel() {
  const nodes = useArchitectureStore((s) => s.nodes);
  const costOpen = useUIStore((s) => s.costOpen);
  const setCostOpen = useUIStore((s) => s.setCostOpen);

  const estimate = useMemo(() => calculateCostEstimate(nodes), [nodes]);

  return (
    <AnimatePresence>
      {costOpen && (
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 250 }}
          className="fixed right-0 top-12 bottom-0 w-80 bg-card border-l border-border z-20 flex flex-col shadow-lg"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <h3 className="text-sm font-semibold">Estimated Monthly Cost</h3>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setCostOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <ScrollArea className="flex-1 custom-scrollbar">
            <div className="p-4">
              {nodes.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <DollarSign className="w-10 h-10 text-muted-foreground/40 mb-3" />
                  <p className="text-sm text-muted-foreground">
                    Add services to see cost estimates
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Service costs */}
                  <div className="space-y-2">
                    {estimate.items.map((item) => (
                      <div
                        key={item.serviceId}
                        className="flex items-center justify-between py-1.5"
                      >
                        <span className="text-sm text-foreground truncate mr-2">
                          {item.serviceName}
                        </span>
                        <span className="text-sm font-mono text-muted-foreground shrink-0">
                          {formatCurrency(item.cost)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  {/* Total */}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-base font-semibold">Total</span>
                    <span className="text-xl font-bold">
                      {formatCurrency(estimate.total)}
                    </span>
                  </div>
                  <p className="text-[10px] text-muted-foreground">per month</p>

                  {/* Disclaimer */}
                  <div className="pt-4 border-t border-border">
                    <p className="text-[10px] text-muted-foreground leading-relaxed">
                      Demo estimate — not official cloud pricing. Real costs vary by usage,
                      region, and configuration.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
