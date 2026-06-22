import type { Persona, Style } from '@/types';

export function buildPersonaContext(
  persona: Persona,
  style: Style | null
): string {
  const traits = style?.traits || persona.styleTraits;

  const sections = [
    `## 创作者人设`,
    `**身份**：${persona.identity}`,
    `**核心信念**：`,
    ...persona.beliefs.map(b => `- ${b}`),
    ``,
    `**风格参数**（1-5级）：`,
    `- 思想深度：${traits.depth}`,
    `- 锐度/挑衅性：${traits.provocation}`,
    `- 叙事感：${traits.storytelling}`,
    `- 幽默度：${traits.humor}`,
    `- 正式程度：${traits.formality}`,
    ``,
    `**语言习惯**：${persona.vocabulary}`,
    `**标志性表达**：${persona.signaturePhrases.join('；')}`,
    `**绝对禁忌**：${persona.avoidPatterns}`,
  ];

  if (style?.sample) {
    sections.push(
      ``,
      `**当前风格参考**（${style.name}）：`,
      `"${style.sample}"`,
    );
  }

  if (style?.referenceTexts?.length) {
    sections.push(
      ``,
      `**风格参考文本**：`,
      ...style.referenceTexts.map(t => `> ${t}`),
    );
  }

  return sections.join('\n');
}
