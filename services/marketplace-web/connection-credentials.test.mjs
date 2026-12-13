import assert from 'node:assert/strict';
import { generateKeyPairSync, randomBytes } from 'node:crypto';
import test from 'node:test';
import { connectionEnvironmentOption, openConnectionCredentials, sealConnectionCredentials } from './connection-credentials.mjs';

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

const pontoFake = {
  NEXT_PUBLIC_SUPABASE_URL: 'https://ficticio.supabase.co',
  NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon-ficticio',
  SUPABASE_SERVICE_ROLE_KEY: 'servidor-ficticio',
  REP_P_COFRE_CHAVE_BASE64: randomBytes(32).toString('base64'),
  AWS_ACCESS_KEY_ID: 'aws-ficticio', AWS_SECRET_ACCESS_KEY: 'segredo-aws-ficticio',
  AWS_REGION: 'sa-east-1', AWS_FACIAL_EVIDENCE_BUCKET: 'bucket-ficticio',
};
test('Ponto reaproveita bytes originais somente das configurações necessárias, sem billing ou OAuth',()=>{
 const original={...pontoFake,AWS_BILLING_SECRET_ACCESS_KEY:'nao-transferir',OPENAI_ADMIN_KEY:'nao-transferir',MERCADOLIVRE_CLIENT_SECRET:'nao-transferir',ASAAS_WEBHOOK_TOKEN:'nao-transferir'};
 const before={...original},bundle=sealConnectionCredentials(original,recipient.publicKey,id,'ponto');
 assert.deepEqual(openConnectionCredentials(bundle,recipient.privateKey,id,'ponto'),pontoFake);
 assert.deepEqual(original,before);
 for(const value of Object.values(pontoFake))assert.equal(JSON.stringify(bundle).includes(value),false);
 assert.throws(()=>openConnectionCredentials(bundle,recipient.privateKey,id,'anuncios'));
 assert.throws(()=>openConnectionCredentials(bundle,recipient.privateKey,id,'avantaprecos'));
 assert.throws(()=>openConnectionCredentials(bundle,recipient.privateKey,randomBytes(16).toString('hex'),'ponto'));
});
test('Ponto não transfere configuração incompleta nem troca silenciosamente a chave do cofre',()=>{
 for(const name of ['SUPABASE_SERVICE_ROLE_KEY','REP_P_COFRE_CHAVE_BASE64','AWS_SECRET_ACCESS_KEY'])assert.throws(()=>sealConnectionCredentials({...pontoFake,[name]:''},recipient.publicKey,id,'ponto'));
 assert.throws(()=>sealConnectionCredentials({...pontoFake,REP_P_COFRE_CHAVE_BASE64:'invalida'},recipient.publicKey,id,'ponto'));
 assert.throws(()=>sealConnectionCredentials(pontoFake,recipient.publicKey,id,'outro-projeto'));
});
test('envelope do Ponto expira em trinta minutos, mesmo sem alteração no armazenamento',t=>{
 t.mock.timers.enable({apis:['Date'],now:1900000000000});
 const bundle=sealConnectionCredentials(pontoFake,recipient.publicKey,id,'ponto');
 assert.deepEqual(openConnectionCredentials(bundle,recipient.privateKey,id,'ponto'),pontoFake);
 t.mock.timers.tick(30*60_000);
 assert.throws(()=>openConnectionCredentials(bundle,recipient.privateKey,id,'ponto'),/expirada/);
});

test('somente o SDK declarado público usa Config; todas as credenciais de servidor continuam Secret',()=>{
 for(const name of ['NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_ANON_KEY','NEXT_PUBLIC_AWS_COGNITO_IDENTITY_POOL_ID'])assert.equal(connectionEnvironmentOption(name),'--no-sensitive');
 for(const name of ['SUPABASE_SERVICE_ROLE_KEY','REP_P_COFRE_CHAVE_BASE64','AWS_SECRET_ACCESS_KEY','ASAAS_API_KEY','MERCADOLIVRE_CLIENT_SECRET'])assert.equal(connectionEnvironmentOption(name),'--sensitive');
 assert.throws(()=>connectionEnvironmentOption('NEXT_PUBLIC_CHAVE_PRIVADA_INVENTADA'));
});
