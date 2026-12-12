'use client';
import CustosClient from '../CustosClient';
import {useCallback} from 'react';
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
export default function ProdutoIncorporado({empresaId,produtoId,novo,ponte}:{empresaId:string;produtoId?:string;novo:boolean;ponte:string}){
 const enviar=useCallback((acao:string,valor?:unknown)=>{if(window.parent!==window)window.parent.postMessage({type:'AVANTALAB_CUSTOS_PRODUTO_V1',empresaId,ponte,acao,valor},window.location.origin);},[empresaId,ponte]);
 if(!uuid.test(empresaId)||!uuid.test(ponte)||(produtoId&&!uuid.test(produtoId)))return <p role="alert">Abra o cadastro pelo módulo Vendas e Serviços.</p>;
 return <CustosClient companyId={empresaId} initialProductId={produtoId} initialNewType={novo?'produto':undefined} embeddedProduct onProductSaved={produto=>enviar('salvo',produto)} onProductCancel={()=>enviar('cancelar')} onProductDirtyChange={valor=>enviar('alterado',valor)} onProductBusyChange={valor=>enviar('ocupado',valor)}/>;
}
