import {sanitizarCnpj,validarCnpj} from '../../../../lib/consultas/validators/cnpj.ts';
export const COMMERCIAL_SUPPLIER_REFERENCE='2026-09-06';const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;const clean=(v,m=1000)=>String(v??'').trim().slice(0,m);const digits=(v)=>clean(v).replace(/\D/g,'');const issue=(code,field,message)=>({code,field,message});
function cnpjDigit(base,weights){const sum=weights.reduce((total,weight,index)=>total+Number(base[index])*weight,0),remainder=sum%11;return remainder<2?0:11-remainder;}export function isValidSupplierCnpj(value){return validarCnpj(String(value??'')).valido;}
function access(context, permission) {
  if (!context || !UUID.test(clean(context.companyId)) || !UUID.test(clean(context.actorId))) {
    return issue('AV-SUPPLIER-SESSION','session','Confirme novamente a sessão e o perfil empresarial.');
  }
  const cadastroEmCustos = context.moduleId === 'custos' && permission === 'stock.entry';
  if (context.moduleId && context.moduleId !== 'vendas' && !cadastroEmCustos) {
    return issue('AV-SUPPLIER-MODULE','module','O acesso não pertence a um módulo de cadastro de fornecedores.');
  }
  if (!context.active || !context.moduleActive || context.effectivePermissions?.[cadastroEmCustos ? 'catalog.edit' : permission] !== true) {
    return issue('AV-SUPPLIER-PERMISSION','permission','Seu acesso não permite trabalhar com fornecedores.');
  }
  return null;
}

const map = (r) => ({
  id:r.id, code:Number(r.codigo), name:clean(r.razao_social), document:clean(r.documento),
  contactName:clean(r.contato_principal), email:clean(r.email), phone:clean(r.telefone),
  active:r.situacao==='ativo', version:Number(r.versao), createdAt:clean(r.criado_em), updatedAt:clean(r.atualizado_em),
});

async function cadastrarFornecedor(input, executar) {
  const { companyId, actorId, name, document, contactName, email, phone } = input;
  try {
    const resultado = await executar({ p_empresa_id: companyId, p_usuario_id: actorId, p_nome: name,
      p_documento: document, p_contato: contactName, p_email: email, p_telefone: phone });
    return { supplier: map(resultado.fornecedor), reused: resultado.reaproveitado === true };
  } catch (error) {
    if (error?.code === '23505') throw Object.assign(error, {code:'AV-SUPPLIER-DUPLICATE'});
    throw error;
  }
}

export function createPostgresCommercialSupplierRepository({pool} = {}) {
  if (!pool?.query) throw new TypeError('Informe o pool PostgreSQL server-side.');
  return Object.freeze({
    async list({companyId,query='',limit=100,offset=0}) {
      const result = await pool.query("select * from public.vendas_fornecedores where empresa_id=$1 and ($2='' or razao_social ilike '%'||$2||'%' or coalesce(documento,'') like '%'||regexp_replace($2,'[^0-9]','','g')||'%') order by situacao,razao_social limit $3 offset $4",[companyId,query,limit,offset]);
      return result.rows.map(map);
    },
    create(input) {
      return cadastrarFornecedor(input, async (params) => {
        const result = await pool.query('select public.vendas_cadastrar_fornecedor_rpc($1,$2,$3,$4,$5,$6,$7) as cadastro',
          [params.p_empresa_id,params.p_usuario_id,params.p_nome,params.p_documento,params.p_contato,params.p_email,params.p_telefone]);
        return result.rows[0]?.cadastro;
      });
    },
  });
}

export function createSupabaseCommercialSupplierRepository({db} = {}) {
  if (!db?.rpc || !db?.from) throw new TypeError('Informe o cliente Supabase server-side.');
  return Object.freeze({
    async list({companyId,limit=100,offset=0}) {
      const {data,error} = await db.from('vendas_fornecedores').select('*').eq('empresa_id', companyId)
        .order('situacao').order('razao_social').range(offset,offset + limit - 1);
      if (error) throw error;
      return (data || []).map(map);
    },
    create(input) {
      return cadastrarFornecedor(input, async (params) => {
        const {data,error} = await db.rpc('vendas_cadastrar_fornecedor_rpc', params);
        if (error) throw error;
        return data;
      });
    },
  });
}
export function createCommercialSupplierService({repository}={}){if(!repository?.list||!repository?.create)throw new TypeError('Informe o repositório server-side de fornecedores.');return Object.freeze({async list({context,query='',limit=100,offset=0}={}){const denied=access(context,'stock.view');if(denied)return {ok:false,suppliers:[],errors:[denied]};try{return {ok:true,suppliers:await repository.list({companyId:context.companyId,query:clean(query,120),limit:Math.min(200,Math.max(1,Number(limit)||100)),offset:Math.max(0,Number(offset)||0)}),errors:[]};}catch{return {ok:false,suppliers:[],errors:[issue('AV-SUPPLIER-STORAGE','storage','Não foi possível carregar os fornecedores.')]};}},async create({context,input}={}){const denied=access(context,'stock.entry');if(denied)return {ok:false,errors:[denied]};const name=clean(input?.name,180),document=sanitizarCnpj(String(input?.document??'')),contactName=clean(input?.contactName,120),email=clean(input?.email,254).toLowerCase(),phone=digits(input?.phone).slice(0,15);const errors=[];if(name.length<2)errors.push(issue('AV-SUPPLIER-NAME','name','Informe a razão social ou o nome do fornecedor.'));if(document&&!isValidSupplierCnpj(document))errors.push(issue('AV-SUPPLIER-CNPJ','document','Informe um CNPJ válido ou deixe o campo vazio.'));if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))errors.push(issue('AV-SUPPLIER-EMAIL','email','Informe um e-mail válido ou deixe o campo vazio.'));if(phone&&![10,11].includes(phone.length))errors.push(issue('AV-SUPPLIER-PHONE','phone','Informe um telefone com DDD ou deixe o campo vazio.'));if(errors.length)return {ok:false,errors};try{return {ok:true,...await repository.create({companyId:context.companyId,actorId:context.actorId,name,document,contactName,email,phone}),errors:[]};}catch(error){return {ok:false,errors:[error?.code==='AV-SUPPLIER-DUPLICATE'?issue(error.code,'document','Já existe um fornecedor com este CNPJ neste perfil.'):issue('AV-SUPPLIER-STORAGE','storage','Não foi possível cadastrar o fornecedor.')]};}}});}
