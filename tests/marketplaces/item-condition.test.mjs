import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mercadoLivreItemCondition,mercadoLivreConditionValueIds} from '../../app/modules/marketplaces/item-condition.ts';
import {normalizeListing} from '../../app/modules/marketplaces/services/listing-model.ts';
import {magaluPublicationErrors} from '../../app/modules/marketplaces/magalu-publication-model.ts';
test('atributo oficial prevalece sobre new legado e sobrevive à leitura de anúncios',()=>{
 const item={id:'MLB123456789',seller_id:1,condition:'new',attributes:[{id:'ITEM_CONDITION',value_id:'46759135',value_name:'Caixa aberta'}]};
 assert.equal(mercadoLivreItemCondition(item),'open_box');assert.equal(normalizeListing(item,'1').condition,'open_box');
 for(const [condition,value_id] of Object.entries(mercadoLivreConditionValueIds))assert.equal(mercadoLivreItemCondition({...item,attributes:[{id:'ITEM_CONDITION',value_id}]}),condition);
 assert.equal(mercadoLivreItemCondition({condition:'used'}),'used');assert.equal(mercadoLivreItemCondition({...item,attributes:[{id:'ITEM_CONDITION',value_id:'future'}]}),'');
});
test('Magalu não converte caixa aberta em Novo; escolha não preenchida continua inválida',()=>{
 const source=readFileSync('app/marketplaces/MagaluListing.tsx','utf8');assert.match(source,/condition: local.publication_form.condition === 'open_box' \? ''/);
 assert.match(source,/<option value="">Selecione a condição<\/option>/);
 assert.ok(magaluPublicationErrors({condition:''},{pictures:[]},[],[]).condition);
});
