'use client';

import { useState } from 'react';
import { useEngineStore } from '@/lib/store/engine';
import { PLATFORM_LABELS } from '@/types';
import type { PlatformId } from '@/types';
import { fillTemplate } from '@/lib/utils/fill-template';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Radar, Loader2, AlertCircle } from 'lucide-react';

const PLATFORMS = Object.entries(PLATFORM_LABELS) as [PlatformId, string][];

export default function TrendsPage() {
  const { providers, trendSystemPrompt, trendUserTemplate, trendTemperature, trendModel } =
    useEngineStore();
  const anthropicProvider = providers.find(p => p.id === 'anthropic');

  const [platform, setPlatform] = useState<PlatformId>('xiaohongshu');
  const [direction, setDirection] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  const scan = async () => {
    if (!anthropicProvider?.apiKey) {
      setError('趋势雷达需要 Anthropic API Key（其他接口不支持联网搜索）。请在"引擎配置"中设置。');
      return;
    }

    setLoading(true);
    setError('');
    setResult('');

    const userPrompt = fillTemplate(trendUserTemplate, {
      platform: PLATFORM_LABELS[platform],
      direction: direction || 'AI 应用、科技创业、内容创作',
    });

    try {
      const res = await fetch('/api/trends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey: anthropicProvider!.apiKey,
          system: trendSystemPrompt,
          user: userPrompt,
          temperature: trendTemperature,
          model: trendModel,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `请求失败 (${res.status})`);
      }
      setResult(data.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : '未知错误');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-xl font-semibold">趋势雷达</h1>
        <p className="text-sm text-muted-foreground">
          扫描社交媒体热点趋势，发现内容创作机会
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>扫描设置</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Platform Picker */}
          <div className="space-y-1.5">
            <Label>目标平台</Label>
            <div className="flex flex-wrap gap-2">
              {PLATFORMS.map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setPlatform(id)}
                  className={cn(
                    'rounded-lg border px-3 py-1.5 text-sm transition-colors',
                    platform === id
                      ? 'border-primary bg-primary/10 text-primary font-medium'
                      : 'border-border bg-background text-muted-foreground hover:bg-muted'
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Direction */}
          <div className="space-y-1.5">
            <Label>关注方向</Label>
            <Textarea
              value={direction}
              onChange={(e) => setDirection(e.target.value)}
              placeholder="AI 应用、科技创业、内容创作..."
              rows={2}
            />
          </div>

          {/* Scan Button */}
          <Button onClick={scan} disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" data-icon="inline-start" />
                正在扫描...
              </>
            ) : (
              <>
                <Radar className="size-4" data-icon="inline-start" />
                扫描趋势
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Error */}
      {error && (
        <Card className="border-destructive/50">
          <CardContent className="flex items-start gap-2 pt-4 text-destructive">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <p className="text-sm">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Result */}
      {result && (
        <Card>
          <CardHeader>
            <CardTitle>扫描结果</CardTitle>
          </CardHeader>
          <CardContent>
            <TrendResult text={result} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}

/* ─── Trend Result Renderer ─── */

function TrendResult({ text }: { text: string }) {
  // Simple markdown-like rendering: headings, bold, bullet points, emojis
  const lines = text.split('\n');

  return (
    <div className="prose prose-sm max-w-none dark:prose-invert space-y-1">
      {lines.map((line, i) => {
        const trimmed = line.trim();

        if (!trimmed) return <div key={i} className="h-2" />;

        // H3
        if (trimmed.startsWith('### ')) {
          return (
            <h3 key={i} className="mt-4 mb-1 text-base font-semibold">
              {trimmed.slice(4)}
            </h3>
          );
        }

        // H2
        if (trimmed.startsWith('## ')) {
          return (
            <h2 key={i} className="mt-5 mb-1 text-lg font-semibold">
              {trimmed.slice(3)}
            </h2>
          );
        }

        // Bullet
        if (trimmed.startsWith('- ')) {
          return (
            <div key={i} className="flex gap-2 pl-2">
              <span className="mt-1 text-muted-foreground">-</span>
              <span>{renderInline(trimmed.slice(2))}</span>
            </div>
          );
        }

        // Regular paragraph
        return (
          <p key={i} className="leading-relaxed">
            {renderInline(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

function renderInline(text: string) {
  // Simple bold rendering
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}
