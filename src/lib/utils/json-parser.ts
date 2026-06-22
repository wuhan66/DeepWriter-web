// 终审官只返回评分，不再返回正文
export interface CriticScores {
  critiqueSummary: string;
  spreadScore: number;
  aiSmellScore: number;
  fixList: string[];
  highlights: string[];
}

export function parseCriticOutput(raw: string): CriticScores | null {
  try {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;

    const parsed = JSON.parse(jsonMatch[0]);

    return {
      critiqueSummary: parsed.critique_summary || '',
      spreadScore: parsed.spread_score ?? 0,
      aiSmellScore: parsed.ai_smell_score ?? 0,
      fixList: parsed.fix_list || [],
      highlights: parsed.highlights || [],
    };
  } catch {
    return null;
  }
}

// 解析文字类 agent 用 <<<TITLE>>>/<<<BODY>>>/<<<TAGS>>> 标记输出的干净文案
export function parseFinalCopy(raw: string): { title: string; body: string; hashtags: string[] } {
  const text = raw.trim();

  const titleMatch = text.match(/<<<TITLE>>>\s*([\s\S]*?)\s*<<<BODY>>>/);
  const bodyMatch = text.match(/<<<BODY>>>\s*([\s\S]*?)\s*(?:<<<TAGS>>>|$)/);
  const tagsMatch = text.match(/<<<TAGS>>>\s*([\s\S]*?)\s*$/);

  if (bodyMatch) {
    const title = (titleMatch?.[1] || '').trim().replace(/^#+\s*/, '').replace(/^标题[：:]\s*/, '') || '未命名';
    const body = (bodyMatch[1] || '').trim();
    const hashtags = tagsMatch
      ? tagsMatch[1].match(/#[^\s#]+/g)?.map(t => t.replace('#', '')) || []
      : [];
    return { title, body, hashtags };
  }

  // 没有标记时退回朴素解析
  return extractPlainText(text);
}

export function extractPlainText(raw: string): { title: string; body: string; hashtags: string[] } {
  const lines = raw.trim().split('\n');
  const title = lines[0]?.replace(/^#+\s*/, '').replace(/^标题[：:]\s*/, '') || '未命名';

  const hashtagLine = lines.findLast(l => l.includes('#'));
  const hashtags = hashtagLine
    ? hashtagLine.match(/#[^\s#]+/g)?.map(t => t.replace('#', '')) || []
    : [];

  const bodyLines = lines.slice(1).filter(l => l !== hashtagLine);
  const body = bodyLines.join('\n').trim();

  return { title, body, hashtags };
}
