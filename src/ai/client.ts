import { AIPromptContext, AIReaction } from '../engine/types';
import { SYSTEM_PROMPT, buildDecisionPrompt, buildEventPrompt, FALLBACK_REACTIONS } from './prompts';

export async function getDecisionReaction(ctx: AIPromptContext): Promise<AIReaction> {
  try {
    const response = await fetch('/api/anthropic', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: buildDecisionPrompt(ctx) }],
      }),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const text = data.content[0].text;
    return JSON.parse(text);
  } catch {
    return FALLBACK_REACTIONS[ctx.decision?.id ?? 'default'] ?? FALLBACK_REACTIONS['default'];
  }
}

export async function getEventReaction(
  ctx: AIPromptContext
): Promise<{ impact: string; lesson: string; advice: string }> {
  try {
    const response = await fetch('/api/anthropic', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: buildEventPrompt(ctx) }],
      }),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    return JSON.parse(data.content[0].text);
  } catch {
    return {
      impact: `${ctx.event?.title ?? 'Événement'} impacte votre économie.`,
      lesson: ctx.event?.lesson ?? 'Analysez les facteurs économiques sous-jacents.',
      advice: 'Évaluez soigneusement la situation avant de réagir avec des mesures contre-cycliques.',
    };
  }
}
