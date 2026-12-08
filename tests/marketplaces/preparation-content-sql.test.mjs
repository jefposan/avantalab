import { sqlDeTesteURL } from '../helpers/sql-historico.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {PGlite} from '@electric-sql/pglite';
test('salvar preparação é atômico, protege empresa/revisão e conserva identidade, capa, preço e estoque',async()=>{
 const db=new PGlite();try{
  await db.exec('create schema auth;create role anon;create role authenticated;create role service_role;create table auth.users(id uuid primary key);create table empresas(id uuid primary key);create table usuarios_empresa(user_id uuid,empresa_id uuid,status text,perfil text);create table empresa_modulos(empresa_id uuid,modulo_id text,ativo boolean,expira_em timestamptz);create table marketplace_connections(id uuid primary key,empresa_id uuid,provider text);');
  for(const f of ['20261011200000_marketplace_local_products.sql','20261026030000_marketplace_preparation_content.sql','20261208150000_marketplace_preparation_cover_terms.sql'])await db.exec(readFileSync(sqlDeTesteURL(f),'utf8'));
  const company=crypto.randomUUID(),actor=crypto.randomUUID(),other=crypto.randomUUID();await db.query('insert into empresas values($1),($2)',[company,other]);await db.query('insert into auth.users values($1)',[actor]);await db.query("insert into usuarios_empresa values($1,$2,'ativo','administrador')",[actor,company]);await db.query("insert into empresa_modulos values($1,'marketplaces',true,null)",[company]);
  const product=(await db.query("select marketplace_product_command($1,$2,'create',$3,$4) result",[company,actor,JSON.stringify({name:'Produto original',ean:'7899882311471',price_cents:12345,stock_quantity:2,physical_confirmation:true,pictures:['https://cdn.example/capa.jpg']}),crypto.randomUUID()])).rows[0].result.product_id;
  const read=async()=>(await db.query('select * from marketplace_products where id=$1',[product])).rows[0];const original=await read(),input={description:'Ficha completa',pictures:['https://cdn.example/capa.jpg','https://cdn.example/lado.jpg'],attributes:[{id:'POWER',name:'Potência',value:'400 W'}]};
  const save=(tenant=company,revision=original.revision,data=input)=>db.query('select marketplace_product_content_save($1,$2,$3,$4,$5,$6)',[tenant,actor,product,revision,JSON.stringify(data),crypto.randomUUID()]);
  await assert.rejects(save(other),/cadastro mudou/);await assert.rejects(save(company,0),/cadastro mudou/);await assert.rejects(save(company,original.revision,{...input,stock_quantity:999}),/Ficha inválida/);await save();const saved=await read();assert.equal(saved.name,original.name);assert.equal(saved.ean,original.ean);assert.equal(saved.price_cents,original.price_cents);assert.equal(saved.stock_quantity,original.stock_quantity);assert.equal(saved.pictures[0],original.pictures[0]);assert.deepEqual(saved.attributes,input.attributes);assert.equal(saved.publication_form.attributes.POWER,'400 W');assert.equal(saved.revision,original.revision+1);
  const reordered = [...saved.pictures].reverse();
  await assert.rejects(save(company,saved.revision,{...input,pictures:reordered}),/Preserve a capa/);
  await assert.rejects(save(company,saved.revision,{...input,pictures:[reordered[0]],picture_url:reordered[0]}),/Preserve a capa/);
  await save(company,saved.revision,{...input,pictures:reordered,picture_url:reordered[0],commercial_terms:{listingType:'gold_special',warrantyType:'seller',warrantyTime:'3 meses'}});
  const changed=await read();
  assert.deepEqual(changed.pictures,reordered);
  assert.equal(changed.publication_form.pictureUrl,reordered[0]);
  assert.equal(changed.publication_form.warrantyTime,'3 meses');
  assert.equal(changed.price_cents,original.price_cents);
  assert.equal(changed.stock_quantity,original.stock_quantity);
  assert.equal((await db.query("select has_function_privilege('authenticated','marketplace_product_content_save(uuid,uuid,uuid,bigint,jsonb,uuid)','EXECUTE') allowed")).rows[0].allowed,false);
 }finally{await db.close();}
});
