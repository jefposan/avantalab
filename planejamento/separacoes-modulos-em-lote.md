# Separações em lote — orientação de 12/12/2026

Preparar um módulo por vez: Custos e Precificação, Projetos, CRM, Controle de Ponto e Operações de Campo. Anúncios, AvantaPreços, Saldão, Vendas e Serviços e AvantaVendas já possuem projetos independentes.

Acumular todas as mudanças centrais e fazer uma entrega conjunta da Gestão ao final, evitando repetir o build completo por módulo. O publicador bloqueia upload da Gestão enquanto `gestaoPublicacaoConjuntaLiberada` não for verdadeiro no plano JSON versionado. Não há flag de CLI para contornar a fila do lote.

Cada módulo deve concluir inventário, empacotamento, testes locais e validação de seu projeto. Não ativar flags centrais durante a preparação. Não mover chaves originais, duplicar login, alterar RLS ou misturar alterações pendentes de outros chats. Uma validação sem sessão no domínio novo não equivale à validação autenticada pelo endereço da Gestão.

Quando todos os módulos estiverem preparados, consolidar um preview da Gestão para o lote, validar com sessão real e perfis, dados existentes, operações e consumidores entre módulos. Só então publicar a produção conjunta. Preservar a possibilidade de reversão por módulo. São um preview conjunto e uma entrega de produção, sem repetir esse ciclo a cada separação.

Custos exige atualizar também o pacote independente de Vendas e Serviços para o editor remoto. Preparar esse pacote localmente; publicar na transição conjunta, depois que `/custos/produto` estiver encaminhado. Não ativá-lo antes, pois a Gestão atual não contém essa rota.

Antes da produção, consultar a main e bases atuais na rede, preservar os ajustes paralelos, conferir plano de migrações, identificação Git, recursos contratados, fila e gate completo. Nenhum aumento de máquina/plano ou dispensa de testes está autorizado.

O plano JSON é o inventário de progresso; a liberação do lote exige evidências das validações e ordenação das ativações. Não marcar um módulo como ativo apenas por ter compilado ou por possuir um preview READY.

## Gestão Mobile adicionada ao lote — 3.4.0.132

Projeto `avanta-gestao-mobile`, flag `GESTAO_MOBILE_INDEPENDENTE`, origem `GESTAO_MOBILE_ORIGIN`. Preservar o endereço dos apps instalados, autenticação e conexões centrais. Sem ativação ou publicação da Gestão nesta preparação. Validar sessão e permissões no preview conjunto e os contratos em iOS/Android antes da troca. Operações de Campo incorporada precisa ser revista quando seu projeto for separado. Detalhes e reversão em `services/gestao-mobile/README.md`.

## Controle de Ponto preparado localmente — 3.4.0.133

Três entradas de tela, 17 APIs e dez recursos próprios. Administração usa o componente oficial em `/ponto/administracao`; marcação mantém `/ponto` e `/recebimentos/colaborador/ponto`. Dashboard conserva seu resumo. Flag privada `PONTO_WEB_INDEPENDENTE`, origem `PONTO_WEB_ORIGIN`, ambas sem ativação. Não criar projeto remoto, configurar chaves ou enviar preview antes da autorização expressa. Provisionamento, guarda do projeto no publicador e aceite autenticado aguardam o lote; veja `services/ponto-web/README.md`.

## Operações de Campo preparada localmente — 3.4.0.134

Três telas, 16 APIs e seis recursos próprios; Ponto conserva sua rota de colaborador. A ponte nativa independente exige `CAMPO_WEB_INDEPENDENTE=1` no futuro build da Gestão Mobile, além do encaminhamento na Gestão. Nenhuma flag foi ativada nem projeto criado na Vercel. Controlador de voz e credenciais originais preservados. O teste combinado de Mobile/Ponto/Campo cobre retirada sem duplicidade e restauração após falha. Ver `services/campo-web/README.md`.

Antes do preview integrado: reconciliar preparações locais e os ajustes paralelos com a main oficial, provisionar os projetos ainda inexistentes pelo pipeline autorizado e gerar candidatos com as configurações atuais. Preparação da fila não autoriza upload, ativação ou promoção; `gestaoPublicacaoConjuntaLiberada` permanece falso.

## Importador e roteamento de publicação — 3.4.0.135

Incluído Importador de Despesas, com tela avulsa, conferência incorporada, três APIs e modelo Excel. Flag `IMPORTADOR_WEB_INDEPENDENTE`, origem `IMPORTADOR_WEB_ORIGIN`, sem ativação ou provisionamento remoto. Documentação em `services/importador-web/README.md`.

A publicação genérica passa a ser planejada pelos arquivos alterados desde a base registrada em `avanta-escopo-entrega.json`, incluindo consumidores de compartilhamentos e mudanças externas de configuração. Não há fallback Gestão. O CLI oficial incorpora a proteção após a integração deste lote; projetos sem alvo registrado bloqueiam antes de qualquer upload. Vários destinos aguardam READY em sequência e a Gestão, quando necessária, é a última. Ver `planejamento/publicacao-por-modulo.md`. A orientação permanente foi acrescentada também ao AGENTS.md canônico, preservando seu conteúdo anterior.
