'use client';

import { useState } from 'react';
import { usePersonaStore } from '@/lib/store/persona';
import type { StyleTraits } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import { RotateCcw, Plus, X } from 'lucide-react';

const TRAIT_META: { key: keyof StyleTraits; label: string; levels: string[] }[] = [
  { key: 'depth', label: '思想深度', levels: ['浅显', '通俗', '有深度', '深刻', '哲学级'] },
  { key: 'provocation', label: '锐度', levels: ['温和', '有态度', '锐利', '犀利', '毒舌'] },
  { key: 'storytelling', label: '叙事感', levels: ['陈述', '有画面', '故事化', '沉浸式', '大师级'] },
  { key: 'humor', label: '幽默度', levels: ['严肃', '偶有调侃', '轻松', '有趣', '段子手'] },
  { key: 'formality', label: '正式程度', levels: ['口语', '随性', '半正式', '正式', '学术'] },
];

export default function PersonaPage() {
  const { persona, updatePersona, resetPersona } = usePersonaStore();

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">人设编辑器</h1>
          <p className="text-sm text-muted-foreground">定义你的创作者人设，AI 将以此为基础生成内容</p>
        </div>
        <Button variant="outline" size="sm" onClick={resetPersona}>
          <RotateCcw className="size-3.5" data-icon="inline-start" />
          恢复默认
        </Button>
      </div>

      {/* Name + Tagline */}
      <Card>
        <CardHeader>
          <CardTitle>基本信息</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="persona-name">名称</Label>
            <Input
              id="persona-name"
              value={persona.name}
              onChange={(e) => updatePersona({ name: e.target.value })}
              placeholder="你的创作者名称"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="persona-tagline">标语</Label>
            <Input
              id="persona-tagline"
              value={persona.tagline}
              onChange={(e) => updatePersona({ tagline: e.target.value })}
              placeholder="一句话描述你的定位"
            />
          </div>
        </CardContent>
      </Card>

      {/* Identity */}
      <Card>
        <CardHeader>
          <CardTitle>身份定义</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={persona.identity}
            onChange={(e) => updatePersona({ identity: e.target.value })}
            placeholder="描述你是谁、你的背景、你的视角..."
            rows={4}
          />
        </CardContent>
      </Card>

      {/* Beliefs */}
      <Card>
        <CardHeader>
          <CardTitle>核心信念</CardTitle>
        </CardHeader>
        <CardContent>
          <BeliefEditor
            beliefs={persona.beliefs}
            onChange={(beliefs) => updatePersona({ beliefs })}
          />
        </CardContent>
      </Card>

      {/* Style Traits */}
      <Card>
        <CardHeader>
          <CardTitle>风格参数</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {TRAIT_META.map(({ key, label, levels }) => (
            <TraitSlider
              key={key}
              label={label}
              levels={levels}
              value={persona.styleTraits[key]}
              onChange={(v) =>
                updatePersona({
                  styleTraits: { ...persona.styleTraits, [key]: v },
                })
              }
            />
          ))}
        </CardContent>
      </Card>

      {/* Vocabulary */}
      <Card>
        <CardHeader>
          <CardTitle>语言风格</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={persona.vocabulary}
            onChange={(e) => updatePersona({ vocabulary: e.target.value })}
            placeholder="描述你的用词习惯、语言偏好..."
            rows={3}
          />
        </CardContent>
      </Card>

      {/* Signature Phrases */}
      <Card>
        <CardHeader>
          <CardTitle>标志性表达</CardTitle>
        </CardHeader>
        <CardContent>
          <TagEditor
            tags={persona.signaturePhrases}
            onChange={(signaturePhrases) => updatePersona({ signaturePhrases })}
            placeholder="添加标志性短语..."
          />
        </CardContent>
      </Card>

      {/* Avoid Patterns */}
      <Card>
        <CardHeader>
          <CardTitle>避免模式</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={persona.avoidPatterns}
            onChange={(e) => updatePersona({ avoidPatterns: e.target.value })}
            placeholder="描述你不想出现的表达方式、词汇..."
            rows={3}
          />
        </CardContent>
      </Card>
    </div>
  );
}

/* ─── Trait Slider ─── */

function TraitSlider({
  label,
  levels,
  value,
  onChange,
}: {
  label: string;
  levels: string[];
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-sm">{label}</Label>
        <span className="text-xs font-medium text-primary">
          {levels[value - 1]} ({value})
        </span>
      </div>
      <Slider
        value={[value]}
        min={1}
        max={5}
        onValueChange={(v) => onChange(Array.isArray(v) ? v[0] : v)}
      />
      <div className="flex justify-between text-[10px] text-muted-foreground">
        {levels.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </div>
    </div>
  );
}

/* ─── Belief List Editor ─── */

function BeliefEditor({
  beliefs,
  onChange,
}: {
  beliefs: string[];
  onChange: (beliefs: string[]) => void;
}) {
  const [draft, setDraft] = useState('');

  const add = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onChange([...beliefs, trimmed]);
    setDraft('');
  };

  const remove = (index: number) => {
    onChange(beliefs.filter((_, i) => i !== index));
  };

  const update = (index: number, value: string) => {
    onChange(beliefs.map((b, i) => (i === index ? value : b)));
  };

  return (
    <div className="space-y-2">
      {beliefs.map((belief, i) => (
        <div key={i} className="flex items-start gap-2">
          <span className="mt-1.5 text-xs text-muted-foreground">{i + 1}.</span>
          <Input
            value={belief}
            onChange={(e) => update(i, e.target.value)}
            className="flex-1"
          />
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => remove(i)}
            className="mt-0.5 shrink-0"
          >
            <X className="size-3" />
          </Button>
        </div>
      ))}
      <div className="flex items-center gap-2">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="添加新信念..."
          className="flex-1"
        />
        <Button variant="outline" size="sm" onClick={add} disabled={!draft.trim()}>
          <Plus className="size-3.5" data-icon="inline-start" />
          添加
        </Button>
      </div>
    </div>
  );
}

/* ─── Tag Editor ─── */

function TagEditor({
  tags,
  onChange,
  placeholder,
}: {
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder: string;
}) {
  const [draft, setDraft] = useState('');

  const add = () => {
    const trimmed = draft.trim();
    if (!trimmed || tags.includes(trimmed)) return;
    onChange([...tags, trimmed]);
    setDraft('');
  };

  const remove = (index: number) => {
    onChange(tags.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {tags.map((tag, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground"
          >
            {tag}
            <button
              onClick={() => remove(i)}
              className="ml-0.5 rounded-full p-0.5 hover:bg-foreground/10"
            >
              <X className="size-2.5" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder={placeholder}
          className="flex-1"
        />
        <Button variant="outline" size="sm" onClick={add} disabled={!draft.trim()}>
          <Plus className="size-3.5" data-icon="inline-start" />
          添加
        </Button>
      </div>
    </div>
  );
}
