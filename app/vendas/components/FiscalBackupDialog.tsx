'use client';
import {useEffect,useId,useRef,useState} from 'react';
import {Dialog} from '../sistema/VendasServicosPrototype';
import CampoData from '@/app/components/CampoData';
import CampoSelecaoPesquisavel from '@/app/components/CampoSelecaoPesquisavel';
import AvisoFormulario from '@/app/components/AvisoFormulario';
import {requestFiscalBackup} from '../lib/fiscal-note-backup-bridge.mjs';
import styles from './FiscalBackupDialog.module.css';
type Backup={id:string;filename:string;start:string;end:string;client:string;state:string;count:number;completed:number;bytes:number;createdAt:string;error:string};
const iso=(date:Date)=>`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
const month=(offset=0)=>{const today=new Date();return{start:iso(new Date(today.getFullYear(),today.getMonth()+offset,1)),end:iso(new Date(today.getFullYear(),today.getMonth()+offset+1,0))};};
const date=(value:string)=>value.split('-').reverse().join('/');
const size=(bytes:number)=>new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1}).format(bytes/1024/1024)+' MB';
export default function FiscalBackupDialog({companyId,origin,onClose}:{companyId:string;origin:string;onClose:()=>void}){
 const errorId=useId();
 const [period,setPeriod]=useState(month),[client,setClient]=useState(''),[clients,setClients]=useState<{value:string;label:string}[]>([]),[backups,setBackups]=useState<Backup[]>([]),[preview,setPreview]=useState<{count:number;filename:string;tooMany?:boolean}|null>(null),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[working,setWorking]=useState(''),[error,setError]=useState(''),[message,setMessage]=useState('');
 const [hasMore,setHasMore]=useState(false),[moreLoading,setMoreLoading]=useState(false);
 const mounted=useRef(true),operation=useRef(''),lock=useRef(false);
 const request=(action:string,input:Record<string,unknown>={})=>requestFiscalBackup({companyId,origin,action,...input});
 const replace=(backup:Backup)=>setBackups(current=>[backup,...current.filter(row=>row.id!==backup.id)].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)));
 const load=async()=>{setLoading(true);setError('');try{const result=await request('list');if(mounted.current){setBackups(result.backups);setClients(result.clients);setHasMore(result.hasMore===true);}}catch(cause){if(mounted.current)setError(cause instanceof Error?cause.message:'Não foi possível carregar os backups.');}finally{if(mounted.current)setLoading(false);}};
 useEffect(()=>{mounted.current=true;void load();return()=>{mounted.current=false;};},[companyId,origin]);
 useEffect(()=>{let current=true;setPreview(null);if(!period.start||!period.end||period.start>period.end)return;const timer=setTimeout(()=>{void request('preview',{...period,client}).then(result=>{if(current)setPreview(result);}).catch(cause=>{if(current)setError(cause instanceof Error?cause.message:'Não foi possível consultar as notas.');});},250);return()=>{current=false;clearTimeout(timer);};},[period.start,period.end,client,companyId,origin]);
 const run=async(existing?:Backup)=>{if(lock.current)return;lock.current=true;setBusy(true);setError('');setMessage('');try{let row=existing;if(!row){operation.current||=crypto.randomUUID();const result=await request('create',{...period,client,operationId:operation.current});row=result.backup;operation.current='';}replace(row!);operation.current='';while(mounted.current&&row!.state==='generating'){const result=await request('step',{id:row!.id});row=result.backup;if(mounted.current)replace(row!);if(row!.state==='generating')await new Promise(resolve=>setTimeout(resolve,1000));}if(row!.state==='failed')throw Error(row!.error);if(mounted.current)setMessage('Backup concluído e salvo. Clique em Baixar ZIP para fazer o download.');}catch(cause){if(mounted.current){setError(cause instanceof Error?cause.message:'Não foi possível gerar o backup.');await request('list').then(result=>{setBackups(result.backups);setHasMore(result.hasMore===true);} ).catch(()=>{});}}finally{lock.current=false;if(mounted.current)setBusy(false);}};
 const download=async(row:Backup)=>{if(working||busy)return;setWorking(row.id);setError('');try{const result=await request('download',{id:row.id});if(!mounted.current)return;const link=document.createElement('a');link.href=result.download.url;link.download=result.download.filename;link.rel='noopener';document.body.appendChild(link);link.click();link.remove();}catch(cause){if(mounted.current)setError(cause instanceof Error?cause.message:'Não foi possível baixar o arquivo.');}finally{if(mounted.current)setWorking('');}};
 const loadMore=async()=>{setMoreLoading(true);try{const result=await request('list',{offset:backups.length});if(mounted.current){setBackups(current=>[...current,...result.backups.filter((row:Backup)=>!current.some(item=>item.id===row.id))]);setHasMore(result.hasMore===true);}}catch(cause){if(mounted.current)setError(cause instanceof Error?cause.message:'Não foi possível carregar mais backups.');}finally{if(mounted.current)setMoreLoading(false);}};
 const generating=backups.find(row=>row.state==='generating');
 const changePeriod=(offset:number)=>{setPeriod(month(offset));setError('');setMessage('');operation.current='';};
 return <Dialog open title="Backup de notas" description="Gere arquivos XML e PDF e baixe novamente seus backups salvos." onClose={()=>{if(!busy)onClose();}}><div className={`dialog-body ${styles.body}`} aria-busy={loading||busy}>
 <section className={styles.generate}>
  <div className={styles.filterHeading}>
   <h3>Gerar novo backup</h3>
   <p>Período pela data de emissão</p>
  </div>
  <div className={styles.filters}>
   <label className={`field ${styles.client}`}>
    <span>Cliente</span>
    <CampoSelecaoPesquisavel label="Cliente do backup" value={client} options={[{value:'',label:'Todos os clientes'},...clients.map(c=>({value:c.value,label:`${c.label} · ${c.value}`}))]} onChange={value=>{setClient(value);operation.current='';setError('');}} disabled={busy||loading} placeholder="Todos os clientes"/>
   </label>
   <label className={`field ${styles.date}`}>
    <span>Data inicial</span>
    <CampoData aria-label="Data inicial do backup" value={period.start} onChange={start=>{setPeriod(p=>({...p,start}));operation.current='';setError('');}} disabled={busy} max={period.end}/>
   </label>
   <label className={`field ${styles.date}`}>
    <span>Data final</span>
    <CampoData aria-label="Data final do backup" value={period.end} onChange={end=>{setPeriod(p=>({...p,end}));operation.current='';setError('');}} disabled={busy} min={period.start}/>
   </label>
   <button type="button" className="button secondary" disabled={busy} aria-pressed={period.start===month().start&&period.end===month().end} onClick={()=>changePeriod(0)}>Este mês</button>
   <button type="button" className="button secondary" disabled={busy} aria-pressed={period.start===month(-1).start&&period.end===month(-1).end} onClick={()=>changePeriod(-1)}>Mês anterior</button>
  </div>
  <div className={styles.summary}>
   <div><strong>{preview?`${preview.count} ${preview.count===1?'nota encontrada':'notas encontradas'}`:'Consultando notas…'}</strong><small>Notas autorizadas e canceladas.</small></div>
   <div><strong>{preview?.count?preview.filename:'XML e PDF'}</strong><small>Pastas XML e PDF</small></div>
   <button type="button" className="button primary" disabled={busy||loading||!preview?.count||preview.tooMany||!!generating} onClick={()=>void run()}>{busy?'Gerando backup…':'↓ Gerar backup ZIP'}</button>
  </div>
  {preview?.tooMany&&<p role="status">O período contém mais de 500 notas. Selecione um período menor.</p>}
 {busy&&<div className={styles.progress} role="status"><span>Gerando backup: {generating?.completed||0} de {generating?.count||preview?.count||0} notas. Mantenha esta janela aberta.</span><progress max={generating?.count||preview?.count||1} value={generating?.completed||0}/></div>}
 </section>
 {error&&<AvisoFormulario titulo="Não foi possível concluir" mensagem={error} idMensagem={errorId}/>}{message&&<p role="status" className={styles.success}>{message}</p>}
 <section className={styles.history}><div className={styles.heading}><div><h3>Backups gerados</h3><p>Arquivos salvos para baixar quando precisar.</p></div><span>{backups.length} {backups.length===1?'backup':'backups'}</span></div>{loading?<p role="status">Carregando backups…</p>:backups.length?<div className={styles.table}><table><thead><tr><th>Arquivo e período</th><th>Gerado em</th><th>Notas / tamanho</th><th>Status</th><th><span className="sr-only">Ações</span></th></tr></thead><tbody>{backups.map(row=><tr key={row.id}><td><strong>{row.filename}</strong><small>{date(row.start)} a {date(row.end)} · {row.client}</small>{row.error&&<small className={styles.failed}>{row.error}</small>}</td><td data-label="Gerado em">{new Date(row.createdAt).toLocaleDateString('pt-BR')}<small>{new Date(row.createdAt).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</small></td><td data-label="Notas / tamanho">{row.count} {row.count===1?'nota':'notas'}<small>{row.state==='ready'?size(row.bytes):`${row.completed} de ${row.count} preparadas`}</small></td><td><span className={`${styles.badge} ${row.state==='ready'?styles.ready:row.state==='failed'?styles.failed:styles.pending}`}>{row.state==='ready'?'Pronto':row.state==='failed'?'Falhou':'Gerando'}</span></td><td>{row.state==='ready'?<button type="button" className="button secondary" disabled={busy||!!working} onClick={()=>void download(row)}>{working===row.id?'Preparando…':'↓ Baixar ZIP'}</button>:row.state==='generating'?<button type="button" className="button secondary" disabled={busy||!!working} onClick={()=>void run(row)}>Retomar</button>:<span>Gere novamente acima</span>}</td></tr>)}</tbody></table></div>:<div className={styles.empty}><strong>Nenhum backup gerado</strong><p>Selecione o cliente e o período para gerar o primeiro arquivo.</p>{error&&<button type="button" className="button secondary" onClick={()=>void load()}>Tentar novamente</button>}</div>}{hasMore&&<button type="button" className="button secondary" disabled={moreLoading||busy} onClick={()=>void loadMore()}>{moreLoading?'Carregando…':'Carregar mais backups'}</button>}</section>
 </div><footer className="dialog-footer"><button type="button" className="button secondary" disabled={busy} onClick={onClose}>Fechar</button></footer></Dialog>;
}
