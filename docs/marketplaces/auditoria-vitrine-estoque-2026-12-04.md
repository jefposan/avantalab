# Regra final — 3.3.0.61

O responsável esclareceu: Online só aparece com saldo local E anúncio ativo válido, com o link de compra desse anúncio. Não mostrar Online sem anúncio, nem oferecer WhatsApp/Pix ou permalink alternativo. Saldão continua separado. A hipótese de exibir todos os 115 produtos foi revertida antes de publicar. Os 115 representam estoque físico, não a quantidade obrigatória de produtos Online compráveis.

Mantidas as correções independentes: leitura sem cache, atualização periódica e exclusão de vínculos Saldão dos links Online. A presença dos produtos com anúncio válido depende também dos snapshots/vínculos sincronizados; não concluir que ausência no snapshot prova ausência no Mercado Livre agora. Nos registros consultados, oito sem vínculo, quatro encerrados/excluídos, quatro em análise. Consulta por títulos semelhantes não encontrou correspondência segura para os 16: não vincular produtos automaticamente por semelhança. Solicitado exemplo do produto/anúncio que o responsável confirmou ativo para investigação exata.

O histórico abaixo documenta a hipótese anterior, substituída pela regra acima; não descreve o comportamento final do candidato.

# Vitrine e estoque — 3.3.0.60

Auditoria somente de leitura no perfil Saldão Aline em 04/12/2026. Nenhuma mudança no banco, estoque ou anúncios. Não publicado.

A API em produção retornou 102 produtos, contra 115 produtos cadastrados, não arquivados e com saldo confirmado nos estoques Online/SALDÃO. Treze estavam ausentes; três outros ocultavam seu saldo Online. Os 16 casos Online foram classificados por vínculo registrado: oito sem vínculo, quatro com anúncios excluídos/encerrados e quatro em análise. São estados do último snapshot sincronizado, não uma nova consulta direta ao Mercado Livre.

Causa: a projeção condicionava a existência do estoque Online à existência de um anúncio ativo com preço, saldo e link válidos. O estoque passou a depender de uma disponibilidade externa. Corrigido: a quantidade local define a presença na vitrine; anúncios válidos definem somente a possibilidade de comprar. Sem anúncio válido, Compra online indisponível, sem link fabricado nem criação/reativação automática. Vínculos explícitos com Saldão não são usados como compra Online.

Validação da projeção corrigida com os saldos reais lidos: 115 produtos, zero ausentes, zero extras, zero diferenças de quantidade. Os registros usados na classificação constam no JSON ao lado.

O cache compartilhado de 15 segundos foi removido. A rota é dinâmica, no-store; atualização pública a cada cinco segundos em aba visível e ao receber foco. O service worker não armazena estoque. Isso elimina o cache de saldo antigo mas não equivale a atualização instantânea: rede, duração da consulta e intervalo podem gerar atraso. Visualização não reserva unidades; a compra externa valida disponibilidade na plataforma. Dados físicos não são copiados ou ajustados para fazer a vitrine coincidir.

A correção do compartilhamento 3.3.0.59 permanece no mesmo candidato isolado. Nada publicado; o comportamento em produção só muda após autorização e entrega pelo pipeline oficial.

Validação local: 62 testes de posts/links/ofertas aprovados; TypeScript sem erros; PADRÃO AVANTA e manuais Ava aprovados; lint dos módulos de projeção/leitura/API aprovado. Nenhuma criação ou reativação de anúncio autorizada por esta auditoria.
