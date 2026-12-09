# 3.4.0.90 — Simulação sem cobrança, galeria e confirmação

PADRÃO AVANTA 1.25.0. Trabalho isolado da main oficial, preservando as entregas paralelas 3.4.0.88/89 de Anúncios. Uma única publicação prevista, somente no projeto PWA; nenhuma alteração de flags, credenciais, OAuth ou estoque real.

## Simulação executada no navegador

Servidor local `127.0.0.1:4236`, ambiente reduzido a PATH/HOME/TMPDIR/LANG e flags de desenvolvimento/simulação, sem credenciais Supabase/Asaas. Dados fictícios, aprovação local, nenhuma transação financeira. Modo sem cobrança também impede emitir fatura no Sandbox por chave herdada.

- Estoque fictício inicial: Saldão 2, Online 1; zero vendas.
- Compra fictícia Air Fryer Amvox, cartão simulado à vista, CPF 00000000000 (não enviado ao Asaas).
- Pedido `1d4743ea-677c-4b12-bf08-1108cfb79b1a`, aprovado pelo botão local.
- Estoque final: Saldão 1, Online 1; uma venda confirmada e comprovante 2 → 1. Confirmação repetida é idempotente; falta de saldo falha sem estoque negativo.
- Retorno abriu a mesma confirmação do comprador. Cabeçalho “Compra confirmada”, parabéns, pedido com cópia, WhatsApp “Agendar o envio ou retirada”, contendo a referência do pedido no rascunho. Nenhuma mensagem enviada.
- Botão de cópia exibiu Copiado; teste executável conferiu identificador completo e fallback de seleção. A ponte de clipboard do navegador não fornece os dados copiados por navigator.clipboard; não foi declarada uma leitura nativa que não ocorreu.
- Rotas de simulação exigem desenvolvimento, flag e host local; não ficam disponíveis em produção. Estoque e vendas são memória exclusiva da sessão local, não banco real.

## Fotos

Cadastro autenticado da Fritadeira Oven Fryer 12L Oster 3 em 1 mostrou oito fotos próprias no bucket público `marketplace-product-photos`, pasta da empresa Saldão. O filtro antigo só aceitava ML/Magalu, eliminando essas fotos. Novo filtro aceita apenas o projeto oficial, bucket público, empresa fixa e caminho de foto válido, sem query/token. Outro perfil, bucket assinado ou projeto diferente continuam recusados.

DTO público inclui todas as fotos válidas (até 12, limite do cadastro), mantendo a primeira como capa, ordem e remoção de duplicadas. Galeria no produto aberto usa rolagem horizontal nativa com snap, teclado, botões e contador. Conferida a foto 2 e a foto 3 de 8 com fotos reais da Oster em prévia local. Tela de 390×844 sem overflow horizontal da página.

## Atualização e pop-ups

- Botão oficial compacto junto a Entrar no grupo, com o mesmo desenho de atualização de AvantaPreços.
- Puxar no topo atualiza apenas ao soltar o limite; rejeita gesto horizontal, curto, cancelado, multitouch, fora do topo ou com formulário/modal aberto. Conserva filtro e posição da galeria.
- Cabeçalho comum dos pop-ups próprios na cor do PWA, texto branco, foco, fechamento e modais oficiais preservados. Termos conferido com topo rgb(207,2,1) e texto branco.
- Aviso final sem “Pedido do Saldão Aline” e sem telefone/instrução redundante fora do botão. Número copiável, sucesso e fallback acessíveis.

## Verificações

103 testes de cobrança/ofertas/ícone aprovados; cinco testes do runtime PWA aprovados. TypeScript sem erros, PADRÃO AVANTA e Ava aprovados. Capturas visuais e abas de confirmação, estoque e galeria apresentadas ao responsável. Isto comprova a simulação solicitada, não liquidação real do Asaas. Checkout público permanece fechado.
