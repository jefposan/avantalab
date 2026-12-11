# Vendas e serviços independente

PADRÃO AVANTA 1.25.1. Projeto `avanta-vendas-web`, mesmo repositório e mesmos serviços de domínio.

**Separação concluída e validada em produção: 3.4.0.113, em 11/12/2026.** Ver o [registro da entrega](../../docs/auditorias/vendas-separacao-2026-12-11.md).

O pacote inclui `/vendas`, `/vendas/sistema` e as 30 APIs de `/api/modulos/vendas`, além de schemas NF-e, estilos, componentes e bibliotecas necessários. Não inclui páginas ou APIs de Anúncios, AvantaPreços, Saldão, AvantaVendas, autenticação ou OAuth. Arquivos compartilhados do design e recursos públicos são reutilizados; JS/CSS compilados usam `/vendas-assets`.

Gestão mantém sessão, vínculo, concessões, permissões, cadastro central e conexões. APIs próprias continuam revalidando usuário, perfil, módulo ativo e permissão no servidor. Os serviços centrais usados no preview são encaminhados somente a `https://avantalab.com.br`, sem expor segredos ao navegador. A leitura do cadastro empresarial reutiliza o handler original como implementação interna, sem publicar a API central no pacote.

`node services/vendas-web/package-build.mjs` prepara o pacote. `npm run publicar:vercel -- --diretorio COPIA --vendas` envia preview; `--producao` exige main oficial exata, identidade legítima, fila livre e base correta. Gatilhos Git permanecem desligados.

## Transição

1. Conferir main oficial e diferenças do outro chat antes de integrar. Não editar as telas durante a separação.
2. Reutilizar as configurações de Supabase e fiscal existentes. As credenciais sensíveis protegidas pela Vercel não são legíveis pela API; realizar a reutilização servidor-servidor a partir do ambiente original da Gestão, sem retirar ou alterar nada. Não gerar novos certificados nem trocar senhas para contornar isso.
3. Validar preview com sessão real: gestor, administrador, operador completo, operador simples e concessões negadas; dados existentes, clientes, fornecedores, pedido de teste, estoque, recebimentos e documentos. Não emitir nota ou fazer cobrança real para teste. Testes automatizados usam banco efêmero/fixtures.
4. Somente depois habilitar `VENDAS_WEB_INDEPENDENTE=1` na Gestão, com `VENDAS_WEB_ORIGIN` no domínio independente. É necessária uma publicação da Gestão para instalar os encaminhamentos e retirar do build as entradas próprias de Vendas. A flag desligada preserva as rotas atuais.
5. Confirmar as rotas e a navegação autenticada após a troca. Nas publicações seguintes usar somente o projeto Vendas. A remoção de entradas do build não apaga fontes compartilhadas, jobs fiscais ou consumidores pendentes.

Reversão: desligar a flag e publicar a Gestão pela fila oficial; as entradas legadas são restauradas no build. Manter o deployment anterior de cada projeto e preservar dados, certificados e histórico.

## Histórico inicial

Base: main `ed956baf7d6b3a21dc5f773af2413926769fabaa`, versão 3.4.0.111. Código candidato 3.4.0.112. Flag de produção não habilitada. Configurações fiscais e validação autenticada são requisitos pendentes; preview parcial não significa separação concluída.

## Reutilização temporária de configurações

Autorização do responsável em 11/12/2026: mesmo modelo dos módulos existentes, reutilizando as configurações necessárias e preservando os originais. A operação temporária `/api/cron/vendas-reutilizar-configuracao` só funciona no projeto da Gestão em produção e antes de 14/12/2026, com autenticação administrativa de serviço. Reutiliza a autorização de controle já existente no servidor, verifica o projeto de destino fixo e envia apenas a lista fiscal permitida diretamente à API Vercel, com valores sensíveis. Não devolve valores, não grava tokens, não altera variáveis na origem e não permite indicar outro destino. Foi removida do build final 3.4.0.113 após confirmar a reutilização. Não é agendada.

Foram realizadas duas publicações promovidas da Gestão: a preparatória permite essa reutilização sem exportar as chaves; a segunda, somente após validar o preview, remove a operação temporária e liga as rotas independentes.

O acesso `/validacao/vendas?empresaId=...` usa a sessão existente da Gestão, exige gestor/administrador e módulo ativo, e seleciona o preview por cookie temporário de roteamento. O cookie não concede acesso a dados: as APIs próprias reconfirmam a sessão e as permissões. A rota com `modo=sair` encerra a seleção. Usuários sem esse cookie continuam no módulo vigente.

O destino de preview é sempre explícito no CLI (`--environment preview`), e a identificação rejeita um retorno marcado como produção. O primeiro deploy do projeto vazio foi classificado automaticamente como produção pela Vercel, sem encaminhamento da Gestão; esse snapshot é preservado como base técnica e não constitui a transição dos usuários. A validação autenticada aponta apenas ao alias `avanta-vendas-validacao.vercel.app`, reservado a candidatos em preview, sem alterar o domínio de produção.

O empacotamento adapta somente as duas navegações externas de `VendasIntegrado`: fora do iframe, retorno/troca entre projetos usa navegação completa conforme Next multi-zones; dentro da Gestão continua a ponte existente. A fonte da tela permanece no mesmo caminho para os ajustes do outro chat.

## Transição 3.4.0.113

Preview explícito `dpl_8XjPBcjM1fW7M8WFMeGRJo8HXUPi` validado com sessão real de Gestor Master no perfil Saldão Aline. Catálogo, clientes, estoque, recebimentos, certificado, regras e matriz de quatro perfis carregados; retorno à Gestão preservou a sessão. Outros perfis e operações financeiras foram verificados por testes automatizados, sem impersonar usuários nem emitir documentos reais. 29 configurações fiscais e três de Supabase reutilizadas, originais preservadas. Endpoint temporário removido da entrega final. Com a flag ativa, o cookie antigo não seleciona o preview. A exceção temporária de proteção no alias de validação, expressamente autorizada, deve ser revogada após a troca.

A produção final da Gestão é `dpl_FMBur5PgQuHqv8eULSmuSQAN8sJg`, com a flag ativa e nenhuma das 32 entradas no seu build. Vendas é `dpl_HN15SZ5WhNN84dv8VA4jo2Apeeok`. A exceção temporária do alias foi revogada. As próximas entregas de Vendas devem partir da main atual e usar `--vendas --producao`, sem republicar Gestão por alterações internas do módulo.
