> Estado em 3.4.0.136: projeto remoto `avanta-campo` criado e alvo `--campo` cadastrado no publicador oficial. Nenhum deployment deste projeto foi enviado; ativação e teste autenticado conjunto permanecem pendentes. Os resultados locais abaixo são evidências da preparação, não de operação em produção. Chaves originais preservadas.

# Operações de Campo — preparação local 3.4.0.134

PADRAO-AVANTA 1.25.2. Projeto planejado: `avanta-campo`; domínio planejado não implica reserva ou publicação. Nenhum projeto remoto criado, upload, build na Vercel ou ativação. Preparação acumulada no lote, preservando o checkout canônico e seus ajustes paralelos.

## Fronteira

Três entradas: `/recebimentos` (administração), `/recebimentos/colaborador` (PWA do colaborador) e `/recebimentos/admin-incorporado` (área administrativa dos apps). Dezesseis APIs em `app/api/recebimentos`, incluindo colaboradores, recebimentos, serviços, agendamentos, comprovantes e voz. Seis recursos próprios: manifest, service worker e quatro imagens/ícones. Recursos Next usam `/campo-assets`.

`/recebimentos/colaborador/ponto` e `/api/ponto/*` pertencem ao Ponto. Seus contratos e URLs permanecem: Campo os chama pela origem pública original. Administração central de identidade, concessões, instalação, cobrança comercial, OAuth e conexões permanece na Gestão. Os componentes de aparência e o controlador oficial de voz em `/recursos/padrao-avanta/` continuam compartilhados, sem cópia local do controlador.

A aparência, repositório, IndexedDB/offline, comprovantes, assinatura do atendimento, avaliação e interpretação de voz existentes são preservados. O pacote mantém os bytes das APIs, do PWA e da lógica de dados/voz. Links de retorno e seleção entre zonas usam navegação completa apenas no pacote independente; não refazer login, cadastros ou conexões por causa da separação.

## Apps iOS e Android

A ponte antiga permanece intacta como reversão. Com a flag Campo ligada no build, uma ponte remota atende os mesmos eventos `avantalab:open-operacoes-nativo` e `avantalab:close-native-modules`. Mantém cabeçalho, retorno, foco, `inert`, safe areas e controle de sessão do hospedeiro. A moldura relativa reconfirma empresa, papel administrativo e direito de gerenciamento no serviço central. Mensagens transportam apenas pronto/fechar, empresa e instância, com origem e janela verificadas; nenhum token, senha, função financeira ou resultado de voz é enviado por mensagens ou URL.

O pacote Campo adapta apenas seu cliente Supabase para reutilizar o proprietário de sessão exposto pela Gestão Mobile quando o pai é `/mobile`, a origem coincide e a filha é `/recebimentos/admin-incorporado`. A seleção real do cliente é testada sem criar uma segunda instância GoTrue. Fora desse caso, mantém o cliente normal. O PWA do colaborador preserva sua sessão própria `avantalab-recebimentos-colaborador-auth`; não herda a sessão administrativa. Troca de identidade ou logout retira o conteúdo administrativo.

Nenhum binário Capacitor, plugin ou permissão nativa foi alterado. Conferir em aparelhos a moldura, teclado, geolocalização, microfone/câmera quando aplicáveis, download/compartilhamento de comprovante e retorno. User-Agent e contratos locais não equivalem a testes em dispositivos.

## Preparação de build e ativação futura

Flag privada `CAMPO_WEB_INDEPENDENTE=1` e origem privada `CAMPO_WEB_ORIGIN`, ambas sem ativação remota. O compilador central retira apenas as dezenove entradas e seis recursos próprios; preserva o Ponto e os auxiliares usados por outros módulos. Se Mobile ainda estiver no núcleo, prepara a substituição da ponte no próprio build, com restauração dos bytes em sucesso/falha. Se Mobile já estiver separado, sua página não é alterada pelo compilador do núcleo: o empacotador de Gestão Mobile faz a substituição ao receber a mesma flag. Incluir a flag no futuro build de **Gestão e Gestão Mobile** e refazer o candidato Mobile antes do aceite conjunto.

Um teste combinado de Mobile, Ponto e Campo revelou e corrigiu repetição de caminhos na lista candidata do compilador. A lista agora é única antes da retirada; a entrada Ponto dentro de Campo só é movida uma vez. O teste comprova a ausência de entradas duplicadas e a restauração dos três hospedeiros após falha.

`node services/campo-web/package-build.mjs` gera pacote sem `.env`, chaves ou vínculo Vercel. Comando previsto: `node --test services/campo-web/*.test.mjs && next build --webpack`, com Git automático desligado e tipagem obrigatória. Não há alvo `--campo` no publicador até que a criação do projeto e seu ID sejam autorizados. Não contornar o publicador com upload direto.

Nenhuma credencial foi lida, copiada ou alterada nesta preparação. O provisionamento posterior precisa reutilizar somente as configurações necessárias, preservando os originais: Supabase públicas e servidor, flags comerciais públicas, OpenAI servidor e opções de modelos de transcrição/interpretação. Não criar chaves novas nem expor service role ou chave OpenAI ao cliente, mensagens, Git, pacote estático ou documentação. Permissões de voz, modo, empresa, cliente e operação continuam validados no servidor; desabilitar a voz continua retirando o acionador.

## Validação conjunta e reversão

Build e servidor local usam valores fictícios, sem banco, OpenAI, pagamentos ou dados reais. Os testes sem sessão recusam as APIs, mas não substituem aceite autenticado. Antes da ativação conjunta: reconciliação com a main oficial e os ajustes do outro chat; configuração de todos os projetos; direitos por perfil/empresa, plano e concessões; colaborador com combinações recebimentos/serviços/agendamentos/Ponto/voz; dados existentes; criação e edição somente em dados de teste; comprovantes; conectividade ruim, fila offline, repetição idempotente e reconexão; assinatura/avaliação; voz ambígua, cancelamento e confirmação humana; Ponto e retorno; iOS/Android e PWA. Não registrar recebimentos ou serviços reais apenas para testar.

Reversão: desligar a flag Campo nos hospedeiros e publicar o lote autorizado. Mantidas as fontes antigas, dados, chaves, namespaces e URLs. Remover rotas/código redundantes só após o aceite e a conferência de consumidores. Nenhuma migração de banco nesta entrega.

### Resultado local registrado

Build isolado Next/TypeScript e tipagem integrada após `next typegen` aprovados. O conjunto final teve 85 testes automatizados aprovados, incluindo sessão nativa, pacote, retirada/restauração de rotas, lote combinado, Ponto, voz, teclado, resposta imediata e pipeline simulado. As 30 verificações HTTP locais cobrem três telas, seis recursos preservados byte a byte, assets Next próprios, os 16 endpoints sem sessão/com entrada inválida e User-Agents iOS/Android. Sem chamadas de negócio externas ou escrita em dados reais. PADRÃO AVANTA 1.25.2 e Ava 3.4.0.134 aprovados. Registro em `validacao-local-3.4.0.134.json`. Nenhum desses testes substitui o aceite autenticado em preview integrado ou em aparelhos.
