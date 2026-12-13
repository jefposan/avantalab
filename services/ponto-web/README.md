> Estado em 3.4.0.136: projeto remoto `avanta-ponto` criado e alvo `--ponto` cadastrado no publicador oficial. Nenhum deployment deste projeto foi enviado; ativação e teste autenticado conjunto permanecem pendentes. Os resultados locais abaixo são evidências da preparação, não de operação em produção. Chaves originais preservadas.

# Controle de Ponto — preparação local 3.4.0.133

PADRAO-AVANTA 1.25.2. Projeto planejado: `avanta-ponto`. Nenhum projeto remoto foi criado, nem houve upload, build na Vercel ou ativação. A origem planejada não representa um domínio já publicado ou reservado.

## Fronteira preparada

Três telas: `/ponto` (funcionário), `/ponto/administracao` (administração autenticada) e `/recebimentos/colaborador/ponto` (marcação com a identidade de Campo). Dez recursos próprios: três arquivos PWA e sete imagens/ícones. Dezessete APIs: as rotas em `app/api/ponto`, incluindo reconhecimento facial, comprovantes e documentos REP-P, e criar/atualizar/excluir funcionário e redefinir sua senha. Recursos Next usam `/ponto-assets`.

A administração reutiliza `PontoAdminModal`, sem recriar seu visual. O controlador próprio preserva o bloco operacional da main oficial consultada (`1893eb5`). A cópia legada da Gestão permanece como reversão até o aceite. Um teste compara esse bloco com a fonte original para exigir revisão caso o outro chat altere contratos durante o lote. Após a validação conjunta, retirar apenas o código legado sem consumidores. Não considerar esta preservação temporária como autorização para manter duas implementações divergentes.

A Gestão mantém menu, seleção do perfil, autenticação, concessões, instalações, preferências, resumo diário da Dashboard e administração central das conexões. Sua tela administrativa poderá usar uma moldura de mesma origem para `/ponto/administracao`. A ponte aceita apenas pronto/fechar, com origem, janela, empresa e identificador da instância conferidos; não envia tokens, senhas ou funções financeiras. O destino consulta a sessão existente, exige Gestor Master ou Administrador no serviço central e reconfirma o vínculo ativo. Ao fechar, o hospedeiro recarrega os resumos e listas por leitura. Erro ou espera prolongada oferece retorno/tentativa; sessão encerrada ou identidade trocada retira a área administrativa.

Os consumidores preservam os endereços públicos. No futuro, tanto a chamada pela Gestão quanto a entrada Campo e a marcação independente serão encaminhadas ao mesmo projeto. Sessão específica do funcionário e sessão de Campo conservam seus namespaces atuais. `mobile-supabase.js` continua compartilhado e não é retirado do núcleo por esta separação. Ícones institucionais, aparência e componentes oficiais continuam compartilhados por fonte. Administração REP-P central (`/api/admin-rep-p-*`), cron, conexões e cobrança geral permanecem na Gestão. O menu e a funcionalidade de pontos de restauração são outros recursos e não pertencem ao Controle de Ponto.

## Ativação futura e configuração

Flag privada `PONTO_WEB_INDEPENDENTE=1`; origem privada `PONTO_WEB_ORIGIN`. Nenhuma das duas foi ativada/configurada remotamente. O compilador retira as vinte entradas e dez recursos próprios e substitui apenas a importação da tela administrativa pela ponte. Restaura bytes e importações em sucesso/falha. Uma mudança inesperada no contrato do hospedeiro bloqueia a compilação, em vez de deixar a tela antiga silenciosamente no pacote. Com a flag desligada, a Gestão continua atendendo os mesmos consumidores.

O empacotador `node services/ponto-web/package-build.mjs` gera pacote isolado sem `.env`, certificados ou vínculo Vercel. O comando previsto é `node --test services/ponto-web/*.test.mjs && next build --webpack`, com Git automático desligado e TypeScript obrigatório. O alvo `--ponto` foi cadastrado nesta etapa autorizada, com ID e guarda de primeira produção; ainda depende da configuração segura e validação conjunta. Não usar CLI direta para contornar isso.

Nenhuma credencial foi lida, copiada, movida ou alterada nesta preparação. O provisionamento remoto posterior precisa revisar e reutilizar a configuração necessária existente, mantendo os originais: Supabase (públicas e acesso administrativo no servidor), flags comerciais públicas, Cognito público, região/bucket e acesso AWS facial, Asaas servidor e modo/cofre/certificado REP-P conforme a configuração efetiva. Não criar chaves novas, trocar cofre ou reencriptar certificados por causa da separação. Não enviar credenciais privadas ao cliente, Git, pacote estático ou documentação. Configuração ausente precisa continuar recusando a operação; nunca afrouxar assinatura, autorização ou validação facial para fazer o preview passar.

## Validação e reversão

Build local com configuração fictícia, sem acesso a banco, AWS, Asaas ou certificados reais. Testes do Ponto e de Campo, fronteira do pacote, restauração da Gestão e ponte por perfil. Isto não equivale a validação autenticada, prova de vida, geolocalização em aparelho ou validação de assinatura digital.

No único preview integrado autorizado, conferir: Gestor Master/Administrador e bloqueio de Operadores/funcionários; concessão sem Dashboard; instalação/assinatura; cadastro, edição e desativação de funcionário com dados de teste; CPF e senha; sessão de Campo e empresa divergente; local/raio e marcações sem duplicação; facial habilitado/desabilitado/indisponível; confirmação de cobrança sem cobrança real; relatórios, auditoria, AFD, manual, espelho e comprovante com modo de emissão preservado; fechar/reabrir na Dashboard; PWA, push, iOS e Android. Nenhuma marcação trabalhista real deve ser criada apenas para testar.

Reversão: desligar a flag e publicar a Gestão pelo lote autorizado; os arquivos originais continuam preservados. Nenhuma migração ou exclusão de dados faz parte desta entrega. Toda configuração e validação remota continua pendente de autorização expressa para envio.

### Resultado local registrado

Build Next/TypeScript aprovado para as vinte entradas próprias; tipagem integrada aprovada após `next typegen`, sem exigir build da Gestão. Passaram 25 testes do Ponto/pacote/ponte/compilador/Dashboard e 32 testes simulados do pipeline. As 35 verificações HTTP locais cobrem telas, dez recursos preservados byte a byte, CSS/JS próprios, 17 endpoints com requisições sem sessão ou inválidas e User-Agents iOS/Android. Estes User-Agents não são testes em aparelhos. PADRÃO AVANTA 1.25.2 e revisão Ava 3.4.0.133 aprovados. Nenhum serviço externo de negócio foi acionado. Registro detalhado em `validacao-local-3.4.0.133.json`.
