import CampoNativoClient from '../CampoNativoClient';
export const metadata={title:'Operações de Campo — App',robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{empresaId?:string;ponte?:string}>}){const p=await searchParams;return <CampoNativoClient empresaId={typeof p.empresaId==='string'?p.empresaId:''} ponte={typeof p.ponte==='string'?p.ponte:''}/>;}
