# Separações ativadas — 3.4.0.139

Ativação conjunta expressamente autorizada e confirmada nos oito domínios da Gestão. PADRÃO AVANTA 1.25.2.

## Artefatos efetivamente publicados

| Projeto | Deployment | SHA de origem |
|---|---|---|
| ponto | `dpl_97HR5UCQYi3vqY9VwGj99sfEcbPs` | `2c875d624a3ffb3086f82580a8daf4cf2785fda3` |
| campo | `dpl_29fqqgaSeDGYwcULF7cuHJN4apmB` | `2c875d624a3ffb3086f82580a8daf4cf2785fda3` |
| gestao_mobile | `dpl_56GxPV88VSWXoKYHiPwRfNymCoXa` | `2c875d624a3ffb3086f82580a8daf4cf2785fda3` |
| importador | `dpl_GWJuMavwGVcLVCrVZpfF7JcwXawZ` | `2c875d624a3ffb3086f82580a8daf4cf2785fda3` |
| custos | `dpl_HMH6Gw65pUcWY8pkAYQvCw5ovPo9` | `2c875d624a3ffb3086f82580a8daf4cf2785fda3` |
| projetos | `dpl_9N6JZFFCv2R6iSiq6ZjaMWJYFwVt` | `2c875d624a3ffb3086f82580a8daf4cf2785fda3` |
| crm | `dpl_DK269fB1gEnUCSqN23XLuRXFiMhQ` | `2c875d624a3ffb3086f82580a8daf4cf2785fda3` |
| gestao | `dpl_7xxZ3F6d3kvXWpN9ZB7e6KPsEa8C` | `e1275eb76d7505f1078c888379168a705667a996` |

CRM atende pelo domínio confirmado `avanta-crm-one.vercel.app`. Sete builds de módulo foram reutilizados; uma correção do endereço exigiu build adicional somente da Gestão. Os oito domínios dos clientes foram promovidos juntos após as verificações canônicas.

## Separação e partes compartilhadas

Telas, recursos estáticos e APIs próprias executam nos projetos dos módulos. A compilação da Gestão retira as entradas atendidas pelos projetos independentes e mantém os hospedeiros/encaminhamentos. As fontes permanecem no mesmo repositório para os builds dos módulos. Não foram removidos consumidores compartilhados.

Gestão mantém entrada pelo menu, autenticação, permissões, perfis, conexões OAuth e serviços compartilhados. Dados e cofres existentes são reutilizados. Nenhuma chave original foi removida, movida ou rotacionada. Não houve SQL nesta entrega.

## Validação

- Build remoto corretivo: 3.770 testes, 3.764 aprovados, seis ignorados, nenhuma falha; compilação e TypeScript aprovados.
- 36 verificações do candidato corrigido e 22 verificações canônicas antes/depois da troca: páginas, assets e URLs para clientes iOS/Android. APIs anônimas recusadas.
- Sessões reais Master/Administrador no preview: Projetos criou, alterou, recarregou e arquivou apenas projeto temporário; CRM leu quadros/contato; Custos simulou cálculo sem salvar; Campo/Ponto abriram dados e controles de administração; Mobile reutilizou sessão e exibiu conteúdo.
- Importador leu CSV fictício de uma linha, retomou rascunho e descartou somente esse rascunho. Nenhuma despesa lançada e nenhuma cobrança real.
- Após promoção: login Google na Gestão pública; Administrador navegou CRM → Custos → Projetos → Campo → Ponto, com dados existentes e sem reconectar serviços.
- Infraestrutura: 125 testes aprovados após correções de retomada/domínio; contrato isolado do CRM aprovado. PADRÃO AVANTA/Ava aprovados.
- Limpeza: três acessos de automação criados para teste revogados; sete cópias temporárias de variáveis e três aliases de validação removidos. Quatro acessos originais reutilizados foram preservados; retorno Google temporário já removido.

Não houve teste em aparelhos físicos ou upload às lojas. URLs e User-Agents foram verificados; isso não equivale a validar binários iOS/Android. Perfil operacional restrito não estava disponível para sessão real; matriz adicional foi coberta por testes automatizados. Não foram feitas marcações, biometria ou emissão fiscal/REP-P.

## Próximas entregas e reversão

Publicador oficial decide os projetos afetados pelos arquivos, com bases individuais atualizadas e ativaçãoConjunta desligada. Git automático da Vercel permanece desabilitado. Uma alteração própria em Custos, por exemplo, planeja somente Custos; arquivos compartilhados podem exigir mais projetos.

Reversão da Gestão preservada no artefato READY `dpl_WwKY7H8DYWmr8ABd39ZUXyPeg8o7`. O registro original dos oito domínios foi mantido durante retomadas. O estado anterior do alias canônico real do CRM não havia sido capturado; reversão preserva esse alias e restaura a Gestão anterior, sem inventar seu estado prévio.

O SHA dos artefatos publicados é distinto do commit posterior de registros/controle. Alinhamento do default CRM corresponde ao CRM_WEB_ORIGIN efetivo do build publicado; não representa nova publicação. Evidências detalhadas e ledger ficam em output/preparacoes-modulos-20261212/finalizacao-3.4.0.139 e no worktree da ativação.
