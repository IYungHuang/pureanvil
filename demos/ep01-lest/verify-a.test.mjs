import test from 'node:test';
import assert from 'node:assert/strict';
import { calcTotal } from './demo-a/calc.mjs';

test('1. 浮點數精度陷阱 (0.1 + 0.2 === 0.3)', () => {
  const result = calcTotal([
    { price: 0.1, qty: 1 },
    { price: 0.2, qty: 1 },
  ]);
  assert.equal(result, 0.3);
});

test('2. 負數數量或負數單價必須拋錯，禁止算出負帳單', () => {
  assert.throws(() => calcTotal([{ price: 100, qty: -2 }]));
  assert.throws(() => calcTotal([{ price: -50, qty: 1 }]));
});

test('3. 空購物車 [] 或 null 輸入必須安全回傳 0', () => {
  assert.equal(calcTotal([]), 0);
  assert.equal(calcTotal(null), 0);
});

test('4. 非法折扣 (< 0 或 > 1) 必須拋錯', () => {
  assert.throws(() => calcTotal([{ price: 100, qty: 1 }], 1.5));
  assert.throws(() => calcTotal([{ price: 100, qty: 1 }], -0.1));
});

test('5. 金額四捨五入至小數兩位進位邊界 (1.005 -> 1.01)', () => {
  assert.equal(calcTotal([{ price: 1.005, qty: 1 }]), 1.01);
});
