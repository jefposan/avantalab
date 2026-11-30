import { z } from 'zod';

export const CRM_COLUMNS = ['Contato Feito', 'Fazendo Apresentação', 'Negociando', 'Negativa / Não Perfil', 'Fechou Pedido'];
export const crmName = z.string().trim().min(1).max(100);
const key = z.string().regex(/^[\w-]{1,100}$/);
const civilDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
  const date = new Date(value);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
});
export const crmBoard = z.object({
  name: crmName,
  settings: z.object({ waTemplate: z.string().max(10000) }),
  columns: z.array(z.object({ id: key, title: z.string().trim().min(1).max(120), nameOrder: z.enum(['asc', 'desc']).optional() })).min(1).max(100),
  cards: z.array(z.object({
    id: key, columnId: key, name: z.string().trim().min(1).max(300),
    phone: z.string().max(40).refine(value => /^\d{10,15}$/.test(value.replace(/\D/g, ''))),
    state: z.string().max(2).optional(), region: z.string().max(500).optional(),
    notes: z.string().max(20000).optional(), followUpDate: z.union([civilDate, z.literal('')]).optional(),
    createdAt: z.number().finite().optional(), updatedAt: z.number().finite().optional(),
  })).max(20000),
}).refine(board => {
  const columns = new Set(board.columns.map(column => column.id));
  return columns.size === board.columns.length
    && new Set(board.cards.map(card => card.id)).size === board.cards.length
    && board.cards.every(card => columns.has(card.columnId));
});

export type CrmBoard = z.infer<typeof crmBoard>;
export function newCrmBoard(name: string): CrmBoard {
  return {
    name,
    settings: { waTemplate: 'Olá {nome}, tudo bem? Aqui é da {empresa}.' },
    columns: CRM_COLUMNS.map((title, index) => ({ id: `col-${index + 1}`, title })),
    cards: [],
  };
}
