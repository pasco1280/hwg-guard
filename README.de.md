# hwg-guard

> Regex-Backstop für das deutsche **Heilmittelwerbegesetz (HWG)** und die **EU-Verordnung 1924/2006** — flaggt Heilversprechen, Krankheits-Indikationen und unzulässige Gesundheitsaussagen in KI-generierten Marketing-Texten.

[![Lizenz: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen)](https://nodejs.org)
[🇬🇧 English](README.md) · [📖 Case Study](https://wrlz.ai/case/tausendkraut/)

---

## Wofür

Du lässt einen LLM (Claude, GPT, …) Marketing-Texte für Lebensmittel, Nahrungsergänzungsmittel, Kosmetik oder *»Hildegard von Bingen«*-traditionelle Produkte schreiben. Du sagst ihm im System-Prompt *»keine Gesundheitsaussagen«*. **Er regrediert trotzdem.** Eine Caption von fünfzig rutscht durch mit sowas wie:

> *»Dieser Tee heilt deine Erkältung in 3 Tagen.«*

Das ist ein Lehrbuch-Verstoß gegen **§ 3 HWG**. Bußgelder bis 50.000 € pro Fall, plus **wettbewerbsrechtliche Abmahnungen** von Mitbewerbern.

Diese Library ist keine Rechtsberatung — **Anwalt bleibt Pflicht** — aber sie fängt 80 % der typischen LLM-Regressionen vor der Veröffentlichung ab. ~50 µs pro Caption, 0 Dependencies, ein Funktionsaufruf.

## Installation

```bash
npm install hwg-guard
```

Node 18+. ESM only. TypeScript-Types inklusive.

## Benutzung

```javascript
import { checkHWG } from 'hwg-guard';

const caption = "Dieser Tee hilft gegen Erkältung und stärkt dein Immunsystem.";

const result = checkHWG(caption);
// {
//   compliant: false,
//   flagged: [
//     { phrase: 'hilft gegen',     reason: 'Wirkaussage' },
//     { phrase: 'gegen Erkältung', reason: 'Indikation' },
//     { phrase: 'stärkt',          reason: 'Staerkungs-Claim' },
//   ],
//   status: 'needs_legal_review',
// }
```

Wenn `result.compliant === true`, veröffentlichen. Sonst: Manuelle Freigabe.

## n8n Code-Node Drop-in

```javascript
const { decorateForN8n } = require('hwg-guard');
return [{ json: decorateForN8n($input.first().json) }];
```

Der Decorator hängt drei Felder an — `compliance_status`, `flagged_terms`, `status_for_db`. Dein **SQL INSERT** kann direkt auf `status_for_db` branchen:

```sql
INSERT INTO content_queue (status, caption, ...)
VALUES ('{{ $json.status_for_db }}', '{{ $json.caption }}', ...);
```

Approved = auto-publish. Flagged = landet in `needs_legal_review` und dein Telegram-/Slack-Approval-Gate greift.

Vollständiges Beispiel: [examples/n8n-code-node.js](examples/n8n-code-node.js).

## Die 14 Patterns

| # | Pattern                                                    | Reason-Code                   | Trifft                                                |
|---|------------------------------------------------------------|-------------------------------|-------------------------------------------------------|
| 1 | `heilt`                                                    | Heilversprechen               | Direktes Heilversprechen                              |
| 2 | `lindert`                                                  | Wirkaussage                   | Symptom-Linderungs-Claim                              |
| 3 | `schützt vor`                                              | Praeventive Gesundheitsaussage| Prävention                                            |
| 4 | `stärkt … (immun/abwehr/nerv/herz/körper)`                 | Staerkungs-Claim              | »Stärkt« + Körpersystem                               |
| 5 | `hilft bei / hilft gegen`                                  | Wirkaussage                   | Indirekte Wirkaussage                                 |
| 6 | `gegen Erkältung / Demenz / Infekt / Grippe / …`           | Indikation                    | Krankheits-Indikation                                 |
| 7 | `optimiert`                                                | Funktions-Claim               | »Optimiert« Körperfunktion                            |
| 8 | `reguliert`                                                | Funktions-Claim               | »Reguliert« Körperfunktion                            |
| 9 | `verbessert … (gesund/verdau/schlaf/konzentr)`             | Funktions-Claim               | »Verbessert« + Gesundheits-Kontext                    |
| 10 | `schlaffördernd`                                          | Gesundheitsaussage            | Schlaffördernd                                        |
| 11 | `verdauungsfreundlich`                                    | Gesundheitsaussage            | Verdauungsfreundlich                                  |
| 12 | `immunstärkend`                                           | Gesundheitsaussage            | Immunstärkend                                         |
| 13 | `Hildegard … (gegen/bei/hilft/heilt)`                     | Tradition + Heilaussage       | Hildegard-Mystik als Heilaussagen-Vehikel             |
| 14 | `Krebs`                                                    | Schwere Krankheit             | Krebs — absolutes Werbeverbot § 12 HWG                |

Alle Patterns sind **case-insensitive** (`/i`) und **global** (`/g`). Du kannst `HWG_PATTERNS` importieren, wenn du die Liste erweitern willst.

## Was NICHT abgedeckt ist

- **Nährwert-Angaben** nach LMIV (EU 1169/2011) — z.B. »zuckerfrei«, »light«
- **Erlaubte Health-Claims** aus dem [EU-Register](https://ec.europa.eu/food/food-feed-portal/screen/health-claims/eu-register)
- **Vergleichende Werbung** (§ 6 UWG)
- **Medizinprodukte** (MDR)
- **Novel Food** (EU 2015/2283)
- Alles, was Sarkasmus, Metaphern oder indirekter Framing nutzt und dem Regex nicht wörtlich entspricht

**Übersetzung: Wer regulierte Produkte in DACH publiziert, braucht einen Anwalt. Diese Library ersetzt den nicht.**

## Herkunft

Die Patterns stammen aus der produktiven Newsletter-zu-Instagram-Pipeline, die **WRLZ.AI** für [Tausendkraut](https://tausendkraut.de) gebaut hat — eine DACH-Kräutermarke. Die vollständige Architektur inklusive des Claude-Prompts davor ist in der Case-Study dokumentiert:

→ **[https://wrlz.ai/case/tausendkraut/](https://wrlz.ai/case/tausendkraut/)**

## Tests

```bash
npm test
```

12 Unit-Tests, Node-Built-in-Test-Runner, keine Dev-Dependencies.

## Lizenz

[MIT](LICENSE) — nutzen, shippen, modifizieren. **Explizite Haftungsausschluss-Klausel** — regulatorische Verantwortung bleibt beim Nutzer.

## Contributing

Zu gieriges / zu lasches Pattern entdeckt? Issue öffnen mit Beispiel-String und rechtlicher Grundlage (HWG-Paragraph, EU-VO-Artikel, Gerichtsentscheidung). PRs willkommen.

Wer eine DACH-Marke in regulierten Produkten betreibt und einen False-Positive hatte, der eine Kampagne gekostet hat: bitte melden — reale FP-Fälle sind wichtiger als neue Patterns.

---

Built by [Pascal Jäger](https://wrlz.ai) · [pascal@wrlz.ai](mailto:pascal@wrlz.ai) · Heidelberg
