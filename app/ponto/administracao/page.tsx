import PontoAdminClient from '../PontoAdminClient';
import type {AbaPontoAdmin} from '@/app/components/PontoAdminModal';
export const metadata={title:'Controle de Ponto — Administração',robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const p=await searchParams;const text=(key:string)=>typeof p[key]==='string'?p[key] as string:'';
 const aba=text('aba');const abas=['lista','novo','local','facial','calendario','relatorios','auditoria','conformidade'];
 const funcionario=text('funcionario'),data=text('data');
 return <PontoAdminClient empresaId={text('empresaId')} ponte={text('ponte')} aba={(abas.includes(aba)?aba:'lista') as AbaPontoAdmin} relatorioInicial={/^[0-9a-f-]{36}$/i.test(funcionario)&&/^\d{4}-\d{2}-\d{2}$/.test(data)?{funcionarioUserId:funcionario,data}:null}/>;
}
