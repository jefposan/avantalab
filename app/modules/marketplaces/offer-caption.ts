/** Legenda única para imagem e link; marcadores nativos do WhatsApp. */
export function formatOfferCaption(input:{description:string;voltage?:string;condition?:string;details?:string;priceCents:number|null;referenceCents?:number|null;priceRange?:boolean;links?:Array<{label:string;url:string}>;contacts?:Array<{label:string;url:string}>}){
 const money=(value:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(value/100);
 return [input.description.trim(),input.voltage?`Voltagem: ${input.voltage}`:'',input.condition?`Condição: ${input.condition}`:'',input.details?.trim()?`Detalhe: ${input.details.trim()}`:'',
  input.referenceCents&&input.referenceCents>0?`De: ~${money(input.referenceCents)}~`:'',
  input.priceCents!==null?`💰 *${input.priceRange?'A PARTIR DE':'POR APENAS'} ${money(input.priceCents)}*`:'Consulte o valor',
  ...(input.links||[]).map(link=>`*${link.label}:*\n${link.url}`),
  ...(input.contacts?.length?['*Atendimento pelo WhatsApp:*',...input.contacts.map(contact=>`*${contact.label}:*\n${contact.url}`)]:[]),
 ].filter(Boolean).join('\n\n');
}
