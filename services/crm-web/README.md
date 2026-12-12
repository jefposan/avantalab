# CRM independente — preparação 3.4.0.131

PADRAO-AVANTA 1.25.2. Projeto `avanta-crm`, exclusivo Web.

Inclui `/crm`, `/api/modulos/crm` e os oito arquivos de `public/crm-board` (HTML, CSS, JavaScript e dependências existentes). Recursos Next usam `/crm-assets`; o quadro mantém `/crm-board` e a ponte de mesma origem, sem receber tokens. Dados, RLS, revisão otimista, papéis, cobrança comercial e lixeira continuam nos mesmos contratos. Não há migração de banco, dependência nova ou redesenho.

Autenticação, concessões, dispositivo, instalação/assinatura, aparência e OAuth continuam compartilhados. Reutilizadas três configurações Supabase e duas flags públicas de controle comercial (`NEXT_PUBLIC_COBRANCA_ATIVA` e `NEXT_PUBLIC_COBRANCA_LANCAMENTO`), sem alterar originais ou copiar chaves do gateway. A revisão dessas flags também foi registrada para os módulos do lote já preparados: os próximos builds devem consumi-las antes da validação autenticada conjunta.

`CRM_WEB_INDEPENDENTE=1` e `CRM_WEB_ORIGIN` ativam o encaminhamento. O compilador central retira duas entradas e oito recursos e os restaura byte a byte em sucesso/falha. Enquanto a flag estiver desligada, os consumidores atuais permanecem na Gestão.

O empacotador inclui as declarações de tipos oficiais do Excel e preserva o conteúdo dos oito recursos. Retorno ao núcleo usa navegação completa entre zonas. O modo de demonstração permanece exclusivo do desenvolvimento, sem poder ser ligado por query em produção.

`npm run publicar:vercel -- --diretorio COPIA --crm` envia staging protegido, com testes e Next/TypeScript obrigatórios. Produção exige `--producao`, SHA exato da main, base, fila e identidade. Gatilhos Git desligados. Se o provedor reclassificar o primeiro preview como produção, a guarda cancela somente o envio comprovadamente criado pela operação atual.

Nenhuma publicação da Gestão nesta preparação. A ativação e os testes autenticados aguardam o preview conjunto do lote. Antes da troca, validar dados existentes, todos os perfis, bloqueios comerciais, revisão concorrente, lixeira/restauração, aparência, filtros, movimentação dos cards, retornos e exportação Excel, sem alterar registros reais para testar. Testes com fixtures ou sem sessão não equivalem ao aceite autenticado.

Reversão futura: desligar a flag e publicar a Gestão pelo pipeline do lote. Fontes, dados, configurações originais e URLs dos consumidores ficam preservados.
