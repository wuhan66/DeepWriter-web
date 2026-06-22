import { create } from 'zustand';
import type { AgentLogEntry, FinalDraft, PlatformId, ContentType, WordCountRange } from '@/types';
import { WORD_COUNT_OPTIONS } from '@/types';

interface PipelineStore {
  status: 'idle' | 'running' | 'done' | 'error';
  currentAgentId: string | null;
  agentLog: AgentLogEntry[];
  finalDraft: FinalDraft | null;
  error: string | null;

  topic: string;
  existingDraft: string;
  referenceContent: string;
  platform: PlatformId;
  contentType: ContentType;
  wordCountRange: WordCountRange;

  setTopic: (topic: string) => void;
  setExistingDraft: (draft: string) => void;
  setReferenceContent: (content: string) => void;
  setPlatform: (platform: PlatformId) => void;
  setContentType: (contentType: ContentType) => void;
  setWordCountRange: (range: WordCountRange) => void;

  startPipeline: () => void;
  pushLog: (entry: AgentLogEntry) => void;
  setCurrentAgent: (id: string | null) => void;
  finishPipeline: (draft: FinalDraft) => void;
  failPipeline: (error: string) => void;
  reset: () => void;
}

export const usePipelineStore = create<PipelineStore>((set) => ({
  status: 'idle',
  currentAgentId: null,
  agentLog: [],
  finalDraft: null,
  error: null,

  topic: '',
  existingDraft: '',
  referenceContent: '',
  platform: 'xiaohongshu',
  contentType: 'thought-piece',
  wordCountRange: WORD_COUNT_OPTIONS[1],

  setTopic: (topic) => set({ topic }),
  setExistingDraft: (draft) => set({ existingDraft: draft }),
  setReferenceContent: (content) => set({ referenceContent: content }),
  setPlatform: (platform) => set({ platform }),
  setContentType: (contentType) => set({ contentType }),
  setWordCountRange: (range) => set({ wordCountRange: range }),

  startPipeline: () =>
    set({ status: 'running', agentLog: [], finalDraft: null, error: null, currentAgentId: null }),
  pushLog: (entry) =>
    set((state) => ({ agentLog: [...state.agentLog, entry] })),
  setCurrentAgent: (id) => set({ currentAgentId: id }),
  finishPipeline: (draft) =>
    set({ status: 'done', finalDraft: draft, currentAgentId: null }),
  failPipeline: (error) =>
    set({ status: 'error', error, currentAgentId: null }),
  reset: () =>
    set({
      status: 'idle',
      currentAgentId: null,
      agentLog: [],
      finalDraft: null,
      error: null,
    }),
}));
