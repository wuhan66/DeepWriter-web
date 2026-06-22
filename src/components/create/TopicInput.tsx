'use client';

import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { usePipelineStore } from '@/lib/store/pipeline';

export function TopicInput() {
  const [showDraft, setShowDraft] = useState(false);
  const [showReference, setShowReference] = useState(false);

  const topic = usePipelineStore((s) => s.topic);
  const existingDraft = usePipelineStore((s) => s.existingDraft);
  const referenceContent = usePipelineStore((s) => s.referenceContent);
  const setTopic = usePipelineStore((s) => s.setTopic);
  const setExistingDraft = usePipelineStore((s) => s.setExistingDraft);
  const setReferenceContent = usePipelineStore((s) => s.setReferenceContent);
  const status = usePipelineStore((s) => s.status);

  const disabled = status === 'running';

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="topic">
          主题 / 选题 <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="topic"
          placeholder="输入你想写的主题，比如：为什么大部分人高估了 AI 的短期影响，低估了长期影响"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          disabled={disabled}
          className="min-h-24"
        />
      </div>

      <div className="flex gap-2">
        <Button
          variant={showDraft ? 'secondary' : 'outline'}
          size="sm"
          onClick={() => setShowDraft(!showDraft)}
          disabled={disabled}
        >
          {showDraft ? '收起已有草稿' : '+ 已有草稿'}
        </Button>
        <Button
          variant={showReference ? 'secondary' : 'outline'}
          size="sm"
          onClick={() => setShowReference(!showReference)}
          disabled={disabled}
        >
          {showReference ? '收起参考内容' : '+ 参考内容'}
        </Button>
      </div>

      {showDraft && (
        <div className="space-y-2">
          <Label htmlFor="existing-draft">已有草稿（可选）</Label>
          <Textarea
            id="existing-draft"
            placeholder="粘贴你已经写好的初稿，AI 会在此基础上优化"
            value={existingDraft}
            onChange={(e) => setExistingDraft(e.target.value)}
            disabled={disabled}
            className="min-h-20"
          />
        </div>
      )}

      {showReference && (
        <div className="space-y-2">
          <Label htmlFor="reference-content">参考内容（可选）</Label>
          <Textarea
            id="reference-content"
            placeholder="粘贴你想参考的爆款文案、文章片段等"
            value={referenceContent}
            onChange={(e) => setReferenceContent(e.target.value)}
            disabled={disabled}
            className="min-h-20"
          />
        </div>
      )}
    </div>
  );
}
