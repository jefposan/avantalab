import {productPackageDimensions} from '../../app/modules/marketplaces/publication-shipping.ts';
import sharp from 'sharp';
import test from 'node:test';import assert from 'node:assert/strict';import {registerHooks} from 'node:module';import {existsSync} from 'node:fs';import {resolve,dirname} from 'node:path';import {pathToFileURL} from 'node:url';
const root=resolve(import.meta.dirname,'../..'),data=code=>({url:'data:text/javascript,'+encodeURIComponent(code),shortCircuit:true});
const hook=registerHooks({resolve(s,c,next){
 if(s==='server-only')return data('export {}');if(s==='next/server')return data('export const NextResponse={json:(v,o)=>Response.json(v,o)}');
 if(s.endsWith('/management-access'))return data(`export class MarketplaceError extends Error{constructor(status,code,message){super(message);this.status=status;this.code=code}};export function managementFailure(e){return Response.json({message:e.message},{status:e.status||503})};export async function authorizeMarketplace(req,id,permission){if(permission!=='manage'||id!=='company'||req.headers.get('authorization')!=='Bearer manager')throw new MarketplaceError(403,'forbidden','Negado');return {db:globalThis.prepDb,empresaId:id,usuario:{id:'actor'}}}`);
 if(s.endsWith('/mercadolivre-management'))return data(`export async function loadConnection(db,company,id){if(company!=='company'||id!=='account')throw Object.assign(Error('Conta inválida'),{status:403});return {id,empresa_id:company}};export async function uploadMercadoLivrePicture(db,c,bytes,mime){db.uploads.push({bytes,mime});return {id:'photo-new-123',secure_url:'https://http2.mlstatic.com/new.jpg'}}`);
 if(s==='./local-products')return data(`export async function getLocalProduct(db,company,id){if(company!=='company'||id!=='product')throw Object.assign(Error('Cadastro alheio'),{status:404});return db.product}`);
 if(s==='./mercadolivre-publication')return data(`export async function prepareLocalProductPublication(db,c,id){return {result:{localProductId:id,constraints:{maxTitleLength:60},requiredAttributes:[{id:'POWER',name:'Potência',values:[]}],optionalAttributes:[{id:'COLOR',name:'Cor',values:[{id:'black',name:'Preto'}]}]}}}`);
 const f=s.startsWith('@/')?resolve(root,s.slice(2)):s.startsWith('.')&&c.parentURL?.startsWith('file:')?resolve(dirname(new URL(c.parentURL).pathname),s):null;if(f&&existsSync(f+'.ts'))return next(pathToFileURL(f+'.ts').href,c);return next(s,c);
}});
const photo=await import('../../app/api/modulos/marketplaces/preparar/foto/route.ts'),content=await import('../../app/api/modulos/marketplaces/preparar/conteudo/route.ts');hook.deregister();
function fixture(){const db={uploads:[],calls:[],product:{id:'product',name:'Produto real',ean:'7897181903311',sku:'SKU-REAL',price_cents:12990,revision:7,pictures:['https://cdn.example/capa.jpg'],attributes:[{id:'BRAND',name:'Marca',value:'Marca real'}]},async rpc(name,args){db.calls.push({name,args});return {data:{product_id:'product'},error:null}}};globalThis.prepDb=db;return db;}
function req(body,token='manager'){return new Request('http://local',{method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify({empresaId:'company',connectionId:'account',...body})});}
test('foto da preparação exige gestão/conta e arquivo válido; upload não cria anúncio',async()=>{const db=fixture(),body={mime:'image/png',base64:Buffer.from([137,80,78,71,13,10,26,10]).toString('base64')};assert.equal((await photo.POST(req(body,'viewer'))).status,403);assert.equal((await photo.POST(req({...body,connectionId:'other'}))).status,403);assert.equal((await photo.POST(req({...body,base64:Buffer.from('HTML').toString('base64')}))).status,400);assert.equal(db.uploads.length,0);const result=await photo.POST(req(body));assert.equal(result.status,200);assert.equal((await result.json()).id,'photo-new-123');assert.equal(db.uploads.length,1);assert.equal(db.calls.length,0);});
test('salvar ficha valida categoria e revisão sem aceitar identidade, preço, estoque ou GTIN artificial',async()=>{const db=fixture(),body={productId:'product',revision:7,requestKey:crypto.randomUUID(),form:{description:'Descrição confirmada',attributes:{POWER:'400 W',COLOR:'black'},additionalPictures:['https://http2.mlstatic.com/new.jpg']}};
 assert.equal((await content.POST(req(body,'viewer'))).status,403);assert.equal((await content.POST(req({...body,revision:6}))).status,409);assert.equal((await content.POST(req({...body,form:{...body.form,attributes:{GTIN:'123'}}}))).status,400);assert.equal(db.calls.length,0);
 assert.equal((await content.POST(req(body))).status,200);assert.equal(db.calls.length,1);const saved=db.calls[0];assert.equal(saved.name,'marketplace_product_content_save');assert.deepEqual(Object.keys(saved.args.p_data).sort(),['attributes','category_id','description','pictures']);assert.deepEqual(saved.args.p_data.pictures,['https://cdn.example/capa.jpg','https://http2.mlstatic.com/new.jpg']);assert.equal(saved.args.p_data.attributes.find(a=>a.id==='COLOR').value,'Preto');
});

test('arquivo WebP da preparação é convertido antes do upload, sem criar anúncio',async()=>{const db=fixture(),bytes=await sharp({create:{width:30,height:20,channels:3,background:'red'}}).webp().toBuffer();const result=await photo.POST(req({mime:'image/webp',base64:bytes.toString('base64')}));assert.equal(result.status,200);assert.equal(db.uploads.length,1);assert.equal(db.uploads[0].mime,'image/jpeg');assert.equal((await sharp(db.uploads[0].bytes).metadata()).format,'jpeg');assert.equal(db.calls.length,0);});

test('corrigir nome na preparação usa transação existente e preserva EAN, SKU e preço do cadastro',async()=>{
 const db=fixture(),body={productId:'product',revision:7,requestKey:crypto.randomUUID(),form:{name:'Mini Processador Lenoxx PMP435 Vermelho',description:'Descrição',attributes:{},additionalPictures:[],ean:'outro',price:1,stock:999}};db.product.attributes[0].valueId='brand-id';
 assert.equal((await content.POST(req({...body,form:{...body.form,name:'a'.repeat(61)}}))).status,400);assert.equal(db.calls.length,0);
 assert.equal((await content.POST(req(body))).status,200);const saved=db.calls[0];assert.equal(saved.name,'marketplace_product_content_save');assert.equal(saved.args.p_data.name,body.form.name);assert.equal('ean'in saved.args.p_data,false);assert.equal('sku'in saved.args.p_data,false);assert.equal('price_cents'in saved.args.p_data,false);assert.equal('stock'in saved.args.p_data,false);
 assert.deepEqual(saved.args.p_data.attributes,[{id:'BRAND',name:'Marca',value:'Marca real',valueId:'brand-id'}],'gravação preserva o identificador da característica');
 db.product.catalog_product_id='MLB123';assert.equal((await content.POST(req(body))).status,400);assert.equal(db.calls.length,1);
});
test('salvar conteúdo de catálogo sem editar nome preserva o nome local mesmo se a ficha oficial divergir',async()=>{
 const db=fixture();db.product.catalog_product_id='MLB123';db.product.name='Nome local preservado '.repeat(4);
 const body={productId:'product',revision:7,requestKey:crypto.randomUUID(),form:{description:'Descrição',attributes:{},additionalPictures:[]}};
 assert.equal((await content.POST(req(body))).status,200);assert.equal(db.calls[0].name,'marketplace_product_content_save');assert.equal('name'in db.calls[0].args.p_data,false);
});


test('salvar embalagem grava os quatro atributos com precisão e rejeita medidas incompletas',async()=>{
 const db=fixture();
 const dimensions={height:66,width:13.8,length:50.8,weightKg:3.625};
 const body={productId:'product',revision:7,requestKey:crypto.randomUUID(),form:{description:'Descrição',attributes:{},additionalPictures:[],packageDimensions:dimensions}};
 for(const incomplete of [{height:66},{...dimensions,weightKg:0},{...dimensions,width:'13.8'}]){
  const response=await content.POST(req({...body,form:{...body.form,packageDimensions:incomplete}}));
  assert.equal(response.status,400);
 }
 assert.equal(db.calls.length,0);
 assert.equal((await content.POST(req(body))).status,200);
 const {attributes}=db.calls[0].args.p_data;
 assert.deepEqual(productPackageDimensions({product:{attributes}}),dimensions);
 assert.equal(attributes.find(a=>a.id==='BRAND').value,'Marca real');
 assert.equal(attributes.find(a=>a.id==='SELLER_PACKAGE_WIDTH').value,'13.8 cm');
});

test('ficha de catálogo permite escolher outra foto cadastrada como capa sem perder fotos', async () => {
  const db = fixture();
  db.product.catalog_product_id = 'MLB123';
  const second = 'https://cdn.example/lado.jpg';
  db.product.pictures.push(second);
  const form = { description: 'Descrição', attributes: {}, additionalPictures: [], pictureUrl: second };
  const body = { productId: 'product', revision: 7, requestKey: crypto.randomUUID(), form };
  assert.equal((await content.POST(req({...body,form:{...form,pictureUrl:'https://cdn.example/fora.jpg'}}))).status,400);
  assert.equal(db.calls.length,0);
  assert.equal((await content.POST(req(body))).status,200);
  assert.deepEqual(db.calls[0].args.p_data.pictures,[second,'https://cdn.example/capa.jpg']);
  assert.equal(db.calls[0].args.p_data.picture_url,second);
});
