# AvantaVendas independente — transição 3.4.0.125

PADRAO-AVANTA 1.25.1. Projeto Vercel `avanta-avantavendas`, no mesmo repositório.

Inclui aplicativo/PWA `/avantavendas`, manifesto, versão, service worker, recursos, tela `/conteudo-avantavendas`, APIs operacionais de `/api/vendas`, publicação e indexação de conteúdo. Não inclui Vendas e Serviços. `/avantavendas/gestao` é atendida pela Gestão Mobile quando a separação está ativada; autenticação/SMS, concessões, sessões de dispositivo e serviços centrais continuam na Gestão. A sessão própria `avantalab-vendas-mobile-auth` e todos os endereços públicos permanecem iguais; não há mudança no Supabase, RLS ou dados.

`AVANTAVENDAS_APP_INDEPENDENTE=1` e origem HTTPS ligam os encaminhamentos. Com a flag desligada, nenhuma entrada existente é retirada. No build ativo, o controlador remove somente as rotas próprias e substitui, temporariamente, a importação de NovidadesVendasModal nos três hosts da Gestão pelo adaptador remoto. O finally restaura fontes e imports byte a byte após sucesso ou falha. A mesma tela oficial e componentes oficiais são usados no projeto independente.

O acesso de validação `/validacao/avantavendas?empresaId=...` exige sessão de gestor/administrador e módulo instalado/vigente. Cookie temporário assinado por HMAC, HttpOnly/Secure, validado no proxy e com expiração de 30 minutos, seleciona somente o candidato nas origens atuais. O proxy envia a autorização de automação Vercel em header apenas ao destino fixo de preview, sem desativar proteção ou expor o segredo ao cliente. Cookie não concede acesso a dados: APIs e RLS mantêm validação de conta, papel, vínculo e empresa. `modo=sair` limpa a seleção.

A operação temporária `/api/cron/avantavendas-reutilizar-configuracao` reutiliza apenas as configurações necessárias à voz/conteúdo a partir do servidor da Gestão, com autorização administrativa de serviço e destino fixo. Não lê por ferramenta, exibe ou altera os segredos originais. A rota foi retirada da entrega final após confirmação da cópia; revogar a automação temporária depois da troca.

Publicação oficial: `npm run publicar:vercel -- --diretorio COPIA --avantavendas`; preview explícito. Produção usa `--producao`, SHA exato da main atual, identificação Git, fila, base e recursos autorizados. Gatilhos Git do pacote desligados. Build testa o contrato de roteamento, gera scripts compactos e compila com TypeScript obrigatório.

Antes de trocar a Gestão, validar sessão real do app e da área de conteúdo, contas e vínculos, dados existentes, catálogo, clientes, pedidos e recebimentos sem transação financeira real; permissão negada e perfis por testes. Não publicar binários nativos por esta separação de servidor. URLs e protocolos dos binários atuais ficam preservados.

Reversão: desligar a flag e publicar Gestão pela fila oficial; fontes, dados e configurações de origem preservados. A entrega final deve atualizar as bases e registrar os deployments promovidos e os limites da validação.
