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
para executar a extensão preparada do mecanismo existente de envelope RSA/AES privado e transportar
somente as configurações necessárias ao projeto Ponto. Depois, builds dos
módulos e um único candidato integrado da Gestão. O build técnico não é a
ativação pública. A transferência precisa validar destino, prazo, whitelist,
criptografia, remoção do envelope e ausência de valores em logs/argv/Git.
A extensão foi testada com valores fictícios: sete testes passaram, incluindo
isolamento de destino, expiração e exclusão de billing/OAuth/webhooks centrais.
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

## Resultados finais locais

- Suíte completa: 3.757 testes, 3.751 aprovados, seis ignorados, zero falhas.
- Após reconciliar a main: 43 testes direcionados aprovados, incluindo
  a permissão Editar preços e a proteção por canal do commit 2a16fb9.
- Transporte criptografado: sete testes aprovados com dados fictícios.
- Build central com todas as flags: compilação, TypeScript e geração aprovados.
  Das 195 entradas fonte pertencentes aos módulos, nenhuma aparece no manifesto
  central. As 148 entradas centrais preservam Gestão e APIs de permissões.
- Cinco fontes operacionais da cópia de build conferidas byte a byte após
  restauração, incluindo as páginas Mobile e sua entrada no AvantaVendas.
- Novo pacote Mobile: build e tipagem aprovados, com os dois caminhos públicos.
- HTTP local Mobile: 16/16 verificações aprovadas (páginas com User-Agents iOS e
  Android, quatro assets Next próprios, cinco recursos, recuperação relativa e
  API sem sessão recusada com 401). Não equivale a teste em aparelho.
- PADRÃO AVANTA 1.25.2 e revisão Ava 3.4.0.136 aprovados.

O escopo de builds passa a usar a main 2a16fb9 como base para não reenviar os
ajustes de AvantaPreços já integrados pelo outro chat. A ativação conjunta ainda
obriga os sete módulos pendentes e a Gestão; alterações exclusivas posteriores
seguem o projeto proprietário, sem fallback da Gestão.
