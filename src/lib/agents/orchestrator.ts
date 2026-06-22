import type { AgentConfig, AgentLogEntry, FinalDraft, Persona, Style, PlatformId, ContentType, WordCountRange, ProviderConfig } from '@/types';
import { AGENT_ORDER, PLATFORM_LABELS, CONTENT_TYPE_LABELS } from '@/types';
import { buildPersonaContext } from './context-builder';
import { fillTemplate } from '@/lib/utils/fill-template';
import { PLATFORM_FORMATS } from '@/lib/utils/platform-formats';
import { parseCriticOutput, parseFinalCopy } from '@/lib/utils/json-parser';
import { callLLM } from '@/lib/api/llm-client';

interface PipelineInput {
  topic: string;
  existingDraft?: string;
  referenceContent?: string;
  platform: PlatformId;
  contentType: ContentType;
  wordCountRange: WordCountRange;
}

interface PipelineCallbacks {
  onLog: (entry: AgentLogEntry) => void;
  onAgentStart: (agentId: string) => void;
}

export async function runPipeline(
  input: PipelineInput,
  agents: AgentConfig[],
  providers: ProviderConfig[],
  persona: Persona,
  style: Style | null,
  callbacks: PipelineCallbacks
): Promise<FinalDraft> {
  const enabledAgents = AGENT_ORDER
    .map(id => agents.find(a => a.id === id))
    .filter((a): a is AgentConfig => !!a && a.enabled);

  const outputs: Record<string, string> = {};
  const personaContext = buildPersonaContext(persona, style);

  for (const agent of enabledAgents) {
    callbacks.onAgentStart(agent.id);
    callbacks.onLog({
      agentId: agent.id,
      type: 'status',
      content: '思考中…',
      timestamp: Date.now(),
    });

    const variables: Record<string, string> = {
      persona_context: personaContext,
      topic: input.topic,
      platform: PLATFORM_LABELS[input.platform],
      platform_format: PLATFORM_FORMATS[input.platform],
      content_type: CONTENT_TYPE_LABELS[input.contentType],
      word_count: `${input.wordCountRange.min}-${input.wordCountRange.max}字`,
      existing_draft: input.existingDraft || '',
      reference_content: input.referenceContent || '',
      prev_output: getPreviousOutput(outputs, agent.id),
      decomposer_output: outputs.decomposer || '',
      thesis_output: outputs.thesis || '',
      evidence_output: outputs.evidence || '',
      writer_output: outputs.writer || '',
      philosopher_output: outputs.philosopher || '',
      refiner_output: outputs.refiner || '',
      adapter_output: outputs.adapter || '',
    };

    const userPrompt = fillTemplate(agent.userPromptTemplate, variables);

    const provider = providers.find(p => p.id === agent.providerId);
    if (!provider) {
      callbacks.onLog({
        agentId: agent.id,
        type: 'error',
        content: `找不到 Provider: ${agent.providerId}`,
        timestamp: Date.now(),
      });
      continue;
    }

    const start = Date.now();
    try {
      const result = await callGenerate(agent, provider, userPrompt);
      const latency = Date.now() - start;

      outputs[agent.id] = result;

      callbacks.onLog({
        agentId: agent.id,
        type: 'output',
        content: result,
        latencyMs: latency,
        timestamp: Date.now(),
      });
    } catch (err) {
      callbacks.onLog({
        agentId: agent.id,
        type: 'error',
        content: err instanceof Error ? err.message : '调用失败',
        timestamp: Date.now(),
      });

      try {
        const result = await callGenerate(agent, provider, userPrompt);
        outputs[agent.id] = result;
        callbacks.onLog({
          agentId: agent.id,
          type: 'output',
          content: result,
          latencyMs: Date.now() - start,
          timestamp: Date.now(),
        });
      } catch {
        // skip this agent
      }
    }
  }

  return buildFinalDraft(outputs);
}

function getPreviousOutput(outputs: Record<string, string>, currentId: string): string {
  const idx = AGENT_ORDER.indexOf(currentId as typeof AGENT_ORDER[number]);
  if (idx <= 0) return '';
  for (let i = idx - 1; i >= 0; i--) {
    if (outputs[AGENT_ORDER[i]]) return outputs[AGENT_ORDER[i]];
  }
  return '';
}

function buildFinalDraft(outputs: Record<string, string>): FinalDraft {
  // 正文永远取自最后一个动笔的 agent（定稿/适配），绝不用 critic 重写的版本
  const copyText = outputs.adapter || outputs.refiner || outputs.writer || '';
  const { title, body, hashtags } = parseFinalCopy(copyText);

  // critic 只贡献分数和点评，不碰正文
  const scores = outputs.critic ? parseCriticOutput(outputs.critic) : null;

  return {
    title,
    body,
    hashtags,
    critiqueSummary: scores?.critiqueSummary ?? (outputs.critic ? '评分解析失败' : '终审未启用'),
    spreadScore: scores?.spreadScore ?? 0,
    aiSmellScore: scores?.aiSmellScore ?? 0,
    fixList: scores?.fixList ?? [],
    highlights: scores?.highlights ?? [],
  };
}

async function callGenerate(
  agent: AgentConfig,
  provider: ProviderConfig,
  userPrompt: string,
): Promise<string> {
  if (!provider.apiKey) {
    throw new Error(`${provider.name} 的 API Key 未设置，请在引擎配置中填写`);
  }

  return callLLM({
    protocol: provider.protocol,
    baseUrl: provider.baseUrl,
    apiKey: provider.apiKey,
    model: agent.model,
    system: agent.systemPrompt,
    user: userPrompt,
    temperature: agent.temperature,
    maxTokens: 8000,
    jsonMode: agent.id === 'critic' && provider.protocol === 'openai-compatible',
  });
}
