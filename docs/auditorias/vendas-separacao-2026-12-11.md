# Vendas e Serviços — separação concluída

Entrega 3.4.0.113, 11/12/2026. PADRÃO AVANTA 1.25.1.

| Projeto | Deployment promovido | Fonte oficial |
|---|---|---|
| Vendas | `dpl_HN15SZ5WhNN84dv8VA4jo2Apeeok` | `522898def40180fbc42bbc30669c7ba516fa9751` |
| Gestão | `dpl_FMBur5PgQuHqv8eULSmuSQAN8sJg` | `f8e394c394b855b3c5819ed0d60078bcd94b84fc` |

Os commits seguintes entre essas fontes alteraram somente fixtures, changelog e base de publicação; nenhum arquivo da aplicação ou recurso estático mudou. Identidade Jeff <jefposan@hotmail.com>, remoto oficial e identificação Git visível conferidos no envio. Não houve troca/reset da branch do checkout compartilhado nem incorporação de suas alterações pendentes.

## Separado e compartilhado

Vendas compila `/vendas`, `/vendas/sistema`, 30 APIs de `/api/modulos/vendas` e seus próprios JS/CSS sob `/vendas-assets`. Inclui schemas fiscais e dependências necessárias. A Gestão encaminha os mesmos endereços e não compila nenhuma dessas 32 entradas. As fontes permanecem no repositório para manutenção e reversão.

Gestão conserva sessão, seleção do perfil, concessões, permissões, cadastro central, OAuth, callbacks e jobs compartilhados. As APIs de Vendas continuam autorizando no servidor por usuário, empresa e permissão. AvantaVendas mobile (`/api/vendas`) permanece separado desse escopo.

Reutilizadas três configurações Supabase e 29 fiscais no projeto Vendas. Nenhuma chave original foi alterada, removida ou exibida. Certificados, dados e conexões mantêm os repositórios existentes. Foram adicionadas somente as flags reversíveis `VENDAS_WEB_INDEPENDENTE=1` e `VENDAS_WEB_ORIGIN` à Gestão. O endpoint temporário de configuração foi retirado do build final. A exceção de proteção do alias de preview, autorizada expressamente, foi revogada após os testes.

## Validação

- Preview explicitamente classificado como preview: `dpl_8XjPBcjM1fW7M8WFMeGRJo8HXUPi`. Sessão real de Gestor Master do perfil Saldão Aline, sem novo login.
- Dados existentes: dois produtos, dois clientes, estoque, recebimentos, regras fiscais v2 e certificado reconhecido como disponível para produção.
- Matriz real carregada da Gestão: gestor 45, administrador 45, operador completo 35 e operador simples 10 permissões. Acesso negado e isolamento dos demais perfis também cobertos por testes automatizados; não houve login real como cada operador.
- Formulário de pedido e bloqueio de pedido sem cliente; reentrada confirmou ausência de registro persistido. Não houve cobrança, faturamento, baixa de estoque ou emissão fiscal real. Os ciclos de escrita, faturamento e permissões foram exercitados com fixtures/banco efêmero.
- Depois da promoção: abertura pelo menu, catálogo, busca de um produto, limpeza da busca e retorno ao Dashboard, mantendo a sessão. Verificação feita em aba própria, encerrada ao final, preservando a aba do usuário.
- Trinta APIs sem sessão: 20 respostas 401, duas 403 e oito 400 por entrada inválida; nenhum acesso a dados, 404 ou erro de servidor. As mesmas 30 respostas foram confirmadas pelo encaminhamento da Gestão.
- Página e CSS pelo encaminhamento: HTTP 200 e versão de Vendas 3.4.0.113. Scripts do iframe usam prefixo próprio.
- Suíte completa: 685 arquivos, 3.679 aprovados, zero falhas e seis ignorados já configurados. TypeScript, PADRÃO AVANTA e Ava aprovados.
- Teste dedicado confirma exclusão das 32 entradas, preservação das rotas centrais e restauração byte a byte mesmo se o comando de build falhar.

## Publicações futuras e reversão

A publicação de Vendas pela main com `--vendas --producao` envia somente seu pacote ao projeto `avanta-vendas-web`. Anúncios, AvantaPreços e PWA mantiveram seus deployments anteriores. A Gestão precisou de uma entrega preparatória para reutilização segura das configurações e preview com a sessão existente, e outra entrega promovida para ativar o encaminhamento, retirar as entradas redundantes e remover o endpoint temporário. Tentativas com falha não foram promovidas.

Para continuar os ajustes do outro chat, partir da main atual, integrar apenas esses ajustes e usar o destino Vendas. Manter os caminhos de fonte existentes. A flag já ativa na Gestão dispensa nova publicação dela quando a alteração pertence somente a Vendas.

Reversão: desligar `VENDAS_WEB_INDEPENDENTE` e republicar Gestão pela fila oficial a partir da main atual. O build volta a incluir as 32 entradas; dados e configurações originais estão preservados. Referências anteriores: Gestão `dpl_4QLLicFimpab7sx3U7j6uKN5hYxL` e Vendas `dpl_BRoVEW1UZRckcQM15rvezsxRTzuM`. Nenhum rollback foi executado em produção.

Inventário completo e resultados HTTP: [registro JSON](vendas-separacao-2026-12-11.json).
