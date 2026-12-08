# PWA Saldão Aline

Aplicação Next independente da compilação da Gestão. A partir da raiz do
repositório, instale as dependências com `npm ci` e execute:

- `npm --prefix services/saldao-aline test`
- `npm --prefix services/saldao-aline run build`
- `npm --prefix services/saldao-aline start`

A página roda em http://127.0.0.1:4235/ofertas/saldao-aline. O build gera seu
próprio HTML, CSS, JavaScript, manifesto e service worker, e inclui os ícones e as imagens de instalação. O código-fonte
reutiliza a interface e os componentes oficiais do AvantaLab, sem duplicá-los.
O catálogo e a arte de compartilhamento consultam as rotas existentes do
AvantaLab em leitura. O estoque, configurações e vendas permanecem na Gestão.
O checkout não está incluído nesta execução do PWA.

## Publicação independente

Na próxima publicação autorizada, usar um projeto e build próprios do PWA,
seguindo a separação adotada para o serviço de Anúncios Marketplace.
O build deve partir da raiz do monorepo. Para o projeto do PWA, use
`npm ci` na raiz e `npm --prefix services/saldao-aline run build` no pacote.
Em ambientes que precisem identificar o framework pela raiz do projeto,
configure `services/saldao-aline` como raiz do PWA, habilite acesso aos
arquivos externos ao subdiretório e use `npm --prefix ../.. ci` para instalar as dependências. Nesse caso, o comando de build é `npm run build`.

Antes de mudar o destino do endereço público, verificar o manifesto, o
escopo do service worker, a prévia de uma oferta e a resposta do catálogo.
A Gestão continua como fonte de estoque e vendas. O checkout público
permanece desativado até uma etapa de ativação específica.

## Validação de Pix

O piloto real de R$ 5,00 foi confirmado no ambiente privado. Para verificar
Vendas e estoque em separado, execute `node --test
tests/cobranca/pwa-pix-vendas-sql.test.mjs` na raiz. O teste usa banco local,
a regra de estoque e o leitor de Vendas que a Gestão usa. Confirma o saldo
reservado antes do pagamento e a criação de uma venda após confirmações
repetidas, sem débito adicional no estoque.

O arquivo `vercel.json` deste pacote espera um projeto separado com raiz
`services/saldao-aline` e inclusão dos arquivos de origem externos à raiz.
A instalação usa o lockfile do monorepo. Publicações automáticas por Git
continuam desativadas.

## Manter o endereço público existente

Publicar primeiro o PWA independente com o prefixo /saldao-assets. Validar no
projeto novo a página, os arquivos em /saldao-assets/_next e o checkout oculto.
Em seguida, publicar pela fila oficial da Gestão com SALDAO_PWA_INDEPENDENTE=1
para encaminhar só a página pública e seus arquivos. Manifesto, service worker e arte conservam o endereço atual.
No domínio avanta-saldao-aline.vercel.app, o projeto independente pode executar o catálogo, o checkout, os webhooks e a reconciliação de pagamentos. A página servida em avantalab.com.br continua usando as rotas de API da Gestão.
Desligar a variável e usar a publicação anterior restaura o roteamento.

Em operação separada, aplicar as migrações de pagamentos aprovadas, validar e
provisionar a carteira oficial pelo cofre do servidor (chave de criptografia
operacional separada em AVANTA_INTEGRATION_SECRETS_KEY) e configurar os webhooks
e o agendador. Manter SALDAO_ASAAS_CHECKOUT_PUBLICO ausente até verificar essas
dependências. O retorno do cartão apenas consulta o pedido, com confirmação
pelo webhook ou pelo agendador. Uma sessão de cartão ainda não identificada
fica reservada para conferência até o Asaas confirmar o destino.
