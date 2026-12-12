
let boards=[],activeId=null,revision=0,profile={theme:'light',corPrimaria:'#00b2a9'},pendingImport=null,columnEditing=null,saveQueue=Promise.resolve(),pendingSaves=0,failedSave=false;
const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),uid=()=>crypto.randomUUID();
const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
let podeEditar=false,podeGerenciar=false,switchingBoard=false,renamingCRM=false;
const pendingRequests=new Map();
let quickNote=null;
let brazilianStates=new Set();
const hostOrigin=window.location.origin;
function api(path,{method='GET',body:payload}={}){
 return new Promise((resolve,reject)=>{
  if(window.parent===window){reject(new Error('Abra este quadro pelo módulo CRM do AvantaLab.'));return;}
  const requestId=crypto.randomUUID();
  const timeout=window.setTimeout(()=>{pendingRequests.delete(requestId);reject(new Error('O CRM demorou para responder. Tente novamente.'));},20000);
  pendingRequests.set(requestId,{resolve,reject,timeout});
  window.parent.postMessage({crmBoard:true,type:'request',requestId,path,method,payload},hostOrigin);
 });
}
function reportBoardStatus(){
 window.parent.postMessage({crmBoard:true,type:'status',returns:state.cards.flatMap(c=>{const status=getReturnStatus(c.followUpDate);return status?[{id:c.id,name:c.name,date:c.followUpDate,status}]:[]}),busy:pendingSaves>0||lifecycleBusy,unsaved:failedSave||modalStack.length>0||Boolean(quickNote&&quickNote.value!==quickNote.original),boardColor:state.settings.corPrimaria||null},hostOrigin);
}
window.addEventListener('message',event=>{
 if(event.source!==window.parent||event.origin!==hostOrigin||event.data?.crmHost!==true)return;
 const {requestId,error,data,type}=event.data;
 const pending=pendingRequests.get(requestId);
 if(pending){
  clearTimeout(pending.timeout);
  pendingRequests.delete(requestId);
  if(error)pending.reject(new Error(error));else pending.resolve(data);
 }else if(type==='settings'&&podeEditar&&(activeId||podeGerenciar)&&!modalStack.length){openSettingsModal();}
 else if(type==='appearance'){
  if(typeof event.data.temaEscuro==='boolean')profile.theme=event.data.temaEscuro?'dark':'light';
  if(/^#[\da-f]{6}$/i.test(event.data.corPrimaria))profile.corPrimaria=event.data.corPrimaria;
  applyTheme();
 }
 else if(type==='locate-client'&&activeId&&!modalStack.length){locateReturnClient(event.data.id);}
});

function banner(message){$('errorBanner').textContent=message;$('errorBanner').classList.toggle('hidden',!message)}
function luminance(channels) {
 return channels.reduce((sum, channel, index) => {
  const value = channel / 255;
  return sum + [.2126, .7152, .0722][index] * (value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
 }, 0);
}
function primaryForWhiteText(channels) {
 let background = channels;
 for (let percent = 99; luminance(background) > .183; percent--) {
  background = channels.map(channel => Math.floor(channel * percent / 100));
 }
 return `rgb(${background.join(', ')})`;
}
function columnIconGray(primary, surface){
 const rgb = hex => hex.trim().slice(1).match(/../g).map(channel => parseInt(channel,16));
 const base=rgb(surface);
 const background=luminance(rgb(primary).map((channel,index)=>channel*.2+base[index]*.8));
 for(let distance=0;distance<=128;distance++){
  for(const shade of [128-distance,128+distance]){
   if(shade>255)continue;
   const foreground=luminance([shade,shade,shade]);
   if((Math.max(foreground,background)+.05)/(Math.min(foreground,background)+.05)>=4.5){
    return `rgb(${shade}, ${shade}, ${shade})`;
   }
  }
 }
}
function applyTheme(){document.documentElement.dataset.theme=profile.theme;document.documentElement.style.setProperty('--primary',state.settings.corPrimaria||profile.corPrimaria);const primary=state.settings.corPrimaria||profile.corPrimaria;const surface=getComputedStyle(document.body).getPropertyValue('--bg-card');document.documentElement.style.setProperty('--column-icon-gray',columnIconGray(primary,surface));const h=primary.replace('#','');const rgb=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));document.documentElement.style.setProperty('--crm-action-background', primaryForWhiteText(rgb));document.documentElement.style.setProperty('--on-primary',(rgb[0]*.299+rgb[1]*.587+rgb[2]*.114)>155?'#111827':'#fff');}
function applyCompanyName(){document.title='CRM de Vendas — '+(state.name||'CRM');}
function renderSelector(){reportBoardStatus();document.documentElement.toggleAttribute('data-empty-crm',!activeId);const select=$('crmSelect');select.replaceChildren(...boards.map(b=>{const o=document.createElement('option');o.value=b.id;o.textContent=b.name;return o}));select.value=activeId;select.disabled = pendingSaves > 0 || switchingBoard;
 const rename = $('renameCRMButton');
 rename.hidden = !podeEditar || !activeId;
 rename.disabled = select.disabled || failedSave; }
async function switchBoard(id){if(failedSave){banner('Há alterações não salvas. Tente salvar novamente antes de trocar de CRM.');renderSelector();return;}await saveQueue;if(failedSave||switchingBoard){renderSelector();return;}switchingBoard=true;renderSelector();try{const data=await api('crms/'+encodeURIComponent(id));quickNote=null;activeId=id;revision=data.revision;state=data.data;returnFilterActive=false;$('searchInput').value='';banner('');applyCompanyName();applyTheme();renderSelector();renderBoard({resetScroll:true});}catch(e){banner(e.message);}finally{switchingBoard=false;renderSelector();}}
function saveData(){if(!podeEditar)return Promise.resolve();const data=JSON.parse(JSON.stringify(state)),id=activeId;pendingSaves++;renderSelector();saveQueue=saveQueue.then(async()=>{try{if(failedSave)throw Error('Salvamento bloqueado. Exporte seu rascunho antes de recarregar.');const r=await api('crms/'+encodeURIComponent(id),{method:'PUT',body:JSON.stringify({revision,data})});revision=r.revision;banner('');}catch(e){failedSave=true;banner(e.message+' Exporte JSON para preservar seu rascunho.');}finally{pendingSaves--;renderSelector();}});updateMetrics();checkReturnDates();return saveQueue;}
function checkReturnDates(){const relevant=state.cards.filter(c=>getReturnStatus(c.followUpDate)>0);$('returnBadge').textContent=relevant.length;$('returnBadge').classList.toggle('hidden',!relevant.length);$('btnReturnFilter').classList.toggle('active',returnFilterActive);$('btnReturnFilter').setAttribute('aria-label',`Retornos: ${relevant.length} clientes de hoje e atrasados`);const today=state.cards.filter(c=>getReturnStatus(c.followUpDate)===1).length;$('returnSummary').textContent=`Hoje: ${today} · Atrasados: ${relevant.length-today}`;$('returnSummary').classList.toggle('active',returnFilterActive);reportBoardStatus();}
const columnNameOrder = new Intl.Collator('pt-BR', {sensitivity:'base', numeric:true});
function sortColumn(id){
 const column=state.columns.find(item=>item.id===id);
 if(!column)return;
 const descending=column.nameOrder==='asc';
 const clients=state.cards.filter(card=>card.columnId===id);
 clients.sort((a,b)=>columnNameOrder.compare(a.name,b.name)*(descending?-1:1));
 let index=0;
 state.cards=state.cards.map(card=>card.columnId===id?clients[index++]:card);
 column.nameOrder=descending?'desc':'asc';
 saveData();
 renderBoard();
 [...$('board').querySelectorAll('[data-action="sort-column"]')].find(button=>button.dataset.item===id)?.focus();
}
function columnSortButton(column){
 const descending=column.nameOrder==='asc';
 const label=`Ordenar ${column.title} de ${descending?'Z a A':'A a Z'}`;
 const arrow=descending?'M12 16V8m-3 3 3-3 3 3':'M12 8v8m-3-3 3 3 3-3';
 return `<button type="button" class="btn-icon column-sort" data-action="sort-column" data-item="${esc(column.id)}" aria-label="${esc(label)}" title="${esc(label)}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="${arrow}"/></svg></button>`;
}
let activeColumnId = null;

function highlightColumn(id) {
 activeColumnId = id;
 for (const column of $('board').children) {
  column.classList.toggle('column-active', column.dataset.id === id);
 }
}

for (const type of ['pointerdown', 'click', 'focusin']) {
 $('board').addEventListener(type, event => {
  if (type === 'pointerdown' && event.button !== 0) return;
  const column = event.target.closest('.column');
  if (column?.parentElement === $('board')) highlightColumn(column.dataset.id);
 });
}

function prioritizeToday(cards){
 return [...cards.filter(card=>getReturnStatus(card.followUpDate)===1),
  ...cards.filter(card=>getReturnStatus(card.followUpDate)!==1)];
}
let clearLocatedCard;
function locateReturnClient(id){
 const target=[...$('board').querySelectorAll('.card')].find(card=>card.dataset.id===id);
 if(!target)return;
 if(target.classList.contains('hidden')){
  $('searchInput').value='';
  applyFilters();
 }
 if(target.classList.contains('hidden'))return;
 clearTimeout(clearLocatedCard);
 $('board').querySelector('.crm-card-located')?.classList.remove('crm-card-located');
 target.classList.add('crm-card-located');
 target.focus({preventScroll:true});
 target.scrollIntoView({block:'center',inline:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 clearLocatedCard=setTimeout(()=>target.classList.remove('crm-card-located'),4500);
}
function renderBoard({ resetScroll = false } = {}){
 if (resetScroll || !state.columns.some(column => column.id === activeColumnId)) activeColumnId = null;
 const board=$('board');
 const positions=new Map(resetScroll?[]:[...board.children].map(column=>[column.dataset.id,column.querySelector('.column-body').scrollTop]));
 board.innerHTML=state.columns.map(col=>{const cards=prioritizeToday(state.cards.filter(c=>c.columnId===col.id));return `<section class="column${col.id === activeColumnId ? ' column-active' : ''}" data-id="${esc(col.id)}"><div class="column-header"><div class="column-title">${esc(col.title)} <span class="column-count">${cards.length}</span></div><div class="header-actions">${columnSortButton(col)}<button class="btn-icon" data-action="edit-column" data-item="${esc(col.id)}" aria-label="Renomear ${esc(col.title)}">${svgIcon('edit')}</button><button class="btn-icon" data-action="delete-column" data-item="${esc(col.id)}" aria-label="Excluir ${esc(col.title)}">♲</button><button class="drag-handle" data-kind="column" data-item="${esc(col.id)}" aria-label="Reordenar etapa ${esc(col.title)}" title="Arrastar ou Alt + setas">⠿</button></div></div><button type="button" class="column-add" data-action="new-card" data-item="${esc(col.id)}"><span>+ Cliente</span></button><div class="column-body" tabindex="0" aria-label="Clientes de ${esc(col.title)}" data-col-id="${esc(col.id)}"><div class="column-list">${cards.map(createCardHTML).join('')}${cards.length?'':'<p class="empty-column">Nenhum cliente nesta etapa</p>'}</div></div><button type="button" class="column-back-top" data-action="column-top" hidden aria-label="Voltar ao topo de ${esc(col.title)}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 14 6-6 6 6"/></svg></button></section>`}).join('');updateMetrics();checkReturnDates();applyFilters();refineIcons();
 for(const column of board.children){
  const body=column.querySelector('.column-body');
  body.scrollTop=positions.get(column.dataset.id)??0;
  updateColumnTopButton(body);
 }
 requestAnimationFrame(updateScrollVisibility);}
const noteBubble='<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H10l-5 2v-4a8.5 8.5 0 0 1 5-15h2.5a8.5 8.5 0 0 1 8.5 8.5Z"/></svg>';
function cardNoteHTML(client){
 const open=quickNote?.id===client.id;
 const saved=Boolean(client.notes);
 const id=esc(client.id);
 if(!podeEditar)return saved?`<div class="card-notes">${noteBubble}<p>${esc(client.notes)}</p></div>`:'';
 const toggle=`<button type="button" class="crm-note-toggle" data-action="quick-note" data-item="${id}" aria-expanded="${open}" aria-label="${saved?'Editar observação':'Adicionar observação'} de ${esc(client.name)}">${noteBubble}${!saved||open?'<span>Observações</span>':''}</button>`;
 if(open)return `<form class="crm-note-form" data-note-item="${id}">${toggle}<textarea rows="3" maxlength="20000" aria-label="Observações de ${esc(client.name)}" placeholder="Escreva uma observação…">${esc(quickNote.value)}</textarea><button type="submit" class="btn btn-primary">Concluir</button></form>`;
 return saved?`<div class="card-notes">${toggle}<p>${esc(client.notes)}</p></div>`:toggle;
}
function focusCardNote(id,selector){
 const card=[...$('board').querySelectorAll('.card')].find(element=>element.dataset.id===id);
 card?.querySelector(selector)?.focus({preventScroll:true});
}
function toggleCardNote(id){
 if(quickNote?.saving)return;
 if(quickNote&&quickNote.id!==id&&quickNote.value!==quickNote.original){
  showToast('Conclua a observação aberta antes de editar outra.');
  return;
 }
 const client=state.cards.find(card=>card.id===id);
 if(!client)return;
 if(quickNote?.id===id)quickNote=null;
 else{
  const note=client.notes||'';
  quickNote={id,original:note,value:note,saving:false};
 }
 renderBoard();
 reportBoardStatus();
 focusCardNote(id,quickNote?'textarea':'.crm-note-toggle');
}
function createCardHTML(c){const rs=getReturnStatus(c.followUpDate),digits=String(c.phone||'').replace(/\D/g,''),num=(digits.length<=11?'55':'')+digits;const msg=encodeURIComponent((state.settings.waTemplate||'').replace(/{nome}/g,String(c.name).split(' ')[0]).replace(/{empresa}/g,()=>profile.companyName||'AvantaLab'));return `<article class="card" data-id="${esc(c.id)}" data-kind="card" data-item="${esc(c.id)}" tabindex="0" aria-label="${esc(c.name)}" aria-roledescription="Cliente reordenável" aria-describedby="board-drag-help">${rs?`<span class="crm-return-corner">${rs===1?'Retornar hoje':'Retorno atrasado'}</span>`: ''}<div class="card-header"><div class="card-title"><button data-action="edit-card" data-item="${esc(c.id)}">${esc(c.name)}</button></div><div class="card-actions"><button class="btn-icon" data-action="edit-card" data-item="${esc(c.id)}" aria-label="Editar ${esc(c.name)}">${svgIcon('edit')}</button><button class="btn-icon" data-action="delete-card" data-item="${esc(c.id)}" aria-label="Excluir ${esc(c.name)}">♲</button></div></div><div class="card-info">${digits?`<a href="https://wa.me/${num}?text=${msg}" target="_blank" rel="noopener noreferrer" class="wa-link"><span aria-hidden="true" style="color:#168b4b">◉</span> ${esc(c.phone)}</a>`:''}${cardNoteHTML(c)}${c.email?`<a class="email-link" href="mailto:${encodeURIComponent(c.email).replace('%40','@')}"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg><span>${esc(c.email)}</span></a>`:''}${c.region?`<div class="card-info-row">⌖ ${esc(c.region)}</div>`:''}<div class="card-tags">${c.state?`<span class="tag tag-state">${esc(c.state)}</span>`:''}${`<button type="button" class="tag return-date ${rs===2?'tag-return-overdue':rs===1?'tag-return-today':c.followUpDate?'':'return-date-empty'}" data-action="return-date" data-item="${esc(c.id)}" aria-label="${c.followUpDate?'Reagendar':'Agendar'} retorno de ${esc(c.name)}" title="${c.followUpDate?'Reagendar retorno':'Agendar retorno'}">${c.followUpDate?'Retorno: '+esc(c.followUpDate.split('-').reverse().join('/')):'Agendar retorno'}</button>`} ${podeEditar&&c.followUpDate?`<button type="button" class="tag crm-return-complete" data-action="complete-return" data-item="${esc(c.id)}" aria-label="Concluir retorno de ${esc(c.name)}">Concluir</button>`:''}</div></div></article>`;}
function applyFilters(){const term=norm($('searchInput').value),digits=term.replace(/\D/g,'');document.querySelectorAll('.card').forEach(el=>{const c=state.cards.find(c=>c.id===el.dataset.id);const match=norm(c.name).includes(term)||norm(c.phone).includes(term)||norm(c.email).includes(term)||(digits&&digits===term.replace(/[\s()+.-]/g,'')&&String(c.phone||'').replace(/\D/g,'').includes(digits));el.classList.toggle('hidden',!match||(returnFilterActive&&getReturnStatus(c.followUpDate)===0));});$('clearSearch').classList.toggle('hidden',!term);}
function clearSearch(){$('searchInput').value='';applyFilters();$('searchInput').focus()}
function maskPhoneValue(v){const d=String(v).replace(/\D/g,'');if(d.length===11)return `(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`;if(d.length===10)return `(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`;return String(v)}
function handlePhoneInput(el){el.value=maskPhoneValue(el.value);const d=el.value.replace(/\D/g,'').slice(0,2);if(dddMap[d]&&!$('cardState').value)$('cardState').value=dddMap[d]}
function openCardModal(col,id){if(quickNote?.saving)return;$('cardForm').reset();$('cardColumn').replaceChildren(...state.columns.map(c=>{const o=document.createElement('option');o.value=c.id;o.textContent=c.title;return o}));$('cardModalTitle').textContent=id?'Editar cliente':'Novo cliente';$('cardColumnLabel').textContent=id?'Mudar etapa':'Etapa';$('cardId').value=id||'';if(id){const c=state.cards.find(c=>c.id===id);for(const [field,key] of [['cardName','name'],['cardPhone','phone'],['cardEmail','email'],['cardState','state'],['cardRegion','region'],['cardFollowUp','followUpDate'],['cardNotes','notes'],['cardColumn','columnId']])$(field).value=c[key]||'';if(quickNote?.id===id)$('cardNotes').value=quickNote.value;}else if(col)$('cardColumn').value=col;openModal('cardModal');}
function saveCard(){if(!$('cardForm').reportValidity())return;const phone=$('cardPhone').value.trim();const digits=phone.replace(/\D/g,'');if(phone&&(digits.length<10||digits.length>15)){$('cardPhone').setCustomValidity('Informe um telefone com DDD, de 10 a 15 dígitos.');$('cardPhone').reportValidity();return;}$('cardPhone').setCustomValidity('');const id=$('cardId').value||uid(),old=state.cards.find(c=>c.id===id);const c={id,name:$('cardName').value.trim(),phone:maskPhoneValue(phone),email:$('cardEmail').value.trim(),state:$('cardState').value.toUpperCase(),region:$('cardRegion').value.trim(),followUpDate:$('cardFollowUp').value,notes:$('cardNotes').value,columnId:$('cardColumn').value,createdAt:old?.createdAt||Date.now(),updatedAt:Date.now()};if(!c.name)return;if(quickNote?.id===id)quickNote=null;if(old)state.cards[state.cards.indexOf(old)]=c;else state.cards.push(c);highlightColumn(c.columnId);saveData();renderBoard();closeModal('cardModal');}
function openColumnModal(){columnEditing=null;$('columnName').value='';$('columnDialogTitle').textContent='Adicionar Etapa';openModal('columnDialog')}
function editColumn(id){columnEditing=id;$('columnName').value=state.columns.find(c=>c.id===id).title;$('columnDialogTitle').textContent='Renomear etapa';openModal('columnDialog')}
function saveColumn(){if(!$('columnForm').reportValidity())return;const title=$('columnName').value.trim();if(!title)return;if(columnEditing)state.columns.find(c=>c.id===columnEditing).title=title;else state.columns.push({id:uid(),title});saveData();renderBoard();closeModal('columnDialog')}
function ask(title,text,action){$('askTitle').textContent=title;$('askText').textContent=text;$('askConfirm').onclick=()=>{closeModal('askDialog');action()};openModal('askDialog')}
let deletingColumnId=null,columnDeletionBusy=false;
function deleteColumn(id){
 const column=state.columns.find(c=>c.id===id);if(!column)return;
 deletingColumnId=id;const clients=state.cards.filter(c=>c.columnId===id),others=state.columns.filter(c=>c.id!==id);
 $('deleteColumnName').textContent=column.title;$('deleteColumnText').textContent=clients.length?`${clients.length} ${clients.length===1?'cliente será movido':'clientes serão movidos'} antes da exclusão.`:'Esta etapa está vazia. Deseja excluí-la?';
 $('deleteColumnDestinationGroup').hidden=!clients.length;
 const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent='Selecione o destino';
 $('deleteColumnDestination').replaceChildren(placeholder,...others.map(c=>{const option=document.createElement('option');option.value=c.id;option.textContent=c.title;return option}));
 $('deleteColumnError').textContent=others.length?'':'Crie outra etapa antes de excluir esta.';
 $('deleteColumnConfirm').textContent=clients.length?'Mover e excluir':'Excluir etapa';
 $('deleteColumnConfirm').disabled=!others.length||Boolean(clients.length);
 openModal('deleteColumnDialog');
}
function validateColumnDestination(){const hasClients=state.cards.some(c=>c.columnId===deletingColumnId);$('deleteColumnConfirm').disabled=!state.columns.some(c=>c.id!==deletingColumnId)||(hasClients&&!$('deleteColumnDestination').value);$('deleteColumnError').textContent='';}
async function confirmDeleteColumn(){
 if(columnDeletionBusy||!deletingColumnId)return;
 const id=deletingColumnId,column=state.columns.find(c=>c.id===id);if(!column)return;
 const clients=state.cards.filter(c=>c.columnId===id),target=$('deleteColumnDestination').value;
 if(state.columns.length<2){$('deleteColumnError').textContent='Crie outra etapa antes de excluir esta.';return;}
 if(clients.length&&!state.columns.some(c=>c.id===target&&c.id!==id)){$('deleteColumnError').textContent='Selecione uma etapa de destino válida.';return;}
 if(failedSave){$('deleteColumnError').textContent='Resolva o salvamento pendente antes de excluir uma etapa.';return;}
 columnDeletionBusy=true;$('deleteColumnConfirm').disabled=true;$('deleteColumnConfirm').textContent='Salvando…';
 $('deleteColumnCancel').disabled=true;$('deleteColumnDestination').disabled=true;
 // Uma única gravação guarda a transferência e a exclusão no mesmo snapshot do CRM.
 for(const client of clients){client.columnId=target;client.updatedAt=Date.now();}
 state.columns=state.columns.filter(c=>c.id!==id);
 await saveData();renderBoard();columnDeletionBusy=false;
 $('deleteColumnCancel').disabled=false;$('deleteColumnDestination').disabled=false;
 if(failedSave){$('deleteColumnError').textContent='A alteração não foi salva. Preserve o rascunho pelo Exportar JSON e recarregue a página.';$('deleteColumnConfirm').textContent='Não salvo';return;}
 closeModal('deleteColumnDialog');deletingColumnId=null;showToast(clients.length?`${clients.length} cliente(s) movidos e etapa excluída.`:'Etapa excluída.');
}
function deleteCard(id){ask('Excluir cliente?',`Excluir ${state.cards.find(c=>c.id===id).name} deste CRM?`,()=>{state.cards=state.cards.filter(c=>c.id!==id);saveData();renderBoard()})}
let settingsBusy=false;
let resetBusy=false;
let draftColor;
let draftDark;
let draftDarkChanged;
function renderSettingsAppearance() {
 const primary=draftColor||profile.corPrimaria;
 $('primarySetting').value=primary;
 $('primarySwatch').style.backgroundColor=primary;
 $('darkSetting').setAttribute('aria-checked',String(draftDark));
 $('darkSetting').firstElementChild.textContent=draftDark?'ON':'OFF';
}
function openSettingsModal() {
 $('settingsWaTemplate').value=state.settings.waTemplate;
 for(const id of ['crmColorRow','crmWhatsAppSettings','crmSettingsDangerActions'])$(id).hidden=!activeId;
 $('crmLifecycle').hidden=!podeGerenciar;
 $('crmArchiveAction').hidden=!podeGerenciar;
 draftDarkChanged=false;
 $('settingsError').hidden=true;
 draftColor=state.settings.corPrimaria;
 draftDark=profile.theme==='dark';
 renderSettingsAppearance();
 openModal('settingsModal');
}
$('primarySetting').addEventListener('input', event=>{
 draftColor=event.target.value;
 renderSettingsAppearance();
});
$('restorePrimary').addEventListener('click', ()=>{draftColor=undefined;renderSettingsAppearance()});
$('darkSetting').addEventListener('click', ()=>{draftDark=!draftDark;draftDarkChanged=true;renderSettingsAppearance()});

async function saveSettings() {
 if(settingsBusy||resetBusy||failedSave)return;
 settingsBusy=true;
 const controls=[...$('settingsModal').querySelectorAll('button,input,textarea')];
 controls.forEach(control=>{control.disabled=true});
 $('settingsError').hidden=true;
 try {
  const theme=draftDark?'dark':'light';
  if(podeGerenciar&&draftDarkChanged&&theme!==profile.theme){
   await api('profile',{method:'PUT',body:JSON.stringify({theme})});
   profile.theme=theme;
   applyTheme();
  }
  const waTemplate=$('settingsWaTemplate').value;
  const corPrimaria=podeGerenciar?draftColor:state.settings.corPrimaria;
  if(activeId&&(waTemplate!==state.settings.waTemplate||corPrimaria!==state.settings.corPrimaria)){
   state.settings={waTemplate,...(corPrimaria?{corPrimaria}:{})};
   await saveData();
   applyTheme();
   if(failedSave)throw new Error('Não foi possível salvar os ajustes do quadro.');
  }
  settingsBusy=false;
  closeModal('settingsModal');
  showToast('Ajustes salvos.');
 }catch(error){
  $('settingsError').textContent=error.message;
  $('settingsError').hidden=false;
 }finally{
  settingsBusy=false;
  controls.forEach(control=>{control.disabled=false});
 }
}
function setupResetValidation() {
 $('resetInput').addEventListener('input',()=>$('btnConfirmReset').disabled=$('resetInput').value!=='ZERAR');
}
async function confirmReset() {
 if(resetBusy||failedSave||!podeEditar||!activeId||$('resetInput').value!=='ZERAR')return;
 resetBusy=true;
 const controls=[...$('resetModal').querySelectorAll('button,input')];
 controls.forEach(control=>{control.disabled=true});
 $('resetError').hidden=true;
 const id=activeId;
 let saved=false;
 await saveQueue;
 pendingSaves++;
 renderSelector();
 try{
  if(failedSave||id!==activeId)throw new Error('Recarregue o CRM antes de resetar.');
  const data={...state,cards:[],columns:structuredClone(defaultColumns)};
  const response=await api('crms/'+encodeURIComponent(id),{method:'PUT',body:JSON.stringify({revision,data})});
  state=data;
  revision=response.revision;
  saved=true;
 }catch(error){
  $('resetError').textContent=error.message;
  $('resetError').hidden=false;
 }finally{
  resetBusy=false;
  pendingSaves--;
  controls.forEach(control=>{control.disabled=false});
  renderSelector();
 }
 if(saved){
  closeModal('resetModal');
  closeModal('settingsModal');
  renderBoard();
  showToast('CRM resetado.');
 }
}
let lifecycleBusy = false;
const trashDate = new Intl.DateTimeFormat('pt-BR', {
 dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo',
});

function openCRMArchive() {
 if (!podeGerenciar || !activeId || lifecycleBusy) return;
 const count = state.cards.length;
 $('crmArchiveSummary').textContent = `“${state.name}” · ${count} ${count === 1 ? 'cliente' : 'clientes'}`;
 $('crmArchiveError').textContent = '';
 openModal('crmArchiveDialog');
 requestAnimationFrame(() => $('crmArchiveCancel').focus());
}

async function archiveCRM() {
 if (!podeGerenciar || !activeId || lifecycleBusy || switchingBoard) return;
 const id = activeId;
 lifecycleBusy = true;
 reportBoardStatus();
 $('crmArchiveConfirm').disabled = true;
 try {
  await saveQueue;
  if (failedSave || id !== activeId) throw new Error('Resolva o salvamento pendente antes de excluir.');
  await api('crms/'+encodeURIComponent(id)+'/archive', { method:'POST', body:JSON.stringify({revision}) });
  boards = boards.filter(board => board.id !== id);
  activeId = null;
  state = { settings: { waTemplate: '' }, columns: [], cards: [] };
  lifecycleBusy = false;
  closeModal('crmArchiveDialog');
  closeModal('settingsModal');
  applyTheme();
  renderSelector();
  renderBoard({resetScroll:true});
  if (boards.length) await switchBoard(boards[0].id);
  else { banner('Crie um CRM para começar ou restaure um quadro nos Ajustes.'); $('board').replaceChildren(); }
  showToast('CRM movido para a lixeira.');
 } catch (error) {
  $('crmArchiveError').textContent = error.message;
 } finally {
  lifecycleBusy = false;
  $('crmArchiveConfirm').disabled = false;
  reportBoardStatus();
 }
}

async function openCRMTrash() {
 if (!podeGerenciar || lifecycleBusy) return;
 const list = $('crmTrashList');
 list.replaceChildren();
 $('crmTrashStatus').textContent = 'Carregando…';
 openModal('crmTrashDialog');
 try {
  const result = await api('trash');
  $('crmTrashStatus').textContent = result.crms.length ? '' : 'A lixeira está vazia.';
  for (const item of result.crms) {
   const row = document.createElement('li');
   const info = document.createElement('div');
   const name = document.createElement('strong');
   name.textContent = item.name;
   const deadline = document.createElement('small');
   deadline.textContent = 'Restaurar até ' + trashDate.format(new Date(item.expiresAt));
   info.append(name, deadline);
   const button = document.createElement('button');
   button.type = 'button';
   button.className = 'btn btn-outline';
   button.textContent = 'Restaurar';
   button.setAttribute('aria-label', 'Restaurar ' + item.name);
   button.addEventListener('click', () => void restoreCRM(item.id));
   row.append(info, button);
   list.append(row);
  }
 } catch (error) {
  $('crmTrashStatus').textContent = error.message;
 }
}

async function restoreCRM(id) {
 if (!podeGerenciar || lifecycleBusy) return;
 const controls = [...$('crmTrashDialog').querySelectorAll('button')];
 lifecycleBusy = true;
 reportBoardStatus();
 controls.forEach(control => { control.disabled = true; });
 try {
  await saveQueue;
  if (failedSave) throw new Error('Resolva o salvamento pendente antes de restaurar.');
  const board = await api('crms/'+encodeURIComponent(id)+'/restore', { method:'POST' });
  if (!boards.some(item => item.id === id)) boards.push(board);
  renderSelector();
  lifecycleBusy = false;
  closeModal('crmTrashDialog');
  closeModal('settingsModal');
  await switchBoard(id);
  showToast('CRM restaurado.');
 } catch (error) {
  $('crmTrashStatus').textContent = error.message;
 } finally {
  lifecycleBusy = false;
  controls.forEach(control => { control.disabled = false; });
  reportBoardStatus();
 }
}

function toggleNav(){const open=$('navMenu').classList.toggle('hidden');$('navButton').setAttribute('aria-expanded',String(!open))}
function closeNav(){$('navMenu').classList.add('hidden');$('navButton').setAttribute('aria-expanded','false')}
async function showPicker(){
 if(pendingSaves)await saveQueue;
 $('pickerGrid').innerHTML=boards.map(board=>{
  const current=board.id===activeId;
  return `<button type="button" class="picker-card" data-board="${esc(board.id)}"${current?' aria-current="true"':''}>
   <strong>${esc(board.name)}</strong>${current?'<small>Em uso</small>':''}
   <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>
  </button>`;
 }).join('');
 $('pickerCreate').hidden=!podeEditar;
 openModal('pickerDialog');
}
function openRenameCRM() {
 if ($('renameCRMButton').disabled || !activeId || !podeEditar) return;
 const input = $('renameCRMName');
 input.value = state.name;
 input.setCustomValidity('');
 $('renameCRMError').textContent = '';
 openModal('renameCRMDialog');
 requestAnimationFrame(() => { input.focus(); input.select(); });
}

async function renameCRM() {
 if (renamingCRM || !activeId || !podeEditar || pendingSaves || failedSave || switchingBoard) return;
 const input = $('renameCRMName');
 const name = input.value.trim();
 input.setCustomValidity(name ? '' : 'Informe o nome do CRM.');
 if (!$('renameCRMForm').reportValidity()) return;
 if (name === state.name) { closeModal('renameCRMDialog'); return; }

 const id = activeId;
 const controls = [...$('renameCRMDialog').querySelectorAll('input, button')];
 renamingCRM = true;
 pendingSaves++;
 controls.forEach(control => { control.disabled = true; });
 $('renameCRMError').textContent = '';
 renderSelector();

 let saved = false;
 try {
  const result = await api('crms/' + encodeURIComponent(id), {
   method: 'PUT',
   body: JSON.stringify({ revision, data: { ...state, name } }),
  });
  revision = result.revision;
  state.name = name;
  boards.find(board => board.id === id).name = name;
  applyCompanyName();
  saved = true;
 } catch (error) {
  $('renameCRMError').textContent = error.message;
 } finally {
  renamingCRM = false;
  pendingSaves--;
  controls.forEach(control => { control.disabled = false; });
  renderSelector();
 }
 if (saved) {
  closeModal('renameCRMDialog');
  showToast('Nome do CRM atualizado.');
 } else {
  input.focus();
 }
}

function newCRM(){if(!podeEditar)return;$('newCRMName').value='';openModal('newCRMDialog')}
async function createCRM(){if(!$('newCRMForm').reportValidity())return;const name=$('newCRMName').value.trim();if(!name)return;$('createCRMButton').disabled=true;try{await saveQueue;if(failedSave)throw Error('Preserve o rascunho não salvo antes de criar outro CRM.');const b=await api('crms',{method:'POST',body:JSON.stringify({name})});boards.push(b);closeModal('newCRMDialog');closeModal('pickerDialog');await switchBoard(b.id);showToast('Novo CRM criado.')}catch(e){$('newCRMError').textContent=e.message}finally{$('createCRMButton').disabled=false}}
let exportingExcel=false;
async function exportExcel(model=false){
 if(exportingExcel)return;
 exportingExcel=true;
 const button=$(model?'crmExcelTemplate':'crmExcelExport');
 button.disabled=true;
 button.setAttribute('aria-busy','true');
 const rows=model?[]:state.cards.map(c=>({
  name:c.name,phone:c.phone,email:c.email,state:c.state,region:c.region,notes:c.notes,
  followUpDate:c.followUpDate,columnTitle:state.columns.find(col=>col.id===c.columnId)?.title,
 }));
 const filename=rows.length?(state.name||'crm'):'Modelo CRM de Vendas';
 try {
  const data=await api('excel',{method:'POST',body:JSON.stringify({rows,stages:state.columns.map(column=>column.title)})});
  download(new Blob([data],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),filename+'.xlsx');
 } catch(error) { showToast(error.message); }
 finally { exportingExcel=false;button.disabled=false;button.removeAttribute('aria-busy'); }
}
function download(blob,name){const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function openImport(){
 if(!podeEditar||!activeId)return;
 $('importFile').value='';
 $('importPreview').textContent='';
 $('confirmImport').disabled=true;
 pendingImport=null;
 const options=state.columns.length?state.columns:[{id:'',title:'Contatos (nova etapa)'}];
 $('importColumn').replaceChildren(...options.map(c=>new Option(c.title,c.id)));
 openModal('importDialog');
}
const formatImportLabel=value=>String(value??'').trim().toLocaleLowerCase('pt-BR').replace(/(^|[^\p{L}])(\p{L})/gu,(_,prefix,initial)=>prefix+initial.toLocaleUpperCase('pt-BR'));
function validDate(value,date1904){
 if(value==null||value==='')return '';
 let iso=String(value).trim();
 if(typeof value==='number'){
  const date=XLSX.SSF.parse_date_code(value,{date1904});
  if(!date)return null;
  iso=`${date.y}-${String(date.m).padStart(2,'0')}-${String(date.d).padStart(2,'0')}`;
 }else{
  const br=iso.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if(br)iso=`${br[3]}-${br[2].padStart(2,'0')}-${br[1].padStart(2,'0')}`;
 }
 if(!/^\d{4}-\d{2}-\d{2}$/.test(iso))return null;
 const date=new Date(iso);
 return Number.isFinite(+date)&&date.toISOString().slice(0,10)===iso?iso:null;
}
async function previewImport(){
 const f=$('importFile').files[0], boardId=activeId;
 pendingImport=null;
 $('confirmImport').disabled=true;
 $('importPreview').textContent='';
 if(!f)return;
 try{
 if(!/\.xlsx?$/i.test(f.name))throw Error('Selecione um arquivo Excel (.xlsx ou .xls).');
 if(f.size>8e6)throw Error('Use arquivo de até 8 MB.');
 const buffer=await f.arrayBuffer();
 if($('importFile').files[0]!==f||boardId!==activeId)return;
 const wb=XLSX.read(buffer,{type:'array'});
 const sheet=wb.Sheets.Clientes??wb.Sheets[wb.SheetNames[0]];
 const reportRange=sheet?.A2?.v==='Clientes do CRM de Vendas'?sheet['!autofilter']?.ref:undefined;
 const summaryRange=String(sheet?.A1?.v??'').startsWith('Total de clientes:')&&norm(sheet?.A2?.v)==='nome'?1:undefined;
 const rows=XLSX.utils.sheet_to_json(sheet,{defval:'',range:reportRange??summaryRange});
 const contacts=rows.map(row=>{
  const values=Object.fromEntries(Object.entries(row).map(([key,value])=>[norm(key),value]));
  return {name:values.nome||values.name,phone:values.telefone??values.phone,email:values['e-mail']??values.email,
   state:String(values.uf??'').trim().toUpperCase(),region:formatImportLabel(values.regiao),
   notes:String(values.observacoes??'').replace(/(^|[.!?]\s+|\n)([^\S\n]*)(\p{L})/gu,(_,prefix,spaces,initial)=>prefix+spaces+initial.toLocaleUpperCase('pt-BR')),
   followUpDate:validDate(values['data de retorno']??values.retorno,Boolean(wb.Workbook?.WBProps?.date1904)),columnTitle:values.etapa??values['coluna a ser adicionado']??values.coluna};
 });
 const emailInput=document.createElement('input');emailInput.type='email';
 const keyForContact=contact=>{
  const digits=String(contact.phone??'').replace(/\D/g,'');
  return JSON.stringify([norm(contact.name),digits,digits?'':norm(contact.email)]);
 };
 const seen=new Set(state.cards.map(keyForContact)),cards=[];let invalid=0,duplicate=0;
 for(const contact of contacts){
  const name=formatImportLabel(contact?.name),phone=String(contact?.phone??'').trim(),email=String(contact?.email??'').trim();
  const digits=phone.replace(/\D/g,'');emailInput.value=email;
  if(!name||name.length>300||phone.length>40||(phone&&!/^\d{10,15}$/.test(digits))||email.length>254||emailInput.value!==email||!emailInput.validity.valid||contact.followUpDate===null||(contact.state&&!brazilianStates.has(contact.state))||contact.region.length>500||contact.notes.length>20000){invalid++;continue}
  const key=keyForContact({name,phone,email});
  if(seen.has(key)){duplicate++;continue}
  seen.add(key);cards.push({...contact,name,phone:maskPhoneValue(phone),email});
 }
 pendingImport={boardId,cards};$('importPreview').textContent=`${cards.length} clientes válidos para adicionar · ${duplicate} duplicados ignorados · ${invalid} inválidos ignorados. Destino: ${state.name}. Os dados existentes serão preservados.`;$('confirmImport').disabled=!cards.length;}catch(e){pendingImport=null;$('confirmImport').disabled=true;$('importPreview').textContent=e.message}}
function commitImport(){
 if(!podeEditar||pendingImport?.boardId!==activeId||!pendingImport.cards.length)return;
 const {cards}=pendingImport;
 pendingImport=null;
 if(!state.columns.length)state.columns.push({id:uid(),title:'Contatos'});
 const fallback=state.columns.find(c=>c.id===$('importColumn').value)??state.columns[0];
 for(const c of cards){
  const column=state.columns.find(col=>norm(col.title)===norm(c.columnTitle))??fallback;
  state.cards.push({id:uid(),name:c.name,phone:c.phone,email:c.email,state:String(c.state||'').slice(0,2),
   region:String(c.region||''),notes:String(c.notes||''),followUpDate:c.followUpDate,columnId:column.id,
   createdAt:Date.now(),updatedAt:Date.now()});
 }
 saveData();renderBoard();closeModal('importDialog');showToast('Importação adicionada ao CRM em uso.');
}
// Modal compartilhado neste protótipo sem React: foco contido e restaurado.
let modalStack=[],lastFocus=new Map();
function openModal(id){lastFocus.set(id,document.activeElement);const m=$(id);m.classList.add('active');m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');const title=m.querySelector('h2');if(title){title.id=title.id||id+'Title';m.setAttribute('aria-labelledby',title.id)}modalStack=modalStack.filter(x=>x!==id);modalStack.push(id);reportBoardStatus();requestAnimationFrame(()=>m.querySelector('input:not([type=hidden]),select,textarea,button')?.focus())}
function closeModal(id){if((lifecycleBusy&&['crmTrashDialog','crmArchiveDialog'].includes(id))||(id==='settingsModal'&&settingsBusy)||(id==='resetModal'&&resetBusy)||(id==='deleteColumnDialog'&&columnDeletionBusy)||(id==='renameCRMDialog'&&renamingCRM))return;$(id).classList.remove('active');modalStack=modalStack.filter(x=>x!==id);lastFocus.get(id)?.focus();reportBoardStatus()}
function addDialog(id,title,body,footer){const m=document.createElement('div');m.id=id;m.className='modal-overlay';m.innerHTML=`<div class="modal"><div class="modal-header"><h2 id="${id==='columnDialog'?'columnDialogTitle':id==='askDialog'?'askTitle':id+'Title'}">${title}</h2><button class="btn-icon" onclick="closeModal('${id}')" aria-label="Fechar">×</button></div><div class="modal-body">${body}</div>${footer ? `<div class="modal-footer">${footer}</div>` : ''}</div>`;document.body.append(m)}
let returnDateDraft=null;
function openReturnDate(clientId){
 const client=state.cards.find(card=>card.id===clientId);
 if(!client)return;
 const draft={crmId:activeId,clientId,date:client.followUpDate||''};
 returnDateDraft=draft;
 $('returnDateDialogTitle').textContent=client.followUpDate?'Reagendar retorno':'Agendar retorno';
 $('returnDateClient').textContent=client.name;
 $('returnDateSave').disabled=!draft.date;
 AvantaCRMHeader.renderReturnDate($('returnDateField'),draft.date,date=>{
  draft.date=date;
  $('returnDateSave').disabled=!date;
 });
 openModal('returnDateDialog');
}
function completeReturn(id){
 if(!podeEditar||failedSave)return;
 const client=state.cards.find(card=>card.id===id);
 if(!client?.followUpDate)return;
 client.followUpDate='';
 client.updatedAt=Date.now();
 saveData();
 renderBoard();
 const card=[...$('board').querySelectorAll('.card')].find(element=>element.dataset.id===id);
 if(card?.offsetParent)card.querySelector('.return-date')?.focus({preventScroll:true});
 else $('returnSummary').focus({preventScroll:true});
}
function applyReturnDate(days){
 const draft=returnDateDraft;
 if(!draft||draft.crmId!==activeId||failedSave)return;
 const client=state.cards.find(card=>card.id===draft.clientId);
 if(!client)return;
 let date=draft.date;
 if(days){
  const target=new Date();
  target.setDate(target.getDate()+days);
  date=[target.getFullYear(),String(target.getMonth()+1).padStart(2,'0'),String(target.getDate()).padStart(2,'0')].join('-');
 }
 if(!date||(!days&&!$('quickReturnDate').reportValidity()))return;
 closeModal('returnDateDialog');
 returnDateDraft=null;
 client.followUpDate=date;
 client.updatedAt=Date.now();
 saveData();
 renderBoard();
 const returnButton=[...$('board').querySelectorAll('.return-date')].find(button=>button.dataset.item===client.id);
 if(returnButton?.offsetParent)returnButton.focus({preventScroll:true});
 else $('returnSummary').focus({preventScroll:true});
}
addDialog('returnDateDialog','Reagendar retorno',
 '<strong id="returnDateClient"></strong><div class="crm-return-options"><button type="button" class="btn btn-outline" onclick="applyReturnDate(1)">Amanhã</button><button type="button" class="btn btn-outline" onclick="applyReturnDate(7)">Próxima semana</button><div class="form-group"><label class="sr-only" for="quickReturnDate">Escolher data</label><div id="returnDateField"></div></div></div>',
 '<button type="button" class="btn btn-outline" onclick="closeModal(\'returnDateDialog\')">Cancelar</button><button type="button" class="btn btn-primary" id="returnDateSave" onclick="applyReturnDate()">Salvar data</button>');
addDialog('columnDialog','Adicionar Etapa','<form id="columnForm" onsubmit="event.preventDefault();saveColumn()"><label for="columnName">Nome da etapa</label><input id="columnName" required maxlength="120"></form>','<button class="btn btn-outline" onclick="closeModal(\'columnDialog\')">Cancelar</button><button class="btn btn-primary" onclick="saveColumn()">Salvar</button>');
addDialog('askDialog','Confirmar','<p id="askText"></p>','<button class="btn btn-outline" onclick="closeModal(\'askDialog\')">Cancelar</button><button class="btn btn-danger" id="askConfirm">Excluir</button>');

addDialog('deleteColumnDialog','Excluir etapa','<div class="delete-column-summary"><span>ETAPA</span><strong id="deleteColumnName"></strong><p id="deleteColumnText"></p></div><div id="deleteColumnDestinationGroup" class="form-group"><label for="deleteColumnDestination">Mover para</label><select id="deleteColumnDestination" onchange="validateColumnDestination()" required></select></div><p id="deleteColumnError" role="alert"></p>','<button id="deleteColumnCancel" class="btn btn-outline" onclick="closeModal(\'deleteColumnDialog\')">Cancelar</button><button id="deleteColumnConfirm" class="btn btn-danger" onclick="confirmDeleteColumn()">Excluir etapa</button>');
addDialog('pickerDialog','Meus CRMs','<p>Escolha um CRM para abrir.</p><div class="picker-grid" id="pickerGrid"></div>','<button type="button" class="btn btn-primary" id="pickerCreate" onclick="newCRM()">+ Novo CRM</button>');
addDialog('newCRMDialog','Criar novo CRM','<form id="newCRMForm" onsubmit="event.preventDefault();createCRM()"><label for="newCRMName">Nome do CRM</label><input id="newCRMName" required maxlength="100" placeholder="Ex.: Clientes de equipamentos"><p class="muted"><span id="newCRMColumns"></span></p><p id="newCRMError" role="alert"></p></form>','<button class="btn btn-outline" onclick="closeModal(\'newCRMDialog\')">Cancelar</button><button id="createCRMButton" class="btn btn-primary" onclick="createCRM()">Criar CRM</button>');
addDialog('renameCRMDialog', 'Renomear CRM', `
 <form id="renameCRMForm">
  <div class="rename-crm-row">
   <div class="form-group">
    <label for="renameCRMName">Nome do CRM</label>
    <input id="renameCRMName" required maxlength="100" aria-describedby="renameCRMError">
   </div>
   <button type="button" class="btn btn-outline" onclick="closeModal('renameCRMDialog')">Cancelar</button>
   <button type="submit" class="btn btn-primary">Salvar</button>
  </div>
  <p id="renameCRMError" role="alert"></p>
 </form>`);
$('renameCRMButton').innerHTML = svgIcon('edit');
$('renameCRMForm').addEventListener('submit', event => { event.preventDefault(); void renameCRM(); });
$('renameCRMName').addEventListener('input', event => { event.target.setCustomValidity(''); $('renameCRMError').textContent = ''; });
addDialog('crmArchiveDialog', 'Excluir CRM?',
 '<strong id="crmArchiveSummary"></strong><p>O quadro e os clientes vão para a lixeira por 30 dias.</p><p id="crmArchiveError" role="alert"></p>',
 '<button id="crmArchiveCancel" type="button" class="btn btn-outline" onclick="closeModal(\'crmArchiveDialog\')">Cancelar</button><button id="crmArchiveConfirm" type="button" class="btn btn-danger" onclick="archiveCRM()">Mover para lixeira</button>');
addDialog('crmTrashDialog', 'Lixeira do CRM',
 '<p>Restaure um quadro até a data indicada. Depois do prazo, ele será excluído definitivamente.</p><p id="crmTrashStatus" role="status"></p><ul id="crmTrashList"></ul>',
 '<button type="button" class="btn btn-outline" onclick="closeModal(\'crmTrashDialog\')">Voltar aos ajustes</button>');
addDialog('importDialog','Importar clientes',
 `<div class="crm-import-fields">
    <div class="form-group">
      <label for="importFile">Planilha Excel</label>
      <input id="importFile" type="file" accept=".xlsx,.xls" onchange="previewImport()">
    </div>
    <div class="form-group">
      <label for="importColumn">Etapa do lote</label>
      <select id="importColumn" title="Usado quando a etapa do arquivo estiver vazia ou não existir neste CRM"></select>
    </div>
  </div>
  <p class="import-summary" id="importPreview" role="status"></p>`,
 `<button type="button" class="btn btn-outline crm-import-template" id="crmExcelTemplate" onclick="exportExcel(true)">
    <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4"/></svg> Baixar modelo Excel
  </button>
  <button type="button" class="btn btn-outline" onclick="closeModal('importDialog')">Cancelar</button>
  <button type="button" class="btn btn-primary" id="confirmImport" onclick="commitImport()" disabled>Confirmar importação</button>`);
// Corrige associações dos campos herdados do modelo.
document.querySelectorAll('.form-group').forEach(g=>{const label=g.querySelector('label'),input=g.querySelector('input,select,textarea');if(label&&input)label.htmlFor=input.id});
$('cardPhone').addEventListener('input',()=>$('cardPhone').setCustomValidity(''));
function updateColumnTopButton(body){
 const button=body.parentElement.querySelector('.column-back-top');
 const hide=body.scrollTop<=1;
 if(hide&&document.activeElement===button)body.focus({preventScroll:true});
 button.hidden=hide;
}
$('board').addEventListener('scroll',event=>{
 if(event.target.matches('.column-body'))updateColumnTopButton(event.target);
},true);
$('board').addEventListener('click',event=>{
 const button=event.target.closest('[data-action="column-top"]');
 if(!button)return;
 const body=button.parentElement.querySelector('.column-body');
 body.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
});
$('board').addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b||!podeEditar)return;const id=b.dataset.item;({'quick-note':()=>toggleCardNote(id),'return-date':()=>openReturnDate(id),'complete-return':()=>completeReturn(id),'sort-column':()=>sortColumn(id),'edit-column':()=>editColumn(id),'delete-column':()=>deleteColumn(id),'new-card':()=>openCardModal(id),'edit-card':()=>openCardModal(null,id),'delete-card':()=>deleteCard(id)})[b.dataset.action]?.()});
$('board').addEventListener('input',e=>{
 if(e.target.matches('.crm-note-form textarea')&&quickNote){
  quickNote.value=e.target.value;
  reportBoardStatus();
 }
});
$('board').addEventListener('submit',async e=>{
 const form=e.target.closest('.crm-note-form');
 if(!form)return;
 e.preventDefault();
 const draft=quickNote;
 if(!podeEditar||!draft||draft.saving||failedSave||draft.id!==form.dataset.noteItem)return;
 const client=state.cards.find(card=>card.id===draft.id);
 if(!client)return;
 draft.saving=true;
 form.querySelector('button[type="submit"]').disabled=true;
 form.querySelector('textarea').readOnly=true;
 client.notes=draft.value;
 client.updatedAt=Date.now();
 await saveData();
 if(quickNote!==draft)return;
 if(failedSave)draft.saving=false;
 else quickNote=null;
 renderBoard();
 reportBoardStatus();
 focusCardNote(client.id,failedSave?'textarea':'.crm-note-toggle');
});
$('pickerGrid').addEventListener('click',async e=>{const b=e.target.closest('[data-board]');if(b){await switchBoard(b.dataset.board);if(!failedSave)closeModal('pickerDialog')}});
document.addEventListener('click',e=>{if(!e.target.closest('#navButton,#navMenu'))closeNav()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(modalStack.length)closeModal(modalStack.at(-1));closeNav()}if(e.key==='Tab'&&modalStack.length){const nodes=[...$(modalStack.at(-1)).querySelectorAll('button:not(:disabled),input:not([type=hidden]),select,textarea,a[href]')].filter(n=>n.offsetParent!==null);const first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}});
// Usa o núcleo oficial AvantaKanban transpiliado, com encaixes fixos e histerese.
let drag=null,finishingDrag=false;
function previewColumnSlot(d,index){
 const origin=d.columns.findIndex(c=>c.id===d.id),order=AvantaDnd.moverItemNaOrdem(d.columns.map((_,i)=>i),origin,index);
 order.forEach((originalIndex,slotIndex)=>{if(originalIndex===origin)return;const col=d.columns[originalIndex];col.element.style.transform=`translateX(${d.columns[slotIndex].rect.left-col.rect.left}px)`;});
 const slot=d.columns[index].rect;Object.assign(d.placeholder.style,{left:slot.left+'px',top:d.rect.top+'px',width:slot.width+'px',height:d.rect.height+'px'});
 d.placeholder.textContent=`Soltar aqui · posição ${index+1}`;
}

function previewClientSlot(d, column, pointerY){
 const origin=d.columns.find(c=>c.cards.some(card=>card.id===d.id));
 const gap=d.rect.height+d.cardMargin;
 const cards=column.cards.filter(card=>card.id!==d.id);
 const baseTop=card=>card.rect.top-(column===origin&&card.rect.top>d.rect.top?gap:0);
 const positions=cards.map(baseTop);
 positions.push(cards.length?baseTop(cards.at(-1))+cards.at(-1).rect.height+d.cardMargin:column.bodyTop);
 const slots=positions.map(top=>({top,left:column.rect.left,width:column.rect.width,height:d.rect.height}));
 const previous=d.cardDrop?.column===column?d.cardDrop.index:-1;
 const dropIndex=AvantaDnd.encontrarSlotKanbanEstavel({
  ponto:{x:column.rect.left+column.rect.width/2,y:d.rect.top+d.rect.height/2+pointerY-d.startY},
  slots,indiceAtual:previous
 });
 for(const current of d.columns){
  const isTarget=current===column;
  current.element.classList.toggle('column-drop-target', isTarget);
  const empty=current.empty;
  if(empty)empty.style.visibility=isTarget?'hidden':'';
  current.list.style.paddingBottom=isTarget&&current!==origin?gap+'px':'';
  const remaining=current.cards.filter(card=>card.id!==d.id);
  remaining.forEach((card,index)=>{
   const offset=(current===origin&&card.rect.top>d.rect.top?-gap:0)+(isTarget&&index>=dropIndex?gap:0);
   card.element.style.transform=offset?`translateY(${offset}px)`:'';
  });
 }
 const top=positions[dropIndex];
 Object.assign(d.placeholder.style,{left:column.bodyLeft+'px',top:top+'px',width:column.bodyWidth+'px',height:d.rect.height+'px'});
 d.placeholder.textContent=`Soltar aqui · posição ${dropIndex+1}`;
 // O encaixe pintado é o mesmo confirmado ao soltar.
 d.cardDrop={column,index:dropIndex};
}

$('board').addEventListener('pointerdown',e=>{if(!podeEditar||e.button!==0||!e.isPrimary||drag||finishingDrag||switchingBoard||modalStack.length)return;
 const handle=e.target.closest('.drag-handle');
 const card=e.target.closest('.card');
 const interactive=e.target.closest('a,button,input,select,textarea,label,[contenteditable],[role="button"],[role="link"]');
 if(!handle&&(!card||interactive))return;
 const h=handle??card;
 const kind=h.dataset.kind;
 const item=kind==='card'?card:h.closest('.column');
 const captureTarget=handle??card;
 const r=item.getBoundingClientRect();
 const columns=[...$('board').children].map(n=>{
 const body=n.querySelector('.column-body'),list=body.querySelector('.column-list');
 const rect=list.getBoundingClientRect(),style=getComputedStyle(list);
 const paddingLeft=parseFloat(style.paddingLeft);
 return {id:n.dataset.id,element:n,rect:n.getBoundingClientRect(),list,empty:body.querySelector('.empty-column'),
  bodyTop:rect.top+parseFloat(style.paddingTop),bodyLeft:rect.left+paddingLeft,bodyWidth:rect.width-paddingLeft-parseFloat(style.paddingRight),
  cards:[...body.querySelectorAll('.card:not(.hidden)')].map(c=>({id:c.dataset.id,element:c,rect:c.getBoundingClientRect()}))};
});drag={h,item,kind,pointerId:e.pointerId,id:h.dataset.item,startX:e.clientX,startY:e.clientY,rect:r,columns,targetColumn:item.closest('.column').dataset.id,targetIndex:-1,copy:null,cardMargin:kind==='card'?parseFloat(getComputedStyle(item).marginBottom):0};captureTarget.setPointerCapture(e.pointerId)});
$('board').addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.pointerId)return;const d=drag;if(!d.copy&&Math.hypot(e.clientX-d.startX,e.clientY-d.startY)<7)return;if(!d.copy){d.copy=d.item.cloneNode(true);d.copy.setAttribute('aria-hidden','true');d.copy.inert=true;d.copy.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));d.copy.classList.add('drag-copy');Object.assign(d.copy.style,{left:d.rect.left+'px',top:d.rect.top+'px',width:d.rect.width+'px',margin:0});document.body.append(d.copy);if(d.kind==='column'){d.item.style.visibility='hidden';$('board').classList.add('column-dragging');d.placeholder=document.createElement('div');d.placeholder.className='column-drop-placeholder';d.placeholder.setAttribute('aria-hidden','true');document.body.append(d.placeholder);previewColumnSlot(d,d.columns.findIndex(c=>c.id===d.id));}else{
 d.item.style.visibility='hidden';
 $('board').classList.add('card-dragging');
 d.placeholder=document.createElement('div');
 d.placeholder.className='column-drop-placeholder card-drop-placeholder';
 d.placeholder.setAttribute('aria-hidden','true');
 document.body.append(d.placeholder);
   // O quadro permanece montado mesmo quando o card original fica invisível.
  $('board').setPointerCapture(e.pointerId);
 }}d.copy.style.translate=`${e.clientX-d.startX}px ${e.clientY-d.startY}px`;const point=d.kind==='column'?{x:d.rect.left+d.rect.width/2+e.clientX-d.startX,y:d.rect.top+d.rect.height/2}:{x:e.clientX,y:e.clientY};const ci=AvantaDnd.encontrarSlotKanbanEstavel({ponto:point,slots:d.columns.map(c=>c.rect),indiceAtual:d.columns.findIndex(c=>c.id===d.targetColumn)});const col=d.columns[ci];d.targetColumn=col.id;if(d.kind==='column'){d.targetIndex=ci;previewColumnSlot(d,ci);}else previewClientSlot(d,col,e.clientY); });
async function finishDrag(cancel=false){
 if(!drag||finishingDrag)return;const d=drag;drag=null;finishingDrag=true;
 if(d.copy&&d.kind==='column'){
  const origin=d.columns.findIndex(c=>c.id===d.id),destination=cancel?origin:Math.max(0,d.targetIndex),slot=d.columns[destination].rect;
  if(cancel)previewColumnSlot(d,origin);
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduced){d.copy.style.transition=`translate ${AvantaDnd.KANBAN_ESTAVEL_DURACAO_MS}ms ${AvantaDnd.KANBAN_ESTAVEL_CURVA}`;d.copy.style.translate=`${slot.left-d.rect.left}px 0px`;await new Promise(resolve=>setTimeout(resolve,AvantaDnd.KANBAN_ESTAVEL_DURACAO_MS));}
 }
 d.item.style.opacity='';d.item.style.visibility='';d.copy?.remove();d.placeholder?.remove();$('board').classList.remove('column-dragging','card-dragging');
 for(const column of d.columns){
  column.element.style.transform='';
  column.element.classList.remove('column-drop-target');
  column.list.style.paddingBottom='';
  if(column.empty)column.empty.style.visibility='';
  column.cards.forEach(card=>card.element.style.transform='');
 }
 if(cancel||!d.copy||(d.kind==='card'&&!d.cardDrop)){finishingDrag=false;d.h.focus();return;}
 if(d.kind==='column'){const from=state.columns.findIndex(c=>c.id===d.id);state.columns=AvantaDnd.moverItemNaOrdem(state.columns,from,d.targetIndex);}else{
  const client=state.cards.find(card=>card.id===d.id);
  const {column,index}=d.cardDrop;
  const visible=column.cards.filter(card=>card.id!==d.id);
  const next=visible[index];
  const previous=visible[index-1];
  const remaining=state.cards.filter(card=>card.id!==d.id);
  const insertAt=next?remaining.findIndex(card=>card.id===next.id):previous?remaining.findIndex(card=>card.id===previous.id)+1:remaining.length;
  client.columnId=column.id;
  highlightColumn(column.id);
  remaining.splice(insertAt,0,client);
  state.cards=remaining;
 }
 saveData();renderBoard();finishingDrag=false;requestAnimationFrame(()=>document.querySelector(`:is(.drag-handle,.card)[data-item="${d.id}"]`)?.focus());
}
// Perder a captura não equivale a cancelar: o pointerup pode chegar a outro elemento.
window.addEventListener('pointerup', event => {
 if (event.pointerId === drag?.pointerId) void finishDrag();
}, true);
window.addEventListener('pointercancel', event => {
 if (event.pointerId === drag?.pointerId) void finishDrag(true);
}, true);
window.addEventListener('blur', () => { void finishDrag(true); });
$('board').addEventListener('dragstart', event => { if (drag) event.preventDefault(); });
document.addEventListener('keydown',e=>{if(e.key==='Escape')finishDrag(true);const h=e.target.matches?.('.drag-handle,.card')?e.target:null;if(!podeEditar||drag||finishingDrag||!h||!e.altKey||!e.key.startsWith('Arrow'))return;e.preventDefault();const id=h.dataset.item,delta=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1;if(h.dataset.kind==='column'){const i=state.columns.findIndex(c=>c.id===id);state.columns=AvantaDnd.moverItemNaOrdem(state.columns,i,Math.max(0,Math.min(state.columns.length-1,i+delta)))}else{const c=state.cards.find(c=>c.id===id);if(['ArrowLeft','ArrowRight'].includes(e.key)){const i=state.columns.findIndex(col=>col.id===c.columnId);c.columnId=state.columns[Math.max(0,Math.min(state.columns.length-1,i+delta))].id}else{const list=prioritizeToday(state.cards.filter(x=>x.columnId===c.columnId));const next=AvantaDnd.moverItemNaOrdem(list,list.indexOf(c),list.indexOf(c)+delta);state.cards=[...state.cards.filter(x=>x.columnId!==c.columnId),...next]}}saveData();renderBoard();document.querySelector(`:is(.drag-handle,.card)[data-item="${id}"]`)?.focus()});
let returnStatusDay=new Date().toDateString();
function refreshReturnDay(){
 const day=new Date().toDateString();
 if(day===returnStatusDay||!activeId||drag||finishingDrag||modalStack.length||quickNote)return;
 returnStatusDay=day;
 renderBoard();
}
setInterval(refreshReturnDay,30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshReturnDay()});
window.addEventListener('beforeunload',e=>{if(pendingSaves||failedSave){e.preventDefault();e.returnValue=''}});window.addEventListener('resize',updateScrollVisibility);
(async()=>{
 try{
  const bootstrap=await api('bootstrap');
  boards=bootstrap.crms;profile=bootstrap.profile;brazilianStates=new Set(bootstrap.states);
  defaultColumns=bootstrap.defaultColumns;
  $('newCRMColumns').textContent=defaultColumns.map(column=>column.title).join(' → ');
  podeEditar=bootstrap.podeEditar;podeGerenciar=bootstrap.podeGerenciar;
  document.documentElement.toggleAttribute('data-read-only',!podeEditar);
  if(!podeGerenciar)document.querySelector('.settings-profile').hidden=true;
  applyTheme();setupSearch();setupResetValidation();setupScrollSync();renderSelector();
  if(boards.length){await switchBoard(boards[0].id);if(boards.length>1)showPicker();}
  else banner(podeEditar?'Crie um CRM para começar.':'Nenhum CRM cadastrado neste perfil.');
 }catch(e){banner(e.message);}
 finally{window.parent.postMessage({crmBoard:true,type:'ready'},hostOrigin);}
})();

function svgIcon(name){const paths={bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',grid:'<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="3" width="6" height="6" rx="1"/><rect x="3" y="15" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/>',trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/>',edit:'<use href="/recursos/padrao-avanta/icones.svg#editar" />',gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l-2.8 2.8a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21h-4v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-2.8-2.8a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3.1 14H3v-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.9l2.8-2.8a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3.1V3h4v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l2.8 2.8a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.1v4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',wa:'<path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.6a8.5 8.5 0 1 1 16.3-3.9Z"/><path d="M8.2 8.1c.5 3 2.3 4.8 5.4 5.7l1.4-1.4 2.2 1c-.3 1.5-1.2 2.3-2.7 2.4-4.3-.7-7.1-3.3-8.1-7.5.1-1.5.9-2.4 2.3-2.8l1.1 2.1Z"/>'};return '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>'}
function refineIcons(){document.querySelectorAll('[data-action="edit-column"],[data-action="edit-card"]').forEach(b=>{if(b.classList.contains('btn-icon')){b.innerHTML=svgIcon('edit');if(b.dataset.action==='edit-card')b.style.color='var(--primary)'}});document.querySelectorAll('[data-action="delete-column"],[data-action="delete-card"]').forEach(b=>{b.innerHTML=svgIcon('trash')});document.querySelectorAll('.wa-link>span').forEach(n=>n.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M12 0a12 12 0 0 0-10.4 18L0 24l6.2-1.6A12 12 0 1 0 12 0Z M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.149-.67.15-.197.297-.767.966-.94 1.164-.174.199-.347.224-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.654-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.521-.075-.149-.669-1.611-.916-2.206-.242-.579-.487-.5-.669-.51-.173-.008-.372-.01-.57-.01-.198 0-.52.074-.792.372-.273.297-1.04 1.016-1.04 2.479s1.065 2.875 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.693.626.712.226 1.36.194 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.174-1.413-.075-.124-.273-.198-.57-.347"/></svg>');}
document.querySelectorAll('.modal-header>.btn-icon').forEach(b=>b.setAttribute('aria-label','Fechar'));
