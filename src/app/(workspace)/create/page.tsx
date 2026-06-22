'use client';

import { usePipelineStore } from '@/lib/store/pipeline';
import { usePersonaStore } from '@/lib/store/persona';
import { useStylesStore } from '@/lib/store/styles';
import { useEngineStore } from '@/lib/store/engine';
import { runPipeline } from '@/lib/agents/orchestrator';
import { TopicInput } from '@/components/create/TopicInput';
import { PlatformPicker } from '@/components/create/PlatformPicker';
import { AgentLog } from '@/components/create/AgentLog';
import { FinalOutput } from '@/components/create/FinalOutput';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  CONTENT_TYPE_LABELS,
  CONTENT_TYPE_DESC,
  WORD_COUNT_OPTIONS,
} from '@/types';
import type { ContentType } from '@/types';
import { cn } from '@/lib/utils';

export default function CreatePage() {
  const topic = usePipelineStore((s) => s.topic);
  const existingDraft = usePipelineStore((s) => s.existingDraft);
  const referenceContent = usePipelineStore((s) => s.referenceContent);
  const platform = usePipelineStore((s) => s.platform);
  const contentType = usePipelineStore((s) => s.contentType);
  const wordCountRange = usePipelineStore((s) => s.wordCountRange);
  const setContentType = usePipelineStore((s) => s.setContentType);
  const setWordCountRange = usePipelineStore((s) => s.setWordCountRange);
  const status = usePipelineStore((s) => s.status);
  const error = usePipelineStore((s) => s.error);
  const startPipeline = usePipelineStore((s) => s.startPipeline);
  const pushLog = usePipelineStore((s) => s.pushLog);
  const setCurrentAgent = usePipelineStore((s) => s.setCurrentAgent);
  const finishPipeline = usePipelineStore((s) => s.finishPipeline);
  const failPipeline = usePipelineStore((s) => s.failPipeline);

  const persona = usePersonaStore((s) => s.persona);

  const styles = useStylesStore((s) => s.styles);
  const selectedStyleId = useStylesStore((s) => s.selectedStyleId);
  const selectedStyle = selectedStyleId
    ? styles.find((s) => s.id === selectedStyleId) ?? null
    : null;

  const agents = useEngineStore((s) => s.agents);
  const providers = useEngineStore((s) => s.providers);

  const canStart = topic.trim().length > 0 && status !== 'running';

  const handleStart = async () => {
    if (!canStart) return;

    startPipeline();

    try {
      const draft = await runPipeline(
        {
          topic: topic.trim(),
          existingDraft: existingDraft.trim() || undefined,
          referenceContent: referenceContent.trim() || undefined,
          platform,
          contentType,
          wordCountRange,
        },
        agents,
        providers,
        persona,
        selectedStyle,
        {
          onLog: pushLog,
          onAgentStart: setCurrentAgent,
        }
      );
      finishPipeline(draft);
    } catch (err) {
      failPipeline(err instanceof Error ? err.message : '生成失败');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">创作台</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          输入主题，选择平台，8 个 AI 智能体协作帮你写出爆款内容
        </p>
      </div>

      {/* Topic input */}
      <TopicInput />

      {/* Content type picker */}
      <div className="space-y-2">
        <Label>内容类型</Label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {(Object.keys(CONTENT_TYPE_LABELS) as ContentType[]).map((type) => (
            <button
              key={type}
              onClick={() => setContentType(type)}
              className={cn(
                'rounded-lg border p-3 text-left transition-all hover:ring-2 hover:ring-primary/30',
                contentType === type
                  ? 'border-primary bg-primary/5 ring-2 ring-primary'
                  : 'border-border'
              )}
            >
              <div className="text-sm font-medium">{CONTENT_TYPE_LABELS[type]}</div>
              <div className="mt-0.5 text-xs text-muted-foreground line-clamp-2">
                {CONTENT_TYPE_DESC[type]}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Word count selector */}
      <div className="space-y-2">
        <Label>目标字数</Label>
        <div className="flex flex-wrap gap-2">
          {WORD_COUNT_OPTIONS.map((option) => (
            <button
              key={option.id}
              onClick={() => setWordCountRange(option)}
              className={cn(
                'rounded-full border px-4 py-1.5 text-sm transition-all hover:ring-2 hover:ring-primary/30',
                wordCountRange.id === option.id
                  ? 'border-primary bg-primary/5 font-medium text-primary ring-2 ring-primary'
                  : 'border-border text-muted-foreground'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Platform picker */}
      <div className="space-y-2">
        <Label>目标平台</Label>
        <PlatformPicker />
      </div>

      {/* Start button */}
      <div className="flex items-center gap-4">
        <Button
          size="lg"
          onClick={handleStart}
          disabled={!canStart}
          className="px-8"
        >
          {status === 'running' ? '生成中...' : '开始生成'}
        </Button>

        {status === 'running' && (
          <span className="text-sm text-muted-foreground animate-pulse">
            8 个 Agent 正在协作，请稍候...
          </span>
        )}
      </div>

      {/* Error message */}
      {status === 'error' && error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Agent log */}
      <AgentLog />

      {/* Final output */}
      <FinalOutput />
    </div>
  );
}
