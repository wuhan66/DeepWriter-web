'use client';

import { useState } from 'react';
import { usePipelineStore } from '@/lib/store/pipeline';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

function ScoreBar({ label, score, max = 10 }: { label: string; score: number; max?: number }) {
  const pct = Math.min(100, Math.max(0, (score / max) * 100));
  const color =
    pct >= 70 ? 'bg-green-500' : pct >= 40 ? 'bg-yellow-500' : 'bg-red-500';

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">{score}/{max}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn('h-full rounded-full transition-all', color)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function FinalOutput() {
  const finalDraft = usePipelineStore((s) => s.finalDraft);
  const reset = usePipelineStore((s) => s.reset);
  const [copied, setCopied] = useState(false);

  if (!finalDraft) return null;

  const { title, body, hashtags, critiqueSummary, spreadScore, aiSmellScore, fixList, highlights } =
    finalDraft;

  const handleCopy = async () => {
    const text = [
      title,
      '',
      body,
      '',
      hashtags.map((t) => `#${t}`).join(' '),
    ].join('\n');

    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">生成结果</h3>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleCopy}>
            {copied ? '已复制' : '复制全文'}
          </Button>
          <Button variant="secondary" size="sm" onClick={reset}>
            重新生成
          </Button>
        </div>
      </div>

      {/* Main content card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{title || '无标题'}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="whitespace-pre-wrap text-sm leading-relaxed">{body}</div>

          {hashtags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {hashtags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  #{tag}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Scores & critique */}
      <Card>
        <CardHeader>
          <CardTitle>评审评分</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <ScoreBar label="传播力" score={spreadScore} max={100} />
            <ScoreBar label="AI 味（越低越好）" score={aiSmellScore} max={10} />
          </div>

          {critiqueSummary && (
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">评审总结</p>
              <p className="text-sm leading-relaxed">{critiqueSummary}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Fix list & highlights */}
      {(fixList.length > 0 || highlights.length > 0) && (
        <div className="grid gap-4 sm:grid-cols-2">
          {fixList.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>待修改</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1.5 text-sm">
                  {fixList.map((item, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="shrink-0 text-destructive">-</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {highlights.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>亮点</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1.5 text-sm">
                  {highlights.map((item, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="shrink-0 text-green-500">+</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
