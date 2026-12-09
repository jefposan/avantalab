# 3.4.0.97 — PWA: refinar pagamento, rodapé e topo mobile

## Autorização e origem

Base oficial main 63fe680 (indicador 3.4.0.96 integrado, ainda sem promoção). Produção vigente 3.4.0.95, deployment dpl_XEtCQ3M7Gzynb9wXmrX8G6az39GJ. Durante a preparação, o responsável suspendeu publicações; o build dpl_4euTp6HqmkX5qC6t8Yu3iCouKqkD foi cancelado e CANCELED confirmado antes de promover. Depois o responsável autorizou expressamente reunir todos os ajustes e publicar. Nenhuma mudança de credenciais, OAuth, banco ou permissões.

## Escopo reunido

- Indicador de atualização da Gestão mobile para gesto e botão, com componente React compartilhado e PADRÃO AVANTA 1.25.1.
- Limites de caixa, cabeçalhos e texto dos cards de pagamento e Nossos termos corrigidos. Fechar Pix/cartão volta à escolha preservando método/produto; fechamento da escolha encerra o fluxo.
- Ações Comprar aqui/Mercado Livre centralizadas. Ordenação 148px para Nome: A–Z completo.
- Identificação do vendedor em três linhas centralizadas, 8–10px conforme largura, sem fundo ou borda próprios. Nossos termos fica próximo do fim, respeitando área segura. WhatsApp sobe quando o rodapé aparece e não cobre a identificação.
- Nome, CNPJ e endereço conferidos na interface autenticada Asaas da conta Aline. As quatro configurações públicas SALDAO_VENDEDOR_PUBLICO_* foram adicionadas somente ao projeto PWA; estavam ausentes tanto nele quanto na Gestão, motivo da identificação anteriormente oculta. Não foi extraída chave nem alterado cadastro comercial. Dados enviados são os próprios dados públicos aprovados para o rodapé, inclusive e-mail comercial usado nos documentos existentes.
- Topo mobile em duas linhas conforme escolha do responsável: logo/grupo/atualizar na primeira e Instalar na segunda. X externo à esquerda oculta a linha somente durante a visita atual, sem persistência. Recarregar mostra novamente; instalado continua oculto.

## Validação local

26 testes de ofertas, 5 testes do pacote PWA, TypeScript do pacote e verificadores PADRÃO AVANTA/Ava aprovados. Navegador em 320/390/440px confirmou ausência de overflow nos cards, retorno Pix→escolha pelo X e cartão→escolha por Escape, método preservado, ações centradas na mesma linha quando há espaço, Nome: A–Z completo, menu Nossos termos com título dentro dos limites e rodapé em exatamente três linhas. Fundo do rodapé transparente; link com cerca de 8px até o fim sem área segura adicional. WhatsApp acima do rodapé. Instalar ocupa a segunda linha; X remove a linha e reload restaura o aviso. Simulação local sem credenciais de pagamento, sem cobrança real.

## Publicação

Preparada para uma única publicação efetiva do conjunto 3.4.0.96/97 exclusivamente no PWA. Confirmar deployment, alias e validação pós-publicação antes de comunicar publicado.

## Publicação confirmada

3.4.0.97 publicada e promovida em `dpl_875MVLzwSVQWJpGxh5jYcAKQM4kW`, origem main `576b6fb1a5e6e63b30a347efff3fa262caee20f1`. Alias oficial confirmado; 74/74 rotas aprovadas, checkout ativo nas duas origens e 106 ofertas idênticas. Navegador de produção confirmou o topo com X externo, seleção e retorno Pix→escolha sem cobrança e rodapé real em três linhas de 14,5px, fundo transparente e espaço inferior de 8px.

Após a entrega, o responsável relatou que o gesto não acionava nas áreas clicáveis: a versão 3.4.0.98 corrige esse caso real e retira a lupa do filtro de saldo. Quatro testes de gesto aprovados, incluindo links, botões, imagem dentro de link, toque sem arraste e campos bloqueados. Nenhum teste em aparelho físico foi alegado.
