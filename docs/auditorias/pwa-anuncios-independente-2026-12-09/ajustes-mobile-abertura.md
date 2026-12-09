# PWA — card compacto e abertura de produto

## Publicações autorizadas

- **3.4.0.93 — PWA de ofertas: compactar o card aberto no celular**: source main `718019e6fffe50e4b8c8ae5145629cd57ca4cda4`, deployment READY `dpl_FPGNotNSyRHVGxjkSh7vFU69mVnr`.
- Durante esse envio, o responsável acrescentou a mudança de carregamento e dos filtros. **3.4.0.94 — PWA de ofertas: abertura imediata e filtros centralizados**: source main `aefcc6bda7cad260e43303e0b966dab3cca8a0fc`, deployment READY `dpl_9LCotyHPxjtkzorwRiRPH3gZ9r7n`, promovido automaticamente e alias confirmado em `avanta-saldao-aline.vercel.app`.

## Mudanças e validação

PADRÃO AVANTA 1.25.0. Em até 640px, foto com altura 264px (antes 300px), object-fit contain, respiros menores na galeria e no conteúdo, título 19px (antes 20px). Desktop conserva foto 300px e grade com duas colunas. Alvos de toque preservados em 44px. Prévia local validada em 360/440px sem overflow horizontal; navegação das oito fotos Oster e retorno à vitrine confirmados.

A abertura por clique reutiliza o catálogo já carregado e atualiza a URL sem recarregar a página. Oculta imediatamente o conteúdo e apresenta apenas LoadingPontos oficial centralizado; capa decodificada libera o card e Voltar juntos. Em acesso direto, o parâmetro do produto é conhecido no servidor, evitando a apresentação intermediária da busca e dos filtros. Falha de dados mantém recuperação; erro/limite de espera da foto não prende a navegação indefinidamente. Histórico do navegador continua funcional e cliques modificados conservam o link normal.

Filtros Todos, Produto novo e Produto de saldo centralizados; nomenclatura atualizada no filtro e nos selos públicos, sem mudar estoque ou regras comerciais. Navegador de produção em 440px confirmou centro dos filtros e do conjunto em x=220, foto 264px inteira, card Amvox com altura aproximada de 626px, botões mínimos 44px, ausência de overflow e avanço da galeria para foto 2/7. O retorno restaura a vitrine e os botões públicos de compra.

Testes do pacote PWA 5/5, TypeScript do PWA e validadores PADRÃO AVANTA/Ava aprovados. Uma checagem redundante de tipos de toda a Gestão foi interrompida após a checagem específica; o build remoto completo do pacote, incluindo tipagem, passou. O gate Asaas confirmou emissão/cancelamento de checkouts técnicos Pix/cartão sem pagamento nem reserva de estoque. Nenhum pagamento real foi executado.

74/74 probes de rotas públicas passaram após a publicação, com catálogo idêntico e sem exposição de campos privados. Consulta Vercel desde a primeira entrega: zero deployments de Gestão, Anúncios e AvantaPreços. As duas publicações ocorreram exclusivamente no PWA, sem migração, alterações de credenciais, OAuth ou permissões. Os recibos identificados constam no pipeline; evidências sanitizadas acompanham este registro.

Reversão visual/comportamental disponível no deployment `dpl_GEsNgHwU3QiM7hQhhNiovMEckyUV` (3.4.0.92), preservando checkout público e a conta Aline. A base de futuras entregas acompanha o deployment 3.4.0.94.

A primeira leitura após promoção apresentou flags de compra temporariamente indisponíveis; nenhuma proteção foi removida. A repetição confirmou checkout ativo nas duas origens, 106 ofertas idênticas e auditoria integral aprovada. Botões de compra também confirmados no navegador.
