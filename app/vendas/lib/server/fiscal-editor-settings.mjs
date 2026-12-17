import {fiscalPreviewIssuer} from '../fiscal-documents-bridge.mjs';
import {padroesFiscaisEmpresa} from '../../../lib/fiscal-produto.mjs';
import {createCompanyFiscalDefaultsRepository,validateCompanyFiscalDefaults} from '../fiscal-company-defaults.mjs';
import {evaluateAccessDecision} from '../access-control.mjs';
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const reply=(status,body)=>Response.json(body,{status,headers:{'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff'}});
export function createFiscalEditorSettingsRepository({pool,issuerResolver,environment='homologacao'}){
 const defaults=createCompanyFiscalDefaultsRepository(pool);
 async function loadPricing(companyId) {
  const [tables,prices,clients,base]=await Promise.all([
 pool.query('select id,nome,padrao from public.custos_tabelas_preco where empresa_id=$1 and ativo=true order by padrao desc,nome,id',[companyId]),
 pool.query('select t.id,p.id as produto_id,p.sku,i.preco from public.custos_tabelas_preco t join public.custos_tabela_preco_itens i on i.tabela_preco_id=t.id join public.vendas_mobile_catalogo_produtos p on p.id=i.produto_id join public.vendas_mobile_catalogos c on c.id=p.catalogo_id and c.empresa_id=t.empresa_id where t.empresa_id=$1 and t.ativo=true',[companyId]),
 pool.query('select c.id,c.tabela_preco_id from public.vendas_clientes c join public.custos_tabelas_preco t on t.empresa_id=c.empresa_id and t.id=c.tabela_preco_id and t.ativo=true where c.empresa_id=$1',[companyId]),
 pool.query('select p.id as produto_id,p.sku,p.preco_venda from public.vendas_mobile_catalogo_produtos p join public.vendas_mobile_catalogos c on c.id=p.catalogo_id where c.empresa_id=$1 and c.ativo=true and p.ativo=true and p.excluido_em is null',[companyId])
  ]);
  const basePrices=Object.fromEntries(base.rows.map(p=>[p.sku,Number(p.preco_venda)]));
  const basePricesById=Object.fromEntries(base.rows.filter(p=>p.produto_id).map(p=>[p.produto_id,Number(p.preco_venda)]));
  return {defaultPriceTableId:String(tables.rows[0]?.id||'standard'),priceTables:tables.rows.length?tables.rows.map(t=>({id:t.id,name:t.nome,pricesByProductId:t.padrao?basePricesById:{...basePricesById,...Object.fromEntries(prices.rows.filter(p=>p.id===t.id&&p.produto_id).map(p=>[p.produto_id,Number(p.preco)]))},prices:t.padrao?basePrices:{...basePrices,...Object.fromEntries(prices.rows.filter(p=>p.id===t.id).map(p=>[p.sku,Number(p.preco)]))}})):[{id:'standard',name:'Preço do cadastro',prices:basePrices,pricesByProductId:basePricesById}],clientPriceTables:Object.fromEntries(clients.rows.map(c=>[c.id,c.tabela_preco_id]))};
 }
 return {loadDefaults:defaults.load,loadPricing,
 async load(companyId){
  const issuer=await issuerResolver?.({companyId,includeDanfeLogo:true});
  const [pricing,messages,numbering]=await Promise.all([
   loadPricing(companyId),
 pool.query('select id,titulo,destino,mensagem from public.vendas_fiscal_mensagens where empresa_id=$1 order by titulo,id',[companyId]),
   pool.query(`select series from fiscal_private.number_sequences
    where company_id=$1 and establishment_id=$2 and document_type='nfe' and environment=$3 and active=true
    order by updated_at desc limit 1`,[companyId,issuer?.establishmentId||companyId,environment]),
  ]);
  const fiscal=issuer?.fiscalConfiguration||{};
  return {...pricing,previewIssuer:fiscalPreviewIssuer(issuer),danfeLogo:issuer?.danfeLogo || '',companyTaxes:padroesFiscaisEmpresa(issuer),
   companyCfops:{internal:String(fiscal.cfopInternal||''),interstate:String(fiscal.cfopInterstate||'')},
   series:numbering.rows[0]?.series == null ? '' : String(Number(numbering.rows[0].series)),number:'',
   messages:messages.rows.map(m=>({id:m.id,title:m.titulo,target:m.destino,text:m.mensagem}))};
 },
 async create(companyId,actorId,message){const result=await pool.query('insert into public.vendas_fiscal_mensagens(id,empresa_id,titulo,destino,mensagem,criado_por) values($1,$2,$3,$4,$5,$6) on conflict(id) do nothing returning id',[message.id,companyId,message.title,message.target,message.text,actorId]);if(!result.rows[0]){const existing=await pool.query('select titulo,destino,mensagem from public.vendas_fiscal_mensagens where empresa_id=$1 and id=$2',[companyId,message.id]);const row=existing.rows[0];if(!row||row.titulo!==message.title||row.destino!==message.target||row.mensagem!==message.text)throw Error('CONFLICT');}return message;}
};}
export async function handleFiscalEditorSettings({request,runtime,companyId,defaultsWriter}){
 if(!UUID.test(companyId||'')||!['GET','POST','PATCH'].includes(request.method))return reply(400,{ok:false,message:'Perfil ou operação inválida.'});
 if(!runtime?.configured||!runtime.fiscalEditorRepository)return reply(503,{ok:false,message:'As opções da emissão estão indisponíveis.'});
 try{const access=await runtime.accessResolver.resolve(request,{companyId});if(!access?.authenticated)return reply(401,{ok:false,message:'Confirme novamente sua sessão.'});const pricingOnly=request.method==='GET'&&new URL(request.url).searchParams.get('section')==='pricing';
 const permissions=pricingOnly?['sales.create','services.create','sales.edit','services.edit']:[request.method==='GET'?'fiscal.prepare':'fiscal.configure'];
 const allowed=permissions.some(permission=>{
  const decision=evaluateAccessDecision({boundary:access.boundary,effectivePermissions:access.effectivePermissions,permission});
  return decision.allowed&&decision.session.companyId===companyId;
 });
 if(!allowed)return reply(403,{ok:false,message:'Seu acesso não permite esta ação no perfil.'});
 if(pricingOnly)return reply(200,{ok:true,pricing:await runtime.fiscalEditorRepository.loadPricing(companyId)});
 if(request.method==='GET'&&new URL(request.url).searchParams.get('section')==='defaults')return reply(200,{ok:true,defaults:await runtime.fiscalEditorRepository.loadDefaults(companyId),canManage:access.effectivePermissions?.['fiscal.configure']===true});
 if(request.method==='PATCH'){let body;try{const raw=await request.text();if(new TextEncoder().encode(raw).length>400000)return reply(413,{ok:false,message:'Os padrões excedem o limite permitido.'});body=JSON.parse(raw);}catch{return reply(400,{ok:false,message:'Revise os padrões fiscais.'});}if(!body||Object.keys(body).some(key=>!['defaults','version'].includes(key))||typeof body.version!=='string'||!/^([a-f0-9]{64})$/.test(body.version)||validateCompanyFiscalDefaults(body.defaults))return reply(400,{ok:false,message:validateCompanyFiscalDefaults(body?.defaults)||'Atualize os padrões antes de salvar.'});if(!defaultsWriter)return reply(503,{ok:false,message:'A gravação dos padrões não está disponível.'});try{return reply(200,{ok:true,defaults:await defaultsWriter(companyId,body.defaults,body.version)});}catch(error){return reply(error.status|| (error.message==='CONFLICT'?409:503),{ok:false,message:error.status?error.message:error.message==='CONFLICT'?'Os padrões foram alterados em outra tela. Atualize e confira antes de salvar novamente.':'Não foi possível salvar os padrões fiscais. Os dados continuam nesta tela.'});}}
 if(request.method==='GET')return reply(200,{ok:true,editor:await runtime.fiscalEditorRepository.load(companyId),canManage:access.effectivePermissions?.['fiscal.configure']===true});
 if(Number(request.headers.get('content-length')||0)>24000)return reply(413,{ok:false,message:'A mensagem excede o tamanho permitido.'});const raw=await request.text();if(new TextEncoder().encode(raw).length>24000)return reply(413,{ok:false,message:'A mensagem excede o tamanho permitido.'});let body;try{body=JSON.parse(raw);}catch{return reply(400,{ok:false,message:'Revise os dados da mensagem.'});}const message=body?.message;if(!message||Object.keys(message).some(k=>!['id','title','target','text'].includes(k))||!UUID.test(message.id||'')||!['additional','fiscal','internal'].includes(message.target)||typeof message.title!=='string'||!message.title.trim()||message.title.length>80||typeof message.text!=='string'||!message.text.trim()||message.text.length>(message.target==='additional'?5000:2000))return reply(400,{ok:false,message:'Informe título, destino e texto válidos para a mensagem.'});return reply(200,{ok:true,message:await runtime.fiscalEditorRepository.create(companyId,access.boundary.userId,{...message,title:message.title.trim(),text:message.text.trim()})});
 }catch(error){return reply(error.message==='CONFLICT'?409:503,{ok:false,message:error.message==='CONFLICT'?'Esta mensagem foi alterada; atualize as opções.':'Não foi possível carregar ou salvar as opções da emissão.'});}}
