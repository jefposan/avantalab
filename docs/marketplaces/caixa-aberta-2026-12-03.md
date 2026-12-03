# Mercado Livre — Caixa aberta (candidata 3.3.0.50)

Investigação e aplicação local autorizadas em 03/12/2026, sem publicar. PADRÃO AVANTA 1.25.0. Continuação da branch isolada codex/avantaprecos-posts-salvos-20261203; checkout canônico preservado. Nenhum anúncio, SQL ou alteração remota de configuração foi enviado. Versão deve ser reconciliada antes de integrar à main.

## Causas comprovadas

1. O AvantaLab restringia a preparação, seleção e construção do payload aos valores new, used e refurbished. Mesmo se ITEM_CONDITION da categoria trouxesse outra opção, ela era descartada.
2. A disponibilidade varia por categoria. Consultas públicas GET à API oficial em 03/12/2026 mostraram Caixa aberta (value_id 46759135) em Celulares e Smartphones (MLB1055), mas não em Air fryers/De Ar (MLB456045), Micro-ondas (MLB73057), Liquidificadores (MLB73055) ou na categoria geral Informática (MLB1648). A categoria geral não representa todas as categorias finais de informática. Evidências filtradas em caixa-aberta-categorias-2026-12-03.json.

A vitrine do Mercado Livre usa também Novo com caixa aberta. Não há evidência nesta investigação de que essa classificação possa ser usada como sinônimo universal de produto sem embalagem. Informar com clareza a ausência da embalagem na descrição e respeitar as regras da categoria.

## Aplicação

- Condição interna open_box, rótulo Caixa aberta e atributo ITEM_CONDITION com value_id 46759135.
- Oferta somente quando o atributo oficial da categoria inclui esse código. Não basta settings.item_conditions conter uma string; não cria opção fictícia nem converte para Novo comum.
- Payload mantém ITEM_CONDITION específico e omite o campo legado condition para open_box, como já fazia para a condição específica recondicionado. Não envia condition:new junto com Caixa aberta.
- Preparação e validação do servidor continuam relendo categoria, revisões e acesso. /items/validate permanece antes de /items. Recusa do provedor impede criação.
- A tela explica quando Caixa aberta não está disponível na categoria. Quando selecionada, orienta descrever a embalagem original.
- Cópia, importação/atualização de cadastro e normalização dos anúncios priorizam o ITEM_CONDITION sobre condition legado. Condição específica desconhecida exige revisão, não é reduzida a Novo.
- Cadastro e formulário mostram o rótulo Caixa aberta. No Magalu, um cadastro open_box deixa a condição por escolher: a API desse fluxo não tem opção equivalente implementada. A validação existente impede envio sem uma escolha explícita aceita; não há conversão automática para NEW.

## Limites e fontes

Não foram consultadas contas com token proprietário, nem enviados anúncios reais ou pedidos reais de validação. Não se afirma habilitação para todas as contas ou para categorias sem a opção. A validação autenticada do Mercado Livre ainda pode impor restrições de conta/catálogo, sem que o AvantaLab contorne a recusa.

Fontes oficiais: https://api.mercadolibre.com/categories/MLB1055/attributes e equivalentes no JSON; https://developers.mercadolivre.com.br/devcenter/publicacao-de-produtos (ITEM_CONDITION por categoria); https://lista.mercadolivre.com.br/caixa-aberta (rótulo público Novo com caixa aberta). A documentação pública não forneceu um contrato geral para todas as categorias; o código novo foi confirmado pela resposta real do atributo.

Restauração local: reverter apenas o commit desta candidata. Não há migração, mudança de estoque ou dados remotos a desfazer. Não reclassificar anúncios existentes como Novo.

## Validação final

- 102 testes de condição, serviço de publicação, catálogo, múltiplas contas e Magalu aprovados.
- 32 testes de regressão de cópia/preenchimento, requisição, publicação local, conteúdo e modelos aprovados.
- 1.144 testes de segurança aprovados; zero falhas.
- TypeScript sem erros; PADRÃO AVANTA 1.25.0 e Ava revisada para 3.3.0.50 aprovados.
- Casos de POST em testes usam mocks locais; nenhum anúncio real foi criado. A prova externa cobre GET de categorias e atributos públicos. Disponibilidade específica por conta, catálogo e estimativa de frete para Caixa aberta não foi confirmada ao vivo; nenhuma recusa desses serviços será ignorada pelo aplicativo.
- Build completo de produção não foi executado nesta etapa sem publicação.
