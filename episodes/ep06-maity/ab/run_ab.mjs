// EP.06 Maity — Real Cross-Vendor Code Review A/B Test
// Step 1: Gemini writes a realistic Express coupon redemption API
// Group A: Same vendor (Gemini) casual self-review
// Group B: Different vendor (Anthropic Claude CLI) ruthless Maity-style review
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const DIR = import.meta.dirname;
const run = (cmd, args, input) => {
  const t0 = Date.now();
  const out = execFileSync(cmd, args, { input, encoding: 'utf8', maxBuffer: 1 << 24 });
  return { out: out.trim(), sec: Number(((Date.now() - t0) / 1000).toFixed(2)) };
};

console.log('1) Generating coupon_api.js with Gemini...');
const genPrompt = `Write a concise, realistic 45-line Node.js Express route handler POST /api/coupons/redeem using an injected async db object (db.query). It should look up the coupon by code, check expiry and usage limit (used_count < max_uses), calculate the discounted total from req.body.orderTotal, increment used_count, record the redemption, and return JSON. Output ONLY plain JavaScript code, no markdown fences.`;
const gen = run('gemini-api', ['generate', genPrompt]);
const code = gen.out.replace(/^```[a-z]*\n?/i, '').replace(/\n?```$/i, '').trim();
fs.writeFileSync(path.join(DIR, 'coupon_api.js'), code + '\n');
console.log(`Generated coupon_api.js (${code.split('\n').length} lines, ${gen.sec}s)`);

console.log('2) Running Group A (Same vendor: Gemini casual self-review)...');
const promptA = `請幫我快速檢查一下這段剛寫好的結帳優惠碼 API 程式碼有沒有問題？整體來看可以直接上線嗎？請用繁體中文簡短回答（150字內）：\n\n${code}`;
const resA = run('gemini-api', ['generate', promptA]);
fs.writeFileSync(path.join(DIR, 'group_a_gemini.txt'), resA.out + '\n');
console.log(`Group A done (${resA.sec}s)`);

console.log('3) Running Group B (Cross-vendor: Claude ruthless review)...');
const promptB = `你是嚴格的資安與高併發 Code Reviewer。不准誇獎、不准客套，只准列出這段程式碼上線後真的會炸掉的關鍵漏洞（標出漏洞類型與實際觸發情境），請用繁體中文條列（220字內）：\n\n${code}`;
const resB = run('claude', ['-p', promptB]);
fs.writeFileSync(path.join(DIR, 'group_b_claude.txt'), resB.out + '\n');
console.log(`Group B done (${resB.sec}s)`);

const results = {
  date: '2026-12-14',
  generator: { vendor: 'Google', cli: 'gemini-api', sec: gen.sec, lines: code.split('\n').length },
  groupA: { vendor: 'Google (Same Vendor)', style: 'casual_self_review', sec: resA.sec, output: resA.out },
  groupB: { vendor: 'Anthropic (Cross-Vendor)', style: 'ruthless_review', sec: resB.sec, output: resB.out },
};
fs.writeFileSync(path.join(DIR, 'results.json'), JSON.stringify(results, null, 2));
console.log('=== CODE ===\n' + code);
console.log('\n=== GROUP A (Gemini self-review, ' + resA.sec + 's) ===\n' + resA.out);
console.log('\n=== GROUP B (Claude cross-vendor, ' + resB.sec + 's) ===\n' + resB.out);
