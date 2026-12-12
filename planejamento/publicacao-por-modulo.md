# Publicação por módulo — regra permanente 3.4.0.135

Um pedido genérico de publicação deve seguir os arquivos alterados, sem exigir que o responsável informe o módulo. A escolha do destino não autoriza publicação por conta própria. Esta entrega apenas prepara a proteção; o pipeline principal a adotará após a integração do lote.

## Fluxo

1. No começo do trabalho, criar checkout isolado da main oficial e registrar a base com `node scripts/preparar-escopo-publicacao.mjs CAMINHO_ISOLADO`. A base inteira da entrega é preservada em `avanta-escopo-entrega.json`; não usar somente o último commit. O preparador lê a main pela rede, sem Vercel, e recusa o checkout compartilhado.
2. Implementar e validar. Atualizar resumos em português por destino e `configuracoesAlteradas` quando houver mudança externa de variáveis de build. A lista contém IDs, nunca valores de chaves.
3. Consultar sem upload: `npm run publicar:vercel -- --diretorio CAMINHO_ISOLADO --planejar`. Se necessário, `--base SHA` permite planejamento explícito sobre uma base comprovada. O relatório mostra destinos e arquivos que os exigem.
4. Com autorização já dada, usar o mesmo comando sem `--planejar`, com `--producao` somente para produção autorizada. O CLI encaminha automaticamente aos publicadores isolados; flags antigas são conferidas contra o plano, nunca usadas para sobrepor um destino incompatível.
5. Todos os destinos e resumos são conferidos antes do primeiro upload. Projetos ainda sem cadastro/provisionamento bloqueiam o lote inteiro. Mais de um projeto é enviado sequencialmente, aguardando READY antes do próximo. ERROR, CANCELED, leitura divergente ou tempo excedido interrompem a sequência. A Gestão vem por último, quando necessária.
6. Continuam valendo projeto/equipe, máquina, fila, snapshot limpo, ausência de segredos, base da produção, main exata, testes e TypeScript. Registros por módulo ficam em `output/pipeline/fila-modular-SHA.json`, além dos recibos do publicador existente. Não iniciar outra sequência após resultado incerto sem conferir os recibos e o provedor.

## Propriedade e dependências

O catálogo executável é `scripts/roteamento-publicacao.mjs`. Reutiliza os delimitadores das separações e registra consumidores de helpers compartilhados, como cabeçalho Campo/AvantaPreços, estilos Campo/Marketplaces, contrato Campo/Mobile e helpers Importador/Gestão. Componentes e bibliotecas gerais têm abrangência conservadora; refiná-la exige comprovar os consumidores. Arquivo sem proprietário e nova rota sem cadastro bloqueiam a publicação. Ao criar/mover/remover uma rota, revisar a fronteira e os encaminhamentos antes de publicar.

Versão, changelog, manuais, testes e infraestrutura de publicação não disparam por si só um build de produto. Alterações de runtime, pacote de dependências e configuração de framework são classificadas. O resumo documental de uma entrega não pode esconder commits executáveis anteriores: o diff usa toda a base registrada. Renomeações são vistas como caminho anterior e novo.

Na primeira ativação do lote, `ativacaoConjunta: true` inclui todos os projetos preparados que ainda estão desligados e a Gestão, mesmo quando a preparação já entrou na main antes do SHA-base da entrega. Este campo planeja o alcance; não libera `gestaoPublicacaoConjuntaLiberada`, não cria projetos e não autoriza envios. A revisão dos ajustes paralelos e o aceite autenticado continuam obrigatórios.

## Estado desta preparação

Nenhum upload. Ponto, Campo e Importador ainda precisam de projeto remoto e alvo com ID conferido no publicador oficial, após autorização. A guarda os mantém bloqueados, sem improvisar um destino Gestão. O arquivo AGENTS.md do checkout compartilhado recebeu somente esta orientação permanente, por acréscimo; seus trabalhos paralelos não foram substituídos.
