import {readFile,writeFile} from 'node:fs/promises';import {resolve} from 'node:path';
import {loteModules} from '../app/lib/lote-preview-routing.mjs';
export const manifestosLote={gestao:'avanta-entrega.json',ponto:'services/ponto-web/avanta-entrega.json',campo:'services/campo-web/avanta-entrega.json',gestao_mobile:'services/gestao-mobile/avanta-entrega.json',importador:'services/importador-web/avanta-entrega.json',custos:'services/custos-web/avanta-entrega.json',projetos:'services/projetos-web/avanta-entrega.json',crm:'services/crm-web/avanta-entrega.json'};
export function gerarRegistrosEntrega({transition,fila,escopo,manifestos}){
 if(transition.publicDomainsConfirmed!==true||transition.productionChecksPassed!==true||transition.publicPromotionAuthorized!==true||transition.rolledBack)throw Error('Registros finais exigem troca autorizada e conferida em produção.');
 const next=structuredClone(fila),mapped=new Set();
 for(const item of next.modulos){const id=item.id==='recebimentos_presencial'?'campo':item.id;if(!loteModules[id])continue;const target=transition.targets[id];if(!target||target.projectId!==loteModules[id].project)throw Error('Registro final de módulo divergente.');mapped.add(id);Object.assign(item,{estado:'ativo',ativado:true,versao:transition.version,preview:target.id,deployment:target.id,validacaoAutenticada:'concluida_com_sessao_real_master_e_administrador',envioVercel:'promovido_e_dominio_confirmado'});if(id==='gestao_mobile')item.validacaoNativa='urls_ios_android_e_mobile_navegador_validados;_sem_teste_em_aparelhos_fisicos';}
 if(mapped.size!==7)throw Error('Registro final exige os sete módulos preparados.');
 Object.assign(next,{estado:'ativado_e_validado',gestaoPublicacaoConjuntaLiberada:true,validacaoConjuntaAutorizada:false,proximaEtapa:'publicar_somente_os_projetos_afetados_pelos_arquivos_alterados',proximosEnviosVercel:'roteamento_automatico_por_modulo',ultimaGestaoDeploymentId:transition.targets.gestao.id});next.roteamentoAutomatico={...next.roteamentoAutomatico,preparado:true,instaladoNoPipelinePrincipal:true};
 const files={'planejamento/separacoes-modulos-em-lote.json':next,'avanta-escopo-entrega.json':{...escopo,baseSha:transition.sourceMainSha,ativacaoConjunta:false,configuracoesAlteradas:[]}};
 for(const[id,path]of Object.entries(manifestosLote)){const old=manifestos[id];if(!old||!Array.isArray(old.migrations)||old.migrations.length)throw Error('Manifesto final possui migração ou não foi conferido.');if(old.baseDeploymentId!=null&&old.baseDeploymentId!==transition.rollbackDeploymentId&&old.baseDeploymentId!==transition.targets[id].id)throw Error('Base do manifesto mudou durante a transição.');files[path]={...old,baseDeploymentId:transition.targets[id].id};}
 return files;
}
export async function registrarEntregaLote(workspace,transition,onBeforeWrite=async()=>{}){
 const load=async path=>JSON.parse(await readFile(resolve(workspace,path),'utf8')),manifestos={};for(const[id,path]of Object.entries(manifestosLote))manifestos[id]=await load(path);
 const files=gerarRegistrosEntrega({transition,fila:await load('planejamento/separacoes-modulos-em-lote.json'),escopo:await load('avanta-escopo-entrega.json'),manifestos});
 const before={};for(const path of Object.keys(files))before[path]=await load(path);await onBeforeWrite(before,files);
 for(const[path,value]of Object.entries(files))await writeFile(resolve(workspace,path),JSON.stringify(value,null,2)+'\n');
 return Object.keys(files);
}
