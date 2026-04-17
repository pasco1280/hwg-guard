// hwg-guard — regex backstop for German HWG / EU 1924/2006 compliance.
// MIT © Pascal Jäger / WRLZ.AI — https://wrlz.ai

/**
 * 14 regex patterns covering common violations in AI-generated marketing copy
 * for food, supplements, cosmetics and "Hildegard"-style traditional products.
 *
 * Each pattern maps to a reason code explaining WHY it was flagged.
 * Reason codes are German — they appear in legal audit logs and are meant
 * for human reviewers, not end users.
 *
 * These patterns are a BACKSTOP, not a full legal check. They exist because
 * LLMs — even with explicit "don't write health claims" system prompts —
 * occasionally regress and produce claims like "hilft gegen Erkältung".
 * Running this guard AFTER the LLM lets you route flagged output to a
 * human reviewer instead of publishing it.
 *
 * For the complete legal picture you still need a lawyer.
 */
export const HWG_PATTERNS = Object.freeze([
  { re: /\bheilt\b/gi,                                                            reason: 'Heilversprechen' },
  { re: /\blindert\b/gi,                                                          reason: 'Wirkaussage' },
  { re: /\bsch\u00fctzt\s+vor\b/gi,                                               reason: 'Praeventive Gesundheitsaussage' },
  { re: /\bst\u00e4rkt\b.{0,20}(immun|abwehr|nerv|herz|k\u00f6rper)/gi,           reason: 'Staerkungs-Claim' },
  { re: /\bhilft\s+(bei|gegen)\b/gi,                                              reason: 'Wirkaussage' },
  { re: /\bgegen\s+(Erk\u00e4ltung|Demenz|Infekt|Grippe|Magen|Schlaflosigkeit|Stress|Depression|Angst)\b/gi, reason: 'Indikation' },
  { re: /\boptimiert\b/gi,                                                        reason: 'Funktions-Claim' },
  { re: /\breguliert\b/gi,                                                        reason: 'Funktions-Claim' },
  { re: /\bverbessert\b.{0,20}(gesund|verdau|schlaf|konzentr)/gi,                 reason: 'Funktions-Claim' },
  { re: /\bschlaff\u00f6rd|schlafforder/gi,                                       reason: 'Gesundheitsaussage' },
  { re: /\bverdauungsfreundlich\b/gi,                                             reason: 'Gesundheitsaussage' },
  { re: /\bimmunst\u00e4rkend\b/gi,                                               reason: 'Gesundheitsaussage' },
  { re: /Hildegard.{0,40}(gegen|bei|hilft|heilt)/gi,                              reason: 'Tradition + Heilaussage' },
  { re: /\bKrebs\b/gi,                                                            reason: 'Schwere Krankheit' },
]);

/**
 * Scan a string (or multiple) for HWG violations.
 *
 * @param {string | string[]} input — the text(s) to scan. Arrays are joined with " \n ".
 * @returns {{
 *   compliant: boolean,
 *   flagged: Array<{phrase: string, reason: string}>,
 *   status: 'approved' | 'needs_legal_review'
 * }}
 */
export function checkHWG(input) {
  const text = Array.isArray(input) ? input.join(' \n ') : String(input || '');
  const flagged = [];
  for (const { re, reason } of HWG_PATTERNS) {
    re.lastIndex = 0;
    const matches = text.match(re);
    if (matches) {
      for (const m of matches) flagged.push({ phrase: m, reason });
    }
  }
  const compliant = flagged.length === 0;
  return {
    compliant,
    flagged,
    status: compliant ? 'approved' : 'needs_legal_review',
  };
}

/**
 * Drop-in helper for n8n Function / Code nodes.
 * Expects the upstream node to have produced `{caption, hashtags, ...}`.
 *
 * @param {object} content
 * @returns {object} content augmented with compliance_status, flagged_terms, status_for_db
 */
export function decorateForN8n(content) {
  const res = checkHWG([content.caption, ...(content.hashtags || [])]);
  return {
    ...content,
    compliance_status: res.compliant ? 'compliant' : 'needs_legal_review',
    flagged_terms: res.flagged,
    status_for_db: res.status,
  };
}

export default { HWG_PATTERNS, checkHWG, decorateForN8n };
