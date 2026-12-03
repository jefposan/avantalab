# 3.3.0.51 — Caixa aberta, estoque Saldão e atualização automática

Registro da candidata original, anterior à integração. Para a preparação atual, consulte [Integração para publicação](integracao-saldao-2026-12-03.md).

Implementação local no branch `codex/avantaprecos-posts-salvos-20261203`, isolada da raiz canônica. PADRÃO AVANTA 1.25.0. Não houve publicação, push, anúncio real ou alteração no banco remoto.

## Fluxo aplicado

1. Preparar o produto cadastrado e escolher categoria que ofereça ITEM_CONDITION 46759135 (Caixa aberta).
2. Ao escolher Caixa aberta, o formulário mostra a disponibilidade confirmada do único estoque ativo denominado Saldão. Online positivo não substitui Saldão ausente/zerado. A quantidade vem do servidor e não é editável no anúncio.
3. Sem disponibilidade, mostrar **Estoque indisponível para esse tipo de anúncio**. O servidor relê o saldo antes de validar/publicar, rejeita quantidade divergente, sincronização desativada e banco sem suporte ao vínculo.
4. Criar o anúncio fixa o identificador físico do Saldão no vínculo. Publicar não baixa estoque. Nome posterior do depósito não altera o vínculo; arquivar ou convertê-lo para Online exige reconciliação dos anúncios antes.
5. Venda ML usa o estoque gravado no vínculo e fixa essa origem no evento. Repetição não baixa duas vezes. Cancelamento seguro antes de etiqueta/envio devolve só a quantidade efetivamente baixada; cancelamento após avanço logístico exige retorno físico manual. Histórico preservado.
6. Venda local, outra saída, reserva, devolução e ajuste no Saldão enfileiram todos os anúncios desse estoque na mesma transação. Online conserva seu fluxo e sua fila. Uma mudança em uma origem não autoriza reposição na outra.
7. Serviços de estoque disparam a entrega prioritária após o commit. O disparo processa lotes, até quatro contas em paralelo, e uma falha não impede a tentativa das demais. O prazo de execução do servidor continua limitado; o restante fica na fila durável para o worker periódico.
8. Worker consulta o estoque físico correto em todas as releituras, inclusive imediatamente antes de enviar. Confirma o retorno lendo o anúncio; ao zerar exige pausa e quantidade confirmadas. Cancelar uma reserva do Saldão possui recibo próprio por depósito para restaurar somente pausa comprovadamente feita pelo sistema, nunca pausa manual/recibo Online.
9. Reativação manual e em lote consultam o saldo da origem de cada anúncio, sem exigir Online positivo para Saldão. A edição individual não libera alteração avulsa de quantidade do Saldão. Preparar anúncio também é permitido com Saldão confirmado e Online ainda não confirmado.
10. AvantaPreços/PWA e Marketplaces Web recebem eventos Realtime da empresa e reconsultam os endpoints autenticados. Recuperação por foco, conexão, visibilidade e consulta a cada 15 segundos cobre evento perdido. Agrupamento de eventos evita leituras repetidas; edição/confirmacão aberta permanece preservada e continua sujeita à revisão do servidor. A reconsulta passiva não afirma falsamente que houve venda.

## Proteções e limites

- Quantidade do depósito já é disponível: não subtrair reservado duas vezes.
- Um produto remoto compartilhado entre anúncios só é atualizado se todos os vínculos tiverem o mesmo produto **e a mesma origem física**. Relações de vendas herdam a origem comprovada.
- Reconciliação manual do Online não importa o saldo remoto de anúncio vinculado ao Saldão. Alertas do Online não comparam esse anúncio com quantidade de outro depósito.
- Anúncio legado identificável como Caixa aberta, sem origem física confirmada, requer reconciliação. Não reclassificar automaticamente histórico nem supor que seu saldo venha do Online. Novos vínculos desse tipo sem origem são recusados; worker e aplicação de evento pendente bloqueiam o uso do Online.
- Mantidas as restrições anteriores de múltiplas contas, inclusive conta/produto já anunciado, conteúdo canônico e recibos de publicação. Não foram criados anúncios adicionais para substituir os existentes.
- A disponibilidade de Caixa aberta depende da categoria e da validação autenticada do ML. A pesquisa pública de 03/12 está no relatório `caixa-aberta-2026-12-03.md`.
- Disparo prioritário não é confirmação instantânea externa. Latência, limites da API, indisponibilidade e pedidos simultâneos entre canais impedem garantir tempo zero ou ausência absoluta de sobrevendagem. Pendência, reenvio e confirmação são explícitos; não confirmar sincronização só pelo PUT.
- A página pública Ofertas Saldão Aline conserva sua atualização automática existente de 30 segundos; não recebe acesso anônimo a estoques internos.

## Preparação para futura ativação — não executada

A migração aditiva `20261203190000_marketplace_listing_warehouse.sql` está preparada e foi executada apenas no PostgreSQL/WASM local. Ela adiciona origem por vínculo/evento, recibos por depósito, triggers de fila, proteção da identidade e leitura Realtime com RLS. Autenticado só lê saldos se ainda possuir acesso ativo à empresa e módulo; não recebe escrita/RPC de movimento nem acesso a outra empresa.

Em uma futura entrega autorizada: integrar a candidata pelo pipeline oficial; conferir dependências, aplicar a migração antes do código que lê a coluna nova; auditar vínculos Caixa aberta preexistentes e reconciliá-los com saldo físico; conferir sincronização habilitada, segredos e worker periódico efetivamente ativos. O script de agendamento do repositório permanece desativado por segurança até a publicação autorizada. Validar então o retorno real do ML com contas/categorias elegíveis. Nenhuma dessas ações remotas ocorreu nesta etapa.

Não desfazer uma futura migração apagando colunas com vínculos/eventos já usados: preservar trilha e revisar filas antes de qualquer reversão. A candidata local pode ser revertida por seu commit sem tocar a raiz canônica.

## Validação

Testes locais cobrem SQL real de venda local e ML, duas contas Saldão e uma Online no mesmo produto, repetição/cancelamento/envio, saídas até zero, reservas, recibos, fila por origem, origem imutável, anúncio antigo sem vínculo e RLS. Testes de worker cobrem saldo Online diferente, releitura concorrente, pausa no zero, recibo Saldão/Online, falhas e ausência de fallback. Testes de publicação usam API simulada para disponibilidade ausente/zerada/positiva; testes de atualização simulam evento, reconexão, foco, visibilidade e limpeza. Resultados finais registrados ao concluir a candidata.


Resultados finais:

- Varredura ampla: 286 arquivos, 1.586 testes coletados (3 ignorados intencionalmente). Foram encontrados 15 erros de ensaio: expectativas do layout anterior e dependências novas não simuladas. Todos os arquivos/casos que falharam foram corrigidos e reexecutados com sucesso; não foi repetida a varredura integral após essas correções.
- Reexecução do núcleo: 130 aprovados (publicação, multiconta, SQL Saldão, worker, despacho, atualização ao vivo e pipeline de reservas).
- Reexecução de interface/reativação/revisão: 70 aprovados; complementares de ficha, preparação e API de reservas/SQL: 19 aprovados; PWA: 16 aprovados. Última conferência de alternância Online/Saldão e assinatura ao vivo: 7 aprovados. Há sobreposição entre grupos, não somar como testes distintos.
- Segurança: 1.144 aprovados, zero falhas.
- TypeScript sem erros; PADRÃO AVANTA 1.25.0 e Ava 3.3.0.51 aprovados; diff sem erro de espaços.
- Nenhum teste executou POST real no Mercado Livre nem escreveu no Supabase remoto. Build de produção e ativação remota continuam fora desta etapa sem publicação.
