'use client';

import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useArchitectureStore } from '@/store/architecture-store';
import { useUIStore } from '@/store/ui-store';
import { calculateArchitectureScore } from '@/utils/scoring';
import { cn } from '@/lib/utils';

function getScoreColor(score: number): string {
  if (score > 80) return 'text-green-600 dark:text-green-400';
  if (score > 60) return 'text-yellow-600 dark:text-yellow-400';
  return 'text-red-600 dark:text-red-400';
}

function getScoreStroke(score: number): string {
  if (score > 80) return 'stroke-green-600 dark:stroke-green-400';
  if (score > 60) return 'stroke-yellow-600 dark:stroke-yellow-400';
  return 'stroke-red-600 dark:stroke-red-400';
}

function CircularProgress({ score, size = 120, strokeWidth = 8 }: { score: number; size?: number; strokeWidth?: number }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-muted"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={cn('transition-all duration-700 ease-out', getScoreStroke(score))}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn('text-2xl font-bold', getScoreColor(score))}>
          {score}
        </span>
        <span className="text-[10px] text-muted-foreground">/ 100</span>
      </div>
    </div>
  );
}

const scoreLabels: { key: keyof Omit<import('@/types').ArchitectureScore, 'overall'>; label: string }[] = [
  { key: 'security', label: 'Security' },
  { key: 'availability', label: 'Availability' },
  { key: 'performance', label: 'Performance' },
  { key: 'scalability', label: 'Scalability' },
  { key: 'costEfficiency', label: 'Cost Efficiency' },
];

export function ScorePanel() {
  const nodes = useArchitectureStore((s) => s.nodes);
  const edges = useArchitectureStore((s) => s.edges);
  const scoreOpen = useUIStore((s) => s.scoreOpen);
  const setScoreOpen = useUIStore((s) => s.setScoreOpen);

  const score = useMemo(() => calculateArchitectureScore(nodes, edges), [nodes, edges]);

  return (
    <AnimatePresence>
      {scoreOpen && (
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 250 }}
          className="fixed right-0 top-12 bottom-0 w-80 bg-card border-l border-border z-20 flex flex-col shadow-lg"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <h3 className="text-sm font-semibold">Architecture Score</h3>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setScoreOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <ScrollArea className="flex-1 custom-scrollbar">
            <div className="p-4 space-y-6">
              {/* Overall Score */}
              <div className="flex flex-col items-center">
                <CircularProgress score={score.overall} />
                <p className="mt-3 text-xs text-muted-foreground">Overall Score</p>
              </div>

              {/* Individual Scores */}
              <div className="space-y-4">
                {scoreLabels.map(({ key, label }) => (
                  <div key={key} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium">{label}</span>
                      <span className={cn('text-xs font-semibold', getScoreColor(score[key]))}>
                        {score[key]}
                      </span>
                    </div>
                    <Progress value={score[key]} className="h-1.5" />
                  </div>
                ))}
              </div>

              {/* Disclaimer */}
              <div className="pt-4 border-t border-border">
                <p className="text-[10px] text-muted-foreground text-center leading-relaxed">
                  Demo estimate — for educational purposes only.
                </p>
              </div>
            </div>
          </ScrollArea>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
