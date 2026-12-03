# Revisão 3.3.0.47 — ficha compacta

No AvantaPreços, Criar post e Atualizar preço ficam logo abaixo de Ajustar estoque, Adicionar saldo, Venda e Reserva. A ficha tem linhas de preços e espaçamentos mais baixos, com as mesmas informações, cores e botões. A nova posição conserva os bloqueios de carregamento e operações.

# Revisão 3.3.0.46 — posts salvos

No AvantaPreços, escolher Usar post salvo prepara a arte atual com a foto e os valores salvos, sem criar revisão. A descrição, detalhes, contatos e links continuam no texto do compartilhamento. Se faltar foto ou dados válidos, revise o post antes de gerar e salvar; o histórico é preservado.

A apresentação é regenerada ao escolher Usar post salvo, antes de habilitar compartilhar, usando createProductPostImage também usado na geração nova. Não se baixa o PNG histórico nem se cria revisão automática. A foto source.jpg, o draft e o número da revisão são conservados; a API e o histórico não mudam. Não substituir por dados/preços atuais do cadastro. O formato legado damage continua aceito como detalhes. Posts sem foto original legível não podem ser reconstruídos com segurança a partir da arte antiga: reabra após recuperar o arquivo ou escolha Gerar novo post. Não há OCR nem migração dos arquivos. O app de destino pode ignorar a legenda; baixar PNG não incorpora o texto.

# Post do produto — 3.2.0.223

Criar post oferece foto do cadastro, galeria ou câmera. Campos de descrição, voltagem, condição, detalhes e preços são revisados antes de Gerar e salvar. A arte e a foto editável são arquivos privados no Supabase Storage; os campos e versões ficam em marketplace_product_posts por empresa/produto. Não é usado armazenamento persistente no navegador.

Reabrir recupera a última versão para compartilhar ou editar. Editar gera nova versão; preço e descrição não são sobrescritos silenciosamente com alterações do cadastro. Compartilhamento nativo recebe PNG e legenda com descrição, De ~valor~ e Por *valor*. Compatibilidade final depende do aplicativo de destino. Baixar imagem é mantido. Nenhuma mensagem é enviada automaticamente pelo servidor.

A API usa a autorização existente do AvantaPreços e valida empresa/produto, imagens reais e limites. RPC exclusiva do servidor confere acesso ativo, revisão e tentativa idempotente. Duas edições simultâneas não se sobrescrevem. Produtos/estoque/anúncios não são alterados. Fotos e versões anteriores são preservadas; upload interrompido não publica metadados e pode ser retomado pela mesma tentativa. Arquivos sem metadados após interrupção definitiva são privados; limpeza futura deve conferir referências, nunca apagar por data sem conferir vínculos.

Restauração: restaurar aplicação 3.2.0.219, mantendo tabela e bucket aditivos para não perder posts gerados após a entrega. Não executar DROP nem remoção de arquivos no rollback normal.

Ao abrir Criar post no AvantaPreços, se já houver um post salvo, escolha Usar post salvo ou Gerar novo post. Usar post salvo mantém os dados e prepara a apresentação atual. Gerar novo post abre os dados atuais para revisão e salva uma nova versão somente em Gerar e salvar, preservando o histórico. Sem foto antiga legível ainda é possível gerar um novo post.
