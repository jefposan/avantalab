# Gestão Mobile independente — preparação 3.4.0.132

PADRAO-AVANTA 1.25.2. Projeto Vercel `avanta-gestao-mobile` (`prj_WLSQq7eNVjS4drMtx7kXPHCL6j0V`). Preparação para a entrega conjunta; não ativado.

## Fronteira

Entradas próprias: `/mobile`, `/mobile/ava`, `/mobile/conteudo-vendas`, `/mobile/versao`, `/mobile/recuperar` e `/api/mobile/preparar-recorrencias`, incluindo o layout Mobile. Recursos próprios: `mobile-app.js`, `mobile-supabase.js`, `mobile-sw.js`, `mobile-manifest.json` e o diretório gerado `mobile-runtime`. Recursos Next usam `/gestao-mobile-assets`. Os recursos comuns da marca e componentes oficiais continuam reutilizados pelo mesmo repositório.

Autenticação, seleção de perfis, concessões, OAuth, cobrança, assinaturas de lojas, push, backup, SMS, conexões e APIs financeiras compartilhadas continuam na Gestão. A API própria valida token, vínculo ativo, papel e Dashboard com o cliente do usuário e RLS. O pacote não inclui o proxy administrativo da Gestão nem recebe `SUPABASE_SERVICE_ROLE_KEY`: as APIs centrais conservam sua própria proteção e a API Mobile conserva integralmente a autorização existente.

Reutilizadas somente configurações `NEXT_PUBLIC_*`: URL e anon Supabase, origem pública, flags comerciais, SDKs públicos RevenueCat iOS/Android e identificadores dos produtos Android. Configurações originais intactas. Para SDKs sensíveis à leitura do provedor, os valores públicos já serializados pelo app em produção foram reutilizados em memória. Nenhuma chave privada, segredo de loja ou gateway foi copiado. A revisão automática bloqueou uma proposta inicial de copiar a chave administrativa e gravar configurações localmente; essa proposta não foi executada e foi substituída pela configuração pública mínima.

## Compatibilidade e reversão

Preservar `https://app.avantalab.com.br/mobile`, callbacks OAuth, armazenamento Supabase, deep links, versão, escopo do service worker e contratos Capacitor. Nenhum arquivo Android/iOS ou configuração Capacitor é alterado. Nenhum binário ou envio às lojas é necessário para preparar a separação Web. A recuperação usa `Location` relativa apenas no pacote, evitando redirecionar para a origem interna.

Conteúdo AvantaVendas conserva a ponte remota já aplicada pela Gestão; não voltar a compilar o conteúdo completo no Mobile. Operações de Campo ainda reutiliza sua interface no app: revisar a ponte quando o módulo Campo for separado, antes da ativação conjunta. Não confundir preservação de código com teste realizado em aparelho.

`GESTAO_MOBILE_INDEPENDENTE=1` e `GESTAO_MOBILE_ORIGIN` ativarão o encaminhamento. Com a flag desligada, Gestão continua responsável por todos os consumidores atuais. O compilador retira apenas as sete entradas próprias e os recursos próprios, inclusive os gerados, e restaura os mesmos bytes mesmo em falha. Não remover fontes legadas antes de verificar todos os consumidores no lote. Reversão: desligar a flag e republicar a Gestão pelo mesmo pipeline conjunto, sem alteração de banco, dados ou credenciais.

## Entrega e aceite

`npm run publicar:vercel -- --diretorio COPIA --gestao-mobile` gera pacote isolado, staging protegido, testes, geração otimizada e Next com TypeScript obrigatório. Git automático desligado; nenhum upload da Gestão nesta etapa. Produção exige a main oficial exata, fila, base e identificação pelo publicador oficial. O primeiro preview reclassificado indevidamente pelo provedor é cancelado somente após comprovação de identidade, projeto e SHA; não há repetição automática.

Validar no preview conjunto antes da troca: sessão existente e troca de perfil; todos os papéis e concessões sem Dashboard; dados existentes; consultas e operações com dados de teste; recorrências sem duplicação; Ava; logout e recuperação; Google/Apple; push; backup; fluxo de compra de assinatura com teste apropriado; conteúdo AvantaVendas; retorno entre módulos; service worker e atualização. Conferir iOS e Android em aparelhos, sem cobrar, alterar estoque/financeiro real ou publicar lojas para testar. Testes de contratos e chamadas sem sessão não substituem esse aceite.

## Resultado do envio já realizado

Preview `dpl_AR2xDQVZTDvu77rUgCUoyohikauM`, staging READY, fonte `ef5cda3`, versão 3.4.0.132. Quinze verificações HTTP passaram, incluindo telas, assets, versão, recuperação relativa, clientes iOS/Android simulados por User-Agent e API sem sessão bloqueada. SDKs públicos comparados byte a byte com a produção. 235 testes de regressão Mobile/compilador, 25 contratos adicionais e 35 verificações de pacote/pipeline passaram; grupos podem conter cobertura sobreposta. PADRÃO AVANTA e Ava aprovados. Isso não equivale a teste autenticado ou em aparelhos.

O envio continha somente o projeto Gestão Mobile, sem a ativação conjunta das separações na Gestão. O responsável esclareceu que preparar não autoriza uploads de preview. Autorizou concluir os testes deste envio já realizado; futuros envios dependem de autorização expressa. Custos, Projetos e CRM continuam preparados separadamente e aguardam a entrega conjunta. Nenhuma promoção, ativação de flag, envio às lojas ou publicação da Gestão foi realizada.

### Revisão conjunta 3.4.0.136

A entrada `/avantavendas/gestao` pertence ao pacote Mobile, pois reutiliza a página `/mobile`. A Gestão encaminha ambos ao mesmo projeto, preservando a URL de troca de aplicativo e evitando importar uma página retirada do build central. A rota é retirada e restaurada junto das demais entradas Mobile.
