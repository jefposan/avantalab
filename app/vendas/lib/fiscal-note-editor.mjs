import {sanitizarCnpj} from '../../../lib/consultas/validators/cnpj.ts';
// Contrato compartilhado do formulário de emissão; a transmissão é exclusiva do servidor.
export const FREIGHT_MODES = Object.freeze([['9','Sem transporte'],['0','Contratação por conta do remetente (CIF)'],['1','Contratação por conta do destinatário (FOB)'],['2','Contratação por conta de terceiros'],['3','Transporte próprio do remetente'],['4','Transporte próprio do destinatário']]);
export const NOTE_PURPOSES = Object.freeze([['1','NF-e normal'],['2','NF-e complementar'],['3','NF-e de ajuste'],['4','Devolução / retorno']]);
export const PRESENCE_MODES = Object.freeze([['0','Não se aplica'],['1','Operação presencial'],['2','Internet'],['3','Teleatendimento'],['5','Presencial fora do estabelecimento'],['9','Não presencial — outros']]);
export function newFiscalNoteFields() {return {purpose:'1',direction:'1',cfopMode:'automatico',manualCfop:'',series:'1',number:'',issueDate:'',exitDate:'',exitTime:'',purchaseOrder:'',presence:'9',destination:'auto',intermediary:'0',intermediaryDocument:'',intermediaryId:'',referenceKey:'',substituteRegistration:'',suframa:'',deliveryForecast:'',freightMode:'9',carrierName:'',carrierDocument:'',carrierRegistration:'',carrierAddress:'',carrierCity:'',carrierState:'',vehiclePlate:'',vehicleState:'',rntc:'',volumeCount:'',volumeSpecies:'',volumeBrand:'',volumeNumber:'',grossWeight:'',netWeight:'',fiscalNotes:'',internalNotes:'',priceTableId:'standard',retainedPis:'0,00',retainedCofins:'0,00',retainedCsll:'0,00',incomeTaxBase:'0,00',incomeTax:'0,00',socialSecurityBase:'0,00',socialSecurityTax:'0,00'};}
export function priceFromTable(item,table){const productId=item.catalogItemId||item.productId||item.id;const price=table?.pricesByProductId?.[productId]??table?.prices?.[item.sku];return Number.isFinite(price)&&price>=0?price:Number(item.price)||0;}
export function repriceNoteLines(lines, catalog, table) {
  return lines.map(line => {
    const product = catalog.find(item => line.catalogItemId ? item.catalogItemId === line.catalogItemId : item.sku === line.sku);
    if (!product) return line;
    const unitPrice = priceFromTable(product, table);
    return unitPrice === line.unitPrice ? line : { ...line, unitPrice };
  });
}
export function previewInstallments(total,count,firstDate){const n=Math.min(120,Math.max(1,Math.trunc(Number(count)||1))),cents=Math.round(total*100),base=Math.floor(cents/n);return Array.from({length:n},(_,index)=>{let date='';const initial=new Date(firstDate+'T12:00:00Z');if(/^\d{4}-\d{2}-\d{2}$/.test(firstDate)&&Number.isFinite(initial.getTime())&&initial.toISOString().slice(0,10)===firstDate){const day=initial.getUTCDate();initial.setUTCDate(1);initial.setUTCMonth(initial.getUTCMonth()+index);const lastDay=new Date(Date.UTC(initial.getUTCFullYear(),initial.getUTCMonth()+1,0)).getUTCDate();initial.setUTCDate(Math.min(day,lastDay));date=initial.toISOString().slice(0,10);}return{number:index+1,dueDate:date,amount:(base+(index===n-1?cents-base*n:0))/100};});}
export function appendNoteMessage(current,message){const text=String(message||'').trim();return text?[String(current||'').trim(),text].filter(Boolean).join('\n'):current;}
export function validateFiscalNoteFields(fields){const issues=[];if(!/^[0-9]{1,3}$/.test(fields.series)||Number(fields.series)>999)issues.push('Informe uma série entre 0 e 999.');if(fields.number&&(!/^\d{1,9}$/.test(fields.number)||Number(fields.number)<1))issues.push('Informe um número de nota válido.');if(['2','4'].includes(fields.purpose)&&!/^[0-9]{6}[A-Z0-9]{12}[0-9]{26}$/.test(fields.referenceKey))issues.push('Informe a chave de 44 posições da nota referenciada.');if(fields.vehiclePlate&&!fields.vehicleState)issues.push('Informe a UF do veículo.');const gross=Number(String(fields.grossWeight).replace(',','.')),net=Number(String(fields.netWeight).replace(',','.'));if(gross>0&&net>gross)issues.push('O peso líquido não pode superar o peso bruto.');if(fields.intermediary==='1'){if(!/^[A-Z0-9]{12}\d{2}$/.test(sanitizarCnpj(fields.intermediaryDocument)))issues.push('Informe o CNPJ do intermediador com 14 posições.');if(fields.intermediaryId.trim().length<2)issues.push('A identificação no intermediador deve ter ao menos dois caracteres.');}return issues;}

/** NT 2025.002-RTC, B10a-50: previsão não pode constar em modFrete 1, 4 e 9. */
export function deliveryForecastAllowed(freightMode){return ['0','2','3'].includes(freightMode);}
export function updateFiscalNoteFields(current,patch={}){const next={...current,...patch};return {...next,deliveryForecast:deliveryForecastAllowed(next.freightMode)?next.deliveryForecast:''};}

/** Prévia de leitura: nunca reserva número nem substitui edição manual da série. */
export function syncFiscalNoteNumbering(current,editor,{seriesEdited=false,reserved=false}={}){
 if(reserved||!editor)return current;
 const series=seriesEdited?current.series:String(editor.series||'');
 const same=series!==''&&String(editor.series||'')!==''&&Number(series)===Number(editor.series);
 const number=same?String(editor.number||''):'';
 return {...current,series,number};
}
