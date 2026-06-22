// ─── Protocol & Provider ───

export type ProtocolType = 'anthropic' | 'openai-compatible';

export interface ModelEntry {
  id: string;
  label: string;
}

export interface ProviderConfig {
  id: string;
  name: string;
  protocol: ProtocolType;
  baseUrl: string;
  apiKey: string;
  models: ModelEntry[];
  isBuiltin: boolean;
}

export const DEFAULT_PROVIDERS: ProviderConfig[] = [
  {
    id: 'anthropic',
    name: 'Anthropic',
    protocol: 'anthropic',
    baseUrl: 'https://api.anthropic.com',
    apiKey: '',
    models: [
      { id: 'claude-sonnet-4-6', label: 'Claude Sonnet 4.6' },
      { id: 'claude-opus-4-6', label: 'Claude Opus 4.6' },
      { id: 'claude-haiku-4-5-20251001', label: 'Claude Haiku 4.5' },
    ],
    isBuiltin: true,
  },
  {
    id: 'openai',
    name: 'OpenAI',
    protocol: 'openai-compatible',
    baseUrl: 'https://api.openai.com/v1',
    apiKey: '',
    models: [
      { id: 'gpt-4o', label: 'GPT-4o' },
      { id: 'gpt-4o-mini', label: 'GPT-4o Mini' },
      { id: 'o3-mini', label: 'o3-mini' },
    ],
    isBuiltin: true,
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    protocol: 'openai-compatible',
    baseUrl: 'https://api.deepseek.com/v1',
    apiKey: '',
    models: [
      { id: 'deepseek-chat', label: 'DeepSeek V3' },
      { id: 'deepseek-reasoner', label: 'DeepSeek R1' },
    ],
    isBuiltin: true,
  },
  {
    id: 'moonshot',
    name: 'Moonshot (Kimi)',
    protocol: 'openai-compatible',
    baseUrl: 'https://api.moonshot.cn/v1',
    apiKey: '',
    models: [
      { id: 'moonshot-v1-auto', label: 'Moonshot V1 Auto' },
      { id: 'moonshot-v1-32k', label: 'Moonshot V1 32K' },
      { id: 'moonshot-v1-128k', label: 'Moonshot V1 128K' },
    ],
    isBuiltin: true,
  },
  {
    id: 'qwen',
    name: '通义千问 (Qwen)',
    protocol: 'openai-compatible',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    apiKey: '',
    models: [
      { id: 'qwen-plus', label: 'Qwen Plus' },
      { id: 'qwen-turbo', label: 'Qwen Turbo' },
      { id: 'qwen-max', label: 'Qwen Max' },
    ],
    isBuiltin: true,
  },
  {
    id: 'zhipu',
    name: '智谱 (GLM)',
    protocol: 'openai-compatible',
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    apiKey: '',
    models: [
      { id: 'glm-4-plus', label: 'GLM-4 Plus' },
      { id: 'glm-4-flash', label: 'GLM-4 Flash' },
      { id: 'glm-4-long', label: 'GLM-4 Long' },
    ],
    isBuiltin: true,
  },
  {
    id: 'siliconflow',
    name: '硅基流动 (SiliconFlow)',
    protocol: 'openai-compatible',
    baseUrl: 'https://api.siliconflow.cn/v1',
    apiKey: '',
    models: [
      { id: 'Qwen/Qwen3-235B-A22B', label: 'Qwen3 235B' },
      { id: 'deepseek-ai/DeepSeek-V3', label: 'DeepSeek V3' },
      { id: 'deepseek-ai/DeepSeek-R1', label: 'DeepSeek R1' },
    ],
    isBuiltin: true,
  },
  {
    id: 'groq',
    name: 'Groq',
    protocol: 'openai-compatible',
    baseUrl: 'https://api.groq.com/openai/v1',
    apiKey: '',
    models: [
      { id: 'llama-3.3-70b-versatile', label: 'Llama 3.3 70B' },
      { id: 'llama-3.1-8b-instant', label: 'Llama 3.1 8B' },
      { id: 'mixtral-8x7b-32768', label: 'Mixtral 8x7B' },
    ],
    isBuiltin: true,
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    protocol: 'openai-compatible',
    baseUrl: 'https://openrouter.ai/api/v1',
    apiKey: '',
    models: [
      { id: 'anthropic/claude-sonnet-4', label: 'Claude Sonnet 4' },
      { id: 'openai/gpt-4o', label: 'GPT-4o' },
      { id: 'google/gemini-2.5-pro-preview', label: 'Gemini 2.5 Pro' },
    ],
    isBuiltin: true,
  },
];

// ─── Platform ───

export type PlatformId = 'xiaohongshu' | 'douyin' | 'wechat' | 'weibo' | 'zhihu' | 'twitter';

export const PLATFORM_LABELS: Record<PlatformId, string> = {
  xiaohongshu: '小红书',
  douyin: '抖音',
  wechat: '公众号',
  weibo: '微博',
  zhihu: '知乎',
  twitter: 'X / Twitter',
};

// ─── Persona ───

export interface StyleTraits {
  depth: number;
  provocation: number;
  storytelling: number;
  humor: number;
  formality: number;
}

export interface Persona {
  id: string;
  name: string;
  tagline: string;
  identity: string;
  beliefs: string[];
  styleTraits: StyleTraits;
  vocabulary: string;
  signaturePhrases: string[];
  avoidPatterns: string;
  createdAt: number;
  updatedAt: number;
}

// ─── Style ───

export interface Style {
  id: string;
  name: string;
  description: string;
  traits: StyleTraits;
  sample: string;
  referenceTexts?: string[];
  isBuiltin: boolean;
}

// ─── Content Type & Word Count ───

export type ContentType =
  | 'thought-piece'
  | 'hot-take'
  | 'story'
  | 'tutorial'
  | 'thread';

export const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  'thought-piece': '深度思考',
  'hot-take': '锐评快刀',
  'story': '故事叙事',
  'tutorial': '方法论',
  'thread': '推文串',
};

export const CONTENT_TYPE_DESC: Record<ContentType, string> = {
  'thought-piece': '有哲学深度、认知升级型的长内容',
  'hot-take': '观点锋利、短平快、适合截图传播',
  'story': '以个人经历或案例驱动的叙事',
  'tutorial': '拆解方法、可操作的干货',
  'thread': '多条短内容组成的连续叙事',
};

export interface WordCountRange {
  id: string;
  label: string;
  min: number;
  max: number;
}

export const WORD_COUNT_OPTIONS: WordCountRange[] = [
  { id: 'short', label: '短篇 (200-500字)', min: 200, max: 500 },
  { id: 'medium', label: '中篇 (500-1000字)', min: 500, max: 1000 },
  { id: 'long', label: '长篇 (1000-2000字)', min: 1000, max: 2000 },
  { id: 'epic', label: '深度长文 (2000字+)', min: 2000, max: 4000 },
];

// ─── Agent ───

export type AgentId =
  | 'decomposer'
  | 'thesis'
  | 'evidence'
  | 'writer'
  | 'philosopher'
  | 'refiner'
  | 'adapter'
  | 'critic';

export const AGENT_ORDER: AgentId[] = [
  'decomposer', 'thesis', 'evidence', 'writer',
  'philosopher', 'refiner', 'adapter', 'critic',
];

export interface AgentConfig {
  id: AgentId;
  name: string;
  icon: string;
  color: string;
  role: string;
  enabled: boolean;
  temperature: number;
  systemPrompt: string;
  userPromptTemplate: string;
  providerId: string;
  model: string;
}

// ─── Creation Task ───

export interface CreationTask {
  id: string;
  topic: string;
  existingDraft?: string;
  referenceContent?: string;
  platform: PlatformId;
  selectedStyleId?: string;
  status: 'idle' | 'running' | 'done' | 'error';
  agentLog: AgentLogEntry[];
  finalDraft?: FinalDraft;
  createdAt: number;
}

export interface AgentLogEntry {
  agentId: string;
  type: 'status' | 'output' | 'error';
  content: string;
  timestamp: number;
  tokenCount?: number;
  latencyMs?: number;
}

export interface FinalDraft {
  title: string;
  body: string;
  hashtags: string[];
  critiqueSummary: string;
  spreadScore: number;
  aiSmellScore: number;
  fixList: string[];
  highlights: string[];
}

// ─── Trend ───

export interface TrendScan {
  id: string;
  platform: PlatformId;
  direction: string;
  result: string;
  parsedTrends?: TrendItem[];
  scannedAt: number;
}

export interface TrendItem {
  topic: string;
  heatLevel: 'hot' | 'rising' | 'emerging';
  whyViral: string;
  contentPattern: string;
  suggestedAngle: string;
}
