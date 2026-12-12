import type {Metadata} from 'next';
import AbrirPreview from './AbrirPreview';
export const metadata:Metadata={title:'Validação de AvantaVendas',robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{empresaId?:string;modo?:string}>}){const p=await searchParams;return <AbrirPreview companyId={p.empresaId||''} exit={p.modo==='sair'}/>;}
