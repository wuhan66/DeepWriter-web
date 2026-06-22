'use client';

import { useEffect, useRef } from 'react';
import { usePipelineStore } from '@/lib/store/pipeline';
import { AgentMessage } from './AgentMessage';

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

export function AgentLog() {
  const agentLog = usePipelineStore((s) => s.agentLog);
  const currentAgentId = usePipelineStore((s) => s.currentAgentId);
  const status = usePipelineStore((s) => s.status);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [agentLog.length, currentAgentId]);

  if (status === 'idle' && agentLog.length === 0) return null;

  const currentMeta = currentAgentId
    ? AGENT_META[currentAgentId] ?? { name: currentAgentId, icon: '🤖', color: '#6B7280' }
    : null;

  return (
    <div className="space-y-1">
      <h3 className="text-sm font-medium text-muted-foreground">Agent 工作日志</h3>
      <div className="max-h-[480px] overflow-y-auto rounded-lg border bg-card p-4">
        <div className="divide-y divide-border/50">
          {agentLog.map((entry, i) => (
            <AgentMessage
              key={`${entry.agentId}-${entry.timestamp}-${i}`}
              agentId={entry.agentId}
              type={entry.type}
              content={entry.content}
              latencyMs={entry.latencyMs}
            />
          ))}
        </div>

        {status === 'running' && currentMeta && (
          <div className="flex items-center gap-2 pt-3 text-sm text-muted-foreground">
            <span
              className="inline-block h-2 w-2 animate-pulse rounded-full"
              style={{ backgroundColor: currentMeta.color }}
            />
            {currentMeta.icon} {currentMeta.name} 正在思考...
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
