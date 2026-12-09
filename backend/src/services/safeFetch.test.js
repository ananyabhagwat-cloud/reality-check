import test from 'node:test';
import assert from 'node:assert/strict';
import { assertPublicHttpUrl } from './safeFetch.js';

test('rejects non-http protocols', async () => {
  await assert.rejects(() => assertPublicHttpUrl('file:///etc/passwd'));
});
test('rejects localhost', async () => {
  await assert.rejects(() => assertPublicHttpUrl('http://localhost:3000'));
});
test('rejects private IPv4 destinations', async () => {
  await assert.rejects(() => assertPublicHttpUrl('http://127.0.0.1'));
  await assert.rejects(() => assertPublicHttpUrl('http://192.168.1.10'));
});
test('rejects embedded URL credentials', async () => {
  await assert.rejects(() => assertPublicHttpUrl('https://user:pass@example.com'));
});
