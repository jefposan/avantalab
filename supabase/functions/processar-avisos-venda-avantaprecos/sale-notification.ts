export function saleNotificationBody(items: unknown): string {
  if (!Array.isArray(items)) return 'Toque para ver o pedido.';
  const lines = items.flatMap(item => {
    if (!item || typeof item.title !== 'string') return [];
    const title = item.title.replace(/\s+/g, ' ').trim();
    const quantity = Number(item.quantity);
    if (!title || !Number.isSafeInteger(quantity) || quantity < 1) return [];
    return [`${quantity} un. · ${title}`];
  });
  if (!lines.length) return 'Toque para ver o pedido.';
  const full = lines.join('\n');
  if (full.length <= 150) return full;

  const visible = lines.slice(0, 2);
  const additional = lines.length - visible.length;
  const suffix = additional ? `\n+ ${additional} ${additional === 1 ? 'item' : 'itens'} no pedido` : '';
  const lineLimit = Math.floor((150 - suffix.length - (visible.length - 1)) / visible.length);
  return visible.map(line => line.length <= lineLimit ? line : `${line.slice(0, lineLimit - 1).trimEnd()}…`).join('\n') + suffix;
}
