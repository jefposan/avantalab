# Recebimento do APP — entrega 3.4.0.100

Publicação autorizada em 09/12/2026. PADRÃO AVANTA 1.25.1.

Fonte oficial publicada: `901ad2a8f2e1487727ba7c0fbc45b7303900644d`, main consultada na rede e enviada pela fila oficial. Identificação conferida pela Vercel: “3.4.0.100 — Recebimento do APP: conta validada, exclusão segura e preferências automáticas”.

## Publicações e reversão

| Projeto | Deployment promovido | Deployment anterior preservado |
| --- | --- | --- |
| PWA | `dpl_FPdXbf3bN9qvz9wpP57tfdDpYgLz` | `dpl_GxKpBgWADsG4riPA5ivCbJUwRbGc` |
| Anúncios | `dpl_7bNRjiLgi6Wyj2XH7s4ABK2TY9SK` | `dpl_GurXsWZCnEqpjmZjBLJfcU4S8uFp` |

Ambos READY e associados aos domínios oficiais. Sem migração de banco, sem nova chave e sem alteração da conta Aline. Uma reversão deve seguir o fluxo oficial de restauração do deployment, preservando registros de pedidos/cofre; nunca restaurar dados financeiros para reverter interface.

Gestão permaneceu em `dpl_6iVHFbNfmTU7RpsphxszGiJSVyXt`; AvantaPreços em `dpl_7MHTokp9fHttgmi2Y77nZive7cxk`. A listagem dos projetos confirmou que esta main gerou builds somente em PWA e Anúncios. Nenhuma publicação da Gestão foi necessária.

## Separação e comportamento

Anúncios contém o painel e a consulta autenticada de disponibilidade. O PWA contém catálogo, fotos, instalação, documentos e APIs de recebimento/checkout. Autenticação, concessões, OAuth, dados existentes e cofre continuam compartilhados. Rotas antigas com consumidores, especialmente webhooks e reconciliação, foram preservadas. A API de recebimento permanece encaminhada ao PWA; não foi duplicada no pacote Anúncios.

Vitrine sem Comprar aqui: primeiro abrir detalhes, onde aparecem compra pelo APP e Mercado Livre. Exclusão da conta retira somente o vínculo do APP, arquiva a credencial para acompanhar pedidos anteriores e bloqueia novas compras no servidor. Os botões locais ficam cinza. Conta e chave no Asaas permanecem existentes. Troca exige conta validada pelo Asaas e confirmação; a mesma conta retorna Conta já ativa.

Preferências válidas são salvas automaticamente, com indicação de espera/sucesso e recuperação em erro. Criação de usuário e ações financeiras mantêm seus acionadores próprios.

## Evidências

- 48 testes passaram: permissões, Asaas, conta, estados obsoletos, falha de arquivo, avisos, exclusão/troca e rotas. Testes de troca/exclusão usam mocks; não foi desligada a conta real.
- Tipagem local dos pacotes Anúncios e PWA aprovada. Compilação e tipagem remotas aprovadas. Verificadores PADRÃO AVANTA e Ava aprovados.
- Gate remoto real: emissora aprovada e responsável autorizado; webhooks ativos; emissão e cancelamento técnico Pix e cartão confirmados. Zero pagamentos e nenhuma reserva/baixa de estoque no teste técnico.
- Auditoria HTTP após a promoção: 70/70 verificações aprovadas, 106 ofertas idênticas no domínio Gestão e no PWA. Instalação, manifesto, SW, imagens, documentos, ativos próprios, APIs e bloqueios de acesso conferidos. Consulta de empresa injetada não troca o catálogo e não expõe campos privados.
- Navegador público: vitrine sem compra direta; detalhes com sete fotos navegáveis, Comprar aqui e Mercado Livre; seleção Pix/cartão abre sem gerar cobrança.
- Sessão real existente da Gestão: Anúncios 3.4.0.100, quatro conexões, 244 cadastros e três usuários existentes carregados. Conta Ativa, compras por Pix e cartão disponíveis no APP confirmada. Validar permanece inativo com campo vazio. Ajuda abre e fecha; confirmação Excluir conta foi aberta e cancelada, preservando Aline.
- Preços e faturamento medidos em produção: 96,5 px cada, antes 144,5 px (redução de 33,2%). Ausência do botão geral Salvar alterações conferida.
- Salvamento automático de percentual e faturamento verificado na prévia local simulada com resposta Salvo; não foram alteradas margens ou permissões reais apenas para teste.

Não foi realizada compra paga real. A validação técnica confirma disponibilidade para venda, não substitui a confirmação financeira do Asaas na primeira compra real. Gesto de atualização segue os testes lógicos anteriores; não foi afirmada validação física em iPhone nesta entrega.

Este registro e a atualização das bases são posteriores ao snapshot publicado; não exigem novo build.
