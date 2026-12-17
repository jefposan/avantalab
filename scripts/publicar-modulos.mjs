import {verificarReusoCandidato} from './verificar-reuso-candidatos.mjs';
import {prepararValidacaoLote} from './preparar-validacao-lote.mjs';
import {loteModules} from '../app/lib/lote-preview-routing.mjs';
import {readFile,writeFile,mkdir} from 'node:fs/promises';import {resolve} from 'node:path';import {execFile} from 'node:child_process';import {promisify} from 'node:util';
import {destinos,planejarArquivos} from './roteamento-publicacao.mjs';
const exec=promisify(execFile);
export async function planejarPublicacao({pasta,base,executar=exec}){
 const cwd=resolve(pasta),run=async(args)=>(await executar('git',args,{cwd,maxBuffer:8_000_000})).stdout.trim();
 const source=JSON.parse(await readFile(resolve(cwd,'avanta-escopo-entrega.json'),'utf8').catch(e=>{if(e.code==='ENOENT')return '{}';throw e}));
 if(!base&&source.schemaVersion!==1)throw Error('Escopo de entrega ausente ou incompatível; nenhum destino padrão.');
 const referencia=base||source.baseSha;if(!/^[a-f0-9]{40}$/.test(referencia||''))throw Error('Registre avanta-escopo-entrega.json com o SHA-base oficial antes das alterações; não há destino padrão Gestão.');
 await run(['merge-base','--is-ancestor',referencia,'HEAD']);const hash=await run(['rev-parse','HEAD']);const raw=await run(['diff','--name-only','--no-renames','-z',referencia,'HEAD']);const files=raw.split('\0').filter(Boolean);
 const configuracoesAlteradas=[...(source.configuracoesAlteradas||[])];
 if(source.ativacaoConjunta===true){const fila=JSON.parse(await readFile(resolve(cwd,'planejamento/separacoes-modulos-em-lote.json'),'utf8'));const aliases={recebimentos_presencial:'campo'};for(const m of fila.modulos||[])if(m.ativado===false)configuracoesAlteradas.push(aliases[m.id]||m.id);configuracoesAlteradas.push('gestao');}
 return {baseSha:referencia,hash,resumos:source.resumos||{},...planejarArquivos(files,{configuracoesAlteradas})};
}
export function validarPlanoPublicacao(plan,{selecionado,producao=false,candidatoLote=false,fila}={}){
 if(plan.semDono.length)throw Error('Arquivos sem projeto cadastrado; nenhum envio: '+plan.semDono.join(', '));
 if(selecionado&&(plan.afetados.length!==1||plan.afetados[0]!==selecionado))throw Error('Destino solicitado diverge dos arquivos alterados. Projetos afetados: '+plan.afetados.join(', ')+'. Nenhum envio realizado.');
 const semCadastro=plan.afetados.filter(id=>destinos[id].pendenteCadastro);if(semCadastro.length)throw Error('Projetos ainda aguardam provisionamento autorizado: '+semCadastro.join(', ')+'. Nenhum envio realizado.');
 if(candidatoLote){if(producao||fila?.validacaoConjuntaAutorizada!==true||plan.afetados.some(id=>id!=='gestao'&&!loteModules[id]))throw Error('Plano de candidatos não autorizado ou inclui módulo fora do lote.');return plan;}
 if(plan.afetados.includes('gestao')&&fila&&fila.gestaoPublicacaoConjuntaLiberada!==true)throw Error('Gestão aguarda a entrega conjunta. Nenhum envio realizado.');
 if(producao&&fila?.gestaoPublicacaoConjuntaLiberada!==true){const aliases={campo:'recebimentos_presencial'};const pendentes=plan.afetados.filter(id=>fila?.modulos?.some(m=>m.id===(aliases[id]||id)&&m.ativado===false));if(pendentes.length)throw Error('Módulos aguardam a ativação conjunta validada: '+pendentes.join(', ')+'. Nenhum envio realizado.');}
 return plan;
}
async function aguardar(receipt,cli,executar=exec){
 const end=Date.now()+20*60_000;
 while(Date.now()<end){const args=['api','/v13/deployments/'+receipt.id,'--scope','jeff-projetos'];const out=cli.endsWith('.js')?await executar(process.execPath,[cli,...args]):await executar(cli,args);const d=JSON.parse(out.stdout);if(d.id!==receipt.id)throw Error('Resposta de build divergente; fila interrompida.');if(d.readyState==='READY')return;if(['ERROR','CANCELED'].includes(d.readyState))throw Error('Build '+receipt.id+' terminou em '+d.readyState+'; demais projetos não enviados.');await new Promise(r=>setTimeout(r,10000));}
 throw Error('Build ainda pendente; confira o provedor antes de retomar a fila.');
}
export async function publicarAutomatico(args,{publicar,executar=exec,esperar=aguardar,prepararValidacao=prepararValidacaoLote,log=console.log}={}){
 if(args.includes('--tecnico-ponto')){
  let pasta,solicitacaoPonto;const seen=new Set();
  for(let i=0;i<args.length;i++){const a=args[i];if(seen.has(a))throw Error('Opção técnica duplicada.');seen.add(a);if(a==='--diretorio')pasta=args[++i];else if(a==='--solicitacao-ponto')solicitacaoPonto=args[++i];else if(a!=='--tecnico-ponto')throw Error('Build técnico não aceita outros destinos ou promoção.');}
  if(!pasta||!solicitacaoPonto)throw Error('Build técnico exige diretório isolado e solicitação pública do Ponto.');
  const version=(await readFile(resolve(pasta,'app/lib/version.ts'),'utf8')).match(/APP_VERSION\s*=\s*'([^']+)'/)?.[1];
  return publicar({pasta,tecnicoPonto:true,solicitacaoPonto,mensagemEntrega:version+' — Gestão: preparar conexão criptografada do Ponto sem ativar módulos'});
 }
 let pasta,pastaGestao,base,producao=false,candidatoLote=false,planejar=false,selecionado;
 for(let i=0;i<args.length;i++){const a=args[i];if(a==='--diretorio')pasta=args[++i];else if(a==='--diretorio-gestao')pastaGestao=args[++i];else if(a==='--base')base=args[++i];else if(a==='--producao')producao=true;else if(a==='--candidato-lote')candidatoLote=true;else if(a==='--planejar')planejar=true;else{const id=Object.keys(destinos).find(id=>destinos[id].flag===a);if(!id||selecionado)throw Error('Opção de publicação inválida: '+a);selecionado=id}}
 if(!pasta)throw Error('Informe --diretorio com checkout isolado.');
 const plan=await planejarPublicacao({pasta,base,executar});log(JSON.stringify(plan,null,2));if(planejar||plan.semAlteracaoExecutavel)return plan;
 const fila=JSON.parse(await readFile(resolve(pasta,'planejamento/separacoes-modulos-em-lote.json'),'utf8').catch(e=>{if(e.code==='ENOENT')return 'null';throw e}));validarPlanoPublicacao(plan,{selecionado,producao,candidatoLote,fila});
 if(pastaGestao){
  if(!plan.afetados.includes('gestao')||!plan.afetados.includes('saldao')||!producao)throw Error('O pacote separado da Gestão exige produção conjunta com o Saldão.');
  const gestao=await planejarPublicacao({pasta:pastaGestao,base:plan.baseSha,executar});
  if(gestao.hash!==plan.hash)throw Error('Os dois pacotes precisam usar o mesmo snapshot da entrega.');
 }

 const checkpoint=resolve(pasta,'output/pipeline/candidatos-lote.json');
 const previous=candidatoLote?JSON.parse(await readFile(checkpoint,'utf8').catch(e=>{if(e.code==='ENOENT')return 'null';throw e;})):null;
 if(previous&&previous.plan.hash!==plan.hash){previous.receipts=previous.receipts.filter(r=>r.modulo!=='gestao');for(const r of previous.receipts){r.reuseProof=await verificarReusoCandidato({pasta,sourceHash:r.hash,hash:plan.hash,executar});}log('Reuso conferido: apenas testes/controlador mudaram; a Gestão será reconstruída na main atual.');}
 const receipts=[];const cli=process.env.AVANTA_VERCEL_CLI||'vercel';const output=resolve(pasta,'output/pipeline');
 const label=(await readFile(resolve(pasta,'app/lib/version.ts'),'utf8')).match(/APP_VERSION\s*=\s*'([^']+)'/)?.[1];
 const envios=plan.afetados.map(id=>{const d=destinos[id],descricao=plan.resumos[id]||('atualizar '+plan.motivos[id].slice(0,3).join(', '));if(typeof descricao!=='string'||!descricao.trim()||/[\r\n]/.test(descricao))throw Error('Resumo descritivo inválido para '+id);return {id,d,resumo:label+' — '+d.nome+': '+descricao}});
 await mkdir(output,{recursive:true});
 // Todo o plano é validado antes do primeiro envio; Gestão vem por último.
 for(let i=0;i<envios.length;i++){const {id,d,resumo}=envios[i];const saved=previous?.receipts?.find(r=>r.modulo===id);if(saved){await esperar(saved,cli,executar);receipts.push(saved);log('Candidato já enviado e READY: '+d.nome);continue;}log('Enviando '+d.nome+' pelo projeto próprio.');const configuracaoValidacao=candidatoLote&&id==='gestao'?await prepararValidacao({receipts,pasta,hash:plan.hash,cli,version:label}):undefined;const receipt=await publicar({pasta:id==='gestao'&&pastaGestao?pastaGestao:pasta,producao,candidatoLote,configuracaoValidacao,...(d.option?{[d.option]:true}:{}),mensagemEntrega:resumo});receipts.push({modulo:id,...receipt});if(candidatoLote)await writeFile(checkpoint,JSON.stringify({plan,receipts},null,2)+'\n');await writeFile(resolve(output,'fila-modular-'+plan.hash.slice(0,12)+'.json'),JSON.stringify({plan,receipts},null,2)+'\n');if(i<envios.length-1)await esperar(receipt,cli,executar);
 }
 return receipts;
}
