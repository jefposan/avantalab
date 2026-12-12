# Projetos independente — preparação 3.4.0.130

PADRAO-AVANTA 1.25.2. Projeto `avanta-projetos`. Exclusivo Web, sem inclusão no mobile.

O pacote compila `/projetos`, sua fronteira de erro e quatro APIs: documento (GET/PUT), compartilhados (GET), compartilhamentos (GET/POST/PATCH) e ajustes (PATCH). JavaScript/CSS Next usa `/projetos-assets`. Não copia o formulário, muda o modelo de dados ou aplica SQL.

Sessão, permissões/concessões, política do dispositivo, aparência e OAuth continuam centrais. Dados permanecem em `projetos_documentos` e `projetos_compartilhamentos`, com as RLS/RPCs atuais. Reutilizadas somente as três configurações Supabase, sem alterar ou remover originais. Gestor, administrador e operador completo editam; operador simples visualiza. Convidados mantêm acesso por projeto: observador não grava; editor não altera projetos privados ou de observador.

`Icon`, `Modal` e seus estilos oficiais continuam compartilhados, pois há consumidores em outros módulos. O compilador central retira apenas seis entradas de build (página, fronteira de erro e quatro APIs) com `PROJETOS_WEB_INDEPENDENTE=1` e origem HTTPS. Tudo é restaurado byte a byte após sucesso ou falha. Com a flag desligada, o sistema atual permanece igual.

No pacote, retornos à Gestão usam navegação completa entre zonas; a navegação interna de Projetos permanece no seu router. Convites produzidos pelo servidor apontam para `https://avantalab.com.br/projetos`, preservando os endereços públicos em vez de expor o hostname interno do projeto independente.

`npm run publicar:vercel -- --diretorio COPIA --projetos` envia staging protegido; produção requer `--producao`, main exata, fila, base e identidade. Gatilhos Git automáticos desligados. Build remoto executa testes do contrato e permissões com fixtures antes de Next/TypeScript. Se a Vercel classificar o primeiro preview como produção, a guarda cancela imediatamente apenas o envio recém-criado cuja identidade e SHA forem comprovados. Não cancela outro projeto ou SHA nem repete automaticamente.

Nenhuma publicação ou ativação da Gestão acompanha esta preparação. O lote permanece bloqueado em `planejamento/separacoes-modulos-em-lote.json`. A validação autenticada dos perfis reais, documentos existentes, autosave, mapa/lista/Kanban, importação/exportação e convidados ficará no preview conjunto, antes da troca em produção. Verificação sem sessão no domínio novo não substitui essa etapa.

Reversão após futura ativação: desligar a flag e publicar a Gestão pelo pipeline e pela fila do lote. Fontes, dados e chaves originais permanecem preservados. Endereços ainda consumidos continuam atendidos por encaminhamento, não são apagados.
