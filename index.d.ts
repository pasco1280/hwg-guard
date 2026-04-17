export interface HWGPattern {
  readonly re: RegExp;
  readonly reason: string;
}

export interface HWGFlagged {
  phrase: string;
  reason: string;
}

export interface HWGResult {
  compliant: boolean;
  flagged: HWGFlagged[];
  status: 'approved' | 'needs_legal_review';
}

export interface N8nContent {
  caption?: string;
  hashtags?: string[];
  [key: string]: unknown;
}

export interface N8nDecorated extends N8nContent {
  compliance_status: 'compliant' | 'needs_legal_review';
  flagged_terms: HWGFlagged[];
  status_for_db: 'approved' | 'needs_legal_review';
}

export const HWG_PATTERNS: ReadonlyArray<HWGPattern>;

export function checkHWG(input: string | string[]): HWGResult;

export function decorateForN8n(content: N8nContent): N8nDecorated;

declare const _default: {
  HWG_PATTERNS: typeof HWG_PATTERNS;
  checkHWG: typeof checkHWG;
  decorateForN8n: typeof decorateForN8n;
};
export default _default;
