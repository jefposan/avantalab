# 3.4.0.87 — Ativação da emissora e teste privado

Autorização: responsável solicitou ativar Aline e validar pagamento, mantendo checkout público fechado. Base oficial consultada na rede: `2c29f7cbae845e2c36cd22ca8d82cbe99ad4bad6`, 3.4.0.86. PADRÃO AVANTA 1.25.0.

## Limites e arquitetura

- PATCH na API de recebimento já encaminhada ao PWA. Autorização real de conexões: gestor/administrador, empresa fixa do Saldão; operadores, consulta e anônimo recusados antes de qualquer leitura ou escrita.
- Ativação usa a credencial em preparação no servidor, consulta aprovação e carteira no Asaas, preserva emissora anterior por carteira e grava a nova finalidade `chave-api-emissora`. A finalidade legada `chave-api-pix` permanece intacta, inclusive para callbacks atendidos pelos deployments antigos da Gestão.
- Conciliação no novo runtime seleciona a credencial pela carteira vinculada ao pedido. Carteira desconhecida falha fechada; não tenta a conta corrente de outro titular.
- Nenhuma ação abre checkout público. Modo privado exige configuração de carteira e dois UUIDs exatos: um pedido Pix e um cartão. Webhooks em modo privado ignoram eventos fora dessa lista antes de acessar o banco. Cron global não é habilitado.
- Cobrança privada reutiliza checkout, cotação e reserva normais: produto/preço/estoque reais. Não há redução oculta de valor nem simulação de recebimento. Pagador precisa executar o pagamento; emissão ou aprovação da conta não comprovam liquidação.
- Interface usa componentes oficiais; permanece nas configurações de Anúncios. Publicação do PWA não publica Gestão. É necessária uma publicação separada de Anúncios para os novos controles, sem publicar Gestão.

## Configuração

Somente PWA produção: segredo novo de identificação criado em memória e enviado diretamente ao armazenamento sensível da Vercel; configuração privada de carteira e dois pedidos adicionada. Nenhuma exportação de credenciais.

A revisão automática rejeitou a exportação ampla de variáveis de produção e a ativação global de avisos/agendador. Nenhuma dessas ações foi executada. Alternativa implementada: modo privado limitado a dois pedidos; flags globais e checkout público preservados.

## Verificações antes da publicação

- 96 testes de cobrança/ofertas aprovados; 5 testes do runtime/roteamento PWA aprovados.
- TypeScript sem erros; PADRÃO AVANTA e Ava aprovados.
- Cobertura nova: ativação idempotente, credencial antiga preservada, carteira divergente/webhooks ausentes bloqueados, não exposição da chave, seleção da conta por pedido, negação de PATCH a perfis sem conexão e filtro dos dois pedidos privados.
- Nenhuma migração de banco, desconexão OAuth ou alteração no checkout canônico.

## Reversão e estado

Antes da ativação: conta preparada permanece sem alterar a finalidade legada. Após ativação: credenciais anterior e nova conservadas. Reversão operacional exige desligar o modo privado e restaurar o deployment PWA anterior; ele lê somente a finalidade legada. Não apagar credenciais, pedidos, vendas ou callbacks antigos para reverter. Nunca pagar novamente um pedido pendente de outra emissora.

Publicação, ativação autenticada e liquidação real serão registradas conforme observadas; esta preparação não é declaração de pagamento aprovado.
