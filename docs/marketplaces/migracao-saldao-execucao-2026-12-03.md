# 3.3.0.51 — migração aplicada e anúncios reconciliados

Etapa autorizada pelo responsável em 03/12/2026: concluir banco e reconciliação sem publicar. PADRÃO AVANTA 1.25.0. Mantida a versão 3.3.0.51 porque esta execução conclui a migração já prevista na mesma entrega, sem novo recurso ou mudança no SQL aprovado.

## Execução e comprovação

- Projeto Supabase AvantaLab `qzewxhdkwettnlmkjoqd`, destino production confirmado pela CLI.
- Aplicada somente `20261203190000_marketplace_listing_warehouse.sql`, com registro do SQL original em `supabase_migrations.schema_migrations` dentro da mesma transação. Nenhum histórico antigo foi reparado, removido ou reaplicado.
- SHA-256 original e registrado: `3cd9c5aac18e41d414798b01f7d4fb98f3947aa80db2e8a2a92a7f4f8ac0494f`.
- Backup prévio dos dois contratos alterados, dados de estoque/revisão de 249 produtos, 366 linhas de saldo, 487 vínculos, 487 itens de fila e 492 retratos. Arquivos privados fora do versionamento; não são um backup integral do projeto.
- Confirmados colunas, política RLS e publicação Realtime. Authenticated recebe leitura autorizada, sem escrita; anon não lê. A função de aplicação de estoque não é executável por authenticated.
- Teste no banco real em transação READ ONLY: usuário sem vínculo recebe zero linhas; usuário ativo autorizado lê sua empresa. Nenhuma sessão de usuário foi criada e nenhuma troca de papel persistiu após a transação.

## Reconciliação

- 492 retratos de anúncios conferidos; todos contêm atributo oficial de condição: 490 Novo e dois Usado. Nenhum Caixa aberta.
- 487 vínculos existentes íntegros, sem empresa/produto/conta órfãos. Nenhum anúncio ativo ou pausado sem vínculo.
- Cinco anúncios sem vínculo estão encerrados ou excluídos; seus históricos foram preservados. Não foram inventados produtos ou quantidades para eles.
- Não havia anúncio identificado como Caixa aberta para mover ao Saldão: zero remapeamentos. Os vínculos legados permanecem no Online; o Saldão fica disponível para os novos anúncios Caixa aberta após publicar o código.
- Comparação antes/depois: zero alterações nas 366 linhas de saldo e zero alterações nos saldos/revisões dos 249 produtos. Não houve transferência, ajuste, baixa, reposição ou reclassificação por suposição.
- Fila: 444 synced e 43 excluded conforme estado do anúncio, sem envio pendente de estoque. Mantido um evento histórico product_not_linked de 23/10, já existente antes desta etapa e fora da reconciliação Caixa aberta; não foi criada baixa por tentativa.

## Fonte e limites da conferência

A classificação usa os atributos oficiais preservados nos retratos da sincronização autenticada da própria aplicação. O worker de produção continua fazendo GETs autenticados, com varreduras sem falha e heartbeat posterior à migração. Não se afirma que cada anúncio foi consultado manualmente em tempo real nesta operação: a chave Marketplace é sensível na Vercel e não pode ser extraída pela CLI; a API pública recusou acesso. Não se trocou a chave nem se contornou essa proteção. Não houve PUT/POST manual no Mercado Livre para esta reconciliação.

O agendador existente permanece ativo a cada 30 segundos; não foi recriado nem desativado. Worker sem issue e Realtime pronto. Como nenhum vínculo foi direcionado ao Saldão nesta etapa, não foi gerada fila Saldão para o worker antigo, que continua em produção.

## Publicação pendente

O domínio oficial continua no deployment 3.3.0.50 `dpl_BfCiKRqJNDmEigdn2aFZyVEhfKMJ`, READY e sem deploy em fila na conferência final. Nenhum envio ou promoção foi executado. Migração e reconciliação constam como concluídas no manifesto; não reaplicar SQL. Resta publicar o código 3.3.0.51 pelo pipeline oficial e conferir READY/domínio e o funcionamento disponibilizado. Os testes completos e o build da integração anterior permanecem válidos; esta etapa altera somente registros operacionais e documentação, com verificação específica de banco, segurança e manifesto.

Evidências resumidas: [JSON de execução](migracao-saldao-execucao-2026-12-03.json). Os backups e resultados integrais permanecem privados e ignorados pelo Git. O checkout canônico e seu trabalho em andamento foram preservados.

Verificações específicas desta etapa: 56 testes de infraestrutura e SQL aprovados; PADRÃO AVANTA 1.25.0, Ava 3.3.0.51 e TypeScript aprovados. A migração original não foi alterada.
