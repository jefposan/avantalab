# Pipeline de entregas — 3.2.0.85

Atualização 26/10/2026 — entrega 3.2.0.190: titular autorizou expressamente Enhanced fixa (8 vCPUs/16 GB), substituindo Elastic/Turbo automático. A guarda aceita somente esse tipo fixo adicional; Turbo continua bloqueado. Nenhum aumento de plano ou concorrência, dispensa de testes, fila ou conferência da base.

## Garantias

Sem mudança em autenticação, cookies, sessão, OAuth, permissões, RLS ou dados.
Não aumenta máquina/plano/concorrência paga da Vercel. Não desativa tipagem,
testes ou validadores para acelerar. O build continua falhando se um deles falhar.

Autorização do titular em 23/10/2026: aceitar também a configuração existente
Elastic/Standard (4 vCPUs, 8 GB), sem modificá-la. A verificação é somente de
leitura e mantém o build completo obrigatório. Basic continua aceita; máquina
maior, configuração desconhecida ou comando que pule o gate bloqueiam o envio.

## Testes e build

Autorização expressa em 24/10/2026: aceitar também Elastic/Enhanced já ativada
automaticamente pela Vercel (8 vCPUs, 16 GB). Verificação somente de leitura,
sem mudar plano, recursos ou concorrência. Configurações superiores ou distintas
continuam bloqueadas. Build completo permanece obrigatório.

- Durante edição: `npm test -- tests/pasta/arquivo.test.mjs` e
  `npm run test:seguranca`. Essa seleção não substitui o gate completo.
- Entrega: `npm run build` executa todos os testes, validadores, geração dos
  scripts próprios compactos e `next build --webpack`, com TypeScript obrigatório.
- O runner descobre arquivos `.test.mjs` na raiz de tests e em toda subpasta,
  sem depender do glob do shell. Um teste falho mantém saída não zero.
- Localmente limita a dois processos para evitar pressão de memória em Macs
  de 8 GB (PostgreSQL/WASM por processo); um núcleo usa um processo.
- Em `VERCEL=1`, usa até quatro processos, limitados à CPU disponível e a um
  orçamento conservador de 2 GiB por processo mais 4 GiB de reserva. Na Enhanced
  de 8 CPUs/16 GiB, o teto inicial é quatro; Standard 4 CPUs/8 GiB mantém dois.
  O limite de memória usa o menor entre a restrição do processo e a RAM total.
  Memória desconhecida mantém teto de dois. Não muda máquina, plano ou fila.
- `AVANTA_TEST_CONCURRENCY=1` ou `2` permite reproduzir medições em qualquer
  ambiente; `3` e `4` somente na Vercel, ainda limitados pelos recursos detectados.
- Não há cache de aprovação: todos os testes executam sempre. Cache adicional
  de compilação do Node foi experimentado, mas não ativado por padrão porque
  não demonstrou ganho consistente. Um opt-in externo do Node é preservado;
  cobertura V8 o desativa para não prejudicar a precisão das métricas.
- Não apagar `.next/cache` por rotina, nem copiar `.next` inteiro para pacotes.
  A Vercel já restaura o cache do framework. Não fazer builds adicionais apenas
  para aquecer cache; medir no próximo build necessário.
- `tsconfig.json` mantém todo código da aplicação e tipos gerados do Next;
  exclui somente saídas/SDKs/projetos nativos. Testes nativos continuam explícitos.
- `.vercelignore` não envia outputs, backups ou binários. Uma allowlist de nove
  arquivos-fonte iOS permite validar cenas/deep link/idioma/privacidade sem
  subir SDK, certificados, configuração gerada ou DerivedData.

## Uma publicação por vez, sem pacote antigo

Na produção, confirmar `avantalab.com.br` pela API de aliases e conferir que o
deployment pertence ao projeto oficial e está `READY`. `targets.production`
pode apontar a última tentativa falha, sem que ela tenha substituído o domínio.
A base do pacote deve coincidir com o deployment realmente servido; falha de
leitura, identidade ou estado bloqueia o envio. A fila continua obrigatória.

1. Conferir a fila e a produção vigente antes de preparar um pacote isolado.
   Não publicar todo o checkout compartilhado, que contém trabalhos pendentes.
2. Registrar no pacote `avanta-entrega.json` com
   `{"baseDeploymentId":"dpl_IDENTIFICADOR_DA_PRODUCAO_USADA_COMO_BASE"}`.
   Copiar somente o escopo autorizado sobre essa base e conferir o diff.
3. Fazer os testes locais proporcionais ao risco. Não repetir a suíte completa
   local e remotamente por rotina; a completa remota permanece obrigatória.
4. Criar snapshot Git **no pacote**, sem alterar Git da raiz, com mensagem
   `VERSÃO — Módulo: resumo`. Não rastrear `.env`, backups ou certificados.
   `.vercel/project.json` deve apontar para o projeto/equipe AvantaLab. Para
   produção, use a branch local `main` no pacote isolado, com o SHA exato da
   `main` oficial. Isso mantém a indicação `main` no painel da Vercel.
5. A partir da raiz compartilhada:
   `npm run publicar:vercel -- --diretorio /pacote/absoluto --producao`.
   Sem `--producao`, o destino é preview, não produção.
   Se o CLI não estiver no PATH, `AVANTA_VERCEL_CLI` aceita seu executável ou
   caminho absoluto de `vercel/dist/index.js`, sem passar token na linha.
6. O comando verifica snapshot limpo, identificação, projeto/equipe, ausência
   de segredos rastreados, gate completo, trava local, fila remota e base atual.
   Falha de leitura bloqueia envio. Não remove trava existente, não cancela
   outra publicação e não usa `--force`, `--prebuilt` ou máquina maior.
7. Depois do upload devolve URL/id/estado e confere a descrição Git reconhecida
   pela Vercel. Em produção, também confere `main` e o SHA exibidos. Recibo em `output/pipeline/`, ignorado pelo Git e pelo upload.
   Avisar imediatamente **enviado/em build**. `--producao` promove automaticamente
   após build aprovado; preview não recebe autorização de promoção implícita.
8. Conferir READY, descrição no provedor e domínios antes de dizer publicado.
   Se upload for incerto ou falhar após recebimento, consultar histórico antes
   de repetir. A fila impede novo envio enquanto houver BUILDING/QUEUED.

O mutex coordena comandos deste workspace, não outros computadores nem envios
manuais fora do procedimento. Todos os chats devem usar o mesmo comando.
Os testes de upload são simulados e não publicam nem alteram a Vercel.

## Medição

Otimização 3.2.0.492 autorizada após preview aprovado: nas próximas publicações,
registrar máquina efetiva, CPU/RAM detectadas, número de processos, total de
testes, duração da suíte/build e eventual falha. Referência e limites do ensaio:
`docs/auditorias/paralelismo-vercel-2026-11-18.md`.

Se houver instabilidade relacionada ao paralelismo (memória, disputa de recursos
ou falhas não determinísticas), o responsável autorizou retornar a dois processos
com `AVANTA_TEST_CONCURRENCY=2` no ambiente de build da Vercel, mantendo a máquina
atual e executando novamente o gate completo pelo pipeline oficial após diagnóstico.
Não repetir silenciosamente uma execução falha até ficar verde, aumentar recursos,
pular testes, limpar caches por rotina ou promover um build reprovado. Produção
permanece no deployment anterior até aprovação. Não criar builds extras somente
para monitorar: coletar os resultados das próximas entregas já necessárias.

Comparações e limites da medição estão em
`docs/auditorias/pipeline-desempenho-2026-10-22.md`.
Não extrapolar um benchmark local como tempo já comprovado na Vercel.

## Envio isolado de Anúncios Marketplace

Com a entrega integrada à main oficial, use um checkout isolado dessa main e
execute `npm run publicar:vercel -- --diretorio CAMINHO --producao --anuncios-marketplace`.
Registre em `avanta-entrega-anuncios.json` o deployment ativo de
`avanta-anuncios-marketplaces.vercel.app`. O pipeline comprova o SHA oficial
do checkout e gera dele o pacote separado com snapshot local, incluindo o SHA
de origem no manifesto e nos metadados exibidos na Vercel. A fila, o domínio e
a máquina são conferidos no projeto Anúncios. O projeto da Gestão não recebe
deploy nessa operação. A compilação remota do pacote mantém a tipagem.

## Build técnico específico do Ponto — 3.4.0.137

Autorizado pelo responsável em 13/12/2026 para reutilizar a configuração original
protegida em produção, sem atribuir domínios. Comando oficial:

`npm run publicar:vercel -- --diretorio PACOTE_MAIN --tecnico-ponto --solicitacao-ponto SOLICITACAO_PUBLICA_JSON`

Exige registro versionado de autorização específica, ID, prazo de até trinta
minutos, projeto Ponto e SHA-256 da chave pública RSA. A chave privada efêmera
fica fora do Git/pacote e deve ser removida após a instalação do envelope.
O modo usa `--prod --skip-domain`, sem promoção, mas conserva as guardas de
origem exata da main, identidade, fila, base vigente e gate completo. Não aceita
combinação com outro destino ou `--producao`; não libera o gate público do lote.
Registra recibo exclusivo por solicitação e recusa repetição. Depois do envio e
do build, reconferir que os domínios continuam no deployment original.
Nunca promover este build técnico. O envelope só contém a whitelist do Ponto e
expira; as variáveis de origem permanecem intactas. Importar em memória para o
projeto exato, conferir configuração sem exibir valores e remover envelope/chave
efêmera. Não copiar credenciais de billing, administração OpenAI ou webhooks
centrais. O preview conjunto e seu aceite permanecem etapas separadas.

## Candidatos do lote — 3.4.0.139

`npm run publicar:vercel -- --diretorio PACOTE_MAIN --candidato-lote`

Autorização de finalizar e testar não abre o gate público. O modo exige
`validacaoConjuntaAutorizada`, só aceita os sete módulos pendentes e a Gestão,
usa o SHA exato da main e `--prod --skip-domain`, com promoção pendente de
validação autenticada. Mantém fila, base, identificação, tipagem e testes.
Os projetos dos módulos precisam continuar sem seu domínio canônico ativo.

Módulos vêm primeiro e cada build precisa estar READY antes do próximo. A
preparação confere HTML, versões, assets próprios e API sem sessão, reutiliza
ou cria acesso de automação da Vercel para o hop privado e instala cópia
temporária somente na Gestão. Tokens não entram no Git, arquivos, URLs,
argumentos de processo ou respostas. O registro contém apenas fingerprints e
nomes das variáveis criadas, para remoção posterior sem tocar nos originais.

O único build conjunto mantém as rotas canônicas e adiciona encaminhamentos
restritos ao deployment e a `avanta-gestao-validacao.vercel.app`; os domínios
usuais não passam pelo relé de teste. O relé preserva corpo, token de sessão e
permissões do caminho original, não segue redirects externos e não repassa
credenciais de automação ao cliente. Após o aceite, os mesmos artefatos podem
ser promovidos, sem recompilar a Gestão apenas para trocar origens.

A fila mantém checkpoint por SHA para retomar sem repetir candidatos já
enviados; divergência de SHA exige revisão antes de gastar novos builds.
A ponte Campo é preparada automaticamente no pacote Mobile no candidato e
quando Campo estiver marcado como ativado na entrega oficial.


## Lote 3.4.0.139 ativado

Ativação conjunta autorizada e conferida nos oito domínios da Gestão. Os sete
artefatos independentes foram reaproveitados. Uma correção de configuração
exigiu novo build somente da Gestão: CRM_WEB_ORIGIN aponta ao domínio
confirmado do projeto, https://avanta-crm-one.vercel.app. O default no código
foi alinhado à configuração efetiva, sem recompilar os módulos. Chaves originais
permanecem preservadas. Fontes do deployment e registro pós-ativação são SHAs
distintos; não interpretar o registro como outro build publicado.

As próximas entregas partem da main oficial em checkout isolado;
`node scripts/preparar-escopo-publicacao.mjs PACOTE` registra a base antes de editar e
`npm run publicar:vercel -- --diretorio PACOTE --producao` determina os projetos
pelos arquivos alterados. Não forçar Gestão como destino de mudanças próprias
dos módulos nem reaplicar ativaçãoConjunta. Alterações compartilhadas podem
legitimamente afetar mais de um projeto. Git deployment automático continua
desabilitado: um push isolado não substitui o pipeline oficial.

A reversão operacional usa o recibo transicao-lote-validado.json e o deployment
Root anterior dpl_WwKY7H8DYWmr8ABd39ZUXyPeg8o7. Domínio canônico do CRM foi
identificado após sua promoção; seu estado anterior não foi documentado, então
a reversão da Gestão preserva esse alias em vez de apagá-lo ou adivinhar a base.

Reversão exige snapshot original, identidade oficial, consulta de main na rede e ancestralidade confirmada mesmo após novos commits de registro. Essa verificação exclusiva de reversão não permite upload nem muda a exigência de main exata para novas publicações.
