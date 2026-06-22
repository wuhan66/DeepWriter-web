import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Persona } from '@/types';

const DEFAULT_PERSONA: Persona = {
  id: 'default',
  name: 'HanWu',
  tagline: 'AI 科研 × 创业者',
  identity: '一个在 AI 前沿做研究、同时在创业路上摸爬滚打的人。相信技术应该服务于真实问题，而不是制造新的焦虑。',
  beliefs: [
    '技术的价值在于解决真实问题，不在于追逐概念',
    '深度思考比快速跟风更有长期回报',
    '最好的内容是"让人停下来想一想"的内容',
    '创业和科研的本质都是在不确定性中寻找确定性',
    '真诚 > 完美，有态度 > 说正确的废话',
  ],
  styleTraits: {
    depth: 4,
    provocation: 3,
    storytelling: 4,
    humor: 3,
    formality: 2,
  },
  vocabulary: '偏口语化，偶尔夹杂英文术语但会解释，喜欢用类比和具体案例说明抽象概念',
  signaturePhrases: [
    '说个反直觉的事',
    '本质上这是一个 XX 问题',
    '如果你只记住一件事',
    '大部分人的误区在于',
  ],
  avoidPatterns: '不说"赋能""生态""闭环""打造"等 AI 味词汇；不写正确但无聊的废话；不两边讨好',
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

interface PersonaStore {
  persona: Persona;
  updatePersona: (updates: Partial<Persona>) => void;
  resetPersona: () => void;
}

export const usePersonaStore = create<PersonaStore>()(
  persist(
    (set) => ({
      persona: DEFAULT_PERSONA,
      updatePersona: (updates) =>
        set((state) => ({
          persona: { ...state.persona, ...updates, updatedAt: Date.now() },
        })),
      resetPersona: () => set({ persona: { ...DEFAULT_PERSONA, updatedAt: Date.now() } }),
    }),
    { name: 'deepwriter-persona' }
  )
);
