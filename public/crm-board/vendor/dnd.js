const MARGEM_JANELA = 8;
const KANBAN_ESTAVEL_DURACAO_MS = 170;
const KANBAN_ESTAVEL_CURVA = 'cubic-bezier(.2,.8,.2,1)';
const KANBAN_ESTAVEL_HISTERESE = 0.07;
function moverItemNaOrdem(ordem, origemIndice, destinoIndice) {
    const proxima = [...ordem];
    if (origemIndice < 0
        || destinoIndice < 0
        || origemIndice >= proxima.length
        || destinoIndice >= proxima.length
        || origemIndice === destinoIndice)
        return proxima;
    const [movido] = proxima.splice(origemIndice, 1);
    proxima.splice(destinoIndice, 0, movido);
    return proxima;
}
function distanciaDoCentro(ponto, slot) {
    return Math.hypot(ponto.x - (slot.left + slot.width / 2), ponto.y - (slot.top + slot.height / 2));
}
/** Tops in the preview, retaining each item's captured height and the stack gap. */
function posicoesVerticaisKanbanEstavel(slots, origem, destino) {
    if (!slots.length)
        return [];
    const visual = moverItemNaOrdem(slots.map((_, index) => index), origem, destino);
    const gap = slots.length > 1 ? slots[1].top - slots[0].top - slots[0].height : 0;
    let top = slots[0].top;
    return visual.map((index) => {
        const position = { index, top };
        top += slots[index].height + gap;
        return position;
    });
}
function encontrarSlotKanbanEstavel({ ponto, slots, indiceAtual, histerese = KANBAN_ESTAVEL_HISTERESE, }) {
    if (!slots.length)
        return -1;
    let indiceMaisProximo = 0;
    let menorDistancia = Number.POSITIVE_INFINITY;
    slots.forEach((slot, indice) => {
        const distancia = distanciaDoCentro(ponto, slot);
        if (distancia < menorDistancia) {
            menorDistancia = distancia;
            indiceMaisProximo = indice;
        }
    });
    if (indiceAtual < 0 || indiceAtual >= slots.length || indiceMaisProximo === indiceAtual) {
        return indiceMaisProximo;
    }
    const slotAtual = slots[indiceAtual];
    const distanciaAtual = distanciaDoCentro(ponto, slotAtual);
    const tolerancia = Math.min(slotAtual.width, slotAtual.height) * Math.max(0, histerese);
    return menorDistancia + tolerancia < distanciaAtual ? indiceMaisProximo : indiceAtual;
}

window.AvantaDnd={encontrarSlotKanbanEstavel,moverItemNaOrdem,KANBAN_ESTAVEL_DURACAO_MS,KANBAN_ESTAVEL_CURVA};