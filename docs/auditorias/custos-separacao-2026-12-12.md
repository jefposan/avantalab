# Custos e Precificação — preparado para o lote

Entrega 3.4.0.128. PADRAO-AVANTA 1.25.2. Estado: preview técnico READY e validado; não ativado em produção.

Projeto independente: `avanta-custos` (`prj_wKpBY8NUg35VibsOf13nkLAxq0zH`). Candidato `dpl_EnWkvEQsnuhmk8hJvgyMn8NYfPhz`, staging explícito. Fonte `01b6d90220892f07decba834f7ca8fdac319c6e8`, derivada da main oficial `4c5c7fc`. Cópia isolada; nenhum checkout ou trabalho pendente do outro chat foi alterado.

## Separado

- `/custos`: tela oficial, sem duplicação de UI.
- `/custos/produto`: mesmo editor para incorporação em Vendas.
- `/api/modulos/custos/ajustes` e `/api/modulos/custos/fornecedores`.
- JS/CSS Next com prefixo `/custos-assets` e projeto/build próprios.

Gestão retira apenas essas quatro entradas quando a flag for ligada; a restauração das fontes foi testada também após falha do comando filho. O CSS oficial de ModuloHeader permanece fonte compartilhada. Os catálogos e produtos são os mesmos usados por Vendas/AvantaVendas; não foram copiados dados nem alteradas RLS/RPCs.

Autenticação, concessões, sessões do dispositivo, aparência, OAuth e serviços centrais continuam compartilhados. Reutilizadas somente as três configurações Supabase; nenhuma chave original foi movida, removida ou exposta. Nenhum SQL ou alteração do banco.

## Integração com Vendas

O empacotador de Vendas troca a importação do editor local pelo adaptador remoto somente com `CUSTOS_WEB_INDEPENDENTE=1`. A fonte do formulário é única no módulo Custos. A ponte preserva os callbacks de salvar, cancelar, edição pendente e operação em curso. Origem, janela, empresa e identificador de instância são validados; mensagens atrasadas de outro editor são rejeitadas. Há recuperação de erro/tempo limite de abertura.

O pacote atual de Vendas não foi publicado nem sua flag alterada. Sua atualização deve ocorrer na transição conjunta, depois que o encaminhamento central estiver disponível.

## Verificação local

- 103 testes direcionados de Custos/infraestrutura aprovados, sem falhas: catálogo, importação, tabelas/preços, reajuste, disponibilidade, exclusões com histórico, navegação e contratos novos.
- Build local completo do pacote Custos aprovado, com TypeScript e exatamente quatro entradas próprias. A primeira execução sem rede não conseguiu buscar Inter; a execução com acesso à fonte oficial passou, sem mudar dependências ou desativar validações.
- Tipos Next e TypeScript do pacote Vendas com editor remoto aprovados.
- PADRÃO AVANTA e manuais da Ava aprovados.
- Preview remoto compilado com testes e TypeScript: 18 verificações HTTP passaram, sendo duas páginas, 14 recursos próprios e duas APIs recusando acesso sem sessão. Proteção Vercel preservada; automações temporárias de diagnóstico foram revogadas. A CLI autenticada foi vinculada ao projeto Custos para acessar o preview.
- Guardas adicionais do publicador: 26 testes aprovados, incluindo lote e tentativa inicial cancelada. A guarda admite primeira produção após cancelamento somente se a tentativa for comprovadamente cancelada, sem alias atribuído e sem produção servida.
- A trava real do publicador recusou Gestão antes de qualquer upload.

## Publicação e próximos passos

Nenhum envio da Gestão ou Vendas foi feito para esta entrega. Um primeiro envio de Custos foi classificado implicitamente como produção pelo provedor; a guarda detectou a divergência e ele foi cancelado sem ativar rotas. O envio seguinte foi confirmado como staging e ficou READY. O ajuste posterior da guarda e os registros não alteraram os arquivos do aplicativo testado. Não houve aumento de plano, máquina ou concorrência.

A validação autenticada com a sessão no endereço da Gestão está pendente do preview conjunto do lote; não é substituída por verificação sem sessão no domínio novo. Antes da troca: conferir perfis, dados existentes, busca, importação, tabelas, composição/simulação e o editor de produtos dentro de Vendas. Depois: conferir todas as rotas públicas, recursos, APIs e ausência de build nos projetos não selecionados.

Os encaminhamentos e flags continuam desligados. O plano versionado em `planejamento/separacoes-modulos-em-lote.json` bloqueia novas publicações isoladas da Gestão até preparar os módulos restantes. O lote prevê um preview conjunto e uma entrega de produção, preservando o gate e a reversão por módulo.

Para reverter após futura ativação: desligar a flag e publicar Gestão pelo pipeline oficial; restaurar também o editor local no pacote Vendas se necessário. Dados e configurações de origem permanecem preservados.
