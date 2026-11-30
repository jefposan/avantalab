import { crmBoard, crmName, newCrmBoard, type CrmBoard } from './model';

type Row = { id: string; name: string; revision: number; data: CrmBoard };
const storageKey = 'avantalab.crm.preview.v1';

function initial(): Row[] {
  const data = newCrmBoard('CRM de Vendas');
  data.cards = [
    { id: 'demo-1', columnId: 'col-1', name: 'Cliente de demonstração', phone: '(11) 99999-0000', state: 'SP', notes: 'Exemplo de observação para revisar o cartão.' },
    { id: 'demo-2', columnId: 'col-2', name: 'Contato de teste', phone: '(21) 99999-0000', state: 'RJ' },
  ];
  return [{ id: 'demo', name: data.name, revision: 0, data }];
}

export function demoRequest(action: string, method: string, id: string, payload?: string) {
  const saved = sessionStorage.getItem(storageKey);
  const rows: Row[] = saved ? JSON.parse(saved) : initial();
  const persist = () => sessionStorage.setItem(storageKey, JSON.stringify(rows));
  if (method === 'GET' && action === 'bootstrap') return { crms: rows.map(row => ({ id: row.id, name: row.name })) };
  if (action === 'profile' && method === 'PUT') return { ok: true };
  const row = rows.find(item => item.id === id);
  if (method === 'GET' && row) return row;
  const body = payload ? JSON.parse(payload) : {};
  if (method === 'POST' && action === 'board') {
    const name = crmName.parse(body.name);
    if (rows.some(item => item.name.toLowerCase() === name.toLowerCase())) throw new Error('Já existe um CRM com este nome.');
    const created = { id: crypto.randomUUID(), name, data: newCrmBoard(name), revision: 0 };
    rows.push(created);
    persist();
    return { id: created.id, name };
  }
  if (method === 'PUT' && row && row.revision === body.revision) {
    const data = crmBoard.parse(body.data);
    if (rows.some(item => item.id !== id && item.name.toLowerCase() === data.name.toLowerCase())) {
      throw new Error('Já existe um CRM com este nome.');
    }
    row.data = data;
    row.name = data.name;
    row.revision += 1;
    persist();
    return { revision: row.revision };
  }
  throw new Error('Quadro indisponível ou desatualizado.');
}
