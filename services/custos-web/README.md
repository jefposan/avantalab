# Custos e Precificação independente — preparação 3.4.0.128

PADRAO-AVANTA 1.25.2. Projeto `avanta-custos`, mesmo repositório. Estado: preparado para validação, sem ativação na Gestão.

Entradas próprias: `/custos`, `/custos/produto`, `/api/modulos/custos/ajustes` e `/api/modulos/custos/fornecedores`. JS/CSS Next em `/custos-assets`; os componentes e estilos oficiais são reutilizados. A fonte do CSS de ModuloHeader continua compartilhada, pois os demais módulos já a utilizam. Não há cópia de formulário ou migração de banco.

Sessão, permissões/concessões, dispositivo, aparência do perfil, OAuth, dados e armazenamento atuais são preservados. O módulo consulta a API central `/api/modulos/acesso`; empresa e contexto visual não concedem acesso. As tabelas de produtos/catálogos continuam compartilhadas com Vendas e AvantaVendas, sob as mesmas RLS/RPCs. As três configurações Supabase são reutilizadas no projeto novo; nenhuma chave original foi movida ou removida.

`CUSTOS_WEB_INDEPENDENTE=1` e `CUSTOS_WEB_ORIGIN` habilitam o encaminhamento na Gestão. Sem a flag, nada muda no produto atual. O compilador exclui apenas as quatro entradas do build e as restaura após sucesso ou falha. URLs antigas permanecem atendidas, pois ainda têm consumidores.

Vendas e Serviços utiliza o editor oficial incorporado de Custos. Seu empacotador, com a mesma flag, substitui somente a importação pelo adaptador `CustosProdutoRemoto`; o formulário roda no projeto Custos. A ponte conserva salvar/cancelar/alterações pendentes/operação em curso, valida origem, janela, empresa e instância e oferece recuperação de abertura. Esse pacote de Vendas só deve ser publicado quando o encaminhamento estiver disponível no lote final, evitando apontar para uma tela ainda ausente na produção central.

Publicador: `npm run publicar:vercel -- --diretorio COPIA --custos` envia staging explícito, sem promoção. `--producao` exige SHA exato da main, base e fila. O pacote executa seus contratos e `next build --webpack` com TypeScript. Gatilhos Git automáticos desligados.

Conforme orientação de 12/12/2026, nenhuma publicação da Gestão ou de Vendas acompanha esta preparação. O lote está em `planejamento/separacoes-modulos-em-lote.json`. A validação autenticada no mesmo endereço depende do preview conjunto da Gestão; ela não é substituída por teste sem sessão no domínio independente. Antes da troca final, validar papéis, catálogos existentes, busca, importação, tabelas/reajustes, composições/simulações e editor dentro de Vendas, usando dados controlados e sem transações financeiras reais. Depois, ativar os projetos na ordem registrada no plano conjunto.

Reversão futura: desligar a flag e republicar o lote da Gestão; para restaurar o editor local, desligar a flag também no pacote de Vendas e publicá-lo. Nenhum dado ou segredo original é removido.
