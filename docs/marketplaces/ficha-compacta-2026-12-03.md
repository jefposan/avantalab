# Ficha compacta — 3.3.0.47

Aplicação do layout aprovado por imagem em 03/12/2026. PADRÃO AVANTA 1.25.0. Continuação da branch isolada codex/avantaprecos-posts-salvos-20261203, iniciada da main 613c83543697d51ca60e037f27d328f09085a741. Sem publicação, push, integração ou escrita remota. Versão candidata deve ser reconciliada antes de integrar.

Criar post e Atualizar preço mantêm os componentes, cores, ícones, referências de foco e regras de bloqueio anteriores. Entram nessa ordem logo após Ajustar estoque, Adicionar saldo, Venda e Reserva, antes de Outras ações. PriceProductStock recebe stockActions opcional na apresentação compacta e o oculta enquanto o editor de estoque está aberto. Consumidores sem essa opção conservam seu conteúdo. Produto ainda sem vínculo usa as ações no início da ficha.

Compactação somente vertical: preenchimento das linhas de preços de 14 para 5 px, intervalo de 9 para 4 px, margem superior de 20 para 10 px; foto com 72 px de altura e largura anterior; espaços menores na ficha, características e ajuste manual. Tipografia, cores, botões, campos de 48 px e informações foram conservados. Padding do catálogo preservado, alteração de card limitada à resultPage.

Validação visual com dados fictícios, os componentes reais e CSS final em navegador local: desktop e viewport 390 × 844; largura do documento de 390 px, sem transbordamento. Ajustar estoque, Criar post e Atualizar preço conservam alvo de 44 px. Capturas locais em /private/tmp/avantaprecos-ficha-compacta-aplicada.jpg e /private/tmp/avantaprecos-ficha-compacta-aplicada-mobile.jpg. A rota temporária de conferência foi removida e o servidor encerrado. Não houve clique em ação de gravação nem consulta de dados reais. Foto ausente usa o placeholder oficial.

31 testes relacionados passaram: 18 de posts e 13 de estoque compacto, permissões, sincronização e recuperação de navegação. Verificadores PADRÃO AVANTA e Ava aprovados. A tipagem exige regenerar os tipos do Next após remover a rota temporária; não há exclusão de arquivos-fonte do tsconfig nem flexibilização de checks. Build completo de produção não foi executado nesta etapa sem publicação.

Fechamento: TypeScript sem erros; suíte de segurança com 1.144 testes aprovados e zero falhas. Sem alteração de autenticação, API, permissões ou banco.

Refinamento 3.3.0.48: card de ajuste manual em uma linha, altura total de 56 px, controles de 44 px. Conferido em viewport de 390 px, sem transbordamento; ajuda preservada por aria-describedby e no título do rótulo. Dez testes de posts e verificadores PADRÃO AVANTA/Ava aprovados. Captura: /private/tmp/avantaprecos-ajuste-preco-compacto.jpg.

## Refinamento 3.3.0.49

No AvantaPreços, a pesquisa preenche a referência e calcula Mínimo, Médio e Ideal na grade de três colunas. O lápis abre a edição na própria faixa; Atualizar salva a referência e recalcula os três preços. Erro conserva a edição. Escape cancela o rascunho. Ver resultados da pesquisa fica centralizado no tamanho anterior; não há outro card de ajuste ao final. Produto cadastrado sem referência mantém a opção de editar na mesma faixa. Dados da pesquisa e suas fontes não são removidos.

Conferência da .49 com componentes reais em 390 e 320 px: edição dentro da referência sem transbordamento, campo de 44 px, três preços visíveis e pesquisa centralizada mantendo a largura automática. Capturas em /private/tmp/avantaprecos-referencia-grade-aplicada.jpg e /private/tmp/avantaprecos-referencia-grade-edicao-aplicada.jpg. Trinta e nove testes únicos relacionados passaram, incluindo controle de revisão/permissões, gravação manual, pesquisa, Escape e bloqueios durante atualização. A rota temporária foi removida.

Cursor da referência (.49): reutiliza CampoMoeda sem sobrescrever onFocus/onClick/onChange. O componente oficial posiciona a seleção no fim no foco, clique e alteração, repetindo após requestAnimationFrame para Safari/React. Testes de foco, clique, máscara, colagem e exclusão executados.

Fechamento .49: TypeScript e verificadores aprovados; 1.144 testes de segurança aprovados, zero falhas. Sem publicação.
