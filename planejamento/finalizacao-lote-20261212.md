# Finalização do lote — 3.4.0.136

Estado: testes em andamento; nenhum encaminhamento público alterado.

## Escopo preservado

Fonte isolada: branch `codex/finalizar-lote-20261212`, sobre a main oficial
`1893eb573343382a348ee946f6d439fe8aad57b0` e as preparações 132 a 135. Reconciliada em seguida com a main
`2a16fb91e5e00307243832c0a00f0e247a7ea45e`, incluindo os dois commits
de AvantaPreços publicados pelo outro chat.
O checkout canônico e os dois checkouts de ajustes paralelos foram preservados.
Nenhuma migração, alteração de chave original, reconexão OAuth ou envio nativo.

Incluídos os ajustes recentes de rolagem Mobile (origem e93a3f9) e seis arquivos
de edição da descrição por canal do AvantaPreços. Corrigido o roteamento de
serviços consumidos por Anúncios e AvantaPreços. Projetos de Ponto, Campo e
Importador foram criados sem deployment; publicador agora reconhece seus IDs,
pacotes próprios e guardas de primeira produção.

A compilação conjunta identificou a dependência `/avantavendas/gestao` →
`app/mobile/page.tsx`. A entrada passa a pertencer ao mesmo pacote Mobile,
preservando o caminho de troca do aplicativo. A Gestão a encaminha junto de
`/mobile`; teste de restauração inclui os dois caminhos.

## Configuração necessária para o Ponto

AWS facial e `REP_P_COFRE_CHAVE_BASE64` só estão disponíveis protegidos no
ambiente de produção da Gestão. Os certificados existentes continuam no cofre;
não podem ser substituídos, reencriptados ou movidos para completar a separação.
Não tentar extrair valores sensíveis da API de configuração da Vercel.

Proposta em decisão: um build técnico extra da Gestão, sem mudança de domínio,
para ampliar o mecanismo existente de envelope RSA/AES privado e transportar
somente as configurações necessárias ao projeto Ponto. Depois, builds dos
módulos e um único candidato integrado da Gestão. O build técnico não é a
ativação pública. A transferência precisa validar destino, prazo, whitelist,
criptografia, remoção do envelope e ausência de valores em logs/argv/Git.
Nenhuma transferência ou upload foi executado nesta finalização.

Não incluir credenciais AWS de billing, chaves administrativas OpenAI,
webhooks centrais ou outras configurações sem consumidor no pacote.
As chaves originais permanecem na Gestão; a reutilização autorizada não significa
remover suas origens nem expor configuração privada ao cliente.

## Referência autenticada

A sessão existente abriu o perfil Gestor Master AVALTALAB e Projetos exibiu
os dois projetos existentes. Resultado da produção 3.4.0.127, apenas como
referência; não equivale a validar o lote ou um preview. Nenhum projeto, tarefa,
lançamento, marcação trabalhista, cobrança ou registro de estoque foi criado.

## Aceite ainda obrigatório

1. Concluir configuração dos destinos e builds identificados pelo publicador.
2. Testar preview conjunto com sessão real, Gestor Master/Administrador,
   bloqueios dos demais papéis, concessões e isolamento de empresa.
3. Exercitar operações com dados isolados de teste; nenhuma cobrança real,
   emissão fiscal de produção ou marcação trabalhista real.
4. Conferir retorno/fechamento das pontes, recursos, APIs, service workers,
   recuperação de sessão e endereços iOS/Android. User-Agent não é aparelho.
5. Confirmar reversão e promover somente após aceite autenticado.
6. Retirar legados somente depois de comprovar ausência de consumidores.

O gate `gestaoPublicacaoConjuntaLiberada` continua falso. Projetos criados,
pacotes preparados e testes automatizados não significam produção ativada.
