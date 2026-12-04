# Compartilhamento unificado — 3.3.0.59

Base oficial consultada na rede: c48815b0 (main, 3.3.0.58).
Branch isolada: codex/padrao-compartilhamento-ofertas. Checkout canônico preservado.

- Um formatador de legenda atende imagens do AvantaPreços, links Online e ofertas da vitrine.
- Blocos separados por linha vazia: descrição, voltagem, condição, detalhes, De riscado, POR APENAS em negrito, links completos e contatos.
- Online preserva os links de cada anúncio; Saldão conserva o permalink específico, os dois contatos e o grupo configurado. Ofertas que abrangem preços diferentes usam A PARTIR DE; não prometem preço único para anúncios diferentes.
- A imagem da vitrine reutiliza a arte 1080×1350 existente. Preparação antecipada permite chamar o menu nativo diretamente no gesto do usuário, com arquivo e legenda, sem campo URL duplicado.
- Troca de produto, foto ou preços invalida o arquivo anterior. Sem foto/arquivo compatível, mantém texto e links; cancelamento não declara sucesso e não abre fallback.
- Copiar link e descrição copia a legenda completa. O fallback manual permite selecionar todo o texto.
- Não altera dados, estoque, histórico de posts, links ou credenciais; sem migração.

## Validação

60 testes de posts/links/ofertas aprovados. Validadores PADRÃO AVANTA e Ava aprovados. ESLint dos módulos de legenda aprovado. Os componentes React já apresentam pendências de lint na base (set-state-in-effect, dependências de efeitos e imagens); nenhuma regra foi desabilitada globalmente.

## Limites e publicação

Não houve envio de mensagem a destinatários, teste real de encaminhamento no WhatsApp ou publicação. O negrito é marcado com a sintaxe nativa do WhatsApp; o aplicativo receptor controla a renderização. Links colados isoladamente continuam sujeitos à prévia e ao cache do aplicativo; mensagens antigas já enviadas não podem ser reformatadas. As mudanças aguardam revisão/integração e autorização para publicar.
