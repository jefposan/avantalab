import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

test('piloto valida o Kian na conta solicitada, sem operação de criação de anúncio', async () => {
  const calls = [];
  const exports = {};
  const empresaId = '11111111-1111-4111-8111-111111111111';
  const connectionId = '22222222-2222-4222-8222-222222222222';
  const localProductId = '33333333-3333-4333-8333-333333333333';
  const db = {};
  class MarketplaceError extends Error {
    constructor(status, code, message) { super(message); Object.assign(this, {status, code}); }
  }

  const dependencies = {
    'management-access': {
      MarketplaceError,
      managementFailure: error => Response.json({code:error.code}, {status:error.status}),
      authorizeMarketplace: async (_request, company, permission) => {
        assert.equal(company, empresaId);
        assert.equal(permission, 'manage');
        calls.push('authorize');
        return {db, empresaId};
      },
    },
    'multi-publication': {
      reviewMultiDestination: async (client, company, connection, form) => {
        assert.equal(client, db);
        assert.equal(company, empresaId);
        assert.equal(connection, connectionId);
        assert.equal(form.ean, '7899710028120');
        assert.equal(form.attributes.VOLTAGE, '127V');
        calls.push('review');
        return {form};
      },
    },
    'mercadolivre-management': {
      loadConnection: async (_client, company, connection) => {
        assert.equal(company, empresaId);
        assert.equal(connection, connectionId);
        calls.push('loadConnection');
        return {id: connectionId};
      },
    },
    'mercadolivre-publication': {
      validateMercadoLivrePublication: async (_client, connection, form) => {
        assert.equal(connection.id, connectionId);
        assert.equal(form.packageDimensions.height, 24);
        assert.equal(form.packageDimensions.weightKg, 1);
        calls.push('preflight');
      },
    },
    'listing-model': {
      objectValue: value => value && typeof value === 'object' ? value : {},
      uuidIsValid: value => [empresaId, connectionId, localProductId].includes(value),
    },
  };
  const env = Object.fromEntries(['NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_ANON_KEY','SUPABASE_SERVICE_ROLE_KEY',
    'MARKETPLACE_SECRETS_KEY','MERCADOLIVRE_CLIENT_ID','MERCADOLIVRE_CLIENT_SECRET'].map(key=>[key,'fixture']));
  const source = readFileSync('services/marketplace-validation/handler.ts','utf8');
  vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText, {
    exports, Response, AbortSignal, process:{env},
    fetch: async (url, options) => {
      assert.equal(url, 'https://avantalab.com.br/api/modulos/marketplaces/publicacao-multiconta');
      assert.equal(options.headers.Authorization, 'Bearer fixture');
      assert.equal(options.redirect, 'error');
      const payload = JSON.parse(options.body);
      assert.equal(payload.action, 'preflight');
      assert.equal(payload.connectionId, connectionId);
      assert.equal(payload.form.ean, '7899710028120');
      calls.push('gestao-preflight');
      return Response.json({status:'validated'});
    },
    require: name => dependencies[name.split('/').at(-1)],
  });

  const request = (body, token='fixture') => new Request('https://local/api/validate',{
    method:'POST', headers:token ? {Authorization:`Bearer ${token}`} : {}, body:JSON.stringify(body),
  });
  const form = {localProductId, ean:'7899710028120', attributes:{VOLTAGE:'127V'}, packageDimensions:{height:24,width:15,length:20,weightKg:1}};
  assert.equal((await exports.POST(request({empresaId, connectionId, form},''))).status,401);
  assert.equal((await exports.POST(request({empresaId, connectionId:'invalid', form}))).status,400);
  assert.deepEqual(calls,[]);
  const result=await exports.POST(request({empresaId, connectionId, form}));
  assert.equal(result.status,200);
  assert.deepEqual(await result.json(),{status:'validated'});
  assert.deepEqual(calls,['authorize','review','loadConnection','preflight']);

  calls.length = 0;
  delete env.MARKETPLACE_SECRETS_KEY;
  env.MARKETPLACE_VALIDATION_USE_GESTAO = '1';
  const delegated = await exports.POST(request({empresaId, connectionId, form, action:'publish'}));
  assert.equal(delegated.status,200);
  assert.deepEqual(await delegated.json(),{status:'validated'});
  assert.deepEqual(calls,['gestao-preflight']);
});
