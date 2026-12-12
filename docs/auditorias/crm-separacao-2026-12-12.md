# CRM — preparado para a entrega conjunta

Entrega 3.4.0.131. PADRAO-AVANTA 1.25.2. Preview técnico READY e validado, com ativação desligada. Projeto `avanta-crm` (`prj_XLNc3um4WHa1AB0IFwxrOIt7d917`). Candidato `dpl_7AkbmKyCvQHQucc3BuBnVG833HcF`, staging, fonte `e33e983d9468f504583195e5b8a20f1bdcaf4129`, baseada na main oficial 3.4.0.130.

## Separado e preservado

O projeto compila `/crm` e `/api/modulos/crm`, além dos oito arquivos de HTML/JS/CSS de `public/crm-board`. Recursos Next usam `/crm-assets`. O compilador da Gestão, quando ativado, retira as duas entradas e os oito recursos e restaura seus bytes após sucesso ou falha. Os URLs são preservados para os consumidores existentes.

A tela, ponte de mesma origem, quadro e regra de dados não foram redesenhados ou copiados para uma implementação paralela. O quadro não recebe tokens. Documentos, empresa, revisão otimista, lixeira, regras de papel, RLS e configuração visual continuam os mesmos. Componentes centrais e serviços de sessão, concessões e acesso comercial permanecem compartilhados. Nenhuma integração mobile foi adicionada.

Foram reutilizadas três configurações Supabase e duas flags públicas comerciais da Gestão. Nenhuma chave original foi removida, movida ou alterada; chaves de gateway não foram copiadas. As flags públicas também foram alinhadas nos projetos Custos/Projetos já preparados, sem novo build ou ativação. Seus próximos candidatos precisam compilar com essa configuração antes do aceite autenticado conjunto, conforme a fila. Não houve migração do banco.

## Validações

- 51 testes direcionados aprovados: modelos e datas, banco efêmero, contrato comercial avulso, foco/interface, retirada/restauração de fontes, publicador e API.
- API executada com fixtures: anônimo e empresa divergente recusados; Operador Simples lê sem gravar; Gestor/Administrador/Operador Completo criam/editam; lixeira e aparência ficam restritas aos administradores. Instalação desativada/vencida e assinatura inválida bloqueiam escrita. Revisão antiga retorna conflito sem sobrescrever, e a revisão correta filtra empresa/quadro e avança a versão.
- Build local e remoto com TypeScript aprovados. A primeira checagem local apontou uma declaração oficial do Excel ausente no pacote; ela foi incluída, sem ignorar tipagem ou alterar a biblioteca. Nenhum build remoto falhou por esse motivo.
- 29 verificações HTTP no preview protegido: uma página, 12 recursos Next, oito recursos do quadro e oito operações da API recusando sessão ausente. Os oito arquivos do quadro têm o mesmo hash SHA-256 da fonte. A chave privada não aparece nos corpos verificados.
- Nenhum quadro real foi lido, criado, editado, arquivado ou restaurado. Não houve cobrança nem alteração visual real do perfil.
- PADRÃO AVANTA e manuais da Ava aprovados. A trava real do publicador recusou a Gestão antes do upload.
- O primeiro envio foi reclassificado pelo provedor como produção; a guarda confirmou projeto/SHA e o cancelou imediatamente. O envio seguinte foi confirmado como staging e ficou READY. Identificação Git descritiva conferida. Sem mudança de plano, máquina ou concorrência.

## Ativação pendente do lote

A flag `CRM_WEB_INDEPENDENTE` não foi ativada e a Gestão não foi publicada por esta entrega. O plano conjunto continua bloqueado. Antes da troca, validar sessão e papéis reais, quadros existentes, filtros, movimentação, retornos, exportação Excel, lixeira/restauração, revisão concorrente e restrições comerciais no preview conjunto. Fixture e recusa sem sessão não substituem esse aceite.

Reversão futura: desligar a flag e publicar a Gestão pela fila do lote. Fontes, dados e configurações de origem permanecem preservados. Endereços ainda consumidos continuam atendidos, com encaminhamento para o projeto independente quando ativado.

Detalhes: [registro JSON](crm-separacao-2026-12-12.json).
