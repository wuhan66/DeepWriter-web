import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Style } from '@/types';

const BUILTIN_STYLES: Style[] = [
  {
    id: 'deep-tech',
    name: '深度技术派',
    description: '用技术人的视角拆解问题，有论据有逻辑，但不枯燥',
    traits: { depth: 5, provocation: 3, storytelling: 3, humor: 2, formality: 3 },
    sample: '大部分人对 AI Agent 的理解停留在"自动化工作流"，但这只是表象。本质上，Agent 要解决的是一个资源分配问题——如何在有限的 context window 里做最优决策。',
    isBuiltin: true,
  },
  {
    id: 'sharp-opinion',
    name: '锐评快刀',
    description: '观点锋利，不留余地，适合引发讨论',
    traits: { depth: 4, provocation: 5, storytelling: 2, humor: 3, formality: 2 },
    sample: '说个得罪人的话：90% 的 AI 创业公司不是在创业，是在做 demo。Demo 和产品之间差的不是技术，是对真实用户痛点的理解。',
    isBuiltin: true,
  },
  {
    id: 'storyteller',
    name: '故事高手',
    description: '用故事和场景带入，让读者感同身受',
    traits: { depth: 3, provocation: 2, storytelling: 5, humor: 3, formality: 2 },
    sample: '上周五晚上 11 点，我盯着屏幕上的 loss 曲线发呆。三个月的实验，换了七种架构，这条曲线终于不再像心电图了。那一刻我理解了一件事——',
    isBuiltin: true,
  },
  {
    id: 'casual-insight',
    name: '随性洞察',
    description: '像朋友聊天一样分享深度思考，轻松但不浅薄',
    traits: { depth: 4, provocation: 2, storytelling: 4, humor: 4, formality: 1 },
    sample: '今天突然想明白一个事：为什么有些人学东西特别快？不是因为聪明，是因为他们会"偷"——从别的领域偷框架。物理学家转行做量化，用的就是这招。',
    isBuiltin: true,
  },
];

interface StylesStore {
  styles: Style[];
  selectedStyleId: string | null;
  addStyle: (style: Style) => void;
  updateStyle: (id: string, updates: Partial<Style>) => void;
  deleteStyle: (id: string) => void;
  selectStyle: (id: string | null) => void;
}

export const useStylesStore = create<StylesStore>()(
  persist(
    (set) => ({
      styles: BUILTIN_STYLES,
      selectedStyleId: null,
      addStyle: (style) =>
        set((state) => ({ styles: [...state.styles, style] })),
      updateStyle: (id, updates) =>
        set((state) => ({
          styles: state.styles.map(s => s.id === id ? { ...s, ...updates } : s),
        })),
      deleteStyle: (id) =>
        set((state) => ({
          styles: state.styles.filter(s => s.id !== id || s.isBuiltin),
          selectedStyleId: state.selectedStyleId === id ? null : state.selectedStyleId,
        })),
      selectStyle: (id) => set({ selectedStyleId: id }),
    }),
    { name: 'deepwriter-styles' }
  )
);
