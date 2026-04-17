#!/usr/bin/env node
// hwg-guard CLI demo: echo-pipe-scan.
// Usage:
//   node examples/cli-demo.js "Der Tee heilt deine Erkältung."
//   echo "Hildegard empfahl es gegen alles" | node examples/cli-demo.js

import { checkHWG } from '../index.js';

const arg = process.argv.slice(2).join(' ').trim();

const run = (text) => {
  const r = checkHWG(text);
  console.log(JSON.stringify(r, null, 2));
  process.exit(r.compliant ? 0 : 2);
};

if (arg) {
  run(arg);
} else {
  let buf = '';
  process.stdin.on('data', (c) => (buf += c));
  process.stdin.on('end', () => run(buf));
}
