# CRM de Vendas

Módulo Web de página total. A rota usa os componentes oficiais de cabeçalho, navegação e rodapé. O quadro preserva o protótipo visual aprovado e recebe operações pela ponte de mesma origem, sem expor tokens ao quadro.

O catálogo, a ativação e a compra avulsa seguem as regras dos demais módulos. A API verifica sessão, vínculo, liberação individual, assinatura vigente, instalação e papel a cada operação. O documento de cada quadro é gravado atomicamente com uma revisão e é restrito à empresa. RLS e privilégios do banco vedam acesso direto pelos clientes anon e authenticated.

Para avaliar com dados fictícios, inicie o Next em modo desenvolvimento e abra `/crm?demo=1`. A sessão do navegador guarda esses dados. O modo demonstrativo não é ativado em produção e não consulta o banco nem dispara cobranças. Para validar integrações reais em homologação, aplique a migração do CRM somente em um banco de testes, ative o módulo para um perfil de teste e abra pelo catálogo. Confira também um perfil com assinatura vencida, um usuário sem concessão e um Operador Simples.

O quadro e sua lógica estão em `public/crm-board`. A entrada `return-date-adapter.tsx` é empacotada em IIFE como `AvantaCRMHeader`, com JSX automático de React, para montar o CampoData oficial no quadro. Os arquivos JavaScript e CSS resultantes ficam juntos em `public/crm-board/date.*`.

A prévia do catálogo em `/crm?demo=1&catalogo=1` usa o Gerenciar módulos oficial e permite alternar os cenários de plano e cortesia. Instalação, remoção e compra são simulações da sessão.

A migração prepara o catálogo com `disponivel = false` para permitir instalação do banco antes da publicação web. Ao liberar a rota em produção, ativar a entrada do catálogo em uma operação separada e conferida.

A Gestão completa em desenvolvimento pode exibir a ficha ainda oculta com `AVANTA_CRM_TESTE_EMPRESA_ID` indicando um único perfil empresarial. Use servidor vinculado ao loopback e um login autorizado. A instalação e a remoção são reais no Supabase do perfil indicado e obedecem ao plano do perfil. A exceção não se aplica ao endpoint de compra avulsa nem a builds de produção. Para teste contra o Supabase oficial, inicie o servidor sem credenciais do gateway de pagamento.
