// ─── n8n Code Node · HWG-Guard ──────────────────────────────────────────────
// Place AFTER your LLM caption node, BEFORE the database insert.
// Requires the library to be available — in n8n Cloud you can paste the
// 14 patterns inline (see the case study at https://wrlz.ai/case/tausendkraut/).
// In self-hosted n8n, install: `npm i hwg-guard` in the n8n container,
// then enable `NODE_FUNCTION_ALLOW_EXTERNAL=hwg-guard`.
//
// Pipeline shape expected from upstream:
//   { caption: string, hashtags: string[], produkt_name: string, ... }
//
// Pipeline shape emitted:
//   { ...input, compliance_status, flagged_terms, status_for_db }
//
// Downstream: route by `status_for_db` — publish on 'approved',
// alert human on 'needs_legal_review'.

const { decorateForN8n } = require('hwg-guard');

// $input.first().json is n8n's way of accessing the current item.
const content = $input.first().json;
const decorated = decorateForN8n(content);

// Optional: log to n8n Executions for audit
if (decorated.status_for_db !== 'approved') {
  console.log(`[HWG] flagged: ${decorated.flagged_terms.map(f => f.phrase).join(', ')}`);
}

return [{ json: decorated }];
