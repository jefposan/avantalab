import {legendaCompartilhamento} from '../../app/ofertas/saldao-aline/compartilhar-oferta.ts';
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {OFFERS_COMPANY as company,projectOffers,publicImage,OFFERS_CONTACTS,offerPermalink,offerShareCaption} from '../../app/modules/ofertas/catalog.ts';
function fixture(){const row=x=>({empresa_id:company,...x});return {products:[row({id:'p',name:'Café',pictures:['https://http2.mlstatic.com/photo.jpg'],price_cents:55090,internal_notes:'SECRET',cost:123})],warehouses:[row({id:'online',is_online:true}),row({id:'sale',is_online:false})],balances:[row({warehouse_id:'online',product_id:'p',quantity:3}),row({warehouse_id:'sale',product_id:'p',quantity:2})],posts:[row({product_id:'p',revision:1,draft:{description:'Antigo',priceCents:45000}}),row({product_id:'p',revision:2,draft:{description:'Cafeteira',condition:'detailed',details:'Sem caixa',priceCents:49500}})],links:['a','b'].map((id,i)=>row({product_id:'p',connection_id:id,provider:'mercado_livre',provider_listing_id:`MLB${i+1}`,status:'active'})),listings:['a','b'].map((id,i)=>row({connection_id:id,provider:'mercado_livre',provider_listing_id:`MLB${i+1}`,status:'active',snapshot:{id:`MLB${i+1}`,status:'active',currency:'BRL',stock:3,price:i?496:495,permalink:`https://produto.mercadolivre.com.br/MLB-${i+1}-produto-_JM`}})),accounts:['a','b'].map(id=>row({id,provider:'mercado_livre',status:'connected',seller_name:id,token_sealed:'SECRET'})),labels:[row({connection_id:'a',local_label:'ALINE'})]};}
test('um produto, contas com seus preços e links; saldo Online nunca soma anúncios',()=>{const [p]=projectOffers(fixture());assert.equal(p.online.quantity,3);assert.equal(p.clearance.quantity,2);assert.equal(p.online.links.length,2);assert.equal(p.online.links.find(l=>l.url.includes('MLB-1-')).priceCents,49500);assert.equal(p.online.links.find(l=>l.url.includes('MLB-2-')).priceCents,49600);assert.equal(p.clearance.priceCents,49500);assert.equal(p.description,'Cafeteira');assert.equal(p.referenceCents,55090);assert.doesNotMatch(JSON.stringify(p),/SECRET|token_sealed|empresa_id|connection_id|internal_notes|cost|ALINE|seller_name|account/);});
test('sem estoque desaparece; sem post usa Médio sem inventar condição',()=>{const f=fixture();f.posts=[];const p=projectOffers(f)[0];assert.equal(p.clearance.priceCents,38563);assert.equal(p.condition,'Consulte a condição');f.balances.forEach(b=>b.quantity=0);assert.equal(projectOffers(f).length,0);});
test('reposição é refletida por nova leitura; empresa diferente nunca é pública',()=>{const f=fixture();f.balances.forEach(b=>b.quantity=0);assert.equal(projectOffers(f).length,0);f.balances[0].quantity=1;assert.equal(projectOffers(f)[0].online.quantity,1);f.products[0].empresa_id='other';assert.equal(projectOffers(f).length,0);});
test('saldo desconhecido, produto e estoque arquivados não se tornam ofertas',()=>{for(const edit of [f=>f.balances.forEach(b=>b.quantity=null),f=>f.products[0].archived_at='now',f=>f.warehouses[1].archived_at='now']){const f=fixture();edit(f);const p=projectOffers(f)[0];if(p)assert.equal(p.clearance,null);else assert.equal(projectOffers(f).length,0);}});
test('links inválidos, moedas e contas desconectadas não viram compra',()=>{for(const edit of [f=>f.listings.forEach(l=>l.snapshot.permalink='https://mercadolivre.com.br.evil.invalid/x'),f=>f.listings.forEach(l=>l.snapshot.currency='USD'),f=>f.listings.forEach(l=>l.snapshot.stock=0),f=>f.accounts.forEach(a=>a.status='expired'),f=>f.listings.forEach(l=>l.snapshot.id='other'),f=>f.listings.forEach(l=>l.status='paused')]){const f=fixture();edit(f);const [p]=projectOffers(f);assert.equal(p.online,null);assert.equal(p.clearance.quantity,2);}});
test('estoque Online ambíguo falha fechado e imagens são restritas',()=>{const f=fixture();f.warehouses.push({empresa_id:company,id:'second',is_online:true});assert.throws(()=>projectOffers(f));for(const url of ['javascript:alert(1)','http://http2.mlstatic.com/x','https://http2.mlstatic.com.evil.invalid/x','https://user:pass@http2.mlstatic.com/x'])assert.equal(publicImage(url),null);assert.ok(publicImage('https://http2.mlstatic.com/x'));assert.equal(OFFERS_CONTACTS.length,2);});
test('API fixa empresa e colunas, não aceita parâmetros nem escreve',()=>{const s=readFileSync('app/modules/ofertas/server.ts','utf8'),route=readFileSync('app/modules/ofertas/catalogo-publico.ts','utf8');assert.match(s,/eq\('empresa_id',OFFERS_COMPANY\)/);assert.doesNotMatch(s,/\.select\(['"]\*|\.insert\(|\.update\(|\.delete\(|\.rpc\(/);assert.doesNotMatch(s,/token_sealed|internal_notes|cost_price/);assert.match(route,/function GET\(request: Request\)/);assert.match(route,/simulacaoPixLocalAtiva\(request.url\)/);assert.match(route,/readPublicOffers\(\)/);assert.match(route,/status:503/);assert.doesNotMatch(route,/error\.message|searchParams|\.(insert|update|delete|rpc)\(/);});

test('compartilhar oferta usa URL pública estável com produto selecionado',()=>{const u=new URL(offerPermalink('produto-1'));assert.equal(u.origin,'https://avantalab.com.br');assert.equal(u.pathname,'/ofertas/saldao-aline');assert.equal(u.searchParams.get('oferta'),'produto-1');const ui=readFileSync('app/ofertas/saldao-aline/Catalog.tsx','utf8');assert.match(ui,/navigator.share/);assert.match(ui,/navigator.clipboard/);assert.match(ui,/Compartilhar esta oferta/);assert.match(ui,/setFocusId/);assert.doesNotMatch(ui,/l\.account/);});

test('mobile prioriza menu nativo com URL da oferta; cancelamento não abre fallback',async()=>{
 const {default:vm}=await import('node:vm'),{default:ts}=await import('typescript');
 const source=readFileSync('app/ofertas/saldao-aline/Catalog.tsx','utf8'),start=source.indexOf('async function share('),end=source.indexOf('\n function clearFocus',start),body=source.slice(start,end);
 const calls=[],fallback=[];
 const sandbox={navigator:{share:async payload=>calls.push(payload),clipboard:{writeText:async()=>{throw Error('Native share must be first');}}},offerPermalink,legendaCompartilhamento,shareLock:{current:false},preparedArt:{current:null},artKey:'',setShareMessage:()=>{},setShareFallback:v=>fallback.push(v),Error};
 vm.createContext(sandbox);vm.runInContext(ts.transpileModule(body,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText,sandbox);
 await sandbox.share({id:'p',name:'Produto',description:'Produto',voltage:'220 V',condition:'Novo',details:'Com acessórios'});assert.equal(calls.length,1);assert.equal(calls[0].text,legendaCompartilhamento({id:'p',name:'Produto',description:'Produto',voltage:'220 V',condition:'Novo',details:'Com acessórios'}));assert.equal(calls[0].url,undefined);assert.equal(calls[0].title,'Produto');assert.equal(fallback.length,0);
 sandbox.navigator.share=async()=>{const error=new Error('Cancelado');error.name='AbortError';throw error;};await sandbox.share({id:'p',name:'Produto'});assert.equal(fallback.length,0);
});

test('web permite copiar o link e a descrição do diálogo sem abrir compartilhamento',()=>{const ui=readFileSync('app/ofertas/saldao-aline/Catalog.tsx','utf8');assert.match(ui,/Copiar link e descrição/);assert.match(ui,/Link e descrição copiados/);assert.match(ui,/onClick=\{\(\)=>void copiarCompartilhamento\(\)\}/);const copy=ui.slice(ui.indexOf('async function copiarCompartilhamento('),ui.indexOf('function clearFocus'));assert.match(copy,/navigator.clipboard.writeText\(shareFallback\)/);assert.doesNotMatch(copy,/navigator.share/);});

test('link geral possui imagem social pública JPEG 1200x630 e ofertas usam a arte com foto própria',async()=>{const {default:sharp}=await import('sharp');const path='public/ofertas/ofertas-saldao-aline-compartilhar-v1.jpg',bytes=readFileSync(path),meta=await sharp(bytes).metadata();assert.equal(meta.width,1200);assert.equal(meta.height,630);assert.equal(meta.format,'jpeg');assert.ok(bytes.length<300000);const route=readFileSync('app/ofertas/saldao-aline/page.tsx','utf8');assert.match(route,/return metadadosDoSaldao/);const page=readFileSync('app/modules/ofertas/metadados-saldao.ts','utf8');assert.match(page,/images:\[shareImage\]/);assert.match(page,/summary_large_image/);assert.match(page,/ofertas\/saldao-aline\/imagem/);assert.match(page,/const images=offer.image && value !== null/);assert.match(page,/https:\/\/avantalab.com.br\/ofertas\/ofertas-saldao-aline-compartilhar-v1.jpg/);});

test('contatos do produto incluem nome, link direto e mensagem de oferta, sem enviar automaticamente',async()=>{const {offerContactUrl}=await import('../../app/modules/ofertas/catalog.ts');const offer={id:'p-123',name:'Fogão & café 220V'};for(const contact of OFFERS_CONTACTS){const url=new URL(offerContactUrl(contact.url,offer));assert.equal(url.origin,'https://wa.me');assert.equal(url.pathname,new URL(contact.url).pathname);assert.equal(url.searchParams.get('text'),`Olá! Vim do Ofertas Saldão Aline e gostaria de fazer uma oferta para este produto:\n\n${offer.name}\n\n${offerPermalink(offer.id)}`);assert.deepEqual([...url.searchParams.keys()],['text']);}});
test('contatos gerais identificam a origem sem herdar produto e rejeitam destino não autorizado',async()=>{const {offerContactUrl}=await import('../../app/modules/ofertas/catalog.ts');for(const contact of OFFERS_CONTACTS){const text=new URL(offerContactUrl(contact.url)).searchParams.get('text');assert.equal(text,'Olá! Vim do Ofertas Saldão Aline e gostaria de mais informações.');assert.ok(!text.includes('https://'));}assert.throws(()=>offerContactUrl('https://wa.me/5511000000000'),/inválido/);});

 test('Saldão usa percentuais do perfil sem referência externa e preço salvo no post tem prioridade',()=>{const f=fixture();f.posts=[];assert.equal(projectOffers(f,{minimum:50,medium:80,ideal:95})[0].clearance.priceCents,44072);f.posts=fixture().posts;f.products[0].price_cents=100000;assert.equal(projectOffers(f,{minimum:50,medium:80,ideal:95})[0].clearance.priceCents,49500);});
 test('sem referência nem post não cria preço de venda',()=>{const f=fixture();f.posts=[];f.products[0].price_cents=null;assert.equal(projectOffers(f)[0].clearance.priceCents,null);});

test('post substitui somente Saldão; Online mantém preço próprio de cada anúncio',()=>{const f=fixture();const original=JSON.stringify(f.listings);f.posts[f.posts.length-1].draft.priceCents=12345;const offer=projectOffers(f,{minimum:50,medium:70,ideal:90})[0];assert.equal(offer.clearance.priceCents,12345);assert.deepEqual(offer.online.links.map(l=>l.priceCents),[49500,49600]);assert.equal(JSON.stringify(f.listings),original);});

test('padrão unificado preserva preço, links completos, condição e contatos sem misturar Novo com detalhe',()=>{
 const [offer]=projectOffers(fixture());
 const sale=offerShareCaption({...offer,online:null,voltage:'127 V'}).replaceAll('\u00a0',' ');
 assert.match(sale,/Voltagem: 127 V\n\nCondição: Com detalhe\n\nDetalhe: Sem caixa/);
 assert.match(sale,/De: ~R\$ 550,90~\n\n💰 \*POR APENAS R\$ 495,00\*/);
 assert.ok(sale.includes(`*Link da oferta:*\n${offerPermalink(offer.id)}`));
 for(const contact of OFFERS_CONTACTS)assert.ok(sale.includes(contact.url));
 const online=offerShareCaption({...offer,clearance:null});
 assert.match(online,/Condição: Novo/);assert.doesNotMatch(online,/Sem caixa|Condição: Com detalhe/);
 for(const link of offer.online.links)assert.ok(online.includes(link.url));
 assert.match(online,/A PARTIR DE/);
 const unknown=offerShareCaption({...offer,online:null,referenceCents:null,clearance:{quantity:1,priceCents:null},condition:'Consulte a condição'});
 assert.match(unknown,/Consulte o valor/);assert.doesNotMatch(unknown,/De:|POR APENAS|Condição: Novo/);
});

test('compartilhamento entrega arquivo pronto com legenda e conserva fallback e cancelamento',async()=>{
 const {default:vm}=await import('node:vm'),{default:ts}=await import('typescript');
 const source=readFileSync('app/ofertas/saldao-aline/Catalog.tsx','utf8');
 const body=source.slice(source.indexOf('async function share('),source.indexOf('\n async function copiarCompartilhamento'));
 const calls=[],fallback=[],file={name:'oferta.png'};
 const sandbox={navigator:{canShare:p=>Boolean(p.files),share:async p=>calls.push(p)},shareLock:{current:false},preparedArt:{current:{key:'current',file}},artKey:'current',legendaCompartilhamento,setShareMessage:()=>{},setShareFallback:v=>fallback.push(v),Error};
 vm.createContext(sandbox);vm.runInContext(ts.transpileModule(body,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText,sandbox);
 const [offer]=projectOffers(fixture());await sandbox.share(offer);
 assert.equal(calls[0].files[0],file);assert.equal(calls[0].text,legendaCompartilhamento(offer));assert.equal(calls[0].url,undefined);
 sandbox.preparedArt.current={key:'old',file};await sandbox.share(offer);assert.equal(calls[1].files,undefined);
 sandbox.navigator.share=async()=>{throw Error('Indisponível');};await sandbox.share(offer);assert.equal(fallback[0],calls[0].text);
 sandbox.navigator.share=async()=>{const e=Error();e.name='AbortError';throw e;};await sandbox.share(offer);assert.equal(fallback.length,1);assert.equal(sandbox.shareLock.current,false);
});


test('Online sem anúncio válido não aparece nem ganha link alternativo; Saldão continua independente',()=>{
 const f=fixture();f.links=[];f.listings=[];
 const [offer]=projectOffers(f);assert.equal(offer.online,null);assert.equal(offer.clearance.quantity,2);
 f.balances=f.balances.filter(b=>b.warehouse_id==='online');assert.equal(projectOffers(f).length,0);
});

test('anúncio ligado ao Saldão nunca é link de compra do estoque Online',()=>{
 const f=fixture();f.links.forEach(l=>l.stock_warehouse_id='sale');
 const [offer]=projectOffers(f);assert.equal(offer.online,null);assert.equal(offer.clearance.quantity,2);
});

test('galeria preserva todas as fotos próprias autorizadas, capa e ordem, sem aceitar outro perfil ou bucket privado',()=>{
 const base='https://qzewxhdkwettnlmkjoqd.supabase.co/storage/v1/object/public/marketplace-product-photos/'+company+'/11111111-1111-4111-8111-111111111111/';
 const photos=['a','b','c'].map(c=>base+c.repeat(64));const f=fixture();f.products[0].pictures=[...photos,photos[0]];
 const offer=projectOffers(f)[0];assert.equal(offer.image,photos[0]);assert.deepEqual(offer.images,photos);
 for(const url of [photos[0].replace(company,'22222222-2222-4222-8222-222222222222'),photos[0]+'?token=private',photos[0].replace('/public/','/sign/'),photos[0].replace('qzewxhdkwettnlmkjoqd','other-project')])assert.equal(publicImage(url),null);
});

test('preço editado no AvantaPreços prevalece na vitrine e no compartilhamento do Saldão', () => {
 const f = fixture();
 f.products[0].clearance_price_cents = 44990;
 const [offer] = projectOffers(f);
 assert.equal(offer.clearance.priceCents, 44990);
 assert.equal(offer.referenceCents, 55090);
 assert.deepEqual(offer.online.links.map(link => link.priceCents), [49500, 49600]);
 assert.match(offerShareCaption({...offer, online:null}), /449,90/);
});

test('destaque aparece na vitrine apenas com saldo do Saldão', () => {
 const f = fixture();
 f.products[0].clearance_featured_at = '2026-12-10T19:00:00Z';
 assert.equal(projectOffers(f)[0].featuredAt, f.products[0].clearance_featured_at);
 f.products[0].clearance_featured_at = null;
 assert.equal(projectOffers(f)[0].featuredAt, undefined);
 assert.ok(projectOffers(f)[0].clearance);
 f.products[0].clearance_featured_at = '2026-12-10T19:01:00Z';
 f.balances[1].quantity = 0;
 assert.equal(projectOffers(f)[0].featuredAt, undefined);
});

test('edição da oferta do Saldão prevalece no catálogo sem alterar o post original', () => {
 const f = fixture();
 f.products[0].clearance_offer = { condition:'detailed', description:'Cafeteira revisada', details:'Caixa rasgada' };
 const [offer] = projectOffers(f);
 assert.equal(offer.condition,'Com detalhe');
 assert.equal(offer.description,'Cafeteira revisada');
 assert.equal(offer.details,'Caixa rasgada');
 assert.equal(f.posts[1].draft.details,'Sem caixa');
 f.balances[1].quantity=0;
 assert.equal(projectOffers(f)[0].description,'Cafeteira');
});

test('a vitrine preserva um anúncio válido por conta após a reativação de um associado',()=>{
 const f=fixture();
 const [original]=f.links;
 original.created_at='2026-11-20T15:00:00Z';
 const duplicate={...original,provider_listing_id:'MLB3',created_at:'2026-12-15T15:00:00Z'};
 f.links.unshift(duplicate);
 f.listings.unshift({...f.listings[0],provider_listing_id:'MLB3',snapshot:{...f.listings[0].snapshot,id:'MLB3',price:400,permalink:'https://produto.mercadolivre.com.br/MLB-3-produto-_JM'}});
 const urls=()=>projectOffers(f)[0].online.links.map(link=>link.url);
 assert.deepEqual(urls().map(url=>url.match(/MLB-(\d+)/)[1]),['1','2']);
 original.status='paused';
 assert.deepEqual(urls().map(url=>url.match(/MLB-(\d+)/)[1]),['3','2']);
});

test('a mensagem mantém a URL completa do anúncio e o link curto abre a mesma oferta',async()=>{
 const {encodeOfferId}=await import('../../app/ofertas/saldao-aline/link-curto.ts');
 const {GET}=await import('../../app/o/[codigo]/route.ts');
 const [offer]=projectOffers(fixture());
 const link=offer.online.links[0];
 const id='90394e6e-893f-4d50-9a4e-4b4508d191cb';
 const caption=legendaCompartilhamento({...offer,id,clearance:null,online:{...offer.online,links:[link]}});
 const code=encodeOfferId(id);
 assert.ok(caption.includes(`*Comprar no Mercado Livre:*\n${link.url}`));
 assert.ok(!caption.includes(offer.online.links[1].url));
 assert.ok(caption.includes(`*Link da oferta em até 3 vezes sem juros:*\nPix ou cartão\nhttps://avantalab.com.br/o/${code}`));
 const request=new Request(`https://avantalab.com.br/o/${code}`);
 const response=await GET(request,{params:Promise.resolve({codigo:code})});
 assert.equal(response.status,307);
 assert.equal(response.headers.get('Location'),offerPermalink(id));
 assert.equal((await GET(request,{params:Promise.resolve({codigo:'invalid'})})).status,404);
});

test('agendamento leva o código do pedido somente ao WhatsApp do administrativo', async () => {
 const { whatsappAgendamentoPedido } = await import('../../app/ofertas/saldao-aline/whatsapp-agendamento.ts');
 const codigo = 'ad42b0c6-8e84-4cf2-9315-4af38a3bd9b9';
 const url = new URL(whatsappAgendamentoPedido(codigo));
 assert.equal(url.origin + url.pathname, 'https://wa.me/5511987885611');
 assert.deepEqual(url.searchParams.get('text')?.split('\n\n'), [
  'Olá! Acabei de concluir a compra no Saldão Aline.',
  `Código do pedido: ${codigo}`,
  'Gostaria de combinar a entrega ou a retirada. Podem me ajudar?',
 ]);
});
