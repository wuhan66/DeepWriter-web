'use client';

import { useState } from 'react';
import { useEngineStore } from '@/lib/store/engine';
import { AGENT_ORDER } from '@/types';
import type { AgentConfig, ProviderConfig, ModelEntry } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { RotateCcw, Eye, EyeOff, ChevronDown, Plus, Pencil, Trash2, Check } from 'lucide-react';

export default function EnginePage() {
  const {
    agents, providers,
    updateAgent, resetAgent, resetAllAgents,
    updateProvider, addProvider, deleteProvider, resetAllProviders,
  } = useEngineStore();

  const [providerDialogOpen, setProviderDialogOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState<ProviderConfig | null>(null);

  const openProviderEditor = (provider: ProviderConfig) => {
    setEditingProvider({ ...provider, models: provider.models.map(m => ({ ...m })) });
    setProviderDialogOpen(true);
  };

  const createProvider = () => {
    const newProvider: ProviderConfig = {
      id: `custom-${Date.now()}`,
      name: '自定义 API',
      protocol: 'openai-compatible',
      baseUrl: 'https://',
      apiKey: '',
      models: [{ id: 'model-1', label: 'Model 1' }],
      isBuiltin: false,
    };
    addProvider(newProvider);
    openProviderEditor(newProvider);
  };

  const saveProvider = () => {
    if (!editingProvider) return;
    updateProvider(editingProvider.id, editingProvider);
    setProviderDialogOpen(false);
    setEditingProvider(null);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">引擎配置</h1>
          <p className="text-sm text-muted-foreground">管理 API 接口和 Agent 参数</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={resetAllProviders}>
            <RotateCcw className="size-3.5" data-icon="inline-start" />
            重置接口
          </Button>
          <Button variant="outline" size="sm" onClick={resetAllAgents}>
            <RotateCcw className="size-3.5" data-icon="inline-start" />
            重置 Agent
          </Button>
        </div>
      </div>

      {/* ─── Provider / API 配置 ─── */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">API 接口</h2>
          <Button size="sm" onClick={createProvider}>
            <Plus className="size-3.5" data-icon="inline-start" />
            添加接口
          </Button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {providers.map((provider) => (
            <ProviderCard
              key={provider.id}
              provider={provider}
              onEdit={() => openProviderEditor(provider)}
              onDelete={() => deleteProvider(provider.id)}
              onApiKeyChange={(key) => updateProvider(provider.id, { apiKey: key })}
            />
          ))}
        </div>
      </div>

      {/* ─── Agent 配置 ─── */}
      <div className="space-y-4">
        <h2 className="text-base font-semibold">Agent 配置</h2>
        {AGENT_ORDER.map((agentId) => {
          const agent = agents.find((a) => a.id === agentId);
          if (!agent) return null;
          return (
            <AgentCard
              key={agentId}
              agent={agent}
              providers={providers}
              onUpdate={(updates) => updateAgent(agentId, updates)}
              onReset={() => resetAgent(agentId)}
            />
          );
        })}
      </div>

      {/* ─── Provider Edit Dialog ─── */}
      <Dialog open={providerDialogOpen} onOpenChange={setProviderDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>编辑 API 接口</DialogTitle>
          </DialogHeader>
          {editingProvider && (
            <ProviderEditor
              provider={editingProvider}
              onChange={setEditingProvider}
            />
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setProviderDialogOpen(false)}>
              取消
            </Button>
            <Button size="sm" onClick={saveProvider}>
              保存
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ─── Provider Card ─── */

function ProviderCard({
  provider,
  onEdit,
  onDelete,
  onApiKeyChange,
}: {
  provider: ProviderConfig;
  onEdit: () => void;
  onDelete: () => void;
  onApiKeyChange: (key: string) => void;
}) {
  const [showKey, setShowKey] = useState(false);
  const hasKey = provider.apiKey.length > 0;

  return (
    <Card size="sm">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm">
          <span
            className={cn(
              'inline-block h-2 w-2 rounded-full',
              hasKey ? 'bg-green-500' : 'bg-muted-foreground/30'
            )}
          />
          {provider.name}
          <span className="text-[10px] font-normal text-muted-foreground">
            {provider.protocol === 'anthropic' ? 'Anthropic' : 'OpenAI 兼容'}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-center gap-1.5">
          <Input
            type={showKey ? 'text' : 'password'}
            value={provider.apiKey}
            onChange={(e) => onApiKeyChange(e.target.value)}
            placeholder="填写 API Key..."
            className="flex-1 font-mono text-xs h-8"
          />
          <Button
            variant="ghost"
            size="icon"
            className="size-8 shrink-0"
            onClick={() => setShowKey(!showKey)}
          >
            {showKey ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
          </Button>
        </div>

        <div className="text-[10px] text-muted-foreground truncate" title={provider.baseUrl}>
          {provider.baseUrl}
        </div>

        <div className="text-[10px] text-muted-foreground">
          模型：{provider.models.map(m => m.label).join('、')}
        </div>

        <div className="flex gap-1 pt-1">
          <Button variant="ghost" size="xs" onClick={onEdit}>
            <Pencil className="size-3" data-icon="inline-start" />
            编辑
          </Button>
          {!provider.isBuiltin && (
            <Button
              variant="ghost"
              size="xs"
              onClick={onDelete}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="size-3" data-icon="inline-start" />
              删除
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

/* ─── Provider Editor ─── */

function ProviderEditor({
  provider,
  onChange,
}: {
  provider: ProviderConfig;
  onChange: (p: ProviderConfig) => void;
}) {
  const update = (updates: Partial<ProviderConfig>) => onChange({ ...provider, ...updates });

  const updateModel = (index: number, updates: Partial<ModelEntry>) => {
    const models = [...provider.models];
    models[index] = { ...models[index], ...updates };
    update({ models });
  };

  const addModel = () => {
    update({ models: [...provider.models, { id: '', label: '' }] });
  };

  const removeModel = (index: number) => {
    update({ models: provider.models.filter((_, i) => i !== index) });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label>接口名称</Label>
        <Input
          value={provider.name}
          onChange={(e) => update({ name: e.target.value })}
        />
      </div>

      <div className="space-y-1.5">
        <Label>协议类型</Label>
        <Select
          value={provider.protocol}
          onValueChange={(v) => v && update({ protocol: v as ProviderConfig['protocol'] })}
        >
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="openai-compatible">OpenAI 兼容</SelectItem>
            <SelectItem value="anthropic">Anthropic</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label>Base URL</Label>
        <Input
          value={provider.baseUrl}
          onChange={(e) => update({ baseUrl: e.target.value })}
          placeholder="https://api.example.com/v1"
          className="font-mono text-xs"
        />
        <p className="text-[10px] text-muted-foreground">
          {provider.protocol === 'anthropic'
            ? '会请求 {baseUrl}/v1/messages'
            : '会请求 {baseUrl}/chat/completions'}
        </p>
      </div>

      <div className="space-y-1.5">
        <Label>API Key</Label>
        <Input
          value={provider.apiKey}
          onChange={(e) => update({ apiKey: e.target.value })}
          placeholder="sk-..."
          className="font-mono text-xs"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>模型列表</Label>
          <Button size="xs" variant="ghost" onClick={addModel}>
            <Plus className="size-3" data-icon="inline-start" />
            添加模型
          </Button>
        </div>
        {provider.models.map((model, i) => (
          <div key={i} className="flex items-center gap-2">
            <Input
              value={model.id}
              onChange={(e) => updateModel(i, { id: e.target.value })}
              placeholder="模型 ID (如 gpt-4o)"
              className="flex-1 font-mono text-xs h-8"
            />
            <Input
              value={model.label}
              onChange={(e) => updateModel(i, { label: e.target.value })}
              placeholder="显示名称"
              className="flex-1 text-xs h-8"
            />
            <Button
              variant="ghost"
              size="icon"
              className="size-8 shrink-0 text-destructive hover:text-destructive"
              onClick={() => removeModel(i)}
            >
              <Trash2 className="size-3" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Agent Card ─── */

function AgentCard({
  agent,
  providers,
  onUpdate,
  onReset,
}: {
  agent: AgentConfig;
  providers: ProviderConfig[];
  onUpdate: (updates: Partial<AgentConfig>) => void;
  onReset: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  const currentProvider = providers.find(p => p.id === agent.providerId);
  const availableModels = currentProvider?.models ?? [];

  const handleProviderChange = (pid: string) => {
    const newProvider = providers.find(p => p.id === pid);
    const firstModel = newProvider?.models[0]?.id ?? '';
    onUpdate({ providerId: pid, model: firstModel });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span>{agent.icon}</span>
          <span>{agent.name}</span>
          <span className="text-xs font-normal text-muted-foreground">
            {agent.role}
          </span>
        </CardTitle>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Label className="text-xs text-muted-foreground">启用</Label>
            <Switch
              checked={agent.enabled}
              onCheckedChange={(checked: boolean) => onUpdate({ enabled: checked })}
              size="sm"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Provider + Model + Temperature */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label className="text-xs">接口</Label>
            <Select
              value={agent.providerId}
              onValueChange={(v) => v && handleProviderChange(v)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {providers.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    <span className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          'inline-block h-1.5 w-1.5 rounded-full',
                          p.apiKey ? 'bg-green-500' : 'bg-muted-foreground/30'
                        )}
                      />
                      {p.name}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">模型</Label>
            <Select
              value={agent.model}
              onValueChange={(v) => v && onUpdate({ model: v })}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {availableModels.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs">Temperature</Label>
              <span className="text-xs font-medium text-primary">
                {agent.temperature.toFixed(1)}
              </span>
            </div>
            <Slider
              value={[agent.temperature * 10]}
              min={0}
              max={10}
              onValueChange={(v) =>
                onUpdate({ temperature: Math.round(Array.isArray(v) ? v[0] : v) / 10 })
              }
            />
          </div>
        </div>

        {/* Expandable prompts */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronDown
            className={cn(
              'size-3.5 transition-transform',
              expanded && 'rotate-180'
            )}
          />
          {expanded ? '收起提示词' : '展开提示词'}
        </button>

        {expanded && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs">System Prompt</Label>
              <Textarea
                value={agent.systemPrompt}
                onChange={(e) => onUpdate({ systemPrompt: e.target.value })}
                rows={8}
                className="font-mono text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">User Prompt Template</Label>
              <Textarea
                value={agent.userPromptTemplate}
                onChange={(e) => onUpdate({ userPromptTemplate: e.target.value })}
                rows={8}
                className="font-mono text-xs"
              />
            </div>
          </div>
        )}

        {/* Reset button */}
        <div className="flex justify-end">
          <Button variant="ghost" size="xs" onClick={onReset}>
            <RotateCcw className="size-3" data-icon="inline-start" />
            恢复默认
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
