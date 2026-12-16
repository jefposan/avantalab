import ConteudoAvantaVendas from './ConteudoAvantaVendas';
export const metadata={title:'Conteúdo AvantaVendas — AvantaLab',robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{empresaId?:string;origem?:string}>}){const {empresaId='',origem}=await searchParams;return <ConteudoAvantaVendas key={empresaId} empresaId={empresaId} permitirColagem={origem === 'gestao-mobile'}/>;}
