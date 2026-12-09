# PWA de ofertas de Anúncios Marketplace

Projeto Vercel atual: `avanta-saldao-aline`, raiz `services/saldao-aline`.
A identidade pública e os links instalados continuam Saldão Aline nesta etapa.
A futura generalização por perfil não consiste em aceitar `empresa_id` na URL:
exige validar acesso ao módulo e publicar somente produtos autorizados do perfil.

## Execução independente

O pacote compila sua página, documentos de compra, catálogo, arte, manifesto,
service worker e checkout. `copiar-ativos.mjs` prepara ícones e imagem social;
`/saldao-assets/_next` identifica os arquivos próprios de JavaScript e CSS.
Catálogo, metadados e arte consultam os serviços do módulo no próprio servidor;
não fazem requisição de volta às APIs da Gestão. A UI e os serviços de domínio
são reutilizados da mesma fonte do monorepo, sem cópias locais.

Da raiz, executar `npm ci`, `npm --prefix services/saldao-aline test` e
`npm --prefix services/saldao-aline run build`. Para testar o build:
`npm --prefix services/saldao-aline start` (porta 4235).

## Compartilhado

A Gestão mantém autenticação, concessões, seleção do perfil e conexões OAuth.
O PWA atual é uma projeção pública de uma única empresa autorizada, sem login.
Estoque e vendas usam os mesmos serviços e dados existentes. Webhooks de
pagamento e rotas administrativas que possuem consumidores permanecem onde
estão; este encaminhamento não muda a configuração do Asaas. Não há migrações.
Por padrão, o checkout permanece fechado. A entrega 3.4.0.92 libera a compra
pública autorizada com a carteira Aline já existente no cofre, sem reconectar
contas. A ativação exige as flags de checkout, webhooks, agendador e fatura,
a carteira pública esperada e os segredos já existentes no projeto. O build de
produção confere aprovação, responsável autorizado e webhooks; emite e cancela
checkouts técnicos Pix/cartão, sem cliente, pagamento ou reserva de estoque.
Qualquer falha impede a promoção. Os botões respeitam os preços e o estoque
disponíveis; a confirmação financeira depende do Asaas, nunca do retorno do navegador.

## Preview e transição

1. Partir da main oficial e conferir a base de produção do projeto do PWA.
2. Preparar snapshot isolado, com identidade Jeff e remoto oficial. Publicar o
   preview com `npm run publicar:vercel -- --diretorio PACOTE --saldao-aline`.
   Segredos de produção não são expostos no cliente ou no Git. O preview deve
   receber somente a configuração existente necessária à validação.
3. Comparar o catálogo vivo com a produção; verificar busca, filtros, produto,
   imagem social, manifesto, SW, instalação e documentos; confirmar que o
   checkout continua inativo. Acesso autenticado e isolamento por perfil devem
   ser validados na Gestão antes da troca, sem alterar permissões.
4. Somente após validar, integrar na main e publicar o PWA com `--producao
   --saldao-aline` pela fila oficial. Confirmar READY/PROMOTED e domínio.
5. Uma publicação da Gestão é necessária para aplicar os encaminhamentos com
   `SALDAO_PWA_INDEPENDENTE=1`. `SALDAO_PWA_ORIGIN` é opcional e admite apenas
   uma origem HTTPS; o destino padrão é o projeto atual. O endereço público,
   links compartilhados e escopo de instalação não mudam. A API pública e a
   API de checkout acompanham o PWA; OAuth e webhooks não são encaminhados.
6. A compilação da Gestão retira apenas as entradas de rota cobertas; conserva
   a fonte do monorepo para reuso e reversão. Conferir o manifesto do build e os
   consumidores antes de remover qualquer fonte ou callback antigo.
7. Próximas publicações do PWA usam somente seu projeto. Gatilhos Git estão
   desativados; publicar da main pela CLI oficial não deve criar build na Gestão.

Reversão: desligar `SALDAO_PWA_INDEPENDENTE` e republicar a Gestão pela fila
oficial recompila as entradas legadas. Antes de ativar, registrar os deployments
e as variáveis, sem valores sensíveis. Para restauração imediata, usar o
procedimento oficial do deployment anterior; não mudar dados ou migrações.

## Pagamentos

As proteções existentes de produção, origem, tokens de webhook, recebedor e
agendador continuam obrigatórias. O retorno do cartão não confirma pagamento;
webhook e reconciliação fazem essa confirmação. As simulações permanecem
bloqueadas fora do ambiente local. Não executar transação real para testar a
separação. A ampliação para outros perfis exige revisar também recebedor,
contatos, checkout e vínculo do pedido, sem herdar a carteira da loja atual.

## Recebimento Asaas — entrega 3.4.0.85

A API `/api/modulos/marketplaces/recebimento-pix` executa neste projeto com o autorizador compartilhado, recebendo o bearer da sessão da Gestão por encaminhamento explícito. Reutiliza o cofre e os tokens existentes somente neste servidor. A interface de configuração permanece em Anúncios Marketplace; a cópia de API sai do pacote de Anúncios e do runtime da Gestão com a flag ativa. A nova carteira fica em preparação; a emissora atual e o checkout público não são ativados/alterados por validar a conta. Webhooks novos nascem com fila pausada. Veja a auditoria de validação autenticada de 09/12/2026.

## Recebimento operacional — 3.4.0.100

A conta ativa do cofre, validada no Asaas e pertencente ao gestor autorizado do perfil, define o recebedor. Validar a mesma conta é idempotente; uma conta diferente fica preparada até confirmação explícita, que verifica aprovação e avisos antes de ativar. Excluir retira apenas o vínculo do APP, arquiva a credencial necessária aos pedidos anteriores e impede novas compras no servidor; os botões Comprar aqui dos detalhes ficam cinza. Não encerra a conta nem revoga a chave no Asaas. A vitrine contém apenas acesso aos detalhes. OAuth e autenticação continuam compartilhados, sem publicação da Gestão para este ajuste.
