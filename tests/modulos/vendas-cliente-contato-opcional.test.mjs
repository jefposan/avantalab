import {sanitizarCnpj} from '../../lib/consultas/validators/cnpj.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import {createCommercialCustomerService,isValidCpf,isValidCnpj,validateCommercialCustomerInput} from '../../app/vendas/lib/server/commercial-customer-service.mjs';
import {handleCommercialCustomerRequest} from '../../app/vendas/lib/server/commercial-customer-http.mjs';
import {municipalityIsResolved,resolveMunicipalityCode} from '../../app/vendas/lib/municipality.mjs';
const source=readFileSync('app/vendas/sistema/VendasServicosPrototype.tsx','utf8');
const start=source.indexOf('  const save = async',source.indexOf('function ClientFormDialog('));
const readiness=source.slice(source.indexOf('function clientFiscalRegistrationReady('),source.indexOf('function ClientFormDialog('));
const code=readiness+source.slice(start,source.indexOf('\n  const isIndividual = form.profile',start));
function run(contact={}, persist=async()=>({ok:true})){
 let saved,error,closed=false;
 const form={profile:'Pessoa física',document:'52998224725',legalName:'Cliente sintético',tradeName:'',contactName:'',email:'',phone:'',cep:'01001000',street:'Rua de teste',number:'1',district:'Centro',cityName:'São Paulo',state:'SP',cityCode:'3550308',fiscal:'Não contribuinte',status:'Ativo',...contact};
 const scope={exports:{},completeActions:()=>{},saveInProgress:{current:false},form,clientRecords:[],sanitizarCnpj,isValidCpf,isValidCnpj,isValidEmail:x=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x),resolveMunicipalityCode,municipalityIsResolved,formatCpf:x=>x,formatCnpj:x=>x,formatCep:x=>x,setError:x=>error=x,setSaving:()=>{},onSave:async x=>{saved=x;return persist(x);},onClose:()=>closed=true};
 vm.runInNewContext(ts.transpileModule(code+'\nexports.save=save;',{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText,scope);
 return {save:scope.exports.save,result:()=>({saved,error,closed})};
}
test('salva cliente PF e PJ sem telefone nem e-mail pelo handler real',async()=>{
 for(const contact of [{},{profile:'Pessoa jurídica',document:'11222333000181'}]){
  const f=run(contact);await f.save();assert.ok(f.result().saved);assert.equal(f.result().saved.email,'');assert.equal(f.result().saved.phone,'');assert.equal(f.result().closed,true);assert.equal(f.result().error,'');
 }
});
test('contato opcional preenchido ainda exige formato válido',async()=>{
 for(const contact of [{email:'invalido'},{phone:'123'}]){const f=run(contact);await f.save();assert.equal(f.result().saved,undefined);assert.ok(f.result().error);assert.equal(f.result().closed,false);}
 const valid=run({email:'cliente@example.test',phone:'11987654321'});await valid.save();assert.ok(valid.result().saved);
});
test('troca a lista de preços sem endereço e preserva a revisão fiscal no servidor',async()=>{
 const priceTableId='30000000-0000-4000-8000-000000000002';
 const f=run({id:'cliente-existente',priceTableId,cep:'',street:'',number:'',district:'',cityName:'',state:'',cityCode:''});
 await f.save();
 const {saved,error,closed}=f.result();
 assert.equal(error,'');
 assert.equal(closed,true);
 assert.equal(saved.priceTableId,priceTableId);
 assert.equal(saved.city,'');
 assert.equal(saved.status,'Revisar cadastro');
 const checked=validateCommercialCustomerInput({
   documentType:'cpf',document:saved.document,legalName:saved.legalName,consumerFinal:true,
   postalCode:saved.cep,city:saved.cityName,state:saved.state,cityCode:saved.cityCode,priceTableId,
 });
 assert.equal(checked.valid,true);
 assert.equal(checked.normalized.priceTableId,priceTableId);
 assert.equal(checked.fiscalReady,false);
 assert.equal(checked.normalized.status,'revisar_cadastro');
});
test('endereço confirmado permite cliente ativo e cliente inativo continua inativo',async()=>{
 const active=run();
 const inactive=run({status:'Inativo',street:''});
 await active.save();
 await inactive.save();
 assert.equal(active.result().saved.status,'Ativo');
 assert.equal(inactive.result().saved.status,'Inativo');
});

test('mantém o formulário aberto e informa falha; fecha somente após confirmação', async () => {
 const failed = run({}, async () => { throw Error('offline'); });
 await failed.save();
 assert.equal(failed.result().closed, false);
 assert.match(failed.result().error, /A conexão foi interrompida/);
 let confirm;
 let attempts = 0;
 const form = run({}, () => { attempts++; return new Promise(resolve => { confirm = resolve; }); });
 const saving = form.save();
 await form.save();
 assert.equal(attempts, 1);
 assert.equal(form.result().closed, false);
 confirm({ok:true});
 await saving;
 assert.equal(form.result().closed, true);
});

test('consulta da nota busca somente o CPF/CNPJ exato e respeita o perfil e a permissão', async () => {
 const companyId = '10000000-0000-4000-8000-000000000001';
 const actorId = '10000000-0000-4000-8000-000000000002';
 let reads = 0;
 let allowed = true;
 const customerService = createCommercialCustomerService({
  repository: {
   create: async () => assert.fail('A consulta não cadastra cliente'),
   list: async () => assert.fail('A nota não precisa baixar a lista de clientes'),
   findByDocument: async target => {
    reads++;
    assert.deepEqual(target, { companyId, document:'52998224725' });
    return { id:'destinatario-existente', document:target.document };
   },
  },
 });
 const runtime = { configured:true, customerService, accessResolver: { resolve:async () => ({
  authenticated:true, boundary:{ companyId, userId:actorId, moduleId:'vendas', userActive:true, membershipActive:true, companyActive:true, moduleActive:true },
  effectivePermissions:{ 'clients.view':allowed },
 }) } };
 const lookup = document => handleCommercialCustomerRequest({
  companyId, runtime, request:new Request('https://example.test/api/modulos/vendas/commercial/customers?' + new URLSearchParams({ document })),
 });
 const found = await lookup('529.982.247-25');
 assert.equal(found.status, 200);
 assert.equal((await found.json()).customers[0].id, 'destinatario-existente');
 assert.equal((await lookup('529')).status, 400);
 allowed = false;
 assert.equal((await lookup('52998224725')).status, 403);
 assert.equal(reads, 1);
});
