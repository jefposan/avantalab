> Atualização: migração e reconciliação autorizadas e concluídas. Veja [registro de execução](migracao-saldao-execucao-2026-12-03.md). As instruções abaixo preservam o plano original; não reaplicar a migração já registrada. Somente a publicação permanece pendente.

# Integração para publicação — 3.3.0.51

Estado: pacote 3.3.0.51 integrado sobre a main oficial e validado para a próxima publicação. Integração Git autorizada; publicação e aplicação de banco não executadas nesta etapa.

## Base e preservação

- Base oficial consultada na rede: `9016708f3077c525510517e135ac1dc4e1b7710f`, versão 3.3.0.50.
- Produção confirmada pelo domínio oficial: `dpl_BfCiKRqJNDmEigdn2aFZyVEhfKMJ`, READY, mesma identificação Git. Fila livre em 03/12/2026; a conferência deve ser repetida antes do envio.
- Integra somente Caixa aberta e vínculo/sincronização Saldão sobre essa main. Preserva os PDFs, Recebimentos, vitrine, CRM e comportamento de posts da entrega 3.3.0.50. Não reaplica os antigos commits de posts/layout sobre essa entrega.
- Conflitos resolvidos conservando as orientações e os testes mais recentes da main; os testes de layout não foram substituídos pelas expectativas antigas da candidata.
- Checkout canônico `/Users/JEFF/avantalab` mantido na sua branch e com seu trabalho em andamento. Somente o clone isolado é usado para integração/build.
- `vercel.json` da main desabilita deployment Git; não há workflow GitHub versionado de publicação. Integrar Git não autoriza executar deploy.

## Banco preparado, não aplicado

- `avanta-entrega.json` declara a única migração nova e seu SHA-256. Nenhuma fonte de `supabase/historico-sem-registro` foi movida ou reexecutada.
- `supabase/operations/marketplace_saldao_preflight.sql` contém a conferência administrativa somente de leitura, incluindo os contratos das funções que a migração amplia, pré-requisitos, Realtime, vínculos antigos e fila.
- O ensaio SQL local usa PostgreSQL/WASM e valida baixa local/ML, duas contas Saldão, Online separado, reservas/cancelamentos, imutabilidade e RLS. Não substitui a conferência dos dados reais.
- Na próxima etapa autorizada, executar o preflight remoto; qualquer contrato/pré-requisito incompatível impede aplicar. Revisar vínculos Caixa aberta anteriores antes de liberar o novo fluxo.
- Aplicar somente a migração declarada antes de ativar o código que lê a coluna nova. Guardar backup/estado e resultado; não apagar vínculos/eventos para desfazer uma implantação.
- Conferir worker e agendador existentes; não recriar/desativar job ativo indiscriminadamente. O script de agendamento do repositório configura desativado. Ativação pendente, quando necessária, só após confirmar a rota publicada e suas credenciais, sem expor tokens.

## Futura publicação — não executar nesta etapa

1. Confirmar autorização, main exata na rede, origem oficial e autoria; repetir conferência de produção/fila pelo pipeline.
2. Confirmar preflight/banco/reconciliação e manifesto atualizado caso a produção tenha mudado.
3. Usar pacote isolado na branch main, com HEAD igual à main remota e snapshot limpo.
4. Usar exclusivamente `npm run publicar:vercel -- --diretorio PACOTE --producao`. Sem bypass de fila, testes, base ou tipagem; sem `--prebuilt`/`--force`.
5. Avisar envio/em build; só confirmar publicado após READY e domínio. Conferir readback real ML, pausa em zero, baixa local e atualização no AvantaPreços em dois clientes; nunca criar venda/anúncio de teste real sem escopo autorizado.

## Validação da integração

- Suíte completa: **3.456 aprovados, zero falhas, seis ignorados intencionalmente** (3.462 casos em 643 arquivos).
- Todos os validadores do comando de build passaram, incluindo PADRÃO AVANTA 1.25.0, Ava 3.3.0.51 e revisão nativa av218.
- Next.js 16.2.6/webpack: compilação, TypeScript, coleta e **252 páginas** concluídos; etapa final com saída 0.
- O primeiro comando completo encontrou DNS restrito para a fonte Google. A etapa Next foi repetida com rede; a coleta exigiu um placeholder sem acesso para a variável de servidor usada no carregamento de rotas preexistentes. Não foram copiadas credenciais privadas. Os testes completos não foram saltados nem repetidos por esse ajuste ambiental.
- Preflight SQL e infraestrutura: **56 testes aprovados**, zero falhas; executados em PostgreSQL/WASM local, incluindo comprovação de somente leitura.
- Identificação, configuração remota registrada, base, fila consultada e SHA-256 da migração passaram pelos mesmos verificadores do pipeline, sem invocar envio.
- Confere-se novamente o SHA da main na rede antes da integração; o push é normal, sem force. O pacote permanece sem credenciais versionadas e o checkout canônico não é sincronizado/resetado.

 Nenhum segredo de serviço foi copiado para o pacote; a compilação local usa configuração pública Supabase e um placeholder sem acesso para inicializar módulos que exigem uma variável de servidor, em arquivo ignorado. A futura Vercel usa as variáveis já configuradas no projeto.
