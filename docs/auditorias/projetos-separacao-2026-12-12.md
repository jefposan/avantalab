# Projetos — preparado para a entrega conjunta

Entrega 3.4.0.130. PADRAO-AVANTA 1.25.2. Preview técnico READY e validado; flag desligada, sem ativação na Gestão. Superfície exclusiva Web preservada.

Projeto `avanta-projetos` (`prj_vELdkEZKPRegu6htW6hCnYS4rR1N`). Candidato `dpl_2ifMqDrWGs9Y44tLk9q3gw3C4S4b`, staging, fonte `7f1db11418c8526e91b11d46844ed9235c6c0a0b`, derivada da main oficial 3.4.0.129. O checkout compartilhado e seus ajustes pendentes não foram alterados.

## Limites

Separados `/projetos`, a fronteira de erro e quatro APIs próprias: documento, compartilhados, compartilhamentos e ajustes. Recursos Next usam `/projetos-assets`. O compilador central, quando ativado, retira seis entradas de build (cinco endpoints e a fronteira de erro) e as restaura byte a byte mesmo após falha do processo filho.

Icon, Modal e estilos usados por outros módulos continuam compartilhados; não foram movidos ou apagados. Domínio do mapa, autosave, histórico, dados, compartilhamentos, RLS/RPCs e permissões permanecem nas fontes oficiais. Não houve alteração de UI, migração de banco ou integração mobile.

Sessão, concessões, instalação/validade, política de dispositivo, aparência e OAuth continuam no núcleo central. Somente três configurações Supabase foram reutilizadas no destino, sem alterar, remover, mover ou expor originais. A flag `PROJETOS_WEB_INDEPENDENTE` não foi ativada.

O pacote preserva a navegação interna de Projetos; o retorno à Gestão atravessa a zona com navegação completa. Links de convite produzidos no servidor mantêm o domínio público `avantalab.com.br`, evitando links para o hostname interno do projeto independente.

## Evidências

- 65 testes direcionados aprovados: domínio, reorganização/undo, aparência/foco, compartilhamentos, empacotamento, exclusão/restauração de entradas e guardas do publicador.
- APIs reais executadas com fixtures: gestor, administrador e operador completo leem/gravam; operador simples lê sem gravar; anônimo é recusado; observador convidado recebe somente seus projetos/pessoas e não grava; editor convidado não altera observadores ou conteúdo privado. A gravação preserva os projetos não compartilhados e força o companyId correto.
- Build local e remoto com TypeScript aprovados. Rotas compiladas conferidas: tela e quatro APIs, sem páginas de outros módulos.
- 22 verificações HTTP no preview protegido pela CLI vinculada ao projeto correto: uma página, 14 recursos Next e sete métodos de API recusando sessão ausente. Nenhum convite, revogação, atualização visual ou gravação real de documento foi executado.
- PADRÃO AVANTA e manuais da Ava aprovados. A trava real do publicador recusou a Gestão antes do upload.
- A Vercel reclassificou o primeiro envio como produção; a nova guarda cancelou imediatamente somente esse deployment, após confirmar projeto e SHA. A tentativa `dpl_9RK37ZpJbeECdeovxsKUrCwncjuh` não foi ativada. Testes cobrem recusa de cancelamento de outro projeto/SHA. O envio seguinte foi classificado corretamente como staging. Nenhuma alteração de plano, máquina ou concorrência.

## Pendência intencional do lote

Não houve publicação da Gestão. Antes da transição, o preview conjunto deve validar sessão real, perfis, documentos existentes, autosave, mapa/lista/Kanban, importação/exportação, retorno e convidados editores/observadores de diferentes empresas. Teste com fixtures ou sem sessão não equivale a esse aceite autenticado.

O plano `planejamento/separacoes-modulos-em-lote.json` continua bloqueando publicações separadas da Gestão. Depois de preparar os módulos restantes, consolidar um preview da Gestão e uma entrega de produção, sem repetir esse ciclo por módulo.

Reversão futura: desligar `PROJETOS_WEB_INDEPENDENTE` e publicar Gestão pelo pipeline do lote. As fontes voltam ao build central, preservando dados e chaves. Os URLs antigos continuam atendidos por encaminhamento, pois ainda têm consumidores.

Detalhes: [registro JSON](projetos-separacao-2026-12-12.json).
