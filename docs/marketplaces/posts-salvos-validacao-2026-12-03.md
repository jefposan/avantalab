# AvantaPreços — posts salvos e nova criação

Candidata local 3.3.0.46. PADRÃO AVANTA 1.25.0. Sem publicação, push, integração ou escrita em dados remotos.

Base: origin/main consultada na rede em 03/12/2026, SHA 613c83543697d51ca60e037f27d328f09085a741. Clone isolado em /private/tmp/avanta-posts-salvos-20261203, branch codex/avantaprecos-posts-salvos-20261203. Checkout canônico preservado. A versão candidata deve ser reconciliada com a main na integração futura.

## Causa e correção

O carregamento recuperava post.png e source.jpg, mas apresentava e compartilhava o post.png histórico. Agora consulta os dados e a foto original e oferece Usar post salvo ou Gerar novo post. A opção de reutilizar prepara uma arte atual com createProductPostImage, o mesmo gerador de uma criação nova, sem salvar outra revisão. A imagem preparada vale para prévia, download e compartilhamento, com descrição e demais informações na legenda.

Gerar novo post inicia com os dados atuais do produto e permite revisão manual. Conserva o número da revisão anterior para o controle de concorrência da API; somente Gerar e salvar cria outra versão. Não altera o arquivo ou os dados da versão anterior. Foto original antiga ausente não impede escolher uma nova criação.

## Validação

33 testes dos sete arquivos product-post*.test.mjs selecionados passaram, incluindo reabertura, arte, legenda, contatos, links, edição, nova criação com e sem foto antiga, API, idempotência, histórico, concorrência e isolamento entre empresas. Os testes de reabertura executam o componente transpilado e as ações de escolha/geração/compartilhamento com adaptadores simulados; não consultam dados reais de clientes.

PADRÃO AVANTA e Ava aprovados para a candidata. Suíte de segurança: 1.144 aprovados antes do refinamento final da escolha; após a escolha foram repetidos os 33 testes pertinentes. Nenhuma regra de acesso, API, RLS ou persistência do servidor foi alterada. Tipagem conferida após next typegen, necessário para gerar RouteContext no clone novo.

## Limitações

Não houve compartilhamento físico com WhatsApp/iOS/Android nem inspeção de posts reais em produção. O destinatário pode ignorar texto com arquivo. A foto original e os dados válidos são necessários para reapresentar o post salvo; o sistema não extrai dados por OCR do PNG antigo. Se a foto não carregar, Usar post salvo explica o limite e mantém Gerar novo post disponível. Erro de regeneração conserva os campos para revisão e não oferece o PNG antigo. Sem alteração de schema, estoque, anúncios, histórico remoto ou cadastro.
