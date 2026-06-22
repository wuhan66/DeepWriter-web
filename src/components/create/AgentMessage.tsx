'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

const AGENT_META: Record<string, { name: string; icon: string; color: string }> = {
  decomposer: { name: '问题拆解', icon: '🔬', color: '#8B5CF6' },
  thesis: { name: '思想骨架', icon: '🧬', color: '#F59E0B' },
  evidence: { name: '案例猎手', icon: '🎯', color: '#10B981' },
  writer: { name: '风格写手', icon: '🔥', color: '#EF4444' },
  philosopher: { name: '深度评审', icon: '🦉', color: '#7C3AED' },
  refiner: { name: '定稿打磨', icon: '✍️', color: '#EC4899' },
  adapter: { name: '平台适配', icon: '📱', color: '#F97316' },
  critic: { name: '终审打分', icon: '⚔️', color: '#06B6D4' },
};

const CONTENT_COLLAPSE_THRESHOLD = 200;

interface AgentMessageProps {
  agentId: string;
  type: 'status' | 'output' | 'error';
  content: string;
  latencyMs?: number;
}

export function AgentMessage({ agentId, type, content, latencyMs }: AgentMessageProps) {
  const meta = AGENT_META[agentId] ?? { name: agentId, icon: '🤖', color: '#6B7280' };
  const isLong = content.length > CONTENT_COLLAPSE_THRESHOLD;
  const [expanded, setExpanded] = useState(!isLong || type !== 'output');

  return (
    <div
      className="flex gap-3 py-2"
      style={{ borderLeftColor: meta.color }}
    >
      <div
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-base"
        style={{ backgroundColor: `${meta.color}15` }}
      >
        {meta.icon}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium" style={{ color: meta.color }}>
            {meta.name}
          </span>
          {latencyMs != null && (
            <span className="text-xs text-muted-foreground">
              {(latencyMs / 1000).toFixed(1)}s
            </span>
          )}
        </div>

        {type === 'status' && (
          <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
            <span
              className="inline-block h-2 w-2 animate-pulse rounded-full"
              style={{ backgroundColor: meta.color }}
            />
            {content}
          </div>
        )}

        {type === 'output' && (
          <div className="mt-1">
            <div
              className={cn(
                'overflow-hidden whitespace-pre-wrap rounded-md bg-muted/50 p-3 text-sm',
                !expanded && 'max-h-24'
              )}
            >
              {content}
            </div>
            {isLong && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="mt-1 text-xs text-muted-foreground hover:text-foreground"
              >
                {expanded ? '收起' : '展开全部'}
              </button>
            )}
          </div>
        )}

        {type === 'error' && (
          <div className="mt-1 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            {content}
          </div>
        )}
      </div>
    </div>
  );
}
