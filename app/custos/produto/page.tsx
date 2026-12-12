import ProdutoIncorporado from './ProdutoIncorporado';
export const metadata={title:'Cadastro de produto — Custos',robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{empresaId?:string;produtoId?:string;novo?:string;ponte?:string}>}){
 const p=await searchParams;
 return <ProdutoIncorporado empresaId={p.empresaId||''} produtoId={p.produtoId} novo={p.novo==='produto'} ponte={p.ponte||''}/>;
}
