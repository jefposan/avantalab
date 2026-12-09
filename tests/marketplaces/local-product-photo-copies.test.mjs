import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';

test('copia as fotos em ordem, informa a falha sem salvar links externos e reaproveita cópias na tentativa seguinte', async () => {
  const company = 'company';
  const requestKey = '75c67204-2fac-41a2-8c5a-dfdf9ae74f3f';
  const publicBase = 'https://storage.example/marketplace-product-photos/';
  const source = readFileSync('app/modules/marketplaces/services/local-product-photo-copies.ts', 'utf8')
    .replace(/^import .*$/gm, '').replaceAll('export async function', 'async function');
  const objects = new Set();
  const downloads = [];
  let fail = true;
  const storage = {
    getPublicUrl: path => ({ data: { publicUrl: publicBase + path } }),
    exists: async path => ({ data: objects.has(path) }),
    upload: async path => { objects.add(path); return { error: null }; },
  };
  const copy = runInNewContext(stripTypeScriptTypes(source) + '\npersistLocalProductPhotos', {
    createHash, AbortSignal, MarketplaceError: class extends Error { constructor(_status, _code, message) { super(message); } },
    publicProductPhoto: async url => {
      downloads.push(url);
      if (fail && url.endsWith('2.jpg')) throw Error('indisponível');
      return { bytes: Buffer.from('photo'), mime: 'image/jpeg' };
    },
  });
  const db = { storage: { from: () => storage } };
  const urls = ['https://example.com/1.jpg', 'https://example.com/2.jpg', 'https://example.com/3.jpg'];
  await assert.rejects(copy(db, company, requestKey, urls), /copiar a foto 2/);
  fail = false;
  const saved = await copy(db, company, requestKey, urls);
  assert.equal(downloads.join(','), [...urls, urls[1]].join(','));
  assert.equal(saved.join(','), urls.map(url => publicBase + company + '/' + requestKey + '/' + createHash('sha256').update(url).digest('hex')).join(','));
  await copy(db, company, requestKey, saved);
  assert.equal(downloads.length, 4);
});
