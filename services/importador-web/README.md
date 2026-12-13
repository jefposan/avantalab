> Estado em 3.4.0.136: projeto remoto `avanta-importador` criado e alvo `--importador` cadastrado no publicador oficial. Nenhum deployment deste projeto foi enviado; ativação e teste autenticado conjunto permanecem pendentes. Os resultados locais abaixo são evidências da preparação, não de operação em produção. Chaves originais preservadas.

# Importador de Despesas — preparação local 3.4.0.135

PADRAO-AVANTA 1.25.2. Projeto planejado `avanta-importador`, sem projeto remoto criado ou domínio reservado. Nenhum upload, build na Vercel, ativação, migração ou alteração de credenciais nesta entrega.

## Separação

Entradas próprias `/importador-despesas` e `/importador-despesas/incorporado`; APIs `/api/importador-despesas/analisar`, `/sugestoes` e `/confirmar`; modelo Excel `/modelos/modelo-importacao-despesas-avantalab.xlsx`. Recursos Next usam `/importador-assets`. Reutiliza a conferência oficial, análise de PDF, leitura de planilha, recibo e regras existentes de confirmação/idempotência.

A Gestão mantém o acionamento no financeiro, seleção de perfil/centro/período, autenticação, concessões e conexões. `IMPORTADOR_WEB_INDEPENDENTE=1` e `IMPORTADOR_WEB_ORIGIN` prepararão encaminhamentos e a troca da janela pelo hospedeiro remoto. Flags desligadas. O compilador retira somente as cinco entradas e o modelo, troca a importação do hospedeiro e restaura os bytes mesmo após falha. O indicador de rascunho foi extraído para um helper comum pequeno; conserva a chave `avanta:importador-despesas:inline:v1`.

A conferência incorporada continua recebendo arquivo, tipos atuais de despesa, centro e período pelo contrato original. O contexto só existe em um registro de memória da mesma origem, vinculado à empresa, instância e janela exatas. O arquivo não vai para URL, mensagem, Git, cache ou novo armazenamento. O registro é removido ao fechar/desmontar. O cliente autenticado do hospedeiro é reutilizado sem criar outro GoTrue. A tela reconfirma usuário, vínculo ativo, papel de escrita e concessão Financeiro antes de montar a conferência. As APIs, RLS e RPC mantêm sua autorização original.

Callbacks continuam sendo os oficiais: atualização do financeiro após recibo validado, indicador de rascunho, arquivo descartado, sessão expirada e confirmação de descarte na Gestão. A ponte não grava despesas, não simula recibo nem substitui a conferência humana. Arquivo removido após análise não fecha a revisão que já está em andamento. Planilha-modelo e indicador são consumidos também pelo núcleo e têm propriedade compartilhada no catálogo de publicação.

A tela avulsa preserva seus rascunhos e o próprio fluxo. Nenhum menu nativo, deep link ou binário foi alterado; o manifesto segue Web. Manter contratos de centros de custo, tipos do cadastro, período, quotas PDF, análise principal/fallback e conferência de total/estornos.

## Configuração e publicação futura

Pacote local: `node services/importador-web/package-build.mjs`. Comando previsto `node --test services/importador-web/*.test.mjs && next build --webpack`, Git automático desligado e TypeScript obrigatório. Projeto e alvo com ID conferido no publicador somente após autorização. O roteador bloqueia esse destino até o provisionamento, em vez de usar Gestão.

Provisionamento posterior deve reutilizar a configuração efetiva, mantendo originais: Supabase pública/servidor, flags comerciais e OpenAI servidor com opções dos modelos de importação. A API própria usa cliente do usuário; o proxy comum de liberação continua preservado e utiliza a configuração administrativa no servidor. Não retirar essa proteção para evitar configurar uma dependência, trocar chaves, expor secrets ao cliente ou reencriptar dados. Nenhum valor real foi lido ou copiado nesta preparação.

O novo fluxo de publicação é documentado em `planejamento/publicacao-por-modulo.md`. A orientação permanente foi acrescentada ao AGENTS.md sem substituir os ajustes paralelos. A proteção automática está no lote preparado e precisa ser integrada ao pipeline principal; a orientação para os agentes já está registrada. Publicar continua exigindo autorização.

## Aceite conjunto e reversão

Build e chamadas HTTP locais usam configuração fictícia; testes de RPC usam banco efêmero, sem executar migrações na produção. Nenhum PDF real, dado bancário, lançamento ou API OpenAI foi usado.

No preview conjunto: sessão existente; Gestor Master, Administrador e Operador Completo, com bloqueio de Operador Simples/inativo/sem Financeiro; perfis distintos; centros e período; arquivo PDF/CSV/XLSX de teste; categorias atuais; quotas; totais e estornos; retomar/salvar rascunho; descarte com confirmação; renovação/expiração de sessão; recibo, lote idempotente e atualização da Gestão; falha de confirmação sem falso sucesso; fechamento e reabertura. Não criar despesas reais para testar.

Reversão: desligar a flag e republicar a Gestão pelo lote autorizado. Fontes legadas continuam preservadas até validar a transição e seus consumidores. Remover somente redundâncias comprovadas, depois do aceite.

### Resultado local registrado

Build isolado Next/TypeScript e tipagem integrada aprovados. Passaram 81 testes automatizados, incluindo confirmação/RPC em banco efêmero, centros, recibo, duplicidade, rascunho, ponte de sessão, retirada/restauração e roteamento automático com Git real em fixtures. O teste combinado de Mobile/Ponto/Campo inclui agora também o Importador e restaura ambos os adaptadores da Gestão após falha. Oito verificações HTTP locais cobrem as duas telas, CSS/JS próprios, modelo Excel preservado byte a byte e três APIs recusando sessão ausente. PADRÃO AVANTA 1.25.2 e Ava 3.4.0.135 aprovados. Nenhum resultado equivale ao aceite autenticado ou à análise de documentos reais. Registro detalhado em `validacao-local-3.4.0.135.json`.
