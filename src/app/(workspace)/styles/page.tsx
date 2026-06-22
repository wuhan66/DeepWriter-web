'use client';

import { useState } from 'react';
import { useStylesStore } from '@/lib/store/styles';
import type { Style, StyleTraits } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const TRAIT_META: { key: keyof StyleTraits; label: string; levels: string[] }[] = [
  { key: 'depth', label: '思想深度', levels: ['浅显', '通俗', '有深度', '深刻', '哲学级'] },
  { key: 'provocation', label: '锐度', levels: ['温和', '有态度', '锐利', '犀利', '毒舌'] },
  { key: 'storytelling', label: '叙事感', levels: ['陈述', '有画面', '故事化', '沉浸式', '大师级'] },
  { key: 'humor', label: '幽默度', levels: ['严肃', '偶有调侃', '轻松', '有趣', '段子手'] },
  { key: 'formality', label: '正式程度', levels: ['口语', '随性', '半正式', '正式', '学术'] },
];

const DEFAULT_TRAITS: StyleTraits = {
  depth: 3,
  provocation: 3,
  storytelling: 3,
  humor: 3,
  formality: 3,
};

export default function StylesPage() {
  const { styles, selectedStyleId, addStyle, updateStyle, deleteStyle, selectStyle } =
    useStylesStore();
  const [editingStyle, setEditingStyle] = useState<Style | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const openEditor = (style: Style) => {
    setEditingStyle({ ...style });
    setDialogOpen(true);
  };

  const createNew = () => {
    const newStyle: Style = {
      id: `custom-${Date.now()}`,
      name: '新风格',
      description: '',
      traits: { ...DEFAULT_TRAITS },
      sample: '',
      referenceTexts: [],
      isBuiltin: false,
    };
    addStyle(newStyle);
    openEditor(newStyle);
  };

  const saveEdit = () => {
    if (!editingStyle) return;
    updateStyle(editingStyle.id, editingStyle);
    setDialogOpen(false);
    setEditingStyle(null);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">风格库</h1>
          <p className="text-sm text-muted-foreground">选择或自定义写作风格</p>
        </div>
        <Button size="sm" onClick={createNew}>
          <Plus className="size-3.5" data-icon="inline-start" />
          新建风格
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {styles.map((style) => (
          <Card
            key={style.id}
            size="sm"
            className={cn(
              'cursor-pointer transition-all hover:ring-2 hover:ring-primary/30',
              selectedStyleId === style.id && 'ring-2 ring-primary'
            )}
            onClick={() => selectStyle(style.id === selectedStyleId ? null : style.id)}
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {style.name}
                {style.isBuiltin && (
                  <Badge variant="secondary" className="text-[10px]">
                    内置
                  </Badge>
                )}
              </CardTitle>
              <CardDescription>{style.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Trait bars */}
              <div className="flex gap-3">
                {TRAIT_META.map(({ key, label }) => (
                  <div key={key} className="flex-1 space-y-0.5">
                    <div className="text-[10px] text-muted-foreground">{label}</div>
                    <div className="flex gap-px">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <div
                          key={n}
                          className={cn(
                            'h-1 flex-1 rounded-full',
                            n <= style.traits[key] ? 'bg-primary' : 'bg-muted'
                          )}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Sample text */}
              {style.sample && (
                <p className="line-clamp-2 text-xs text-muted-foreground italic">
                  &ldquo;{style.sample}&rdquo;
                </p>
              )}

              {/* Actions */}
              <div
                className="flex gap-1 pt-1"
                onClick={(e) => e.stopPropagation()}
              >
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => openEditor(style)}
                >
                  <Pencil className="size-3" data-icon="inline-start" />
                  编辑
                </Button>
                {!style.isBuiltin && (
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => deleteStyle(style.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="size-3" data-icon="inline-start" />
                    删除
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingStyle?.isBuiltin ? '查看风格' : '编辑风格'}
            </DialogTitle>
          </DialogHeader>
          {editingStyle && (
            <StyleEditor
              style={editingStyle}
              onChange={setEditingStyle}
              readOnly={editingStyle.isBuiltin}
            />
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            {!editingStyle?.isBuiltin && (
              <Button size="sm" onClick={saveEdit}>
                保存
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ─── Style Editor Form ─── */

function StyleEditor({
  style,
  onChange,
  readOnly,
}: {
  style: Style;
  onChange: (s: Style) => void;
  readOnly: boolean;
}) {
  const update = (updates: Partial<Style>) => onChange({ ...style, ...updates });

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label>名称</Label>
        <Input
          value={style.name}
          onChange={(e) => update({ name: e.target.value })}
          disabled={readOnly}
        />
      </div>

      <div className="space-y-1.5">
        <Label>描述</Label>
        <Input
          value={style.description}
          onChange={(e) => update({ description: e.target.value })}
          disabled={readOnly}
        />
      </div>

      <div className="space-y-3">
        <Label>风格参数</Label>
        {TRAIT_META.map(({ key, label, levels }) => (
          <div key={key} className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{label}</span>
              <span className="text-xs font-medium text-primary">
                {levels[style.traits[key] - 1]} ({style.traits[key]})
              </span>
            </div>
            <Slider
              value={[style.traits[key]]}
              min={1}
              max={5}
              disabled={readOnly}
              onValueChange={(v) =>
                update({ traits: { ...style.traits, [key]: Array.isArray(v) ? v[0] : v } })
              }
            />
          </div>
        ))}
      </div>

      <div className="space-y-1.5">
        <Label>示例文本</Label>
        <Textarea
          value={style.sample}
          onChange={(e) => update({ sample: e.target.value })}
          disabled={readOnly}
          rows={4}
          placeholder="展示这种风格的一段示例文字..."
        />
      </div>

      <div className="space-y-1.5">
        <Label>参考文本（每行一条）</Label>
        <Textarea
          value={(style.referenceTexts ?? []).join('\n')}
          onChange={(e) =>
            update({
              referenceTexts: e.target.value
                .split('\n')
                .filter((t) => t.trim()),
            })
          }
          disabled={readOnly}
          rows={4}
          placeholder="粘贴你喜欢的文本片段作为风格参考，每行一条..."
        />
      </div>
    </div>
  );
}
