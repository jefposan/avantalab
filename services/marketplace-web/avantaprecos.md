# AvantaPreços independente

O comando `node services/marketplace-web/package-build.mjs --avantaprecos` gera o pacote isolado do Next. Ele inclui a tela de consulta, o manifesto, o service worker e as rotas de `/api/modulos/marketplaces/precos`. O pacote usa o prefixo `/avantaprecos-assets` para servir os recursos do seu próprio build.

O projeto independente usa o Supabase atual e as mesmas configurações de autenticação, pesquisa e leitura das conexões. Configure os valores no provedor, incluindo as chaves compartilhadas necessárias para ler credenciais já criptografadas. Preserve a origem pública `avantalab.com.br` para a sessão e para o escopo do PWA. As autorizações OAuth continuam na Gestão.

Depois de validar o projeto independente, defina `AVANTAPRECOS_WEB_INDEPENDENTE=1` e `AVANTAPRECOS_ORIGIN` na Gestão. A origem deve ser a URL HTTPS do projeto independente. O próximo build da Gestão encaminha a tela, o PWA, a API e os recursos de build para o novo projeto e deixa de compilar as rotas encaminhadas. A flag desligada mantém a Gestão como origem dessas rotas. Os arquivos de origem continuam no repositório.

Antes de ativar a flag em produção, confira login, sessão do PWA já instalado, consulta por EAN, custo, sincronização de valores e operações permitidas de estoque usando a configuração compartilhada. O projeto vazio `avanta-precos` já está reservado na Vercel, sem vínculo Git. Este preparo não fez deploy, aplicou migrações ou alterou o encaminhamento em produção.

Quando autorizado e com as configurações do projeto verificadas, o envio usa `npm run publicar:vercel -- --diretorio PACOTE --producao --avantaprecos`. O manifesto `avanta-entrega-avantaprecos.json` só aceita base nula enquanto o projeto estiver sem implantação anterior de produção. Nas próximas versões, registre como base o deployment ativo no domínio do módulo.
