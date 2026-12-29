# AvantaVendas

Fonte oficial do PWA de vendas do ecossistema AvantaLab.

## Endereços

- Público: `https://vendas.avantalab.com.br`
- Rota interna oficial: `/avantavendas`
- Compatibilidade: `/mobile/vendas` redireciona para `/avantavendas`

## Estrutura

- `page.tsx`: página e metadados do PWA.
- `AvantaVendasBootstrap.tsx`: carregamento dos recursos, progresso e registro
  do service worker.
- `manifest.webmanifest/`: manifesto servido pela aplicação.
- `sw.js/`: service worker próprio.
- `versao/`: endpoint sem cache para confirmação da versão publicada.
- `recursos/`: entrega controlada dos arquivos do sistema.
- `sistema/`: código, estilos, bibliotecas e recursos oficiais do AvantaVendas.
- `../padrao-avanta/acoes-por-voz/`: controlador, estilos e contrato oficiais
  compartilhados pelo AvantaVendas e por futuras integrações de voz.
- `documentacao/historico/`: documentos preservados da fase inicial do produto.
- `documentacao/referencia_tridium/`: referência local histórica, ignorada pelo
  Git e sem participação no build ou na produção.

## Integração

O AvantaVendas usa a mesma autenticação e o mesmo projeto Supabase do AvantaLab.
As tabelas mantêm o prefixo histórico `vendas_mobile_`; esse nome pertence ao
banco e não representa uma segunda cópia do aplicativo.

O subdomínio é resolvido pelo `proxy.ts`. Gestão e Vendas são aplicativos
independentes e compartilham somente a identidade de autenticação. Dentro do
AvantaVendas não existe acesso direto ao aplicativo Gestão no cabeçalho nem nos
atalhos inferiores. O vínculo financeiro opcional continua disponível somente
em Configurações e não transfere sessão ou dados operacionais entre aplicativos.

## Desenvolvimento

O build usa diretamente os arquivos de `app/avantavendas/sistema` e serve os
ativos centrais de voz sem copiá-los. Não existe mais sincronização para
`public/vendas-mobile` nem projeto separado em `vendas_mobile`.

Os recursos recebem a versão definida em `version.ts` e são publicados com
cache imutável. Toda alteração funcional nesses arquivos exige incrementar
`AVANTAVENDAS_ASSET_REVISION` e registrar a mesma revisão no marcador
`avantavendas-asset-revision` de `docs/ava/vendas.md` e no `CHANGELOG.md`.
O build executa `verificar-revisao-avantavendas.mjs` e falha se a revisão
executável divergir da revisão operacional mais recente documentada.

## Botões de acesso e confirmação

Nos próximos ajustes, seguir o card de Clientes. Usar 8 px de distância
visível entre botões, tanto na horizontal quanto na vertical
(`--vendas-espaco-acoes`). Manter 32 px de altura visual padrão e 48 px de
altura para o toque. Conferir que as áreas de toque não se sobrepõem.
