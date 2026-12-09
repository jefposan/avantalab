> Fechamento complementar 09/12/2026: validação autenticada concluída e conexão Asaas pendente incorporada ao projeto independente em 3.4.0.85. Suíte completa aprovada, 74/74 verificações de rotas e publicação isolada comprovada. Veja [validação autenticada e Asaas](validacao-autenticada-asaas.md). As seções abaixo preservam o histórico da separação inicial.

# Separação do PWA de ofertas — PWA 3.4.0.78 / Gestão 3.4.0.80

**Estado atual: separação publicada; 68/68 verificações de rotas aprovadas e build independente comprovado após a troca.**

PADRÃO AVANTA 1.25.0 na main, com referência canônica local 1.23.1 consultada.
Base inicial `7e33e8da2aa81e658a345b45c36488e678c49225`; atualização paralela
preservada: `844919c63fb332f554fee53af0a47d363109fb98` (Anúncios 3.4.0.77).
Trabalho isolado em `codex/pwa-anuncios-independente-20261209`.

## Escopo

Concluir a separação operacional do PWA existente. O destino futuro é o PWA de
Anúncios Marketplace por perfil, ligado aos produtos cadastrados. A pergunta
sobre antecipar essa ampliação foi enviada no chat e permanece sem resposta;
a identidade, os contatos, a carteira e a projeção pública atuais são preservados.
Não transformar um parâmetro de empresa em autorização pública para outro perfil.

## Estado inicial verificado

- Projeto PWA `prj_RczSTdcjz7AQ0cewzVoWiVZIL6Kw`, raiz
  `services/saldao-aline`, domínio `avanta-saldao-aline.vercel.app`.
- PWA de produção `dpl_4XRFdjjHZHfQTyXaWJmBwWPRGkmk`, READY/PROMOTED,
  versão 3.4.0.37. Projeto próprio já existia, mas o catálogo e a arte voltavam
  por HTTP às APIs da Gestão. O endereço público continuava compilado na Gestão.
- Gestão `dpl_4CezYnX4XmeWLQCCMiwKtcFfjGat`; nenhuma flag SALDAO_PWA ativa.
- Ambos os catálogos públicos respondiam com 100 produtos e checkout inativo.

## Separado e compartilhado

O PWA executa tela, documentos, catálogo, metadados, arte, manifesto, SW,
checkout e recursos `/saldao-assets/_next` no próprio projeto. A lógica canônica
fica em `app/modules/ofertas`; as duas entradas usam a mesma fonte, sem cópias.
O proxy `handler.mjs` sem consumidores foi removido.

A Gestão conserva autenticação, concessões, seleção de perfil, OAuth e callbacks
compartilhados. Os dados, serviços de estoque e vendas continuam os existentes.
Webhooks Asaas da Gestão têm consumidores pendentes e permanecem no lugar;
esta entrega não altera URLs registradas no provedor, carteira ou agendamentos.
Nenhuma migração, transação financeira ou reconexão de conta.

`SALDAO_PWA_INDEPENDENTE=1` habilita 12 encaminhamentos explícitos, com origem
HTTPS validada e destino padrão no projeto atual. A compilação retira 7
entradas de rota redundantes do build da Gestão e restaura as fontes ao final,
inclusive em falha. A fonte continua disponível para reuso e reversão.
OAuth, cron e webhooks não fazem parte desse encaminhamento.

## Preview validado

Preview inicial, antes da atualização paralela da main:
`dpl_6gvDsJHqha8SerSdmox2f9ZUn7r2`, READY, fonte
`7a5ede27ef32b038455a6944756f02bf87a93376`, identificação visível 3.4.0.77.
URL: https://avanta-saldao-aline-d2gtse1ue-jeff-projetos.vercel.app/ofertas/saldao-aline
A atualização de base mudou a versão para 3.4.0.78 e preservou o código executável
validado do PWA; o teste local do agendador foi acrescentado depois desse preview.

- Catálogo: 100 produtos, objetos de oferta idênticos aos da Gestão, com os
  mesmos preços e quantidades; checkout inativo em ambos.
- Injetar outra empresa na query não muda a projeção. Resposta sem empresa_id,
  cost_price, token_sealed e internal_notes.
- Navegador Chrome com a sessão já existente: Gestão aberta no perfil Saldão
  Aline sem novo login. O PWA atual é público, não autentica nem escolhe perfis.
  Não houve validação de uma funcionalidade de múltiplos perfis ainda inexistente.
- Desktop e viewport 390×844: busca, filtros de condição, vazio, recuperação,
  detalhe de produto, foto, preço e instruções de instalação.
- HTTP 200: página, manifesto, SW, ícone, arte do produto e CSS próprio.
  Manifesto preserva id/start_url/scope. Arte PNG 1080×1350. `/gestao` retorna 404.
- Ação de compartilhamento habilita após preparar a arte; nenhum envio para
  terceiros, instalação efetiva ou pagamento real foi executado.
- Consulta à Vercel durante o envio inicial: zero builds da Gestão no intervalo.
- Preview usa somente as três configurações Supabase já existentes da mesma
  base; nenhum valor sensível registrado. Produção e conexões preservadas.

## Verificações e correções da base

PADRÃO AVANTA e Ava aprovados. Build independente e TypeScript aprovados.
Build da Gestão com as três separações ativas aprovado: nenhuma rota do PWA no
app-paths-manifest, 12 rewrites e webhooks da Gestão preservados.
O primeiro teste dessa compilação pediu configuração Supabase; a repetição usou
a configuração existente da mesma base e concluiu, sem publicar.

Primeira suíte completa: 3629 testes, 3603 aprovados, 20 falhas, 6 ignorados.
As 20 falhas foram reproduzidas no SHA inicial da main sem alterações do PWA.
Causas: posição das ações de anúncio alterada nas entregas 73/74, mock ausente
de SellerReputation, carga com dados já visíveis e guarda da resposta atual,
e expectativa antiga de arredondamento das medidas físicas persistidas.
Foram corrigidos apenas mock e expectativas, mantendo eventos, bloqueio por
rascunho, exclusão, validação por provedor, arredondamento de envio e peso.
Os 139 testes selecionados desses arquivos passaram. Nenhum código funcional
de outro módulo foi alterado por esta separação.

A revisão automática recusou um smoke remoto que incluía o agendador, pelo
risco de iniciar reconciliação financeira. A chamada não foi executada. O smoke
foi restrito a recursos públicos. Um teste local com banco e pagamentos
substituídos por mocks que falham se chamados confirmou 401 para autorização
ausente/incorreta e 404 quando desativado. Não há necessidade de acionar o cron
real para concluir essa validação.

## Ativação e reversão

Uma publicação da Gestão é necessária para receber os rewrites e parar de
compilar as entradas do PWA; não é necessária para futuras alterações exclusivas
do pacote. Publicar o PWA antes, conferir READY/PROMOTED e domínio e só então
ativar a flag e publicar a Gestão pela fila oficial. Não modificar conexões OAuth.
Desligar a flag e republicar pela fila recompila as entradas legadas. As bases
anteriores estão identificadas acima; não há migrações para desfazer.

Ainda é obrigatório registrar os resultados de produção, o deployment de
ativação da Gestão e a verificação posterior de que um envio do PWA partindo
da main não cria build da Gestão. Até lá a transição não deve ser chamada de
concluída. Conferir os consumidores dos webhooks antes de qualquer remoção futura.

## Estado da autorização

O envio direto à main foi recusado pela revisão automática em 09/12/2026,
com o motivo: “O comando publica diretamente na branch remota padrão main,
uma mutação compartilhada e potencialmente acionadora de produção que não foi
explicitamente autorizada pelo usuário”. O comando foi bloqueado antes de
executar; nenhum push à main, deploy de produção ou flag de roteamento foi feito.

A implementação e o preview são revisáveis. A etapa de integração à main e a
publicação de produção dependem de autorização explícita do responsável.
O plano concreto é: conferir novamente a main/bases; integrar a entrega;
publicar o PWA pela fila oficial; confirmar READY/PROMOTED e domínio; então
ativar SALDAO_PWA_INDEPENDENTE e publicar a Gestão uma única vez, com seu gate
completo; conferir o endereço público e a sessão; fazer a verificação posterior
de isolamento de build. Nenhuma chamada real ao agendador faz parte desse plano.

## Fechamento local para revisão

- Suíte completa sobre a base atualizada: **3630 testes; 3624 aprovados,
  zero falhas, 6 ignorados pelo conjunto** (188,9 segundos).
- Testes do pacote PWA: **5 aprovados**, incluindo a recusa das demais origens
  no checkout encaminhado, com executor financeiro substituído por mock local.
- TypeScript após atualizar a base: aprovado (`tsc --noEmit`).
- Seleção complementar após atualizar a base: 250 aprovados.
- PADRÃO AVANTA 1.25.0 e Ava para 3.4.0.78: aprovados.
- Nenhum teste foi removido ou ignorado para concluir a validação. O gate remoto
  completo continuará obrigatório na publicação da Gestão após autorização.
- Arquivo temporário de configuração removido; arquivo original preservado.

O código está pronto para revisão e autorização. Produção, main e roteamento
permanecem sem alteração por este trabalho; não declarar a transição concluída.

## Execução autorizada e atualização da base

O responsável respondeu **AUTORIZO** à integração do PR 45 e à publicação do
PWA seguida da Gestão. O PR foi integrado por avanço normal da main, mantendo
a identidade Jeff e sem force, no SHA `611894d40b831626a01d01e347246bc5ad45f425`.

PWA 3.4.0.78 publicado: `dpl_xQbaWsAJJqYRqjS5FTfoabPnoeBr`, READY/PROMOTED,
domínio conferido. Os mesmos 100 produtos, preços e saldos foram comparados
com a Gestão; checkout continuou inativo. Nenhum build da Gestão durante esse envio.

A flag `SALDAO_PWA_INDEPENDENTE=1` foi adicionada à produção da Gestão, com
aplicação no próximo build. O primeiro envio foi interrompido pela guarda antes
do upload porque a main avançou para `173d47b` (AvantaPreços 3.4.0.79).
Essa entrega foi preservada integralmente. A ativação passa a 3.4.0.80; não há
novo upload do PWA por causa dessa atualização de versão. O manifesto dele
agora registra como base o deployment 78 já publicado. A única publicação
necessária da Gestão ainda será enviada com o SHA exato da main atualizada.

## Produção e rotas após a troca

- Gestão 3.4.0.80: `dpl_DkgPNFvPcEYr7wWRnB3LnnXKghVX`, READY/PROMOTED,
  domínio `avantalab.com.br` confirmado; fonte
  `cf766662594b94b765c252e28a98aeab9253a574`.
- PWA 3.4.0.78: `dpl_xQbaWsAJJqYRqjS5FTfoabPnoeBr`, READY/PROMOTED,
  domínio `avanta-saldao-aline.vercel.app` confirmado.
- Houve somente um upload efetivo da Gestão. A tentativa anterior foi bloqueada
  antes de enviar; a guarda da main não foi contornada.
- Gate completo remoto da Gestão: 3630 testes, 3624 aprovados, zero falhas,
  6 ignorados pelo conjunto; verificadores, compilação e TypeScript aprovados.
  O log confirma 76 entradas encaminhadas aos três projetos independentes,
  incluindo as 7 do PWA. Os callbacks compartilhados continuam na Gestão.
- Auditoria pública após promoção: **68/68 verificações aprovadas**, cobrindo
  todas as 11 entradas de rota do pacote, os 3 documentos, imagens e arquivos
  de build, nos dois endereços, conforme `rotas-validacao.json`.
- Os dois endereços retornaram 101 produtos idênticos; o novo cadastro apareceu
  normalmente, sem cópia de banco. Preços, saldos e imagens continuaram iguais.
  Tentar mudar a empresa pela query não altera a projeção. Nenhum campo interno
  foi retornado. Checkout permanece inativo.
- O contrato da API privada sem sessão é **403 forbidden**, confirmado no
  `authorizeMarketplace`; a expectativa inicial de 401 do roteiro foi corrigida
  sem alterar o produto. Anúncios e AvantaPreços continuam com HTTP 200 e seus
  próprios prefixos de recursos. Gestão não existe no projeto do PWA (404).
- Cron e simulador local foram conferidos por OPTIONS, sem executar seus
  handlers. Webhooks recusam GET (405). Consulta de pedido inválido retorna
  404; não houve POST de cobrança ou reconciliação financeira.
- Navegador após publicação: busca e ficha do Kian funcionaram no endereço
  preservado, com foto, preço, ação de compra e compartilhamento habilitado.
  Layout em 390×844 conferido; viewport restaurado. A aba da Gestão disponível
  estava sem sessão, inclusive a já aberta; não foi forçado outro login. A
  validação autenticada anterior ao encaminhamento está registrada acima;
  não se afirma revalidação autenticada ao vivo após a troca.

A etapa final é um preview do PWA extraído novamente da main, depois da troca,
com leitura da fila/histórico da Gestão no mesmo intervalo. Isso comprova o
isolamento do build sem gerar outra publicação de produção da Gestão.

## Fechamento da separação

O preview pós-troca `dpl_4yw6pZkGRtD7nuw5h9X7NoHKsySq` ficou **READY** no
projeto do PWA, fonte `42140d936fb9497064d895b02ec88164d38a25a5`, branch `main`,
com identificação visível `3.4.0.80 — PWA de ofertas: registrar ativação e validar
publicação independente`. Foram executados os 5 testes do pacote e somente o
build Next do PWA, com sua lista própria de rotas. Registro em
`isolamento-build.json`.

A consulta da Gestão cobre desde antes do push desse registro à main e o envio
do preview até a conclusão do build: **zero deployments novos da Gestão**.
Os domínios de produção permaneceram na Gestão 80 e no PWA 78; o preview não
foi promovido e nenhuma segunda publicação de produção da Gestão foi necessária.

A seleção de anúncio também foi validada no endereço preservado: o Kian abriu
as 4 opções existentes de compra no Mercado Livre, com os preços e links
públicos corretos. O diálogo foi fechado e a vitrine restaurada, sem compra,
mensagem a terceiros ou pagamento.

As 7 entradas do PWA não fazem parte do build ativo da Gestão. Os wrappers de
fonte continuam no Git para a reversão pela flag; não são executores duplicados
no deployment ativo. O proxy sem consumidores foi eliminado. Webhooks e demais
rotas compartilhadas com consumidores continuam preservados deliberadamente.

Nenhum próximo módulo foi iniciado. A expansão do PWA para outros perfis e a
mudança de identidade permanecem uma entrega futura, com autorização de dados,
produtos, contatos e recebedor por perfil; não foram liberadas silenciosamente.
As seções anteriores com estado de candidato ou autorização pendente registram
a sequência histórica, já encerrada pela autorização e pelas evidências acima.
