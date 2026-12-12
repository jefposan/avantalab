<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## PADRÃO AVANTA — padrão oficial de desenvolvimento

- Identificador oficial: `PADRAO-AVANTA`.
- Antes de criar ou alterar tela, módulo, sistema, formulário, campo, card,
  modal, tabela, preferência ou componente visual, ler integralmente
  `docs/padrao-avanta/README.md` e os documentos que seu índice indicar.
- No início do trabalho, informar qual versão do PADRÃO AVANTA foi consultada.
- Não criar componente visual local quando houver componente oficial equivalente.
- Projetos ou sistemas plugados devem apontar seu próprio `AGENTS.md` para o
  endereço absoluto do padrão ou invocar a skill pessoal `$padrao-avanta`.
- Antes de concluir, executar `npm run verificar:padrao-avanta`.

## Padrão de ações por voz com IA

- Antes de criar ou alterar botão, captura, movimento, estado, card,
  desambiguação, confirmação, pendência ou resultado de comando por voz, ler
  integralmente `docs/padrao-avanta/acoes-por-voz.md`.
- Reutilizar o controlador, os estilos e o contrato em
  `app/padrao-avanta/acoes-por-voz/`; não manter cópia local em outro sistema.

## Versionamento do AvantaLab

- A versao oficial do sistema fica em `app/lib/version.ts`.
- Sempre que uma alteracao funcional, visual relevante, ajuste de banco, backup, importacao, mobile ou web for concluida, avaliar incremento da versao.
- Usar o formato `MAJOR.MINOR.PATCH` para versoes base e `MAJOR.MINOR.PATCH.MICRO`
  para micro ajustes dentro da mesma entrega.
- `PATCH`: correcoes pequenas, ajustes visuais e bugs. Exemplo: `1.0.0` para `1.0.1`.
- `MINOR`: novo recurso ou melhoria relevante. Exemplo: `1.0.1` para `1.1.0`.
- `MAJOR`: mudanca estrutural, banco, fluxo principal ou incompatibilidade. Exemplo: `1.1.0` para `2.0.0`.
- `MICRO`: ajustes finos, texto, rótulos, pequenas correcoes visuais ou refinamentos
  da entrega atual. Exemplo: `1.3.6` para `1.3.6.01`, depois `1.3.6.02`.
- Sequência oficial retomada em `3.1.0.02` após `3.1.0.01`, por solicitação
  do responsável em 15/10/2026. Os identificadores `4.0.0` a `4.0.0.30`
  permanecem somente no histórico, sem rollback funcional.
- Correções e refinamentos da entrega atual avançam somente MICRO na quarta
  casa. Não elevar MAJOR por ajuste pequeno, migração aditiva ou refinamento
  de fluxo; mudança estrutural/incompatível exige aprovação explícita.
- Atualizar tambem o `CHANGELOG.md` com resumo da alteracao.

## Conhecimento da Ava

- Os manuais operacionais da Ava são parte do produto e ficam em `docs/ava/`: `gestao-web.md`, `gestao-mobile.md` e `vendas.md`.
- A versão executável resumida, enviada à IA conforme o ambiente, fica em `app/lib/ava-conhecimento.ts`.
- Sempre que uma alteração criar, remover, mover ou mudar o comportamento de uma funcionalidade, revisar o manual correspondente, o guia executável e o `CHANGELOG.md` no mesmo commit. Se não houver impacto na orientação da Ava, registrar no manual a revisão da versão como “sem impacto operacional”.
- Antes de concluir, executar `npm run verificar:ava`. O comando confere a existência dos três manuais e se todos foram revisados para a versão atual em `app/lib/version.ts`.

## Padrão de cards — AvantaShell

- Usar **AvantaCard/AvantaShell** quando o usuário solicitar esse padrão ou quando
  briefing, manifesto ou especificação o exigir. Sem essa solicitação, manter o
  padrão geral do PADRÃO AVANTA; não impor a geometria AvantaShell.
- Quando AvantaCard/AvantaShell for aplicável, ler integralmente
  `planejamento/padrao-avanta-card.md`.
- Componente pronto: `app/components/AvantaCard.tsx` (+ `AvantaCard.module.css`).
  Não recriar a estrutura; usar o componente e as variáveis CSS documentadas.
- Anatomia resumida: CHAPA (card de trás, largura total, título) + CORPO
  (frente; topo reto no vale, subida ao platô em diagonal "S" contínua) +
  PLATÔ (~25%, só controles: pontinhos 2×3 e menu "..."). Cores sempre
  derivadas da corPrimaria via color-mix; sem bordas de 1px internas.
- Demo de referência preservada: `/Users/JEFF/AvantaLab Projetos/prototipos/avanta-card-demo/origem-app/page.tsx`.

## Padrão de reordenação — AvantaKanban

- Antes de criar ou alterar grade, lista ou quadro com cards reordenáveis, ler
  integralmente `planejamento/padrao-avanta-kanban.md`.
- Reutilizar o núcleo testável de `app/lib/dnd.ts`: encaixes fixos, histerese,
  mudança de ordem única e valores oficiais de animação.
- A Sala de Botões do AvantaVendas é a implementação visual aprovada. Não voltar
  a decidir o destino por `document.elementFromPoint()` nem reordenar o DOM em
  cada movimento do ponteiro.
- Preservar teclado, foco, cancelamento e `prefers-reduced-motion` em toda nova
  aplicação do padrão.

## Publicação independente de Anúncios Marketplace

- Alterações exclusivas da tela e das operações de Anúncios Marketplace devem
  ser publicadas somente no projeto Vercel `avanta-anuncios-marketplaces`.
  Essa é a regra padrão para publicações autorizadas do módulo, mesmo quando o
  responsável não repetir o destino. Preparar o pacote com
  `node services/marketplace-web/package-build.mjs`, partir da main oficial,
  conferir a identificação do snapshot e verificar o domínio oficial após o deploy.
- Publicar a Gestão somente quando a entrega envolver roteamento, OAuth, rotinas
  agendadas ou outro serviço compartilhado que continue executando nesse
  projeto. Confirmar que a publicação isolada não enfileirou um build da Gestão.

## Comunicação de publicação

- A identificação deve aparecer na lista/detalhe visível da Vercel, não apenas em metadados personalizados. Em pacotes isolados, criar um snapshot Git local da entrega com mensagem `VERSÃO — Módulo: resumo`, sem alterar ou publicar o Git da raiz. Enviar a identificação Git reconhecida pelo provedor e conferir o retorno. `avantaVersion`/`avantaSummary` sozinhos não atendem este requisito.

- Toda publicação deve incluir a versão oficial e um resumo descritivo, em português, do que foi corrigido ou adicionado. Usar `VERSÃO — Módulo: resumo das alterações`, refletindo somente o conteúdo do pacote enviado.
- Incluir versão e resumo no provedor de publicação, no registro da entrega e na comunicação ao responsável; não deixar somente no changelog. Em pacote isolado/CLI sem commit descritivo, enviar metadados suportados (inclusive na Vercel). Se o destino não oferecer campo, registrar a limitação e vincular o resumo ao identificador da publicação, sem omissão silenciosa.
- Preferência do responsável: avisar assim que o envio à Vercel terminar e o build estiver rodando, liberando a conversa para outros ajustes; não aguardar a conclusão do build para dar esse aviso.
- Distinguir sempre enviado/em build de publicado. Quando a publicação já estiver autorizada, usar promoção automática após build aprovado ou registrar explicitamente qualquer promoção manual pendente. Nunca afirmar que está no ar antes de confirmar isso.

## Publicações nativas — Gestão e AvantaVendas

- Antes de qualquer próximo upload às lojas, seguir
  `planejamento/proxima-publicacao-nativa.md`: revisar conjuntamente Gestão e
  AvantaVendas em iOS e Android, evitando incluir recurso compartilhado em um
  app e esquecer de avaliar o outro.
- Pendência expressa do responsável: incluir suporte nativo à resposta tátil
  na Gestão no próximo envio já necessário; não gerar publicação isolada agora.
- Inventariar os recursos nativos oferecidos pelas plataformas e antecipar os
  pertinentes ao produto. Não interpretar isso como autorização para adicionar
  indiscriminadamente plugins, permissões ou coleta de dados. Registrar os
  recursos incluídos, adiados e não aplicáveis, com justificativa.
- Conferir o suporte no binário final, não apenas no código-fonte; distinguir
  recurso nativo, permissão do sistema e ativação posterior pela Web. Preservar
  fallback para versões instaladas sem o recurso e testar sem bloquear navegação.

## Reconciliação e origem das próximas entregas

- Novas entregas devem partir de branch/worktree isolado da main oficial atual.
  Publicação de produção exige o SHA exato de `origin/main`, consultado na rede,
  pelo comando `npm run publicar:vercel`; não contornar fila, base ou guarda.
- Identidade legítima do AvantaLab: Jeff <jefposan@hotmail.com>, remoto
  `https://github.com/jefposan/avantalab.git`. Configurar localmente cada pacote
  antes de criar snapshots e conferir autor, committer e remoto antes do envio.
- Espelhos de produção são cópias de preservação verificadas, não branches de
  desenvolvimento ou autorização para publicar. Conservar o vínculo com o
  deployment de origem e distinguir o SHA da produção do snapshot local.
- `supabase/historico-sem-registro` preserva fontes de recursos presentes no
  produto, com presença e uso auditados e identificadores ausentes no histórico
  remoto. Não são apenas fixtures. Nunca executar ou mover para a fila automática
  de migrações apenas para alinhar o Git; consultar a proveniência e o inventário.
- Enquanto houver trabalho paralelo no checkout canônico, preservá-lo onde está.
  Não trocar/resetar sua branch para sincronizar a main. A futura sincronização
  da raiz exige primeiro preservar esses trabalhos com seus responsáveis.
- Consultar `docs/auditorias/reconciliacao-2026-11-04/README.md` e
  `planejamento/pipeline-entregas.md` antes de integrar esta reconciliação.

## Separações em lote — orientação de 12/12/2026

- Separar os módulos restantes um por vez, começando por Custos e Precificação.
- Acumular os encaminhamentos e exclusões de build para uma única entrega conjunta da Gestão após preparar todos. Não gerar publicação da Gestão a cada módulo.
- Acompanhar `planejamento/separacoes-modulos-em-lote.json`; o publicador bloqueia a Gestão enquanto o lote não estiver liberado. Os projetos independentes continuam com seus destinos e guardas próprias.
- Manter flags novas desligadas até a transição conjunta validada, preservar chaves originais e alterações paralelas. Registrar honestamente validações autenticadas que dependam da integração final.


## Destino obrigatório de builds por módulo — 12/12/2026

- Orientação permanente do responsável: quando solicitar publicar ajustes, identificar os projetos pelos arquivos alterados, mesmo sem ele mencionar o módulo. Não usar Gestão como destino padrão.
- Alteração exclusiva de módulo separado exige somente o projeto desse módulo. Alteração compartilhada deve incluir os consumidores cadastrados; mudanças de encaminhamento/hospedeiro podem exigir Gestão, com motivo registrado.
- Registrar o SHA-base oficial antes das alterações no checkout isolado em `avanta-escopo-entrega.json`; não analisar somente o último commit. Usar o planejador do pipeline e conferir renomeações, exclusões, configuração de build e dependências.
- Publicação continua dependendo da autorização do responsável. A regra escolhe destino, não autoriza upload automático. Não contornar fila, main oficial, proteção, tipagem, testes ou identificação da entrega.
- Se houver vários projetos afetados, concluir o build anterior antes de enviar o próximo. Descrição e recibo precisam identificar cada módulo. Arquivo sem dono conhecido ou destino incompatível bloqueia o envio; nunca cair silenciosamente na Gestão.
- Enquanto o lote estiver pendente, manter flags desligadas e não enviar à Vercel sem autorização expressa. Integrar o roteador preparado no lote antes de considerar a proteção automática instalada no pipeline principal.
