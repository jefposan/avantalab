# Validação do lote — 3.4.0.139

Estado: **validação autenticada concluída; ativação pública aguarda autorização**.
PADRÃO AVANTA consultado: 1.25.2. Sem alteração adicional no runtime já compilado; mantém-se a versão 3.4.0.139 nesta preparação de testes e controlador.

## Fonte e artefatos

Main oficial conferida na rede: `e1275eb76d7505f1078c888379168a705667a996`.
Gestão candidata READY: `dpl_99cYQQf7KdvC7UYeZigpEcVNCGT2`.
Produção preservada nos oito domínios: `dpl_WwKY7H8DYWmr8ABd39ZUXyPeg8o7`.
Os sete módulos têm artefatos READY da main anterior `2c875d624a3ffb3086f82580a8daf4cf2785fda3`; o diff até a main atual contém somente testes/controlador, conferido pela guarda de reuso. Código, versão e configuração funcional dos módulos permaneceram iguais.

A primeira Gestão candidata foi bloqueada por um teste que não isolava as flags de roteamento Mobile. O teste foi corrigido e reproduzido com as flags do candidato. A nova Gestão passou: 3.770 testes, 3.764 aprovados, seis ignorados previstos e nenhuma falha; tipagem e compilação completas aprovadas. Os sete builds dos módulos foram reaproveitados.

## Sessão e permissões

Login Google confirmado no preview. O Supabase recebeu, mediante autorização específica, um único retorno temporário. Após os testes ele foi removido: os 11 endereços anteriores e a Site URL original foram preservados, inclusive os protocolos dos aplicativos nativos.
Gestor Master foi validado no perfil AVALTALAB e Administrador no perfil TRIDIUM COSMETICOS. A disponibilidade dos módulos respeitou cada perfil (um e oito instalados, respectivamente). Nenhum usuário, permissão, conexão OAuth ou credencial de integração foi alterado.

| Módulo | Conferência autenticada |
| --- | --- |
| Projetos | Dois projetos existentes preservados; busca; criação de um projeto identificado como teste; edição de status/prioridade; gravação e releitura após recarregar; retorno à Gestão. O registro temporário foi arquivado de forma reversível, mantendo dois projetos ativos originais. |
| CRM | Quadros e contato existentes carregados como Administrador; cadastro de CRM aberto e cancelado; navegação preservada, sem alterar clientes. |
| Custos e Precificação | 333 itens existentes carregados; simulação de base 100 + frete 10, margem 30%, resultado 157,14. Simulação reiniciada sem salvar cenário ou alterar preços de produtos. |
| Operações de Campo | Administração, visão geral, resultados e controles de colaboradores carregados com o papel Administrador; sem baixas, cobranças ou alterações de colaboradores. |
| Ponto | Administração em iframe do projeto próprio; sete ativos e um inativo; conformidade e configuração facial consultadas, sem marcação, captura biométrica ou alteração trabalhista. |
| Importador | CSV integralmente fictício autorizado: uma linha, R$ 1,00, data 13/12/2026. Leitura, prévia e retomada do rascunho aprovadas no projeto separado. Rascunho descartado; nenhum lançamento criado. |
| Gestão Mobile | Sessão reaproveitada; perfis Master e Administrador carregados em largura 390 px; conteúdo AvantaVendas abriu sem novo login/erros visíveis; retorno a `/mobile` confirmado. Viewport restaurado. |

Verificações HTTP: 28 diretas dos módulos e 36 pelo preview conjunto, incluindo recursos próprios, recusa de APIs sem sessão e URLs com User-Agents iOS/Android. Sem teste em aparelhos físicos ou novo binário de loja. Não foram executados pagamentos, emissão fiscal/REP-P, biometria ou alterações de funcionários. Perfil operacional restrito não estava disponível na sessão; a matriz adicional foi coberta pelos testes automatizados.

## Fronteiras e consumidores

Telas, recursos e APIs próprias são compilados pelos projetos de Custos, Projetos, CRM, Gestão Mobile, Ponto, Campo e Importador. A Gestão candidata exclui esses pontos de entrada do seu build. Os arquivos continuam sendo fontes dos pacotes no mesmo repositório.
As URLs consumidas pelos aplicativos e pela Gestão continuam na origem de entrada, com encaminhamento para o proprietário de cada módulo. Autenticação, permissões, configurações e OAuth compartilhados permanecem no núcleo; helpers com consumidores centrais não foram removidos.
As credenciais necessárias foram reutilizadas, preservando os originais. A configuração protegida do Ponto foi transferida criptografada; envelope e chave efêmera foram removidos. Nenhum valor privado integra este relatório.

## Troca preparada e reversão

A entrada oficial `npm run publicar:vercel -- --promover-lote-validado --diretorio PACOTE_MAIN --aceite ACEITE_JSON` faz somente conferências e planejamento. `--executar` exige autorização pública registrada, aceite dos sete módulos, evidências íntegras, main exata, identidade, fila, base e oito artefatos READY.
A execução promove os mesmos sete artefatos, confere seus domínios, usa um alias temporário da Gestão para testar o roteamento canônico, adiciona somente sete sinalizadores de roteamento e promove a Gestão por último. Confere novamente os oito domínios e as rotas públicas. **Nenhum novo build é previsto.**
`--reverter` exige autorização de reversão, artefato anterior READY e domínios ainda ocupados por esta entrega. Restaura a Gestão anterior, remove os sinalizadores criados pelo fluxo e restaura apenas aliases/registros que não foram alterados por outro trabalho. Nenhuma migração de banco integra o lote.
Após confirmação pública, o controlador atualiza as oito bases de publicação, encerra `ativacaoConjunta` e registra os sete módulos ativos. Isso impede que uma alteração posterior de apenas Custos, por exemplo, force nova publicação da Gestão.

Pendências: autorização da troca pública; execução e conferência pública; retirada dos acessos de automação criados exclusivamente para esta validação e das cópias temporárias/aliases, preservando todos os acessos originais. O preview continua disponível enquanto aguarda decisão; nenhum domínio público foi movido.
