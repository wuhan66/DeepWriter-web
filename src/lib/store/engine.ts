import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AgentConfig, ProviderConfig } from '@/types';
import { DEFAULT_PROVIDERS } from '@/types';
import { DEFAULT_AGENTS } from '@/lib/agents/prompts';

interface EngineStore {
  agents: AgentConfig[];
  providers: ProviderConfig[];
  trendSystemPrompt: string;
  trendUserTemplate: string;
  trendTemperature: number;
  trendModel: string;
  trendProviderId: string;

  updateAgent: (id: string, updates: Partial<AgentConfig>) => void;
  resetAgent: (id: string) => void;
  resetAllAgents: () => void;

  updateProvider: (id: string, updates: Partial<ProviderConfig>) => void;
  addProvider: (provider: ProviderConfig) => void;
  deleteProvider: (id: string) => void;
  resetAllProviders: () => void;

  setTrendConfig: (updates: Partial<Pick<EngineStore, 'trendSystemPrompt' | 'trendUserTemplate' | 'trendTemperature' | 'trendModel' | 'trendProviderId'>>) => void;
}

const DEFAULT_TREND_SYSTEM = `你是社交媒体趋势分析师，擅长从海量内容中识别爆款模式。

你关注的不只是"什么火了"，而是三个更深的问题：
1. 为什么火了？（底层传播机制）
2. 火了多久了？（生命周期判断）
3. 下一个机会在哪？（趋势预判）

## 分析框架
- 从"内容形式"和"话题方向"两个维度分析
- 区分"已爆"（跟风空间有限）和"在涨"（机会窗口仍在）
- 每个趋势都要给出具体的内容创作建议`;

const DEFAULT_TREND_USER = `搜索并分析 {{platform}} 平台上最近 1-2 周的热门内容趋势。

特别关注以下方向：
{{direction}}

请用中文回答，结构如下：

### 🔥 当前热门话题（3-5 个）
每个话题说明：
- 具体是什么（举例说明）
- 为什么火了（传播机制分析）
- 内容模式（标题结构、叙事方式、情绪触发点）
- 生命周期判断：🟢刚起势 / 🟡 高峰期 / 🔴 衰退期

### 📈 潜力方向（2-3 个）
正在上升但还没完全爆发的方向：
- 是什么、为什么有潜力
- 建议切入角度

### 🎯 创作建议
如果要结合创作者的人设蹭这些趋势，应该：
- 哪个趋势最适合这个人设？
- 用什么角度切入？
- 避免什么？（哪些切入方式已经烂大街了）`;

export const useEngineStore = create<EngineStore>()(
  persist(
    (set) => ({
      agents: DEFAULT_AGENTS,
      providers: DEFAULT_PROVIDERS,
      trendSystemPrompt: DEFAULT_TREND_SYSTEM,
      trendUserTemplate: DEFAULT_TREND_USER,
      trendTemperature: 0.6,
      trendModel: 'claude-sonnet-4-6',
      trendProviderId: 'anthropic',

      updateAgent: (id, updates) =>
        set((state) => ({
          agents: state.agents.map(a => a.id === id ? { ...a, ...updates } : a),
        })),
      resetAgent: (id) =>
        set((state) => ({
          agents: state.agents.map(a =>
            a.id === id ? (DEFAULT_AGENTS.find(d => d.id === id) || a) : a
          ),
        })),
      resetAllAgents: () => set({ agents: DEFAULT_AGENTS }),

      updateProvider: (id, updates) =>
        set((state) => ({
          providers: state.providers.map(p => p.id === id ? { ...p, ...updates } : p),
        })),
      addProvider: (provider) =>
        set((state) => ({
          providers: [...state.providers, provider],
        })),
      deleteProvider: (id) =>
        set((state) => ({
          providers: state.providers.filter(p => p.id !== id),
        })),
      resetAllProviders: () => set({ providers: DEFAULT_PROVIDERS }),

      setTrendConfig: (updates) =>
        set((state) => ({ ...state, ...updates })),
    }),
    {
      name: 'deepwriter-engine-v2',
      version: 1,
      // 升级时强制刷新 agents 为新默认（新架构 prompt），但保留用户已填的 providers/API Key
      migrate: (persisted) => {
        const state = persisted as Partial<EngineStore>;
        return {
          ...state,
          agents: DEFAULT_AGENTS,
        } as EngineStore;
      },
    }
  )
);
