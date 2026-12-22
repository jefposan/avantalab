import {sanitizarCnpj} from '../../../../lib/consultas/validators/cnpj.ts';
/** Normaliza a máscara visual e identifica a pendência sem culpar o meio selecionado. */
export function normalizeElectronicPayment(method, detail) {
 if (!['PIX dinâmico','Cartão de crédito','Cartão de débito'].includes(method)) return {details:undefined};
 const fail=(field,message)=>({error:{field,message}});
 if (!detail || typeof detail!=='object' || Array.isArray(detail) || Object.keys(detail).some(key=>!['integrationType','institutionDocument','authorizationCode'].includes(key))) return fail('integrationType','Revise os dados de integração do pagamento.');
 if (!['1','2'].includes(detail.integrationType)) return fail('integrationType','Selecione o tipo de integração do pagamento.');
 const card=method!=='PIX dinâmico';
 const externalCard=card&&detail.integrationType==='2';
 const document=detail.institutionDocument??'';
 const invalidDocument=()=>fail('institutionDocument','Confira o CNPJ da instituição de pagamento. O documento deve ter 14 posições.');
 if (typeof document!=='string') return invalidDocument();
 const hasDocument=document.trim()!=='';
 const digits=sanitizarCnpj(document);
 if (!hasDocument && !externalCard) return fail('institutionDocument',card
   ? 'Para cartão integrado, informe o CNPJ da instituição que processou o pagamento.'
   : 'Informe o CNPJ da instituição que processou o PIX dinâmico.');
 if (hasDocument && (!/^[A-Za-z0-9.\s/-]*$/.test(document) || !/^[A-Z0-9]{12}\d{2}$/.test(digits))) return invalidDocument();
 const authorization=detail.authorizationCode??'';
 const label=method==='PIX dinâmico'?'identificador da transação PIX (EndToEndId)':'código de autorização do pagamento';
 if (typeof authorization!=='string') return fail('authorizationCode',`Revise o ${label}.`);
 if (!externalCard && card && !authorization.trim()) return fail('authorizationCode','Informe o código de autorização do pagamento integrado.');
 if (authorization.length>128 || /[\r\n\t]/.test(authorization)) return fail('authorizationCode',`Revise o ${label}: use até 128 caracteres, sem quebras de linha.`);
 return {details:{integrationType:detail.integrationType,institutionDocument:digits,authorizationCode:authorization.trim()}};
}
