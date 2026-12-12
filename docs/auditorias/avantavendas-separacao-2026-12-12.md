# AvantaVendas — separação concluída

Entrega 3.4.0.125, 12/12/2026. PADRAO-AVANTA 1.25.1.

| Projeto | Produção READY | Fonte oficial |
|---|---|---|
| AvantaVendas | `dpl_AJzWPSbStN6yN8nmtU8xfwGqy3Y4` | `425b73f4d54e8d03e14759f9fcf21440a07efe1d` |
| Gestão | `dpl_3eyKksv2Z2ZaNnT8emRPy31NWa7r` | `7123d5ce6c724938c91d38fcdb24950777858900` |

A diferença entre essas fontes é somente o isolamento da flag de produção em uma fixture do preview. O aplicativo não mudou. As entregas partiram da main oficial em cópia isolada; o checkout compartilhado e seus ajustes pendentes não foram alterados. A main 3.4.0.124 de Marketplace foi incorporada sem sobrescrever seu conteúdo.

## Separado e compartilhado

O projeto `avanta-avantavendas` compila 17 entradas próprias: app/PWA, Conteúdo AvantaVendas, manifesto, service worker, versão, recursos e 11 APIs. JavaScript/CSS próprios são servidos pelo handler do módulo, e o Next usa `/avantavendas-assets`. A Gestão deixa de compilar essas entradas e usa adaptadores nos três hosts existentes de conteúdo. As fontes permanecem no mesmo repositório, com restauração byte a byte após build, para manutenção e reversão. Os endereços antigos continuam atendidos por encaminhamento; não foram retirados URLs que os apps ainda consomem.

Autenticação central, permissões, concessões, seleção do perfil, `/avantavendas/gestao`, SMS, senha/telefone, cobrança, notificações, OAuth e Ava permanecem compartilhados. Vendas e Serviços é outro módulo e não foi incorporado ao AvantaVendas. A sessão própria `avantalab-vendas-mobile-auth`, o domínio `vendas.avantalab.com.br`, Supabase, RLS, vínculos, tabelas de conteúdo e armazenamento não mudaram.

Foram reutilizadas três configurações Supabase e duas de voz/conteúdo no destino. Nenhuma chave original foi movida, alterada, removida ou exposta. Foram adicionadas apenas as flags reversíveis `AVANTAVENDAS_APP_INDEPENDENTE=1` e `AVANTAVENDAS_APP_ORIGIN`. A rota temporária de cópia foi retirada da entrega final; a automação de preview foi revogada, suas duas variáveis temporárias foram removidas e o cookie foi limpo. A proteção Vercel não foi desativada.

## Validação

- Preview protegido `dpl_AAVkMsvALqxXJo6irHAbiFFzyR5J`, selecionado por cookie temporário assinado e header exclusivamente entre servidores.
- Sessões reais: Gestão, perfil Saldão Aline como Gestor Master; app com login Google da conta já existente. Negativas por papel, vigência e isolamento em testes automatizados; não houve login real em cada papel.
- Dashboard, pesquisa de cliente, 136 produtos, lista de 1.085 pedidos e comprovante existente, histórico de pagamentos, 13 novidades, pastas/subpastas e foto de Divulgação carregada com largura natural de 1.080px. Nenhuma cobrança, baixa de estoque, emissão fiscal ou gravação financeira real.
- Após a promoção: entrada pelo menu da Gestão, conteúdo independente visível, prontidão e retorno ao Dashboard. No app, sessão restaurada e material real carregado sem preview, com scripts do deployment independente de produção.
- Doze verificações públicas de páginas, versão, manifesto, service worker e cliente de conteúdo com identificadores iOS/Android: HTTP 200. Cliente Supabase byte a byte igual à fonte anterior. Os oito arquivos de runtime/bridges auditados permaneceram inalterados.
- Onze APIs próprias presentes e recusando entrada sem sessão válida, diretamente e pelo encaminhamento da Gestão. Indexação sem token mantém o contrato anterior 503; com token inválido e empresa bem formada retorna 401 no módulo. Não houve execução privilegiada.
- Gate final: 3.706 aprovados, zero falhas, seis ignorados já configurados; TypeScript e build aprovados. Testes nativos direcionados: 67 aprovados. PADRÃO AVANTA, Ava e revisão av238 aprovados.
- Limite: compatibilidade de contratos, User-Agents e navegador autenticado; não foi uma execução em aparelhos físicos iOS e Android. Não houve alteração de binários ou envio às lojas.

## Próximas publicações e reversão

Publicar pela main oficial em pacote isolado com `npm run publicar:vercel -- --diretorio COPIA --avantavendas --producao`. O publicador monta somente o pacote AvantaVendas, confere projeto, fila, SHA, base, identidade Git e build obrigatório. Gatilhos Git automáticos do pacote estão desligados. O envio do módulo gerou build somente em `avanta-avantavendas`; a Gestão teve seu próprio envio explícito para instalar os encaminhamentos. Alterações exclusivas futuras do app/conteúdo não exigem republicar a Gestão.

A Gestão precisou da preparação para reutilizar configurações e permitir validação autenticada protegida, e da transição para excluir entradas e ativar rotas. Tentativas com falha foram bloqueadas pelo gate e não promovidas. Um primeiro envio implicitamente classificado como produção pela Vercel foi cancelado sem ativar rotas; staging explícito passou a ser exigido para a validação.

Reversão: desligar `AVANTAVENDAS_APP_INDEPENDENTE` e publicar Gestão pela fila oficial a partir da main atual. As 17 entradas voltam ao build central; dados, conexões e configurações originais permanecem preservados. Base anterior da Gestão: `dpl_66nr1otQsKbbEHrijerbY7banbLm`. Nenhum rollback foi executado.

Detalhes: [registro JSON](avantavendas-separacao-2026-12-12.json).
