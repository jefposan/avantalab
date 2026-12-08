import assert from 'node:assert/strict';
import { generateKeyPairSync, randomBytes } from 'node:crypto';
import test from 'node:test';
import { openConnectionCredentials, sealConnectionCredentials } from './connection-credentials.mjs';

const recipient = generateKeyPairSync('rsa', {
  modulusLength: 3072,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
});
const id = randomBytes(16).toString('hex');
const fake = {
  MARKETPLACE_SECRETS_KEY: randomBytes(32).toString('base64url'),
  MERCADOLIVRE_CLIENT_ID: 'test-client-id',
  MERCADOLIVRE_CLIENT_SECRET: 'test-oauth-secret',
  MERCADOLIVRE_OAUTH_REDIRECT_URI: 'https://avantalab.com.br/test-callback',
};

test('transfere somente credenciais previstas e mantém a chave usada para abrir as conexões', () => {
  const bundle = sealConnectionCredentials({ ...fake, SUPABASE_SERVICE_ROLE_KEY: 'unrelated' }, recipient.publicKey, id);
  assert.ok(!JSON.stringify(bundle).includes(fake.MERCADOLIVRE_CLIENT_SECRET));
  assert.deepEqual(openConnectionCredentials(bundle, recipient.privateKey, id), fake);
});

test('rejeita envelope alterado ou destinado a outra transferência', () => {
  const bundle = sealConnectionCredentials(fake, recipient.publicKey, id);
  assert.throws(() => openConnectionCredentials(bundle, recipient.privateKey, randomBytes(16).toString('hex')));
  const changed = Buffer.from(bundle.tag, 'base64url');
  changed[0] ^= 1;
  assert.throws(() => openConnectionCredentials({ ...bundle, tag: changed.toString('base64url') }, recipient.privateKey, id));
});

test('interrompe a preparação se uma credencial obrigatória estiver ausente', () => {
  assert.throws(() => sealConnectionCredentials({ ...fake, MERCADOLIVRE_CLIENT_SECRET: '' }, recipient.publicKey, id),
    /MERCADOLIVRE_CLIENT_SECRET/);
});


test('envelope do AvantaPreços só pode ser aberto pelo fluxo desse destino', () => {
  const bundle = sealConnectionCredentials(fake, recipient.publicKey, id, 'avantaprecos');
  assert.deepEqual(openConnectionCredentials(bundle, recipient.privateKey, id, 'avantaprecos'), fake);
  assert.throws(() => openConnectionCredentials(bundle, recipient.privateKey, id, 'anuncios'));
});
