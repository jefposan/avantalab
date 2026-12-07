import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

class MarketplaceError extends Error {
  constructor(status, code, message, fields, details) {
    super(message);
    Object.assign(this, {status, code, fields, details});
  }
}

test('recusa e envio incerto ficam registrados por conta e uma resposta incerta impede outro envio', async () => {
  const company = 'empresa', product = 'produto', attempt = 'tentativa', batchKey = 'lote';
  const rows = ['jeff', 'aline', 'cidy', 'adriano', 'saldao'].map(connection_id => ({
    empresa_id: company, product_id: product, connection_id, status: 'not_sent',
    form: {localProductId: product}, updated_at: 'anterior',
  }));
  const sends = [];
  const db = {from(table) {
    const filters = [];
    let update;
    const q = {
      select: () => q,
      update: payload => { update = payload; return q; },
      eq: (key,value) => { filters.push(row => row[key] === value); return q; },
      in: (key,values) => { filters.push(row => values.includes(row[key])); return q; },
      order: () => q, abortSignal: () => q,
      maybeSingle: async () => ({data: matching()[0] || null, error: null}),
      then(resolve) { return Promise.resolve({data: matching(), error: null}).then(resolve); },
    };
    function matching() {
      const found = (table === 'marketplace_publication_reviews' ? rows : []).filter(row => filters.every(fn => fn(row)));
      if (update) found.forEach(row => Object.assign(row,update));
      return found;
    }
    return q;
  }};
  const exports = {};
  const source = readFileSync('app/modules/marketplaces/services/publication-review.ts','utf8');
  vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports,require(name) {
    if (name.endsWith('/management-access')) return {MarketplaceError};
    if (name.endsWith('/listing-model')) return {
      uuidIsValid: value => typeof value === 'string', objectValue: value => value || {},
      listingIdIsValid: value => typeof value === 'string' && value.startsWith('MLB'),
    };
    if (name.endsWith('/multi-publication')) return {
      reserveMercadoLivreDestinationKey: async () => attempt,
      publishMultiDestination: async (_db,_tenant,_actor,{connectionId}) => {
        sends.push(connectionId);
        if (connectionId === 'cidy') throw new MarketplaceError(400,'invalid_fields','Valide a marca.',{},'moderations.seller.not_authorized');
        if (connectionId === 'saldao') throw new MarketplaceError(409,'saldao_stock_changed','Saldo Saldão alterado. Prepare novamente.');
        if (connectionId === 'adriano') throw new MarketplaceError(503,'mutation_uncertain','Resposta não chegou.');
        return {listing:{id:'MLB123456',status:'active'}};
      },
    };
    return {};
  }});
  const publish = connectionId => exports.submitReviewedPublication(db,company,'operador',{connectionId,batchKey,form:{localProductId: product}});
  await publish('jeff');
  await assert.rejects(publish('cidy'),/Valide a marca/);
  await assert.rejects(publish('adriano'),/Resposta não chegou/);
  await assert.rejects(publish('adriano'),/Confira o resultado/);
  await assert.rejects(publish('saldao'),/Saldo Saldão alterado/);
  const result = (await exports.readPublicationReviews(db,company,[product],AbortSignal.timeout(1000))).get(product);
  assert.deepEqual(Array.from(result,r => r.status),['published','not_sent','rejected','uncertain','rejected']);
  assert.equal(result[2].destination,'account');
  assert.equal(result[4].destination,'product','mudança de saldo anterior ao POST permite revisar o produto, sem travar como envio incerto');
  assert.match(result[2].details,/moderations.seller.not_authorized/);
  assert.deepEqual(sends,['jeff','cidy','adriano','saldao']);
  const rechecked = await exports.revalidatePublicationReview(db,company,{productId:product,connectionId:'adriano'});
  assert.equal(rechecked.status,'uncertain');
  assert.deepEqual(sends,['jeff','cidy','adriano','saldao']);
});
