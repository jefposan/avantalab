# Preparação da integração do CRM de Vendas

- Base oficial conferida em 30/11/2026 — `7ecf7016655c46bc443a3d0644b943ad48192741`, AvantaLab 3.2.0.567.
- Referência aprovada — protótipo CRM 0.1.0.46 em `/Users/JEFF/AvantaLab Projetos/prototipos/crm-tridium-teste`.
- Primeira entrega proposta — web, rota `/crm`, identificador `crm` e navegação de página total com retorno a `/gestao`. PWA e apps nativos entram após validação própria.
- Esta preparação não registra o módulo nem altera o banco de produção.

## Pontos de integração

| Ponto | Contrato |
| --- | --- |
| Catálogo | Adicionar ao `REGISTRO_MODULOS` junto aos módulos web de página total. Usar elegibilidade e preço centralizados. |
| Navegar | Usar `ModuloHeader` e `SeletorModulos` com `moduloAtual="crm"`; validar o retorno para Minha Gestão ou Meus módulos conforme o vínculo. |
| Aparência | Consumir logotipo, cor e tema do perfil ativo. Importar `CampoBusca`, `CampoData`, `RodapeAvanta` e reusar o núcleo de arraste `app/lib/dnd.ts`. |
| Permissões | Reusar vínculo, instalação, validade e liberação individual. Gestor Master e Administrador administram, Operador Completo opera, Operador Simples visualiza. Conferir acesso na rota e em toda leitura e escrita. |
| Dados | Supabase do AvantaLab. O SQLite e o perfil simulado ficam como referência local. Retenção segue o contrato comum de remoção e reinstalação. |
| Ava | Atualizar o guia executável e Gestão Web quando a funcionalidade estiver integrada. Revisar os outros dois manuais para a versão da entrega. |

## Plano de persistência

- `crm_quadros` restringe cada quadro à empresa e registra o nome, a mensagem do WhatsApp e a revisão.
- `crm_colunas` associa etapa, nome e posição ao quadro. `crm_clientes` guarda o vínculo à coluna, posição, campos do cadastro e data civil de retorno. Referências compostas validam a consistência de empresa e quadro nas duas tabelas.
- Autorizar a leitura e a mutação por RLS e pela regra compartilhada de acesso do módulo. Testar requisições com duas empresas e permissões distintas. O cliente nunca usa service role.
- Gravar reordenação e transferência ao excluir coluna em transações. Usar a revisão do quadro para recusar gravações concorrentes desatualizadas.
- Abrir vazio para cada empresa. Dados anteriores entram por importação explícita no quadro escolhido. Preservar JSON e Excel, com validação e prévia antes da confirmação.
- Limitar exportação, exclusão e zerar ao quadro selecionado. Salvar a preferência de aparência pelo fluxo do perfil, separada dos dados do quadro.

## Ordem sugerida da implementação

1. Entregar migração aditiva, validação, políticas e testes no banco de desenvolvimento.
2. Portar o Kanban aprovado para React, ligando o cabeçalho e o seletor oficiais. Preservar a rolagem independente, o fundo que acompanha a lista, os retornos e as observações sem título.
3. Integrar o registro do módulo, acesso direto, instalação e seleção em Navegar. Abrir uma revisão visual com dados fictícios.
4. Conferir CRUD, troca de quadro, ordenação persistida, transferência de clientes, alertas de retorno, conflito entre abas e importação/exportação. Verificar modo claro e escuro e navegação por teclado.
5. Atualizar versão, changelog e Ava na entrega funcional. Rodar `verificar:padrao-avanta`, `verificar:ava` e o build com os testes da entrega antes de qualquer publicação.

## Implementação disponível para revisão

A branch `codex/crm-integracao` passou a incluir a rota, o registro central e a migração do módulo. O plano de tabelas detalhado acima foi ajustado: a implementação guarda um documento validado por quadro, com revisão otimista, como no padrão de documentos dos módulos existentes. Isso permite mover clientes e reordenar colunas em uma única gravação.

A prévia de revisão em `http://127.0.0.1:4318/crm?demo=1` é exclusiva do servidor de desenvolvimento. Usa dados fictícios guardados na sessão do navegador. A rota regular confere o acesso real e usa o Supabase configurado no ambiente.

Antes de publicar, aplicar a migração em homologação, testar a instalação com plano e cortesia, verificar compra avulsa em sandbox e confirmar o isolamento dos perfis pela API. Nenhuma compra é necessária para avaliar o quadro na prévia.

Em 30/11/2026 a migração `20261130200000` foi aplicada e conferida no Supabase oficial. A tabela está protegida com RLS e o catálogo permanece indisponível. A rota web continua na branch de integração e o catálogo deve ser liberado somente quando a rota publicada estiver disponível.
