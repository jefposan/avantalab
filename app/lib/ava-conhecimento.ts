// Revisão 3.4.0.207. A emissão da NF-e aponta caracteres inválidos nos campos dos itens.
// Revisão 3.4.0.206: em Resultado de vendas, a faixa abaixo do gráfico compara o mês selecionado ao anterior.
// Revisão 3.4.0.204: o filtro Origem da venda distingue APP Saldão de Venda direta, inclusive no histórico de pedidos do Asaas.
// Revisão 3.4.0.203: sem impacto operacional. A tabela de resultados sinaliza o mês selecionado em todas as linhas.
// Revisão 3.4.0.202: buscar a venda pelo número enviado ao comprador do Saldão Ofertas.
// Revisão 3.4.0.201: o encerramento da renovação preserva o acesso até o final do período já pago. Se a assinatura aparecer bloqueada antes do prazo, oriente a conferir a vigência com o suporte antes de contratar novamente.
// Revisão 3.4.0.200: foto e identificação da instituição de pagamento no checkout do Saldão Ofertas, sem impacto operacional.
// Revisão 3.4.0.199: alinhamento visual das ações nos detalhes do Saldão Ofertas, sem impacto operacional.
// Revisão 3.4.0.197: login e acompanhamento de pedidos no PWA Saldão Ofertas. Sem impacto operacional nos guias da Ava.
// Revisão 3.4.0.196: a NF-e abre os documentos automaticamente após a autorização. Sem impacto operacional em Gestão.
// Revisão 3.4.0.195: cartão externo na NF-e permite deixar o CNPJ da instituição em branco. Sem impacto operacional em Gestão.
// Revisão 3.4.0.192: o agendamento do pedido confirmado no Saldão Aline abre o WhatsApp administrativo com o código do pedido. Sem impacto operacional em Gestão e AvantaVendas.
// Revisão 3.4.0.185: A remessa avulsa admite saldo negativo e a vinculada pode ser emitida antes da baixa no pedido. Sem impacto operacional em Gestão.
// Revisão 3.4.0.183: Salvar e emitir continua com a revisão da NF-e confirmada pelo servidor. Só alterações concorrentes nos dados exigem conferir a versão salva. Sem impacto operacional em Gestão.
// Revisão 3.4.0.182: Em Vendas e Serviços, Dados da nota → Preenchimento fiscal → Preencher manualmente permite informar a natureza e o CFOP da NF-e sem cadastrar regra. Revise os tributos dos itens e use Salvar e emitir para solicitar a validação e o envio. Regras da empresa continuam disponíveis no modo automático. Remessa de brinde, doação ou bonificação preserva o valor fiscal e fica sem cobrança e com baixa única. Sem impacto operacional em Gestão.
// Revisão 3.4.0.181: Em Custos e Precificação, acompanhe Salvar no rodapé da ficha. O aviso confirma a gravação ou informa o impedimento e preserva os dados digitados. Se o cadastro foi salvo e a gravação dos custos falhou, a mensagem diferencia as duas etapas. Gestão Mobile sem impacto operacional.
// Revisão 3.4.0.180: Na ficha de produtos e serviços de Custos e Precificação, Unidade é compacta, Preço de venda acompanha os dados comerciais quando há espaço, e Descrição ocupa a largura da ficha. Sem mudança operacional em Gestão Mobile.
// Revisão 3.4.0.179: Vendas e Serviços oferece Novo → Fornecedor. Em Custos e Precificação, o botão + no campo Fornecedor da ficha abre o mesmo cadastro e seleciona o fornecedor confirmado. Salve o produto para gravar o vínculo. Gestão Mobile sem impacto operacional.
// Revisão 3.4.0.178: Em Custos e Precificação, Categoria tem lista e botão +. Salvar categoria seleciona o novo nome; salvar o produto confirma o vínculo. Marque uma ou mais subcategorias da categoria escolhida ou use + para incluí-las. Trocar a categoria limpa as seleções anteriores. Catálogos e relatórios de produtos e estoque aceitam filtros de categoria e subcategoria. Gestão Mobile sem impacto operacional.
// Revisão 3.4.0.141: consulta CDI pública passa a executar em São Paulo após timeout; sem impacto operacional nos módulos e sem reconexões.
// Revisão 3.4.0.140: recuperação do CDI na calculadora do site público; taxa manual continua disponível se a origem falhar. Sem impacto operacional nos módulos e sem reconexões.
// Revisão da ativação 3.4.0.139: mesmos endereços, sessão e permissões; sem impacto operacional adicional, sem reconexão.
// Revisão 3.4.0.139: validação autenticada e controle de transição revisados; sem impacto operacional adicional.
// Revisão 3.4.0.139: Candidatos dos módulos e da Gestão serão validados sem promoção, com sessão, permissões e dados preservados. O encaminhamento de teste só atende o endereço de validação e o deployment candidato; domínios dos clientes permanecem fora dele. Sem impacto operacional na produção enquanto a ativação não for validada.
// Revisão 3.4.0.138: Corrigido o empacotamento nos testes da Vercel sem pasta Git, usando inventário versionado e validado antes do envio. Sem impacto operacional na produção; build técnico anterior falhou antes da transferência, sem promoção. Chaves e endereços originais preservados.
// Revisão 3.4.0.137: Build técnico privado autorizado para reutilizar a configuração do Ponto, sem promoção ou mudança de domínio. Sem impacto operacional; não solicitar novas chaves nem reconexões. Ativação conjunta e validação autenticada continuam pendentes.
// Revisão 3.4.0.136: Transporte privado do Ponto preparado sem impacto operacional na produção.  Lote de separações em validação, sem ativação na produção. Reconciliados rolagem da Gestão Mobile e edição de descrição por canal no AvantaPreços; contas, credenciais e permissões originais preservadas. A descrição de catálogo permanece bloqueada no canal Online. Projetos Ponto, Campo e Importador cadastrados no publicador oficial; rotas públicas só mudam após validação autenticada.
// Revisão 3.4.0.135: Importador de Despesas preparado localmente em projeto próprio, preservando conferência humana, recibo, idempotência, rascunhos e centros de custo. Sem impacto operacional em produção. O destino de publicação passa a ser planejado pelos arquivos de cada módulo após integrar a proteção; nenhuma autorização de upload automático.
// Revisão 3.4.0.134: Operações de Campo preparada localmente como projeto independente: administração, PWA do colaborador, voz e ponte dos apps. Sem impacto operacional em produção. Preservar sessões, operação offline, empresa e permissões; Ponto mantém sua própria fronteira. Ativação e validação autenticada aguardam o lote autorizado.
// Revisão 3.4.0.133: Controle de Ponto preparado localmente para execução independente, incluindo administração, marcação e entrada de Campo. Sem impacto operacional em produção; mesmos perfis, sessões, documentos e conexões. Ativação e validação autenticada aguardam o lote autorizado.
// Revisão 3.4.0.132: Gestão Mobile preparada em projeto próprio, ainda sem ativação. Sem impacto operacional agora; conservar /mobile, sessão, OAuth, conteúdo, permissões e contratos iOS/Android. Validação autenticada e em aparelhos pendente do lote conjunto.
// Revisão 3.4.0.131: CRM preparado e ainda desligado, aguardando o lote conjunto. Sem impacto operacional na produção atual. Mesma sessão, dados, papéis, bloqueios comerciais e lixeira.
// Revisão 3.4.0.130: Projetos preparado para execução independente; ativação adiada para o lote conjunto. Sem impacto operacional na produção atual. Preservar sessão e acesso de editores/observadores convidados, sem reconexão.
// Revisão 3.4.0.128: separação de Custos preparada e ainda desligada, aguardando a entrega conjunta da Gestão. Sem impacto operacional na produção atual. Preservar sessão, perfis, catálogos e fluxo do editor em Vendas.
// Revisão 3.4.0.125: AvantaVendas e Conteúdo AvantaVendas independentes; mesmos endereços, sessão própria do app, vínculos, conteúdo e dados. Gestão conserva autenticação e permissões. Não pedir reconexão nem atualização nas lojas por esta entrega.
// Revisão 3.4.0.123: AvantaVendas em preparação de projeto independente; mesmos endereços, sessão própria, contas e vínculos. Sem impacto operacional com a flag desligada.
// Revisão 3.4.0.113: Vendas e Serviços independente; acessar pelo menu da Gestão, com a mesma sessão, perfil, permissões e dados. Não pedir reconexão por causa da separação.
// Revisão 3.4.0.112: datas do detalhe de vendas do AvantaPreços seguem o formato compartilhado com ano curto; Vendas em preparação de execução independente; entrada pela Gestão e mesmo perfil, sem novo cadastro ou reconexão. Produção só muda após validação autenticada.
// Revisado na versão 3.4.0.47: No AvantaPreços, depois de bipar, Salvar custo grava o custo unitário da ficha para o cálculo por conta em Anúncios Marketplace.
// Revisão 3.3.0.103: AvantaVendas protege pedidos e consignados em edição e destaca descontos nos comprovantes. Pendências, ao lado de Publicar, reabre a lista e mostra o total atualizado. O painel agrupa pendências de publicação por campo e mostra as contas afetadas. O atalho abre o campo de correção. Salvar ficha no cadastro também grava as quatro medidas da embalagem e as reutiliza ao reabrir. Ao reabrir a preparação, características de um rascunho com marca ou modelo incompatíveis cedem aos dados do cadastro. No resultado por conta, Conferir embalagem abre as medidas pendentes. Em tela ampla, a prévia acompanha a rolagem com a ficha recolhida ou expandida. Em Marketplaces Web, excluir produto com anúncios exige marcar a confirmação adicional da exclusão conjunta; posts salvos também são excluídos. Ao bipar o EAN em Novo anúncio, confira as medidas da embalagem preenchidas pela ficha ou pelo cadastro correspondente.
// Revisão 3.4.0.19: nos apps compatíveis, a preparação conserva o progresso na reconexão; o retorno ao login local não exige uma preparação intermediária. Se a espera falhar, orientar Tentar novamente sem refazer cadastro nem reenviar credenciais.
// Revisão 3.4.0.18: apps nativos usam bolinhas e percentual em Preparando acesso; AvantaVendas compatível retorna ao login local ao sair. Gestão Web sem impacto operacional.
// Revisão 3.3.0.89: Em Marketplaces Web, confira as quatro medidas da embalagem e o resultado por conta após publicar.
// Revisão 3.3.0.41: campos de Operações de Campo acompanham o teclado virtual, sem impacto operacional.
// Revisão 3.3.0.30: contorno mais claro e fino de Trocar sistema no Controle de ponto, sem impacto operacional.
// Revisão 3.3.0.26: Controle de ponto usa a sessão de Operações de Campo e a identidade do funcionário vinculado.
// Revisão 3.3.0.08: contorno único no foco dos campos do CRM Web; sem impacto operacional nos guias da Ava.
// Revisão 3.2.0.564: Ajustes > Pagamentos em Vendas e Serviços permite cadastrar e ativar formas por empresa. Formas inativas continuam nos filtros quando usadas no histórico.
// Revisão 3.2.0.563: Vendas e Serviços imprime o pedido no modelo compacto A4/A5 com campos de recebimento, conforme Ajustes > Comercial.
// Revisão 3.2.0.562: Marketplaces Web: Consultar pendências fica ao lado de Atualizar. O período é ajustado pelas setas de mês ou por Selecionar datas. As vendas são consultadas no card Vendas.
// Revisão 3.2.0.561: o card branco de navegação permanece montado até a primeira tela estar pronta, inclusive ao atualizar a URL.
// Revisão 3.2.0.560: um novo login sempre usa Preparando acesso, inclusive ao reentrar após sair do Dashboard.
// Revisão 3.2.0.559: entrada institucional separada da navegação em card branco único e sem Cancelar.
// Revisão 3.2.0.558: todos os módulos da Gestão Web exibem um único card Preparando e revelam a tela inicial pronta.
// Revisão 3.2.0.557: Vendas exibe um único card Preparando até a Visão geral estar pronta; consultas complementares continuam em segundo plano.
// Revisão 3.2.0.556: Navegar troca módulos sem recarregar a aba. A Gestão reaparece com a seleção anterior quando já está aberta, e em Vendas as consultas do catálogo e dos indicadores não bloqueiam a navegação.
// Revisão 3.2.0.555: cabeçalho dos módulos horizontal; sem impacto operacional.
// Revisão 3.2.0.530: importação de preços em grade compacta; regras operacionais preservadas.
// Revisão 3.2.0.527: Visão geral de Vendas recebe totais calculados no servidor por período e permissões, com históricos em segundo plano.
// Revisão 3.2.0.526: Estoque usa uma única chave Controlar estoque em Ajustes > Vendas e serviços > Estoque, válida para a empresa ativa. Desligar suspende novas movimentações, reservas, avisos e ações de estoque; não apaga saldos, mínimos, reservas ou histórico. Reativar reutiliza os mesmos dados. Não há mais chave por produto ou pedido nem seleção de locais na operação. Textos reduzidos; local principal aplicado internamente.
// Revisão 3.2.0.525: A abertura da emissão fiscal envia JSON e chave de solicitação; respostas preservam o ambiente real em preparação, assinatura e continuação. O aviso fixo de homologação foi removido. Abrir a preparação não reserva número nem transmite.
// Revisão 3.2.0.524: Notas Fiscais, Clientes, Produtos e serviços, Estoque e Recebimentos usam a mesma linha de resumos compactos de Serviços, com largura distribuída e rolagem horizontal em telas pequenas.
// Revisão 3.2.0.524: Na Visão geral, os cards compactos mostram Total vendido, A receber, Receita recebida e Custos, nesta ordem; Custos respeita a permissão existente.
// Revisão 3.2.0.524: Visão geral inclui Nova nota fiscal nas ações rápidas; o botão abre o formulário avulso existente e respeita a permissão fiscal.prepare.
// Revisão 3.2.0.524: Visão geral comercial e Vendas reutilizam o seletor de período de Anúncios ao lado de Novo pedido, iniciando no mês atual, com setas e intervalo personalizado, sem Todo o período.
// Revisão 3.2.0.524: Navegar mantém Dashboard separado no topo e ordena os módulos pelo nome em português.
// Revisão 3.2.0.523-av215: titular decidiu retirar o reprocessamento geral da av214. Comprovante volta ao fluxo anterior, sem Atualizar conferência, aviso ou scroll extra. Conserva o retrato financeiro gravado, proteções das próximas gravações e reparo pontual da Duda. Não modifica dados antigos em massa nem reverte migrações/proteções do banco. Gestão preservada; retorno ainda não publicado.
// Revisão 3.2.0.521: Vendas Web oferece filtro por mês e total vendido nos pedidos, amplia o resultado financeiro na Visão geral e permite abrir os estornos pelas ações do pedido. Recebimentos prioriza razão social. A confirmação de troca de módulo aparece sobre a tela.
// Revisão 3.2.0.520-av213: AvantaVendas preserva débito/crédito anteriores ao editar/reenviar pedido; só o total do próprio pedido muda o saldo final histórico. Comprovantes antigos inconsistentes exigem revisão, sem correção automática. Crédito legado indeterminado exige conferência para alterar valor. Novos pedidos guardam horário real do servidor separado da data comercial. Gestão Web/Mobile sem impacto.
// Revisão local 3.2.0.516: aviso introdutório de Clientes removido; sem impacto operacional.
// Revisão visual 3.2.0.515: cabeçalho Web de Vendas e Serviços fixo, com espaço pela altura real e rolagem do módulo independente do rodapé externo. Sem mudança operacional.
// Revisão textual 3.2.0.515: confirmação de estorno resumida; sem mudança nas regras ou orientação operacional.
// Revisão visual 3.2.0.515: removidos subtítulo e blocos introdutórios Controle operacional/Política ativa de Estoque, sem impacto nas regras ou operações.
// Revisão 3.2.0.515: Recebimentos oferece Estornar faturamento do pedido inteiro, com confirmação. Estorna parcelas e deixa faturamento pendente (Em separação), preserva estoque/fiscal/histórico; recebido exige estorno prévio. Refaturar não duplica estoque.
// Revisão 3.2.0.515: Em aberto em Recebimentos inclui todo saldo pendente, inclusive vencidos e pagamentos parciais; exclui quitados e totalmente estornados.
// Revisão 3.2.0.515: Recebimentos exibe Data do pedido no lugar do UUID da parcela; pedido e vencimento em dd/mm/aaaa. Detalhes continuam em Ações.
// Revisão visual 3.2.0.515: removidos dois avisos introdutórios de Recebimentos e o botão financeiro inativo, sem impacto operacional.
// Revisão complementar 3.2.0.515: Novo pedido Web oferece Consignado, desativa parcelas/vencimento e não gera contas a receber automaticamente no faturamento. Outra forma reabilita os campos; regras e natureza fiscais não são definidas por essa escolha.
// Revisão complementar 3.2.0.515: pedidos Web atualizam Recebimentos após confirmação do servidor e antes do sucesso do faturamento/cancelamento/devolução, sem aguardar consultas fiscais nem criar parcelas fictícias.
// Revisão 3.2.0.515: Vendas Web mantém três indicadores (estoque, faturamento e nota fiscal); verde concluído, cinza claro pendente. Avisos acima dos popups, margens visíveis e rolagem interna. Sem mudança nas regras de negócio.
// Revisão 3.2.0.510: Vendas e Serviços Web: rodapé lateral não exibe aviso quando certificado e emissão em produção estão disponíveis. Homologação, validação, pendências e desconexão continuam visíveis; mudanças de disponibilidade atualizam o aviso. Sem mudança de regras fiscais ou emissão.
// Revisão 3.2.0.510: Navegar fecha a lista imediatamente ao escolher um destino. A revalidação de acesso e sessão ocorre somente na preparação oficial do destino, sem Validando no painel nem retorno visual à origem antes da troca de documento. Mantém confirmação de edição, bloqueio de gravação, rotas oficiais, recuperação de erro e retorno pelo navegador.
// Revisão 3.2.0.504: Adequação ao CNPJ alfanumérico na chave, assinatura, certificado, transporte, eventos e DANFE, preservando emissão numérica e regras fiscais. Homologação externa autorizada com emitente numérico Saldão Aline e destinatário alfanumérico oficial; cStat 100, protocolo 135260010146989, série 889/número 1. Emitente alfanumérico ainda depende de certificado e ensaio específicos. Laboratório, certificados e dados do teste ficam fora da produção.
// Revisão 3.2.0.494: seletor Web compartilhado à direita dos cabeçalhos principais, antes dos ajustes, com revalidação dos módulos autorizados e proteção de edições/gravações. Gestão Mobile e AvantaVendas independente preservados.
// Revisão 3.2.0.485: Vendas e Serviços: custos são omitidos no servidor sem Visualizar custos; limite de desconto da empresa fica protegido no servidor (padrão 15%), e somente usuários com Aprovar desconto podem ultrapassá-lo. Listas percorrem todas as páginas antes de alimentar buscas e totais, sem publicar carga parcial como completa. Códigos tributários sem suporte no gerador aparecem indisponíveis, sem substituir valores gravados nem alterar regras fiscais. Cadastros e consulta preservam CNPJ alfanumérico, com máscara e validação compartilhadas; CPF e CNPJ numéricos continuam compatíveis. Emitente com letras permanece explicitamente bloqueado até homologar o ciclo completo de chave/assinatura; não prometer essa emissão.
// Revisão 3.2.0.478: Dados para emissão organiza os padrões da empresa em ICMS, IPI, PIS/COFINS, IBS/CBS e CFOP, com grupos expansíveis e acesso às regras específicas. CST e enquadramento IPI são opcionais e persistidos no cadastro fiscal existente; itens que herdam a empresa recebem os valores, preservando exceções. Combinações incompatíveis de IPI são recusadas antes do envio, sem escolher códigos automaticamente. Sem migração ou alteração de cadastros de produção. Ajustes > Empresa e notas > Dados para emissão reúne os padrões; lápis do item mantém exceção somente na nota.
// Revisão 3.2.0.477: Preparação da assinatura recebe explicitamente o ambiente fiscal configurado no runtime, em vez de assumir homologação. Produção e homologação permanecem isoladas; não altera ambiente de notas, série, número reservado, dados, layout ou regras fiscais. Testes dos dois ambientes usam XSD e assinatura efêmera sem transmissão.
// Revisão 3.2.0.476: Preserva o nome do destinatário na normalização repetida entre o mapeamento e a geração do XML de produção. Mantém a validação de nome realmente ausente e o texto obrigatório de homologação. Regressão cobre mapeamento, XML/XSD, assinatura e DANFE com dados sintéticos, sem transmissão. Sem alteração do cadastro, layout ou regras fiscais. Sem nova orientação operacional.
// Revisão 3.2.0.475: Classificações obrigatórias vazias em ajustes antigos da nota deixam de apagar os padrões fiscais atuais da empresa. Exceções preenchidas continuam exclusivas da nota. Editor e validação usam a mesma herança; erro de CST não destaca CFOP por causa do texto de orientação. Sem alterar códigos cadastrados, cálculos ou dados de produção.
// Revisão 3.2.0.474: Resumo da nota mantém posicionamento flutuante centralizado, sem limite de altura nem barra de rolagem interna. Em tela baixa, o conteúdo acompanha a rolagem da página para manter as ações alcançáveis. Correção restrita ao resumo, preservando campos, cálculos e regras fiscais.
// Revisão 3.2.0.473: Configurações fiscais recupera a rolagem interna para alcançar todos os campos, com cabeçalho e rodapé fixos. Listas flutuantes continuam acima do card. Sem alteração de dados ou regras fiscais.
// Revisão 3.2.0.472: CFOP editável com fundo branco e borda visível. Listas pesquisáveis de tributos e CFOP usam camada flutuante sobre cards e rodapés, com reposicionamento na rolagem e limites da tela. Escape fecha primeiro a lista; seleção e regras fiscais preservadas. Sem impacto nas orientações fiscais.
// Revisão 3.2.0.471: Emissão: lápis do item abre ajustes exclusivos desta nota, com abas Dados, ICMS, IPI sem destaque, PIS e COFINS e listas pesquisáveis. Aplicar grava o retrato da nota; Cancelar descarta o popup. Cadastro permanente permanece em ação separada. Regras fiscais, permissões, série e número preservados; sem publicação ou alteração de dados de produção.
// Revisão 3.2.0.470: Configurações fiscais centraliza Padrões da empresa com listas pesquisáveis de origem, CSOSN/CST, PIS, COFINS e CFOP de venda dentro/fora da UF. Usa o mesmo cadastro fiscal, com confirmação de gravação e controle de concorrência; produtos herdam os valores e exceções existentes permanecem protegidas. Consulta e edição de regras fiscais avançadas mantidas. Sem migração ou alteração de dados fiscais de produção durante a implementação.
// Revisão 3.2.0.469: Emissão: Natureza da operação permite buscar CFOP por código ou descrição na tabela oficial IT 2023.002 v2.10; o perfil e Consumidor final continuam vindo do cliente. Itens herdam o CFOP configurado para o destino e permitem exceção editável somente na nota. Regras publicadas, permissões, série, número bloqueado e reservas permanecem protegidos. Aviso de natureza incompatível destaca Natureza; destino diferente do endereço continua destacando Destino.
// Revisão 3.2.0.468: Correção restrita à retomada da tela: notas ainda não concluídas abrem diretamente o editor completo, sem passar pela prévia antiga enquanto o status é consultado. Série e número em prévia vêm da configuração existente quando não há reserva; número já reservado permanece preservado. Nenhuma mudança de regras fiscais, banco, dados gravados ou serviços de emissão.
// Revisão 3.2.0.467: O aviso de ambiente aparece somente em homologação, com a indicação sem valor fiscal. Produção não mostra selo ou texto de ambiente na conferência, detalhes, serviço e liberação fiscal. Os valores internos de ambiente e todas as guardas de emissão permanecem inalterados.
// Revisão 3.2.0.466: Notas persistidas no estado inicial reabrem no editor completo, com resumo e ações laterais, pelo comando Editar nota. Revisões antes da reserva são gravadas com versão e histórico, sem recriar a nota nem consumir número; a preparação usa a revisão mais recente. Produção/homologação são preservadas pela ponte e exibidas conforme o ambiente real. Nota assinada, enviada, autorizada ou de outro ambiente continua protegida. Divergência entre destino e natureza fiscal não é suprimida: o usuário pode conferir e corrigir no editor.
// Revisão 3.2.0.465: AvisoFormulario compartilhado aplica a proposta aprovada: faixa de erro dentro do card de ações, antes de Salvar, com ícone, título curto, mensagem menor, fundo suave e borda discreta. Sem cópia abaixo dos botões. O foco de validação reutiliza o mesmo aviso; nenhum erro geral recebe borda de campo inválido. PADRÃO AVANTA atualizado para 1.24.0.  Avisos da emissão aparecem uma única vez acima das ações. O foco de erro geral não cria mensagem adicional nem marca o resumo como campo inválido. Pendências específicas mantêm destaque e associação acessível ao mesmo aviso. O helper compartilhado preserva o comportamento anterior quando não recebe uma mensagem existente.  Correção interna da criação da emissão: o ciclo fiscal recebe o mesmo ambiente configurado no servidor e usado pela preparação. Produção não é mais comparada ao padrão implícito de homologação. Não exige alteração no cadastro do usuário; não muda ambientes existentes, reservas, números, notas emitidas, credenciais ou liberações de transmissão.
// Revisão 3.2.0.464: Origem nas listas fiscais mostra Nota avulsa, Pedido nº …, Venda rápida ou OS nº …; sem número comercial, mostra apenas o tipo. UUIDs e vínculos continuam intactos e disponíveis nos detalhes. Em pagamento externo (integração 2), código de autorização/EndToEndId pode ficar vazio e a tag cAut é omitida. Cartão integrado mantém a exigência fiscal; valores informados continuam validados.
// Revisão 3.2.0.463: A validação de pagamento eletrônico aponta separadamente integração, CNPJ da instituição e autorização/EndToEndId; a forma selecionada não recebe o erro de outro campo. CNPJ com máscara é normalizado no servidor. Salvar rascunho continua permitindo pagamento incompleto; emissão mantém as exigências anteriores.
// Revisão 3.2.0.462: Identificação no intermediador recebe tooltip padrão: “Informe seu usuário ou identificador na plataforma da venda.”, disponível ao passar o mouse ou focar o rótulo por teclado.  Validação do intermediador separa CNPJ e identificação: a ausência da identificação destaca seu próprio campo, sem marcar um CNPJ preenchido como incorreto.  CNPJ da instituição de pagamento e do intermediador recebem máscara durante digitação e colagem; valores existentes também são formatados na exibição, mantendo somente dígitos no estado e na transmissão.  Novo anúncio mantém rolagem interna e permite continuar a rolagem da página ao atingir o início/fim do formulário; não exige mover o ponteiro às laterais. Não altera bloqueios de popups ou de foco. No seletor de produto da nota, Adicionar item fica à esquerda e Novo produto à direita, com ações e cores preservadas.
// Revisão 3.2.0.459: Gestão Mobile mantém Meus perfis sincronizado com o financeiro do perfil aberto; comparação usa todos os centros. Atualização visual não confirma envio da fila. Web React/AvantaVendas sem impacto operacional.
// Revisão 3.2.0.458: Marketplaces: pedidos recolhidos mostram produto e valor; busca por nome, pedido ou valor fica à esquerda de Conta, Situação e Canal. Ao expandir pedido do Mercado Livre, Condições da compra consulta pagamento, parcelas, frete do comprador, frete do vendedor, taxas e líquido após esses descontos. Dados ausentes ficam Não informado; líquido não confirma repasse nem altera nota fiscal. Rateio de frete compartilhado segue o financeiro. Atualizar pós-venda refaz a consulta. Histórico do navegador desativado no seletor de produtos da nota.
// Revisão 3.2.0.457: Todo produto novo começa disponível no catálogo interno, inclusive cadastro pela nota, cadastro direto, insumo fiscal e importação. O usuário pode desmarcar Disponível no catálogo. Importação de edição com indicador vazio preserva a escolha existente. Preço zero não oculta o item; informe o preço correto ao vender ou emitir. Isso não ativa a publicação do catálogo no AvantaVendas. Na nota, salvar atualiza o catálogo e seleciona o item para Adicionar item.
// Revisão 3.2.0.456: Ao abrir Custos ou cadastrar produto na nota, um perfil sem catálogo recebe Catálogo local, já selecionado, ativo somente em Vendas e Serviços e sem publicação no AvantaVendas. Catálogos existentes, inclusive desativados, não são modificados; excluídos não são reativados. Somente usuários com permissão de edição podem iniciar o catálogo.
// Revisão 3.2.0.455: Na nota, + Novo produto abre o cadastro oficial de Custos e Precificação em popup. Após salvar e confirmar a atualização do catálogo, o produto fica selecionado; use Adicionar item para incluí-lo. Cancelar preserva a nota; alterações não salvas pedem confirmação. O acesso respeita catalog.create e as permissões de Custos. Se o produto não estiver publicado no catálogo de Vendas, a tela avisa e oferece Atualizar lista.
// Revisão 3.2.0.454: Salvar nota avulsa permite rascunho sem itens ou pagamento completo, mantendo cliente obrigatório. Reabra na Central Fiscal para continuar. Somente Salvar e emitir exige os dados completos. Rascunho não reserva número nem movimenta estoque ou financeiro. Adicionar item habilita após selecionar um produto; avisos não deslocam a busca.
// Revisão 3.2.0.453: telefone e e-mail do cliente opcionais; consulta CEP do cliente informa sucesso e endereço parcial, orienta preenchimento manual e descarta resposta antiga.
// Revisão 3.2.0.452: destinatário sem seleção oferece Novo cliente em popup; selecionado oferece lápis Editar, preservando a nota.
// Revisão 3.2.0.451: aviso fiscal compacto junto ao título; resumo fiscal centralizado na coluna lateral acompanha rolagem; telas de uma coluna mantêm fluxo normal.
// Revisão 3.2.0.450: série da NF-e carregada do cadastro; número protegido em leitura, prévia até a reserva definitiva na emissão.
// Revisão 3.2.0.449: em Conteúdo AvantaVendas, tocar no nome do produto abre a edição também no mobile e na busca.
// Revisão 3.2.0.448: popup central Salvando configurações permanece até confirmação e devolve erro ao formulário preservado; salvar configurações aguarda confirmação, conserva edição em falha e não inclui regras gerais nos novos modelos; regras gerais renomeadas para operações não previstas; consumidor final com destino Qualquer inclui fora da UF.
// Revisão 3.2.0.447: regras fiscais com nomes completos e tooltip padrão; sem alteração de procedimento fiscal.
// Revisão local 3.2.0.425: continuar pesquisa em outras lojas após descarte, com duas rodadas limitadas. Publicação pela main autorizada, em preparação.
// Revisão local 3.2.0.424: ML primeiro; complemento web com IA apenas abaixo de três vendedores, validado na origem. Migração aplicada; publicação pela main autorizada, em preparação.
// Revisão 3.2.0.423: diagnóstico ML administrativo com códigos sanitizados, confirmação de identidade e controle JEFF de leitura em produção.
// Revisão local 3.2.0.422: coleta completa com prioridade de várias ofertas; aceita uma ou duas válidas ao final. Sem publicação.
// Revisão 3.2.0.420: preços diretos do catálogo ML, sem IA automática; resultados recolhidos. Migração aplicada; publicação pela main em preparação.
// Revisão 3.2.0.419-av201: dashboard do Vendas detalha Total recebido por forma e consignados por cliente. Ficha real de Clientes sem compra, com retorno à lista/ordem/rolagem; sem migração, escrita financeira ou mudança da Gestão.
// Revisão 3.2.0.417: reservas no AvantaPreços e na linha de ações do estoque Web.
// Revisão 3.2.0.400: logos institucionais Web/Mobile em WebP sem perdas; mesmo slogan e contraste, sem mudança de dados ou autenticação.
// Revisão 3.2.0.391: a NF-e de produção da Tridium depende da liberação do servidor. Em retorno incerto, consulte a mesma nota e preserve sua numeração.
// Revisão 3.2.0.390: a Tridium pode testar a conexão da SEFAZ-SP de produção no painel do certificado, sem emitir.
// Revisão 3.2.0.387: aviso de cancelamento dispensado permanece oculto em Marketplaces.
// Revisão 3.2.0.386: próxima rolagem nos blocos de Marketplaces da Gestão Web.
// Revisão 3.2.0.384-av198: no AvantaVendas, rodapé só para falhas, validações no formulário e pendências na sincronização.
// Revisão 3.2.0.383: dispensa de avisos informativos no Marketplaces da Gestão Web.
// Revisão 3.2.0.382: confirmação de despesa na data lançada na Gestão Web e Mobile.
// Revisão 3.2.0.379: faturamento mensal de Marketplaces nas Receitas da Gestão.
// Revisão 3.2.0.378: ações em lote e confirmação da situação de venda em Marketplaces na Gestão Web.
// Revisão 3.2.0.377: DANFE mostra IE real, ISENTO ou traço; indicador de contribuinte não é inscrição estadual. Nenhuma mudança de XML ou procedimento de emissão.
// Revisão 3.2.0.376: NF-e Web conserva a origem real das reservas e a conferência persistida do servidor; nova série não herda reserva de outra nota. Não solicitar configuração local demonstrativa para emitir rascunho salvo.
// Revisão 3.2.0.375: sem alteração no roteiro; preparação da NF-e corrigida por trava privada, sem liberar alteração de retratos fiscais ao runtime.
// Revisão 3.2.0.358: Marketplaces permite fechar todos os avisos de venda; página inicial compartilha componente com proteção de sessão validada.
// Revisão 3.2.0.351: CFOP alterado explicitamente na revisão de nota rejeitada vale só para a nota, sem alterar tributos herdados, produto ou empresa. A UF e a estrutura fiscal continuam validadas.
// Revisão 3.2.0.350: NF-e rejeitada oferece Corrigir nota; edita destinatário, itens, valores, pagamento e observações. Salvar alterações não envia nem altera pedido/estoque/receitas; conserva número e histórico. Selecionar explicitamente PIX por chave/QR estático (20); não presumir tipo de PIX nem substituir cobrança dinâmica sem os dados correspondentes.
// Revisão 3.2.0.349: corrigido erro interno de raiz NFe na validação do XML compacto. Não pedir alteração de cadastro ou numeração; conferência e Salvar e emitir permanecem iguais.
// Revisão 3.2.0.348: nota rejeitada persistida usa a conferência do servidor. Não solicitar recadastro de credenciamento por uma prévia local de demonstração. Correção e envio permanecem validados no servidor.
// Revisão 3.2.0.347: rejeição 588 em Vendas e Serviços Web é técnica, por formatação do XML. Não orientar editar produto ou regra fiscal para esse código. A conferência corrige automaticamente no próximo Salvar e emitir, preservando dados, série, número e histórico. Salvar/Cancelar não transmitem.
// Revisão 3.2.0.346: Vendas e Serviços Web usa conferência com Salvar, Salvar e emitir e Cancelar. Falhas/rejeições ficam na conferência; autorização abre documentos salvos. Situação da nota abre consulta pública oficial, no ambiente correspondente, com chave para copiar. Não orientar consultar/verificar envio como etapa de emissão.
// Revisão 3.2.0.345: Vendas e Serviços Web permite Retomar emissão somente após consulta oficial 217 para envio sem recibo/autorização, conservando XML/chave/série/número. Falta de comunicação não libera reenvio; Salvar e emitir exige nova ação explícita. AvantaVendas não emite notas.
// Revisão 3.2.0.344: Vendas e Serviços Web abre o resultado fiscal salvo; nota autorizada mantém DANFE/XML para baixar/compartilhar sem consulta à SEFAZ. Verificar envio serve somente à falta de confirmação, sem retransmitir. AvantaVendas não emite notas.
// Revisão 3.2.0.307: Custos usa exclusão lógica: retira o cadastro das operações, preserva composição, preços, versões e lançamentos anteriores e o identifica como Excluído nos históricos.
// Revisão 3.2.0.305: impressão nativa e download PDF/TXT em Marketplaces Web.
// Revisão 3.2.0.304: recuperação de sessão na Gestão Web sem limpar dados do navegador.
// Revisão 3.2.0.303: PDF térmico 100 × 150 mm em Vendas de Marketplaces; TXT preservado.
// Revisão 3.2.0.302: Online inicia no Ideal e Saldão no Médio; valores manuais de anúncios/posts têm prioridade no próprio canal. Post não altera Online; referência continua base de cálculo.
// 3.2.0.300: Vendas de Marketplaces baixa somente a etiqueta TXT, com pedido e produto no nome; sem ZIP/PDF de controle. Enviar pelo utilitário configurado na L42DT. Não há impressão direta pelo navegador e download não confirma impressão.
// 3.2.0.299: Gestão Mobile ordena despesas/receitas da mesma data com a última inclusão acima, independente da direção entre dias. Usa criação, não edição; sem mudança de valores ou backend.
// Instalação por link compartilhado: título da página/PWA sempre Saldão Aline; produto continua identificado na prévia social e no conteúdo.
// Ofertas 3.2.0.297: novas instalações usam o nome Saldão Aline no manifesto e metadados; atalhos existentes podem precisar ser recriados.
// Ofertas 3.2.0.297: Entrar no grupo centralizado no espaço restante do topo quando Instalar estiver oculto; sem alteração de links ou instalação.
// Vendas Web 3.2.0.297: detalhes continuam rolando internamente; ao atingir as bordas, a rolagem passa para a página, sem precisar mover o ponteiro às laterais.
// 3.2.0.297: cancelamento de venda direta compacto em telas largas, responsivo em telas pequenas. Zero não repõe estoque; devolução física e regras existentes preservadas.
// 3.2.0.296: cabeçalho Ofertas opaco e sticky, viewport cover e área segura integrada. Não há tarja artificial; demais PWAs e ações preservados. Efeito visual exige validação no iPhone após publicação.
// 3.2.0.295: Catálogo público: contatos do produto preenchem mensagem de oferta com nome/link; flutuante identifica origem Ofertas Saldão Aline sem produto. Cliente revisa e envia. Voltar ao topo aparece após rolar, acima do WhatsApp, e preserva busca/filtros. Posts, grupo e demais módulos preservados.
// 3.2.0.294: Catálogo público com topo compacto aprovado, título centralizado e filtros completos Todos / Produto novo / Produto com detalhes ou avaria sem caixa alta. Estoque e ordenar na mesma linha; logo, grupo e instalar na faixa superior. Compra, contatos, busca, compartilhamento, cópia e dados preservados. Outros ambientes sem impacto operacional.
// 3.2.0.293: Catálogo público: link geral usa prévia Saldão Aline Ofertas; link por produto usa sua foto. Filtros mobile na mesma linha, alvos 48px. Compartilhamento nativo, cópia Web, links e demais fluxos preservados.
// 3.2.0.292: Ofertas públicas: logo/PWA Ofertas, Instalar e grupo lado a lado, filtros Produto novo e Produto com detalhe ou avaria. Compra exibe marketplace e preço sem nomes de contas. Compartilhar abre menu nativo no mobile; Web tem Copiar link com confirmação. Link abre o produto selecionado; Ver todas as ofertas retorna ao catálogo. Oferta sem saldo fica indisponível. Condições reais e demais fluxos preservados.
// 3.2.0.291: Catálogo público Saldão Aline /ofertas/saldao-aline, sem login. Busca e filtros Online/Saldão; cliente escolhe conta/preço do anúncio Online. Saldão tem dois contatos WhatsApp. Estoque separado e atualização periódica; não reserva, altera preços ou saldo. Preço/condição ausentes pedem consulta; sem regra percentual. Aplicativos e financeiro sem impacto operacional.
// 3.2.0.290: post/link inclui Condição; Novo, Usado, Recondicionado, Avaria e Com detalhe nos estoques. Online exige escolha explícita; Avaria/Com detalhe pedem descrição. Não muda anúncio nem imagens salvas automaticamente.
// 3.2.0.284 substitui a regra percentual: De=média consultada; Por=preço anunciado válido da conta. Sem percentual, desconto calculado ou bloqueio por divergência; demais validações preservadas.
// 3.2.0.283: AvantaPreços Criar post: escolher Online/link ou Saldão/imagem quando ambos têm saldo. Online escolhe conta/anúncio ativo. De=média consultada; 💰 POR APENAS=90% da média. Preço do anúncio divergente bloqueia geração, sem alterações automáticas. Gerar reconfere e compartilhar envia texto/link, sem imagem. Posts em imagem preservados.
// 3.2.0.282: conta já em sincronização aguarda e retoma em segundo plano, sem aviso indevido; falhas reais ou ocupação persistente permanecem visíveis.
// 3.2.0.281: Contas conectadas é compacto, sem resumos de catálogo nem mensagens persistentes de sucesso; falhas continuam visíveis e complementação segue em segundo plano.
// 3.2.0.280: EAN e pesquisa ficam fixos junto ao cabeçalho do Novo anúncio durante a rolagem.
// 3.2.0.280: Novo anúncio rola integralmente em região contida; cabeçalho fixo e prévia centralizada dentro do card. Demais seções acessíveis por atalhos.
// Refinamento 3.2.0.280: conferência de conteúdo do Novo anúncio ganha título destacado e separação visual; indicadores e ações Completar mantidos.
// Refinamento 3.2.0.280: removido texto explicativo sobre buscar nota acima de 70 no Novo anúncio; checklist de conteúdo e medidores permanecem.
// Refinamento 3.2.0.280: retirada apenas a orientação textual abaixo da área de fotos do Novo anúncio; upload, capa e validações permanecem. Sem mudança operacional nos demais ambientes.
// Revisão 3.2.0.280: Marketplaces Web > Novo anúncio usa prévia compacta com miniatura/nome/EAN, faixa de preço e quantidade e metadados em duas colunas. Categoria completa, descrição/características e orientação/ficha Magalu ficam no expansor. Centralização/rolagem, valores dinâmicos e publicação preservados. Outros ambientes sem impacto operacional.
// Revisão 3.2.0.279: Marketplaces Web não gera pendência por pontuação abaixo de 70; acompanhamento é manual pelo medidor, anúncio e objetivos, que permanecem disponíveis. Avisos reais de estoque/vendas/vínculos/sincronização preservados. Outros ambientes sem impacto operacional.
// Revisão 3.2.0.278: Gestão Web > Marketplaces > Conferir saldos verifica origem única e vínculos de User Products antes de liberar sincronização; não bloqueia apenas por user_product_id. Full/depósitos/variações/kits/vínculos incompletos continuam bloqueados com motivo. Releitura não autoriza reposição antiga automaticamente; só afirmar conclusão com retorno de cada conta. Outros ambientes sem impacto operacional.
// Revisão 3.2.0.277: Gestão Web > Marketplaces > Novo anúncio usa rolagem integral da página, cabeçalho fixo sob navegação e prévia centralizada na altura útil. Em telas estreitas/baixas, prévia segue fluxo. Folga final e validação/publicação preservadas. Outros ambientes sem impacto operacional.
// Revisão 3.2.0.276: Marketplaces preserva autorização de reposição pendente na mesma revisão/saldo entre releituras de contas. Venda/nova revisão ou envio concluído não herda autorização. Migração aplicada ao banco de produção; não afirmar sincronização concluída sem retorno por conta. Outros ambientes sem impacto operacional.
// Revisão 3.2.0.275: no dashboard Web, sincronização de configurações é silenciosa, sem tarjas de salvamento/sucesso no menu; falhas continuam informadas. Gestão Mobile e AvantaVendas sem impacto operacional.
// Refinamento 3.2.0.274: preço confirmado reflete imediatamente em linhas e cabeçalho, com edição aberta e sem aguardar recarga. Leitura anterior não restaura valor antigo; pendência não simula confirmação. Backend salva e retorna o mesmo retrato validado. Referência de preço permanece independente.
// Revisão 3.2.0.274: Marketplaces Web: Anunciados > Ver anúncios > Editar todos os anúncios fica na faixa do estoque compartilhado, fora dos editores individuais. Uma revisão para preço, informações, fotos e ficha técnica editáveis, somente alterações explícitas, conferência de todos os destinos e uma confirmação. Preço de referência/estoque/regras ML preservados. Remove antigo botão de preços em todas as contas. Outros ambientes sem impacto operacional.
// Revisão 3.2.0.273: Marketplaces Web oferece Editar preços de todas as contas no preço de venda do anúncio. Um valor para todos os vínculos do mesmo marketplace; valida todas as contas antes do primeiro envio, confirma por destino e interrompe sem repetição em falha/incerteza. Referência e demais campos preservados. Recarregar preços mantém o valor digitado. Conflito individual só considera dados e permissões pertinentes, sem horário/tarifas auxiliares. Outros ambientes sem impacto operacional.
// Revisão 3.2.0.272: Anunciados Web compara preço anunciado/faixa com Mínimo, Médio e Ideal pela referência e percentuais da empresa. Indisponível não vira zero. Qualidade do anúncio com situação abaixo da barra. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.271: Revisar anúncio Web permite rolar todos os campos até as ações finais, mantendo o cabeçalho acessível. Sem alteração de pontuação ou publicação. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.270: Publicação de catálogo Web não regrava descrição oficial após criar item. Confirmação existente conclui quando todas as contas têm sucesso; falha parcial fica visível na revisão individual, sem novo envio. Nenhum novo botão/fluxo. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.269: Preparação Web reconfirma ficha oficial sem GTIN pela busca exata atual do EAN, com origem única, marca/modelo e variantes comprovadas. Regra geral para produtos/contas; não libera anúncios comuns nem nomes por semelhança. Demais ambientes sem impacto operacional direto.
// Revisão 3.2.0.268: Preparar anúncio Web recupera procedência de pesquisa Web/AvantaPreços só com origem única da empresa, ficha ativa, EAN confirmado e sem conflito de variante. Reabrir preparação; não altera cadastro/estoque. Sem origem segura, mantém limite local e revisão. Demais ambientes sem impacto operacional direto.
// Revisão 3.2.0.267: Nome oficial de catálogo ML não é recusado localmente pelo limite de título comum; /items/validate continua obrigatório. Sem associação confirmada ao catálogo, anúncio local/perfil mantém limite da categoria. Não inferir catálogo apenas por nome ou página longa.
// Revisão 3.2.0.266: Pesquisa EAN Web/AvantaPreços prepara nome compacto até 60 caracteres com marca/modelo confirmados; preserva tipo e variantes, sem truncar identidade. Casos sem compactação segura pedem revisão; não migra nomes já cadastrados. Vendas sem impacto operacional.
// Revisão 3.2.0.265: Cabeçalho de produtos e estoques Web oferece Copiar nome e EAN, sem expandir ficha, com indicação de EAN não informado. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.264: Popup Publicando Web sem frase redundante; confirmação de sucesso centralizada. Sem impacto operacional nos demais ambientes.
// Revisão 3.2.0.263: Novo anúncio Web tem folga de rolagem após as ações finais para centralizá-las na tela; sem alteração de fluxo. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.262: Novo anúncio Web não mostra tarja de sucesso ao salvar nome ou ficha. Salvamento automático, confirmação e erros preservados. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.261: Novo anúncio Web valida o tamanho do nome durante a digitação e salva nome válido ao sair do campo. Publicar tenta salvar correção pendente; falha preserva edição. Após salvar, revisar frete e confirmação. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.260: Vendas Web oferece Térmica L42DT 100×150mm e PDF comum. Baixar etiqueta térmica entrega ZIP ZPL2 oficial; extrair e imprimir TXT/ZPL pelo Direct Print ou utilitário compatível no Windows, com papel 100×150 e tamanho original. Download não confirma impressão; exige driver/utilitário local. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.259: Categoria no Novo anúncio ML exibe nome e caminho completo oficial; resumo usa o caminho. Falha de consulta indica indisponibilidade para revalidar, sem exigir interpretar códigos. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.258: Preparar anúncio alinha o início do card abaixo de toda a navegação Web, mesmo durante o carregamento; demais ambientes sem impacto operacional.
// Revisão 3.2.0.257: Publicar no Novo anúncio Web abre popup de espera; sucesso confirmado mostra Publicação concluída por 2,5s, erro fecha e direciona ao campo/diagnóstico. Resumo lateral sem textos operacionais. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.256: ações Cancelar anúncio, Revalidar dados e Publicar centralizadas no Novo anúncio Web; sem impacto operacional.
// Revisão 3.2.0.255: Publicar sem confirmação destaca a área do checkbox em vermelho e leva o foco até ela; marcar remove o destaque. Vale no Novo anúncio Web individual/multiconta; demais ambientes sem impacto operacional.
// Revisão 3.2.0.254: Novo anúncio Web deixa de mostrar a tarja de ficha preparada na abertura ou troca de conta; erros e resultados de publicação preservados. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.253: produtos sem anúncio mostram Preparar anúncio acima de Expandir com qualquer saldo Online; botão de Publicação volta ao verde. Preparar não envia anúncio; validações de saldo e contas preservadas. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.252: Estoques Web reúne busca por nome/código/EAN e leitor na linha das pílulas, em metade da largura no desktop e abaixo em telas estreitas; sem título visível. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.251: espaçamento e centralização das pílulas do produto Web; sem impacto operacional.
// Revisão 3.2.0.250: Nos Produtos cadastrados Web, Preparar anúncio e Expandir usam pílulas iguais; o preparo usa só texto compacto. Critério da ação não muda. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.249: Nos Produtos cadastrados Web, produto sem estoque Online informado e sem anúncio exibe Preparar anúncio acima de Expandir. Abre somente a preparação; publicar continua exigindo saldo Online confirmado. Com anúncio vinculado, o atalho não aparece. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.248: No Novo anúncio Web, referências Mínimo, Média e Ideal aparecem no cabeçalho, à direita do título; em tela estreita seguem para a linha abaixo. Valores, cálculos e publicação permanecem iguais. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.247: Após selecionar as contas no Novo anúncio Web, escolha Publicações iguais para usar os dados e o preço em conjunto, ou Publicações distintas para abrir cards de preço/frete por conta. Frete continua validado por destino; pendência abre revisão individual antes de publicar. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.246: diagnóstico administrativo Web em /marketplaces/diagnostico-precos testa API do ML sem IA, sem alterar anúncios nem salvar médias não validadas. Não substitui a pesquisa atual. Mobile e Vendas sem impacto operacional.
// Revisão 3.2.0.245: No Novo anúncio Web, avisos e detalhes técnicos ficam em um rodapé próprio abaixo do painel, separado das ações e da prévia. Leia o retorno antes de ajustar ou publicar. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.244: Novo anúncio do Mercado Livre oferece Todos para selecionar de uma vez todas as novas contas disponíveis. Contas já anunciadas ou com envio pendente permanecem bloqueadas; validação e frete continuam por destino antes da publicação. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.243: preparação Web reúne Conta, EAN/leitor, Nome/marca/modelo, Pesquisar e Cancelar em uma linha. Um botão pesquisa EAN ou texto; digitar em um limpa o outro. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.242: aviso de pesquisa de preços centralizado no card; sem impacto operacional nos ambientes.
// Revisão 3.2.0.241: preparação Web mostra Mínimo/Média/Ideal em topo fixo, a partir da referência salva e percentuais do perfil; dados à esquerda têm rolagem própria. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.240: no Marketplaces Web, abrir Vendas, Anunciados, Estoque, Produtos cadastrados ou Resultados recolhe os outros quatro. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.239: objetivos pendentes da ficha Web começam ocultos; Ver/Ocultar objetivos pendentes alterna a seção e fechar o produto reinicia oculto. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.238: revisão Web reconfere conflito antes do envio e preserva rascunho; nova confirmação é obrigatória. Falha parcial/incerta: Conferir mantendo rascunho consulta a situação, sem repetir escritas. Qualidade por conta mostra anúncio, nota e cálculo; consolidado é a menor nota do ML. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.237: correção interna do contrato de características ao salvar nome local, sem novo fluxo operacional. Contador de nome com estilo de ajuda. Instruções .235/.236 preservadas; demais ambientes sem impacto operacional.
// Revisão 3.2.0.236: salvar conteúdo de ficha oficial não reenviará seu nome para renomear o cadastro. Caso Lenoxx MLB31674: limite real consultado 60, nome atual 67. Corrigir nome local e Salvar ficha; conferir contas/frete conforme .235. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.235: Marketplaces Web: Conferir cadastro do título foca Nome do produto local. Corrigir e Salvar ficha antes de publicar; limite vem da categoria. Cada conta precisa conferir seu frete e eventual ciência do custo indisponível. Recusa oferece detalhes técnicos por conta; nome oficial do catálogo protegido. Mobile e AvantaVendas sem impacto operacional.
// Revisão 3.2.0.234: Editar cadastro salva características manualmente com os demais dados, sem alterar estoque/anúncios; EAN técnico deve coincidir com o cadastro. Ambiguidade na leitura abre escolha explícita com ficha/foto/tensão/potência disponíveis; EAN divergente é bloqueado. AvantaVendas sem impacto.
// Revisão 3.2.0.233: Resultado de vendas no Marketplaces Web inicia recolhido; expansão manual e atalho Resultados preservados. Demais ambientes sem impacto.
// Revisão 3.2.0.232: restaura preço e fonte da pesquisa sem depender de HTML direto das lojas; mantém EAN/variante, média de oito, custos e gravação. Não altera especificações silenciosamente.
// Revisão 3.2.0.231: atualizar saldo ao lado direito de Nova pesquisa; Outras ações preservadas.
// Revisão 3.2.0.230: botão único consulta marketplace e saldo local; divergência exige confirmação, sem alteração automática.
// Revisão 3.2.0.229: descrição completa dentro de Características, antes dos atributos, recolhida ao abrir. Sem impacto no AvantaVendas.
// Revisão 3.2.0.228: topo de saldos compacto com Total e estoques em cards; ações preservadas, sem impacto no AvantaVendas.
// Revisão 3.2.0.227: descrição básica no novo post, detalhe opcional na legenda e preços De/Por; versões anteriores preservadas. Sem alteração de estoque; sem impacto no AvantaVendas.
// Revisão 3.2.0.226: AvantaPreços — saldos no post são indicadores sem clique, seleção ou bloqueio. Todos soma estoques, desconhecido é Indisponível; saldo relido na abertura orienta preço manual. Não altera preço, imagem ou estoque. Substitui os bloqueios da .225; sem impacto no AvantaVendas.
// Revisão 3.2.0.225: AvantaPreços — Criar post/Post pronto mostram Todos e estoques com quantidades atuais no topo; três botões por linha e quebra para extras. Todos soma, desconhecido não vira zero. Seleção zero/indisponível bloqueia gerar/compartilhar; reabrir consulta saldo. Não muda preços, cadastro, saldos ou anúncios, não reserva unidade. Filtro da lista preservado. Sem impacto no AvantaVendas.
// Revisão 3.2.0.224: AvantaPreços — base da empresa tem Visualizar produtos: Todos ou estoque ativo Online/Saldão etc. Estoque selecionado filtra saldo positivo antes da busca/paginação e mostra quantidade dele. Todos mantém base completa. Retorno do produto e ajuste de estoque atualizam lista. Não reserva unidades, sem impacto no AvantaVendas; sem alteração de saldo.
// Revisão 3.2.0.223: AvantaPreços — Criar post escolhe foto do cadastro/galeria/câmera; Gerar e salvar grava arte e campos no sistema por produto/empresa, não no navegador. Reabrir recupera; Editar post gera nova versão. Compartilhar envia imagem salva e legenda De ~valor~ / Por *valor*. Sem Copiar legenda. Outros usuários autorizados/aparelhos acessam o mesmo post. Preserva cadastro/estoque/anúncios; conflito exige reabrir. Substitui .220–.222, sem impacto no AvantaVendas.
// Revisão 3.2.0.222: arte de post local com Detalhes maiores, peso normal e maior respiro abaixo das etiquetas. Post salvo só atualiza a arte por Editar → Gerar e salvar. Sem impacto no AvantaVendas; não publicado.
// Revisão 3.2.0.221: AvantaPreços local remove Copiar legenda e área de cópia manual; Compartilhar post mantém imagem e legenda automática. Substitui a orientação anterior de copiar. Sem impacto no AvantaVendas, não publicado.
// Revisão 3.2.0.220: AvantaPreços local — Criar post: foto do cadastro/galeria/câmera; Gerar e salvar guarda PNG e campos neste navegador por empresa/usuário/produto. Reabrir permite Editar ou Compartilhar. Legenda com descrição, De ~valor~ e Por *valor*, Copiar legenda como alternativa. Sem sincronização entre dispositivos; limpar navegador apaga posts. Sem mudar cadastro/estoque, não publicado. Sem impacto operacional no AvantaVendas.
// Revisão 3.2.0.219: Preserva custos já apurados quando sincronizações mantêm os mesmos totais. Cache considera a revisão do pedido no provedor, não uma simples regravação local. A lista mantém sua página durante atualizações em segundo plano; Atualizar relê a lista. Mudança de filtros/mês continua isolando resultados. Falha de nova consulta identifica os últimos custos confirmados; não inventa valores. Consulta real do ML validada na 3.2.0.218 (25 pedidos em outubro); demais ambientes sem novos passos.
// Revisão 3.2.0.218: sem impacto operacional; centralização horizontal dos avisos connectionMessage no Marketplaces Web.
// Revisão 3.2.0.217: Web: selecionar mês e Ver vendas do mês abre lista interna com mesmos filtros, 25/página e total confirmado do mês inteiro. Canceladas/estornadas/pendentes fora do total; detalhes no nome do produto. Trocar mês/filtros reinicia página; voltar ao ano oculta. Custos ausentes A apurar, sem validação real local sem chave. Demais ambientes sem impacto operacional. Local, não publicado.
// Revisão 3.2.0.216: Marketplaces Web: atalho inferior Resultados abre e alinha Resultado de vendas, preservando filtros. Demais ambientes sem impacto operacional. Local, não publicado.
// Revisão 3.2.0.215: Resultado de vendas Web: clicar na linha do mês também seleciona a composição; repetir retorna ao ano, igual às barras. Demais ambientes sem impacto operacional. Local, não publicado.
// Revisão 3.2.0.214: sem impacto operacional; destaque de hover na linha mensal de Resultado de vendas no Web.
// Revisão 3.2.0.213: Expandir Resultado de vendas alinha abaixo da navegação fixa. Não rola ao recolher/atualizar. Demais ambientes sem impacto operacional. Local, não publicado.
// Revisão 3.2.0.212: sem impacto operacional; retirada da borda superior colorida do Resultado de vendas no Web.
// Revisão 3.2.0.211: Quadro Resultado de vendas compacto; selecionar o mês pelas barras detalha a cascata, novo clique retorna ao ano. Consulta custos reais automaticamente em lotes, sem bloquear o módulo. ML usa comissão por unidade e frete do vendedor; envio compartilhado é rateado em centavos. Magalu usa transações e mostra ajustes quando necessários. Parcial identifica cobertura incompleta; A apurar nunca significa zero. Sem custos registrados nas diretas, manter pendente. Não é lucro nem repasse recebido. Neste teste local falta MARKETPLACE_SECRETS_KEY e a Vercel protege o valor; não criar/rotacionar chave para testar. Recurso local, ainda não publicado. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.210: Marketplaces Web: Resultado de vendas ao final. Marketplace/conta/estoque/ano; selecionar mês detalha composição; novo clique/Ver ano inteiro retorna ao ano. Atualizar lê salvas, sem sincronizar. Taxas, frete e líquido A apurar nesta etapa, sem integração financeira. Online sem origem histórica não é atribuído ao estoque atual. Só BRL pago (ML) ou confirmado (Magalu/direta); bruto ausente sinalizado. Local, não publicado. Demais ambientes sem impacto operacional.
// Revisão 3.2.0.208: Usar ficha do catálogo abre card compacto. Padrão do catálogo importa ficha, fotos e capa oficiais com um clique em Importar. Personalizar fotos permite remover, adicionar pelo computador/arraste e clicar na imagem para defini-la como capa; envia somente a seleção e sua ordem. Cancelar não importa. Preço, estoque e condições de venda preservados. Sem segunda confirmação ou textos longos. Uploads ficam preparados até Importar; comprovante vinculado a empresa/usuário/produto expira em duas horas. Resposta incerta exige releitura, sem reenvio automático. Catálogo oficial continua protegido.
// Revisão 3.2.0.207: o catálogo pode omitir GTIN na ficha detalhada. Nessa situação, aceitar somente a prova devolvida pelo ML na busca por product_identifier: EAN válido e idêntico, um único resultado total e mesmo produto da ficha. Contradição de EAN, busca textual, ambiguidade e variante divergente continuam bloqueadas. Retoma apenas itens preservados pela antiga ausência de GTIN; não repete envios incertos.
// Revisão 3.2.0.206: Marketplaces Web: Cadastro do produto → Usar ficha do catálogo → prévia comparativa → Salvar e enviar → Atualizar. Só após confirmação permite substituir nome, descrição disponível, capa, fotos e atributos técnicos. Ficha única por EAN e variante compatível. Dados comerciais, estoque, SKU e identidade preservados; ficha oficial do ML não é editada. Prévia fica inválida se cadastro ou catálogo mudar. Resultado em Contas conectadas; envio incerto exige conferência. Sem confirmação, automático só completa lacunas. Sem impacto operacional novo no mobile/AvantaVendas.
// Revisão 3.2.0.205: Marketplaces Web completa automaticamente dados ausentes e acrescenta fotos do catálogo ao cadastro e ao anúncio próprio permitido, preservando preenchidos/capa/ordem. Exige ficha única por EAN e variante compatível. Não altera preço, estoque, identidade, nome ou vínculo de catálogo. Divergência local não é substituída na publicação; catálogo oficial permanece protegido. Fila durável continua no worker existente, sem IA paga; reconsulta após 24h concluída. Envio incerto exige Revisar anúncio, sem retry automático. Contas conectadas mostra andamento/resultados/conferências; novos cadastros entram na fila das empresas ativadas, inclusive AvantaPreços. AvantaVendas sem impacto operacional.
// Revisão 3.2.0.204: Revisar anúncio separa ações disponíveis das restrições, identificando conta, anúncio e quantidade de fotos por recomendação. Anúncio próprio pode receber fotos com par de catálogo no mesmo User Product quando o alcance é confirmado; catálogo é preservado e relido após envio. Galerias diferentes não são copiadas automaticamente. Catálogo continua sujeito à análise do ML; esta revisão não envia sugestões nem simula aprovação. Nota real permanece do ML; ficha técnica compartilhada mantém bloqueios. Mobile/AvantaVendas sem impacto operacional.
// Revisão 3.2.0.203: Atualizar anúncios executa em segundo plano; só o botão muda para Atualizando e evita novo clique concorrente. Mantém lista, filtros, paginação e edição; releitura silenciosa aguarda rascunho aberto. Atualiza vendas por conta e informa falhas isoladas. Não altera saldos ou permissões. Mobile/AvantaVendas sem impacto operacional.
// Revisão 3.2.0.201: importar/vincular anúncio a cadastro com saldo já informado, inclusive zero, não pede reconfirmação nem importa/soma saldo remoto. Somente quantidade local ausente exige conferência inicial. Migração remove marcadores indevidos sem alterar unidades ou histórico. AvantaVendas sem impacto operacional.
// Revisão 3.2.0.200: filtros de Anunciados Web alinhados em uma linha; Pesquisa 15% mais estreita e Situação/Qualidade com larguras iguais. Sem impacto operacional; preserva busca, filtros e responsividade.
// Revisão 3.2.0.199: Marketplaces Web busca anúncios de todas as contas conectadas na abertura, em segundo plano; inclui novas conexões/reconexões e atualiza vendas após concluir cada conta, inclusive Atualizar manual. Filtros não limitam a fila inicial; não bloqueia abertura nem descarta edição. Falhas por conta; Atualizar permite repetir. Mobile/AvantaVendas sem impacto operacional.
// Revisão 3.2.0.197: na seção Publicação da ficha, Excluir anúncios remove anúncios das contas conferidas e de Anunciados; produto continua em Produtos cadastrados e Estoques, preservando saldos e históricos. Não usa exclusão do cadastro. Falha parcial/retorno incerto não confirma sucesso total; reler contas. Mobile/Vendas sem impacto operacional.
// Revisão 3.2.0.196: resumo não repete Saldo local não informado; conferência nos detalhes e divergências/pausas pendentes preservadas. Mobile/Vendas sem impacto operacional.
// Revisão 3.2.0.195: cabeçalho do produto expandido e botão de recolher mantidos abaixo da navegação; recupera alinhamento após foco, resize e mudanças de layout sem reiniciar scroll interno. Menu e confirmações preservados. Mobile/Vendas sem impacto operacional.
// Revisão 3.2.0.194: anúncio excluído/encerrado confirmado não recebe sincronização de estoque nem pendência de pausa. Fila encerrada sem apagar histórico; 404 não comprova exclusão. Inclui regras da 3.2.0.193. Mobile/Vendas sem impacto operacional.
// Revisão 3.2.0.193: saldo zero confirmado com pausa comprovada não gera aviso. Qualidade baixa somente de anúncio ativo; pausados/excluídos/não publicados não geram essa pendência. Preserva falhas reais, vendas e conferência física pendente. Relê contador a cada minuto e após ajuste. Mobile/Vendas sem impacto operacional.
// Revisão 3.2.0.192: menu/cabeçalho, seletor e atalhos de Marketplaces Web permanecem acessíveis com produto expandido. Demais áreas, confirmações e proteções de gravação preservadas. Mobile/Vendas sem impacto operacional.
// Revisão 3.2.0.191: confirmação de saldo Online zero com texto curto e botões Cancelar/Confirmar saldo zero. Conferência física e operação preservadas; cancelar não grava. AvantaVendas sem impacto operacional.
// Revisão 3.2.0.190: Consulta explícita de EAN cadastrado sem referência pesquisa ofertas verificadas e confirma gravação. Com preço existente usa consulta local. Sem oferta válida não inventa preço. Preserva EAN/variantes. Inclui saldo zero da 3.2.0.189. AvantaVendas sem impacto operacional.
// Revisão 3.2.0.188: Histórico fiscal durável por pedido/conta e reserva por envio. Consulta separa aceite, processamento, emissão, rejeição e falha de leitura; 404 não comprova ausência. Documentos fiscais reúne consulta, arquivos DC-e/NF-e, importação/substituição do XML autorizado e solicitação pelo Faturador com confirmação da configuração. Etiqueta continua sujeita à logística, com dia civil programado corrigido. Não repetir envio incerto. Gestão Mobile e AvantaVendas sem impacto operacional.
// Revisão 3.2.0.187: X depois de Estoque oculta somente os atalhos da esquerda por 30 segundos, com retorno automático e movimento reduzido respeitado. Não altera dados/filtros; Mobile/Vendas sem impacto operacional.
// Revisão 3.2.0.186: Solicitar DC-e muda para DC-e solicitada no mesmo botão inativo, inclusive em envio programado e com etiqueta pronta. Abrir/Consultar consulta documento existente, sem reenvio. Aviso distingue confirmação, concluída, incerteza e ausência; não inferir aceite pelo desaparecimento do botão. Mobile/Vendas sem impacto operacional.
// Revisão 3.2.0.185: sem impacto operacional; largura mínima e quebra responsiva protegem o texto Cancelar anúncio, ativo ou desativado.
// Revisão 3.2.0.184: sem impacto operacional; indicador de contas ampliado e texto Conectando contas... abaixo no Marketplaces Web.
// Revisão 3.2.0.183: Consultar etiqueta continua disponível em envio programado e preparação no Marketplaces Web; consulta não emite DC-e. Impressão depende da liberação logística. Mobile/Vendas sem impacto operacional.
// Revisão 3.2.0.182: DC-e solicitada mantém emissão inativa e aviso de aguardar etiqueta, inclusive ao reabrir o pedido. Consultar etiqueta continua disponível; retorno incerto não autoriza reenvio. Imprimir/Reimprimir substitui espera quando liberada. Mobile/Vendas sem impacto operacional.
// Revisão 3.2.0.181: faixa Documento e etiqueta no pedido agrupa Emitir DC-e/Consultar etiqueta pendentes ou Imprimir/Reimprimir quando liberada. Atualizar do Pós-venda fica junto ao título; link externo identifica conta esperada, mas não autentica/troca conta do navegador. Regras fiscais/estoque e permissões preservadas. Gestão Mobile/AvantaVendas sem impacto operacional.
// Revisão 3.2.0.180: Emitir DC-e exige confirmação PF/PJ não contribuinte e envio invoice_pending; tentativa incerta exige consulta sem reenvio. Envio programado aguarda liberação do ML. Full/Magalu sem ação. Mensagens, cancelar, aceitar devoluções/reembolsos continuam no ML.
// Revisão 3.2.0.178: confirmação da revisão de anúncio usa título Publicar alterações?, resumo curto da alteração por conta e botões Voltar/Publicar. Sem mudança no envio ou na validação; sem impacto operacional no Mobile/Vendas.
// Revisão 3.2.0.177: ao adicionar foto na preparação/revisão, Carregando, erro e resultado ficam na própria área de adicionar fotos, sem mensagem no topo. Nova tentativa limpa o erro anterior. Inclusão não publica; sem impacto operacional no Mobile/Vendas.
// Revisão 3.2.0.176: fotos arrastadas da web são baixadas pelo endereço da imagem. WebP/AVIF são convertidos para JPEG/PNG; dispensa baixar e renomear manualmente. JPG/PNG preservam os bytes. Limite de 2,5 MB, sem animação, respeitando permissões do anúncio. Preparar foto não publica. Sem impacto operacional no Mobile/Vendas.
// Revisão 3.2.0.175: Marketplaces Web permite arrastar uma foto JPG/PNG até 2,5 MB do computador ou de outra página pública HTTPS na preparação/revisão. A foto fica preparada até a confirmação de envio. Restrições distinguem catálogo confirmado de informação ausente; atualização consulta de novo, sem liberar conteúdo sem confirmação. Sem impacto operacional no Mobile/Vendas.
// Revisão 3.2.0.174: sem impacto operacional; Pesquisar e Cancelar anúncio usam o mesmo botão compacto, com altura igual e metade da largura disponível para cada um, mantendo espera, teclado e ações.
// Revisão 3.2.0.173: Gestão Web libera fotos por conta na revisão e agrupa recomendações iguais. Novo anúncio inclui fotos do computador e pendências de fotos/descrição/ficha técnica da categoria; Salvar ficha no cadastro conserva o conteúdo comum entre contas e não publica. Adições mantêm capas/galerias, sem preço/estoque/identidade; restrições reais permanecem por destino. Buscar nota acima de 70 sem garantia, pois o ML calcula a nota. Gestão Mobile/AvantaVendas sem impacto operacional.
// Revisão 3.2.0.172: Revisar anúncio consulta recomendações do ML ao abrir, agrupa metas entre contas e abre apenas o campo escolhido. Fotos permitidas têm inclusão pelo computador; dados protegidos ficam recolhidos. IA pode recuperar galeria do catálogo pelo EAN/GTIN exato e preservar capa/fotos. Cadastro EAN conserva a galeria disponível; três fotos são referência de preparo, nunca garantia de nota. Catálogo/alcance externo continuam bloqueados com motivo. Revisar antes de publicar; não aumentar estoque para cumprir meta. Gestão Mobile/AvantaVendas sem impacto operacional.
// Revisão 3.2.0.171: Ver no estoque relê os estoques quando a lista inicial está indisponível, recupera a localização e conserva o erro real se falhar; Tentar novamente cria nova tentativa. Sem alteração de saldo. Gestão Mobile e AvantaVendas sem impacto operacional.
// Revisão 3.2.0.170: em Marketplaces Web, Consultar objetivos fica somente no cabeçalho de Revisar anúncio. Uma ação somente leitura consulta todas as contas vinculadas e mostra os objetivos no popup; atalhos vão a Informações, Fotos ou Ficha técnica. Sem botão na ficha expandida, ações duplicadas ou sessão externa. Gestão Mobile e AvantaVendas sem impacto operacional.
// Revisão 3.2.0.169: em Marketplaces Web, Atualizar objetivos fica visível no topo da Qualidade do anúncio, abre os detalhes por conta e consulta somente leitura do Mercado Livre para revelar pendências reais mesmo sem cache. Depois, Revisar anúncio altera/publica apenas dados editáveis. Gestão Mobile e AvantaVendas sem impacto operacional.
// Revisão 3.2.0.168: em Marketplaces Web, objetivo exclusivo do Mercado Livre identifica a conta correta e não abre aba externa sem sessão. O AvantaLab não guarda senha, SMS ou reconhecimento facial; o responsável ajusta no marketplace e Atualizar objetivos confere o recálculo. Objetivos com API continuam revisados/publicados aqui. Gestão Mobile e AvantaVendas sem impacto operacional.
// Revisão 3.2.0.167: em Marketplaces Web, cada objetivo pendente abre a seção correspondente da revisão (informações, fotos ou ficha técnica); sem edição homologada, abre detalhes por conta para conferir a restrição do Mercado Livre. Alterar/publicar é sempre explícito e a nota continua sendo recalculada pelo marketplace. Gestão Mobile e AvantaVendas sem impacto operacional.
// Revisão 3.2.0.164: em Marketplaces Web, o cabeçalho do popup Revisar anúncio permanece fixo com identificação, Completar com IA e Fechar enquanto somente o conteúdo rola. Nenhuma ação, preço, estoque ou anúncio é alterado. Gestão Mobile e AvantaVendas sem impacto operacional.
// Revisão 3.2.0.163: em Marketplaces Web, anúncio adicional do mesmo cadastro usa fotos canônicas locais e somente o preço pode variar; descrição, ficha, garantia, tipo, envio, condição, EAN e saldo permanecem iguais. Sem fotos no cadastro, completar a ficha antes de publicar. Fotos divergentes na revisão são apenas consulta, nunca biblioteca para cópia. Gestão Mobile e AvantaVendas sem impacto operacional.
// Revisão 3.2.0.162: Gestão Mobile mantém LoadingPontos após hidratação React; sem impacto operacional, mudança de autenticação, progresso, recuperação ou dados. Publicação autorizada, sujeita a build completo aprovado.
// Revisão 3.2.0.148: saldo Online zero sem confirmação remota (User Product, vínculo incompleto ou depósito) protege o anúncio com pausa confirmada; nunca declarar saldo remoto zerado. Para reativar, conferir saldo físico Online: sistema envia e relê a quantidade antes de liberar. Cancelamento só devolve automaticamente antes de etiqueta/despacho; após avanço logístico, manter fora do estoque e orientar entrada manual após avaliação física. Full/Multi-Origem não recebem escrita por /items. Gestão Mobile/AvantaVendas sem nova permissão ou alteração financeira.
// Revisão 3.2.0.147: EAN em linha própria abaixo do título em Anunciados. Excluir produto confere vínculos e o mesmo EAN/UPC nos anúncios sincronizados de todas as contas; sem EAN, apenas vínculos. Lista contas/anúncios, exige confirmação explícita para encerrar/excluir anúncios antes de apagar o cadastro e preserva cadastro em falha/incerteza. Conferir novamente não confirma nem reenvia anúncios já excluídos. Conflito com outro cadastro/variações pede revisão. Todas em Anunciados inclui histórico excluído, não significa ativo. Não prometer descoberta de anúncios ainda não sincronizados. Histórico de vendas/financeiro preservado; Gestão nativa/AvantaVendas sem impacto operacional.
// Revisão 3.2.0.146: Qualidade do anúncio fica antes de Cadastro do produto na ficha expandida de Estoques/Produtos. Em Anunciados, orientar Ver estoque para abrir essa ficha, sem prometer nota agregada no card. Dados comuns elegíveis (título, descrição, tipo, fotos e ficha) são editados uma vez para todos os vínculos após revisão; preço é individual por conta. Estoque, EAN/identidade e anúncios reais não são alterados; falha parcial exige conferir e recarregar, sem reenvio automático. Gestão Mobile/AvantaVendas sem outro impacto operacional.
// Revisão 3.2.0.144: Sala de Botões do Vendas volta à apresentação conjunta após carregar imagens, com preloader anterior, limite de espera e falhas preservados; sem rótulos provisórios individuais. Não muda Kanban, ordem salva, autenticação, retomada ou backend. Gestão sem impacto operacional; local, não publicado.
// Revisão 3.2.0.142: qualidade antes do cadastro; editor único de conteúdo dos anúncios vinculados, com permissões comuns e resultado por destino. Preço individual, EAN e saldo preservados. Sem impacto operacional no financeiro nativo/AvantaVendas. Local, não publicado.
// Revisão 3.2.0.140: medidor compacto e editores de fotos/ficha técnica no Marketplaces. Confirmar alcance por User Product e releitura; estoque/preço/identidade protegidos. Sem impacto operacional no financeiro nativo e AvantaVendas.
// Revisão 3.2.0.139: Qualidade e objetivos do anúncio no editor ML e nos anúncios vinculados do produto/estoque: consultar/atualizar manualmente por conta, distinguir ITEM/User Product e avaliação ausente de nota zero. Ajustes locais só no editor autorizado; demais objetivos usam link oficial. Salvar é explícito, nunca alterar estoque para subir nota. Aguardar recálculo remoto; não confundir com Experiência de compra. Gestão Mobile/AvantaVendas sem impacto operacional adicional.
// Revisão 3.2.0.138: Ver no estoque em Anunciados mostra loading até a ficha recolhida estar visível, sem expansão automática. Falha permite tentar novamente. Sem alterações de dados nem impacto operacional adicional na Gestão Mobile/AvantaVendas.
// Revisão 3.2.0.137: Conferir e ajustar mostra loading com leve escurecimento até abrir e alinhar a ficha abaixo da barra fixa; detalhes com rolagem interna. Falha libera tentar novamente sem alterar dados. Sem impacto operacional adicional na Gestão Mobile/AvantaVendas; local, não publicado.
// Revisão 3.2.0.135: vínculo e prova precedem a importação de anúncio associado, preservando confirmação física existente. Vínculos importados antigos podem receber prova sem remapear produto nem repetir baixa; pendências genuínas permanecem. Sem novos passos na Gestão Mobile/AvantaVendas.
// Revisão 3.2.0.134: Marketplaces recupera vínculo de vendas por outro MLB somente com mesmo User Product ou relação recíproca de estoque de catálogo confirmados pelo ML na mesma conta, sem variações/conflitos. Baixa transacional uma vez por pedido/item; não copia saldo remoto, não altera SALDÃO nem reativa anúncio. Sem prova, manter aviso pendente. Gestão Mobile/AvantaVendas sem novos passos operacionais.
// Revisão 3.2.0.132: Gestão Web/Mobile agrupam consultas de perfis e adiam logos não exibidas; Dashboard lê a imagem nas configurações e Meus módulos carrega somente a do perfil escolhido sem bloquear. Permissões e assinaturas continuam conferidas no servidor, sem cache autorizador, alteração de dados ou plano. Sem novos passos nem impacto operacional no AvantaVendas; publicação autorizada, sujeita ao build completo.
// Revisão 3.2.0.130: Gestão Web/Mobile agrupam consultas de perfis e adiam logos não exibidas; Dashboard lê imagem uma vez nas configurações e Meus módulos carrega a do perfil escolhido sem bloquear. Nome continua identificando o perfil se a imagem falhar; permissões/assinatura sempre conferidas no servidor, sem cache autorizador. Sem novos passos, alteração de plano/dados ou impacto operacional no AvantaVendas. Local, não publicado.
// Revisão 3.2.0.129: reenvio do visual aprovado; corrigido apenas verificador que exigia o botão removido, mantendo recuperação OAuth e todos os testes. Sem impacto operacional adicional ou mudança de backend/Gestão.
// Revisão 3.2.0.127: sem impacto operacional nos três ambientes; retenção administrativa de 30 dias somente dos logs técnicos concluídos do pg_cron. Não apaga dados de negócio, não altera plano nem exige publicação dos aplicativos.
// Revisão 3.2.0.126: publicação autorizada do visual de preparação do Vendas .124-av194, logo atual e retirada do botão visual de cancelar. Sessão/backend/retorno do provedor preservados; Gestão sem impacto operacional. Proteção de publicação aceita Elastic/Standard já contratado sem alterar plano, máquina, concorrência ou testes.
// Revisão 3.2.0.97: atualização manual de preço mantém produto, lista e filtros, aplica somente a ficha pesquisada e exibe o resultado junto à ação no Web e AvantaPreços, incluindo ausência de ofertas, cache e falhas. Anúncios não sincronizam automaticamente ao entrar, por intervalo ou retorno à aba; demais cards permanecem estáveis após a carga e atualizam por ações explícitas. Somente vendas online aplicam atualizações periódicas; pendências completas são consultadas na carga inicial/ação manual. Mantidas sincronização de estoque no servidor, autorização, limites e modelo econômico. Gestão e AvantaVendas sem impacto operacional. Publicação autorizada; enviado/em build não significa publicado.
// Revisão 3.2.0.96: AvantaPreços avisa Produto cadastrado sem preço e orienta referência manual ou Atualizar preço. Preços são conferidos no cadastro e nos valores retornados pelo histórico antes de confirmar sucesso; divergência exibe erro. Pesquisa sem oferta e edição com preço vazio preservam a referência anterior. Sem pesquisa automática, alteração de estoque ou anúncios; sem impacto operacional na Gestão/AvantaVendas.
// Revisão 3.2.0.95: cards de produtos, estoque, anúncios, vendas e base local do AvantaPreços destacam o carregamento com círculo maior, mensagem, superfície na cor do perfil e três prévias de linhas. Após oito segundos avisam da demora, sem porcentagem fictícia nem bloquear a página. Demais fluxos preservados.
// Revisão 3.2.0.94: sem impacto operacional; corrigidos os testes de cancelamento para o estado de carregamento local, preservando todas as verificações e as melhorias de lista e filtros do AvantaPreços.
// Revisão 3.2.0.93: AvantaPreços distingue Carregando produto (base da empresa, sem IA) de Pesquisando preços (pesquisa explícita). Publica lista inicial completa/filtros .92, preservando o preço salvo ao abrir histórico/cadastro. Sem impacto na Gestão/AvantaVendas.
// Revisão 3.2.0.92: AvantaPreços carrega a base da empresa ao abrir Ver produtos e estoque, sem digitar e sempre A–Z. Busca opcional; limpar restaura a lista sem trocar a seleção manual. Opções: A–Z, última atualização, data de cadastro, anunciados, com/sem estoque (qualquer estoque não arquivado da empresa). Somente leitura local; sem IA/fontes externas.
// Revisão 3.2.0.91: publicação autorizada da confirmação única .89 da Gestão Mobile sobre .90. Após recibo e anexos, somente aviso curto; offline/erro/conflito preservam painel e fila. Sem reinstalar/apagar dados, nova versão nas lojas ou impacto na Gestão Web/AvantaVendas. Enviado/em build não significa publicado.
// Revisão 3.2.0.90: AvantaPreços abre Ver produtos e estoque em área exclusiva da base da empresa. Digite ao lado de Voltar; abertura não pesquisa e digitação não usa IA nem fontes externas. Resultados rolam sob cabeçalho com ordenação e Limpar resultados. Limpar mantém a área; voltar dos detalhes preserva termo/página. Demais módulos preservados.
// Revisão 3.2.0.89: Gestão Mobile confirma inclusão, edição ou exclusão uma única vez, com aviso curto depois do recibo e dos anexos. Tela muda imediatamente, envio normal sem painel extra; offline/erro/conflito preservam aviso e fila. Ausência de confirmação não prova salvamento remoto; não apagar dados/recriar lançamentos pendentes. Sem impacto na Gestão Web/AvantaVendas; não publicado nesta tarefa.
// Revisão 3.2.0.88: Marketplaces mantém identificação do produto fora da rolagem dos detalhes em cadastros, estoque, anúncios e vendas. Role dentro dos detalhes para editar/conferir sem perder o título. Página e demais ações continuam livres; sem impacto no AvantaVendas.
// Revisão 3.2.0.87: excluir produto no Web/AvantaPreços exibe Confirmar exclusão antes das opções vinculadas. Sem bloqueios, confirma uma única vez; com pendências o botão permanece visível e explica o motivo. Conferir novamente não exclui automaticamente nem substitui a decisão manual. Histórico preservado; sem impacto no AvantaVendas.
// Revisão 3.2.0.86: AvantaPreços abre produtos e históricos com o preço salvo; nova pesquisa somente em Atualizar preço. Conferir o cadastro ao abrir não substitui valores, amostra ou data da consulta salva. Sem impacto operacional na Gestão e no AvantaVendas.
// Revisão 3.2.0.85: sem impacto operacional nos três ambientes; otimização apenas de testes/build/publicações, sem alterar login, sessão, permissões ou dados. Não exige reinstalação e não significa versão publicada em produção.
// Revisão 3.2.0.82-av193: Divulgação com setas SVG centradas e ampliação de imagem/vídeo/PDF sem borda clara do card, sem cortar a mídia. PDF conserva retorno, compartilhar, páginas e links; controles/arquivos/dados preservados. Gestão sem impacto operacional. Local, não publicado.
// Revisão 3.2.0.81-av192: selecionar Consignado no formulário novo/editado aplica roxo de comprovante/visualização; voltar para Venda restaura azul. Claro/escuro; itens, valores, descontos, estoque e financeiro preservados. Gestão sem impacto operacional. Local, não publicado; não autoriza a publicação da entrega 3.2.0.80.
// Revisão 3.2.0.63-av191: consignado no AvantaVendas não exibe nem grava saldos financeiros. Retratos legados são ignorados no comprovante e não perpetuados na conversão. Vendas/pagamentos mantêm saldos e créditos; nenhuma regravação de dados em produção. Gestão Web/Mobile sem impacto operacional. Publicado e conferido nos três domínios; reabrir o app e gerar novamente o comprovante, sem reinstalar/apagar dados. Locais 3.2.0.59–3.2.0.62 não incluídas.
// Revisão 3.2.0.62: em Estoques Web, Produto da pendência/Voltar à lista ficam agrupados à direita dos seletores; retorno restaura filtros sem resolver aviso ou alterar dados. Sem impacto operacional na Gestão nativa, AvantaPreços e AvantaVendas; sem publicação ou nova migração.
// Revisão local3.2.0.42: consultar EAN digitado ou pelo leitor abre diretamente detalhes e preços quando o produto é identificado, local ou externo. Busca por descrição segue listando resultados para seleção; EAN ambíguo/ausente não abre produto por suposição. Cancelar e proteção contra resposta antiga mantidos. Sem migração ou publicação; sem impacto operacional na Gestão nativa e AvantaVendas.
// Publicação3.2.0.41 autorizada: migração20261021040000 aplicada com preservação verificada de102produtos,129saldos e registros de10tabelas. Ficha web completa apenas ausências com fontes e EAN válido; Atualizar preço recupera dados faltantes de produto existente. Sem pesquisa em massa ou alteração de estoque/anúncios. Envio à Vercel em preparação; build iniciado não significa no ar. Notas locais anteriores de migração não aplicada são históricas. Gestão nativa e AvantaVendas sem impacto operacional.
// Revisão3.2.0.41: pesquisa web no AvantaPreços completa EAN válido, descrição, foto e características quando encontrados para o produto exato com fonte consultada. Características/fontes nos detalhes; cadastro preserva campos manuais/saldo/anúncios e Atualizar preço completa produto existente. Dado ausente/ambíguo continua vazio. Migração preparada, não aplicada; não publicado. Sem impacto operacional na Gestão nativa e AvantaVendas.
// Revisão3.2.0.40: AvantaPreços mantém EAN, descrição, internet e resultados no início; selecionar um produto abre detalhes com Voltar/Nova pesquisa. Cancelar também encerra busca local e abertura de produto, respostas antigas são ignoradas. Consultas auxiliares têm limite; salvar preço não aguarda histórico. Erro de gravação pede conferir valor antes de repetir. Cancelar não desfaz gravação já recebida. Sem impacto operacional na Gestão nativa e AvantaVendas; sem migração.
// Revisão local3.2.0.39: × condicional nos campos EAN/descrição do AvantaPreços limpa apenas o texto sem pesquisar. Componente oficial, teclado numérico mantido; sem impacto na Gestão nativa/AvantaVendas, não publicado.
// Revisão local 3.2.0.33: no AvantaPreços, Ler etiqueta à esquerda e Ler EAN à direita, também na ordem de teclado e na prévia local. Mantém comportamento, modal e acesso. Não publicado; sem impacto operacional na Gestão nativa e AvantaVendas.
// Revisão local 3.2.0.32: Ler etiqueta no AvantaPreços também mostra Código da etiqueta (ID do envio lido) e EAN de cada produto, sem preço nem bipagem de conferência. EAN validado da ficha/variação correta; ausente mostra Não informado, sem presumir SKU ou EAN do pai. Somente Fechar; sem alteração de estoque/venda. Prévia fictícia local, não publicado; configuração OAuth real ainda pendente. Sem impacto operacional na Gestão nativa/AvantaVendas.
// Revisão local3.2.0.31: no AvantaPreços, Ler etiqueta fica junto a Ler EAN. QR Mercado Livre → consulta autorizada → foto e descrição dos produtos em modal com somente Fechar. Sem preço, bipagem de conferência EAN, cadastro, histórico de preços, movimentação ou despacho. Prévia fictícia em validacao-etiqueta; teste real local exige configuração OAuth segura. Não publicado. Sem impacto operacional na Gestão nativa e no AvantaVendas.
// Revisão 3.2.0.30-av190: cinco scripts próprios do AvantaVendas compactados no build, sem mudar programa/login/permissões/ordem/URLs. Cache anterior preservado; sem impacto operacional nos três ambientes, alteração de dados ou nova versão nas lojas. Não reinstalar/apagar dados; teste físico com o titular.
// Revisão 3.2.0.29: script da Gestão Mobile compactado no build, sem alterar programa/login/permissões/URLs. Sem impacto operacional nos três ambientes; não exige atualização nas lojas, reinstalação ou limpeza de dados. Teste físico com o titular.
// Infraestrutura 21/10/2026, aplicação 3.2.0.28 mantida: WWW corrigido e cache/cabeçalhos protegidos no Cloudflare/Vercel; sem impacto operacional, alteração de login/permissões/dados, app novo, reinstalação ou limpeza de dados. Teste completo em aparelho com o titular.
// Revisão 3.2.0.28: ML e Magalu compartilham Anunciados, editor e Conferir saldos por conta. Pedido Magalu novo aprovado baixa Online uma vez por SKU; histórico anterior à ativação não é rebaixado. Saldo zero e pausa precisam de releitura; 202 significa processamento, não conclusão. Pausa manual preservada e cancelamento sem reposição física presumida. Consulta periódica, não instantânea; etiquetas pelo portal, taxas indisponíveis, Full/Multi-Origem protegidos. Sem financeiro/AvantaVendas. A3.2.0.27 está publicada; notas locais .27 abaixo são históricas.
// Histórico: Revisão local 3.2.0.27: Web/AvantaPreços conferem Online/anúncios por conta em modal compartilhado; escolher direção, uma origem sem soma, conferir físico e confirmar. Zero exige confirmação e pausa remota relida; fila não significa concluído. Pausa manual não é reativada. Venda só com saldo e permissão. Migração validada localmente, não aplicada em produção; Magalu e financeiro fora do fluxo.
// Revisão 3.2.0.21 autorizada: Instalar AvantaPreços abaixo do login e arte WhatsApp aprovada vinculada ao Open Graph/Twitter específico da rota; não altera ícone/manifesto. Android com prompt por clique ou instruções; iPhone orienta Safari/Compartilhar/Adicionar à Tela de Início. Instalação não altera login. Cache do WhatsApp pode manter arte antiga; build iniciado não significa publicado. .20 já publicada; AvantaVendas av189/Gestão Mobile .19 preservados. Notas abaixo de aprovação pendente são históricas.
// Revisão 3.2.0.20 publicada: Marketplace/AvantaPreços exibem saldo ou zero, nunca A confirmar; falha de leitura continua erro. De do post inicia pela média pesquisada/referência atual, editável (não Médio de venda). Ícone Atualizar corrigido no AvantaPreços; AvantaVendas av189 preservado. Sem escrita automática de saldo/anúncio/financeiro. Prevalece sobre orientações anteriores de saldo pendente e De vazio.
// Publicação 3.2.0.18 confirmada em 20/10/2026: refinamentos .14–.18 do AvantaPreços/Web publicados; Criar post → revisar descrição/condição/voltagem e De real/Por → gerar/revisar → compartilhar ou baixar. Cor do perfil, sem escrita em estoque/venda/financeiro. Compartilhamento físico com o responsável. Gestão/AvantaVendas da base .12 preservados; alterações locais .13 e migrações financeiras excluídas. Notas locais .14–.18 abaixo são históricas.
// Publicação 3.2.0.19 confirmada: financeiro Mobile .13 integrado à produção .18; migração aplicada e dados/parcelas preservados. Três domínios, arquivos, caches e APIs conferidos; AvantaPreços/posts .18 e AvantaVendas av189 preservados. Fechar/reabrir sem apagar dados; novos pedidos v2 são ignorados/preservados por cliente anterior e retomados na versão atual, sem recriar operações.
// Revisão 3.2.0.18: post com cor primária do perfil, De anterior real informado/tachado e Por venda em destaque; não presume desconto pela referência de mercado.
// Revisão 3.2.0.17: PWA AvantaPreços cria PNG de divulgação com foto/dados/condição/avaria/preço selecionados, prévia e menu de compartilhar/baixar; não altera cadastro/estoque/vendas nem publica anúncio. Local, não publicado.
// Revisão 3.2.0.16: formulário de venda organizado em origem/data e quantidade/valor; nome do estoque no seletor, saldo disponível separado. Mesmas confirmações/permissões/baixas; local, não publicado.
// Revisão 3.2.0.15: terceiro botão Venda no PWA AvantaPreços e card Vendas com Online inicialmente ativo/Saldão para registros manuais por estoque. Permissões/baixa existentes; sem publicação ou integração financeira.
// Revisão 3.2.0.14: PWA AvantaPreços com saldo compacto por estoque, ações distintas de ajuste/entrada e leitor direto em Nova pesquisa. Local, sem publicação; demais aplicativos e financeiro preservados.
// Revisão 3.2.0.13: inclusão/exclusão de despesas e receitas Mobile em fila durável, inclusive parcelas e anexos; incluída na publicação .19 com migração aplicada. Caixinha e demais ambientes sem impacto operacional.
// Publicação 3.2.0.12 confirmada em 20/10/2026: Gestão Mobile envia edições em segundo plano, com fila durável/idempotência e permissão obrigatória; Lançar (+) herda mês/ano da dashboard e mantém seletor independente. Migração instalada, registros preservados; Web/AvantaVendas av189 sem mudança operacional. Fechar/reabrir, sem reinstalar/apagar dados; teste físico com o responsável.
// Revisão 3.2.0.11 (incluída na 3.2.0.12; migração aplicada): Gestão Mobile aplica edições localmente e envia em segundo plano; somente o recibo confirma salvamento remoto. Pendências duráveis por usuário/perfil, conflitos sem sobrescrita; não apagar dados/reinstalar com pendências. Web/AvantaVendas sem impacto operacional.
// Revisão 3.2.0.10: integra correções Gestão Mobile .08 sobre a produção .09, preservando indicador de contas e AvantaVendas av189. Migração numérica aplicada e registros preservados; sem outra mudança operacional.
// Revisão 3.2.0.09: círculo padrão no centro de Contas conectadas durante leitura inicial/atualização, inclusive recolhido; encerra em sucesso ou erro. Não altera OAuth, permissões, estoque ou demais aplicativos.
// Revisão 3.2.0.08: Gestão Mobile estabiliza Recolher/lupa, prepara meses do ano em memória após abrir e isola erros no editor, com rascunho preservado. Avisos gerais da dashboard expiram em seis segundos. Migração numérica de parcelamento aplicada sem alterar registros; sem impacto operacional no AvantaVendas.
// Estado iOS em 19/10/2026: Gestão corretivo 1.0.3 (8) e AvantaVendas substituto 1.0.1 (6), IPAs auditados e uploads concluídos, NÃO submetidos à revisão; titular escolheu teste no iPhone conectado, ainda não detectado. Gestão público 1.0.2 (7) fecha em iOS 27.0.1; build Vendas 5 retirado. Ambos corrigem UIScene, sem novas dependências/permissões. Simulador 26.5 não comprova iOS 27 ou sensação tátil. Sem rollback/retirada do Gestão; Android preservado, em análise. Notas antigas abaixo são históricas.
// Publicação 3.1.0.47 confirmada em 18/10/2026: preços/aparência e card de produtos 44–47 no ar; migração instalada. Notas locais 44–47 e avisos de migração pendente são históricos. Web/PWA atualizam sem apagar dados; card exclusivamente Web. Gestão nativa e AvantaVendas preservados. Build, arquivos, APIs e caches conferidos; ensaio autenticado pelo responsável.
// Publicação Web 3.1.0.43-av188 confirmada em 18/10/2026: menu AvantaVendas das revisões 42/43 no ar, sem círculo e com linha deslizante. Página, bundles e cache conferidos; Gestão/dados preservados. Notas locais 42/43 abaixo são históricas. Toque tátil nativo ainda exige atualização dos apps nas lojas; não houve envio de binários ou teste físico.
// Publicação 3.1.0.41 confirmada em 18/10/2026: ajustes 37–41 de Marketplaces Web; notas locais 37–41 são históricas. Domínios/arquivos/APIs/cache conferidos; demais ambientes preservados. Trabalho local 42 não publicado nesta entrega.
// Revisão 3.1.0.43: AvantaVendas tem linha fina azul-ciano no topo do rodapé, deslizando em 300 ms ao botão acionado (Gestão Mobile como referência). Movimento reduzido remove transição; atalhos personalizados, tema, Lançar e navegação imediata preservados, sem círculo. Sem impacto operacional na Gestão. Local, não publicada.
// Revisão 3.1.0.42: AvantaVendas remove círculo e espera de 130ms do menu; resposta tátil opcional por usuário/aparelho em Configurações > Aparência. Apps exigem nova compilação de loja; Safari/PWA iOS não vibra. Gestão/dados preservados. Local, não publicada.
// Revisão 3.1.0.41: Contas conectadas inicia recolhido a cada abertura de Marketplaces; demais ambientes sem impacto operacional.
// Revisão 3.1.0.40: Contas conectadas recolhe/expande pela seta; demais ações, componentes e ambientes sem impacto operacional. Local, não publicada.
// Revisão 3.1.0.39: seletor de Marketplaces Web 30% mais baixo, seis colunas iguais e alvo mobile de 48px; sem impacto operacional em seleção, permissões ou demais ambientes. Local, não publicada.
// Revisão 3.1.0.38: atalho de pesquisa de produtos com opacidade de 20% em repouso e 100% em hover/foco/pressão; sem impacto operacional nos demais ambientes. Local, não publicada.
// Revisão 3.1.0.37: busca automática de cadastros e atalho flutuante em Marketplaces Web; detalhes no guia executável. Sem impacto operacional na Gestão Mobile nativa, PWA de preços/lotes e AvantaVendas. Local, não publicada.
// Publicação 3.1.0.35 confirmada em avantalab.com.br: refinamentos 30–35 de lotes, fechamento e datas; notas locais seguintes são históricas. Web/PWA/API/cache conferidos; demais ambientes preservados.
// Revisão 3.1.0.35: cards de lotes salvos com Editar/Continuar em partes iguais da linha, textos centrais e continuidade verde. Ações/permissões preservadas; demais ambientes sem impacto operacional. Local, não publicado.
// Revisão 3.1.0.34: datas dd/mm/aa em todo Marketplaces/AvantaPreços; campo numérico contido mantém calendário/ISO completo e não invade o valor no iOS. Outros módulos sem impacto operacional. Local, não publicado.
// Revisão 3.1.0.33: X/fundo/Escape saem dos lotes durante rede/PDF; espera cancelável, tempo limite e respostas tardias descartadas. Fechar não desfaz gravação enviada: conferir o salvo antes de repetir. Local, não publicado; demais ambientes sem impacto operacional.
// Revisão 3.1.0.32: Concluir conferência/Continuar leituras igualmente distribuídos em uma linha; continuidade verde. Permissões e reabertura explícita preservadas; demais ambientes sem impacto operacional. Local, não publicado.
// Revisão 3.1.0.31: Todos os lotes, Editar lote e Atualizar com larguras iguais na mesma linha no detalhe; ordem, acesso e ações preservados. Local, não publicado; demais ambientes sem impacto operacional.
// Revisão 3.1.0.30: ajuste local dos botões do lote ativo no AvantaPreços, iguais e lado a lado abaixo do nome. Abrir totais/pausar preservados; demais ambientes sem impacto operacional. Não publicado.
// Publicação 3.1.0.29 confirmada em 17/10/2026: inclui refinamentos 27–29 de campos e botões dos lotes web/PWA. Notas locais seguintes são históricas. Login mobile e AvantaVendas preservados; sem nova migração.
// Revisão 3.1.0.29: lista de lotes com Atualizar à esquerda e Criar novo lote à direita, larguras iguais e linha completa; somente leitura mantém apenas Atualizar. Sem mudança operacional nos demais ambientes.
// Revisão 3.1.0.28: pares de botões do formulário de lote com larguras iguais; iniciar/retomar leituras em verde. Sem mudança de operação; Gestão nativa/Vendas sem impacto operacional. Local, não publicado.
// Revisão 3.1.0.27: ajuste local dos campos de lote (data centralizada e valor à direita, separados e sem legenda Opcional). Custo continua não obrigatório; demais ambientes sem impacto operacional.
// Publicação 3.1.0.26 confirmada: lotes web/PWA e migração em produção; notas locais abaixo são históricas. Pacote isolado preservou login mobile e AvantaVendas. Ensaio autenticado entre aparelhos pelo responsável; sem lotes fictícios criados no deploy.
// Revisado na versão 3.1.0.26: orientação Leitor ativo/Bipe removida do lote web; botão mantém estado ativo e operação por Enter. Demais ambientes sem impacto operacional.
// Revisado na versão 3.1.0.25: Criar Lote/Editar Lotes no web, leitor EAN USB/Bluetooth por Enter e mesmos lotes/API do PWA; retomar relê o salvo por empresa. Prévia fictícia; migração/publicação pendentes. Gestão nativa/AvantaVendas sem impacto operacional.
// Revisado na versão 3.1.0.24: data/custo do lote lado a lado; máscara Avanta em centavos (1.234,56), cursor à direita ao clicar/focar/digitar e Backspace até vazio. Custo vazio continua opcional. Local, não publicado; Gestão Mobile nativa e AvantaVendas sem impacto operacional.
// Revisado na versão 3.1.0.23: formulário de lotes compacto; edição com Cancelar, Salvar e Salvar e continuar na mesma linha. Reabertura de concluído informada junto à ação. Local, não publicado; Gestão Mobile nativa e AvantaVendas sem impacto operacional.
// Revisado na versão 3.1.0.22: AvantaPreços tem Criar Lote e Editar Lotes no topo em duas colunas iguais; hero e legenda de modo comum removidos. Contador/totais/pausa aparecem separadamente quando há lote ativo. Local, não publicado. Gestão Mobile nativa e AvantaVendas sem impacto operacional.
// Revisado na versão 3.1.0.21: Criar lote destaca data/custo e Continuar lote existente; ações diretas de edição/retomada preservam ID e produtos. Salvar e continuar leituras e Reabrir e continuar explícitos. Entrega local ainda não publicada. Gestão Mobile nativa e AvantaVendas sem impacto operacional.
// Revisado na versão 3.1.0.20: lotes com cabeçalho institucional compacto, custo opcional, Lucro bruto por cenário e escolha de PDF detalhado/resumido em A4 paisagem, margens de 5 mm. Sem parágrafo explicativo no relatório. Integração de código, ainda não publicada. Gestão Mobile nativa e AvantaVendas sem impacto operacional.
// Revisado na versão 3.1.0.19: lotes recebidos no AvantaPreços/Marketplaces, abertura em modo comum, leituras persistidas e retrato de preços, pendências sem zero fictício, totais e diferença bruta por custo, PDF. Entrega local: migração/publicação pendentes. Gestão Mobile nativa e AvantaVendas sem impacto operacional.
// Revisado na versão 3.1.0.17: Google/Apple na Gestão Capacitor mantêm Preparando acesso até sessão única e autorização do perfil. Retorno a frio aguarda cliente; rede transitória tem recuperação limitada; falha explícita usa aviso padrão/Tentar novamente, sem login silencioso, recarga automática durante OAuth nem fallback Web. Cancelamento voluntário volta ao login e invalida conclusão tardia. Lembrar-me, permissões/Financeiro preservados; não orientar reinstalar/limpar dados. Web/PWA e AvantaVendas sem impacto operacional. Simulação não equivale a teste físico.
// Revisado na versão 3.1.0.18: AvantaVendas usa marca própria na entrada/cabeçalhos e Comprovante de consignado roxo na tela/imagem/compartilhamento. Pedido azul e pagamento verde preservados; sem alteração financeira, de estoque ou conversão. Gestão sem impacto operacional.
// Complemento revisado na versão 3.1.0.15: catálogo Magalu habilitado no aplicativo; cada vendedor consente pela própria loja, independentemente da identidade proprietária do client. Conexões existentes renovam pela mesma organização sem exclusão. Primeiro anúncio exige produto local revisado e confirmação; Gestão Mobile e AvantaVendas sem impacto operacional.
// Revisado na versão 3.1.0.13 Marketplaces Web, publicada: catálogo apresenta estados comuns (consultando, vazio confirmado, encontrado, negado, falha, não verificado). Magalu aceita array results vazio mesmo sem metadados completos; results null exige contagem zero. ML só confirma vazio após sincronização concluída e sem filtros. Erro, falta de consulta ou filtro sem resultado não são conta sem anúncios. Nenhum produto é publicado por essa consulta; Gestão Mobile e AvantaVendas sem impacto.
// Revisado na versão 3.1.0.16: barra da Gestão nativa avança por tarefas reais de autorização e dados, incluindo os 40% finais, e desenha 100% no mesmo card antes de abrir a dashboard. Não estima segundos, não cria outra tela, clique ou espera fixa. Erros não concluem 100%; contextos antigos não liberam acesso e atualizar mês não reinicia preparação. Sem Financeiro, conclui só acesso/aparelho sem ler financeiro. Secundários seguem automáticos. PWA/Web/AvantaVendas sem impacto operacional.
// Revisado na versão 3.1.0.15: Gestão nativa mantém Preparando acesso até perfil/permissões/sessão/plano/cadastro e mês principal prontos; abre a dashboard habitual com os cards visíveis, sem segunda tela ou botão de carga. Saldo anterior, caixinha e evolução atualizam automaticamente nos próprios cards com círculo/traço enquanto pendentes. Não orientar clicar Consultar histórico/Continuar: removidos do fluxo nativo. Saldo usa mês anterior e gráficos até seis meses visíveis com campos mínimos, nunca ano completo na entrada. Falhas não viram zero nem logout; rede retomada tenta automaticamente. Financeiro negado continua sem consultas. PWA/Web/AvantaVendas sem impacto operacional.
// Revisado na versão 3.1.0.14: Gestão nativa mantém o card padrão Preparando acesso, círculo e progresso até confirmar perfil/permissões/sessão/plano/cadastro, e abre diretamente a dashboard. Não há segunda tela de preparação. Dados mensais e secundários continuam progressivos; falhas e pendências obrigatórias mantêm recuperação própria. PWA/Web/AvantaVendas sem impacto operacional.
// Revisado na versão 3.1.0.12: app Gestão nativo abre a estrutura após autenticar, autoriza o perfil antes de dados e ações, busca apenas o mês escolhido e carrega secundários sem bloquear menu. Histórico/evolução/saldo anterior/caixinha sob solicitação; relatório consulta mês/ano escolhido. Não interpretar dados pendentes como zero nem supor histórico anual já carregado. Falha temporária preserva sessão; lançamentos aguardam dados de apoio. PWA/Web/AvantaVendas preservados.
// Revisado na versão 3.1.0.11: Gestão iOS 1.0.2 (build 7) com idioma pt-BR e permissões localizadas; IPA oficial assinado pronto, login/câmera/Fototeca/Arquivos/cancelamentos conferidos no simulador. Microfone só conferido nos recursos do pacote. Upload e submissão concluídos em 16/10/2026; Waiting for Review, liberação automática após aprovação. Correção exige atualização da App Store, não reinstalação/limpeza de dados; Web, Android e AvantaVendas preservados.
// Revisado na versão 3.1.0.10: consulta Magalu restaurada no Marketplaces Web; results null só é vazio com contagem zero, deslocamento inicial e sem próxima página. Falha da API não significa loja vazia. Mobile e AvantaVendas sem impacto operacional.
// Revisado na versão 3.1.0.09: Gerenciar perfil mobile aceita nome empresarial simples sem atualizar o nome pessoal. Acesso só é gravado se login/e-mail mudar; nome pessoal omitido é preservado, nome enviado continua exigindo nome e sobrenome. Web e AvantaVendas sem impacto operacional.
// Revisado na versão 3.1.0.08: presença de SKUs Magalu exige resposta completa; mobile e AvantaVendas sem impacto operacional.
// Revisado na versão 3.1.0.05: cabeçalhos dos cards Web adaptam títulos, filtros e ações à largura disponível, sem mudança operacional em permissões, mobile ou AvantaVendas.
// Revisado na versão 3.1.0.04: Menu > Usuários no mobile permite liberar/bloquear Financeiro e módulos ao criar, vincular ou editar, com seletor oficial. Master altera todos e mantém acesso geral; Administrador somente operadores. Salvar fecha após sucesso e reabrir relê concessões persistidas. Erro não ativa acessos; servidor valida papéis e mínimo de uma área. Web e AvantaVendas sem impacto operacional.
// Complemento 3.1.0.02: app sem Dashboard usa o início padrão sem seleção de perfil embutida. Cards financeiros e comparativo Meus perfis ocultos, chaves bloqueadas e + desabilitado. Troca de perfil no menu habitual, Ponto/Conteúdo autorizados preservados; sem financeiro ou mudança nos PWAs.
// Revisado na versão 4.0.0.30: no app nativo, perfil sem Dashboard mantém a tela habitual e troca entre todos os perfis; financeiro não é lido, cards financeiros bloqueados nas preferências e + desabilitado somente neste perfil. Ponto/Conteúdo autorizados preservados, demais módulos pelo computador; PWAs independentes não mudam.
// Revisado na versão 4.0.0.27: seletor fixo de perfil em todas as telas do AvantaVendas; sem alteração de dados ou permissões.
// Revisado na versão 4.0.0.25: Perfis de vendas disponível no cabeçalho fixo
// de todas as telas autenticadas do AvantaVendas, com o nome da conta ativa.
// Reutiliza a troca existente; não altera permissões, dados ou a Gestão.
// Revisado na versão 4.0.0.24: seletor Web de centros mais largo, até duas linhas e limite cadastral existente de 80 caracteres. Mobile e AvantaVendas sem impacto operacional.
// Indisponibilidade de autenticação retorna erro de comunicação, não comprova sessão expirada; a validação continua obrigatória.
// Revisado na versão 4.0.0.12: Início de módulos restritos volta direto à seleção já carregada, revalidada em segundo plano; abrir outro módulo continua exigindo permissão. Gestão Mobile e AvantaVendas independente sem impacto operacional.
// Revisado na versão 4.0.0.11: Meus módulos integralmente compacto, incluindo cabeçalho; sem alteração operacional. Gestão Mobile e AvantaVendas sem impacto operacional.
// Revisado na versão 4.0.0.10: Meus módulos usa três cards por linha no desktop, sem alteração operacional. Gestão Mobile e AvantaVendas sem impacto operacional.
// Revisado na versão 4.0.0.09: cards Web de módulos mais largos e baixos, Acessar com cor primária próximo ao rodapé; sem alteração operacional. Gestão Mobile e AvantaVendas sem impacto operacional.
// Revisado na versão 4.0.0.08: Acessar ancorado no rodapé com face visual menor; sem alteração operacional. Gestão Mobile e AvantaVendas sem impacto operacional.
// Revisado na versão 4.0.0.07: Meus módulos apresenta logo sem nome repetido e cards largos com Acessar discreto; sem alteração operacional. Gestão Mobile e AvantaVendas sem impacto operacional.
// Revisado na versão 4.0.0.06: Meus módulos tem apresentação compacta; sem alteração operacional de acesso, seleção e retorno. Gestão Mobile e AvantaVendas sem impacto operacional.
// Revisado na versão 4.0.0.05: Salvar alterações fecha Editar usuário somente após sucesso do servidor; erro mantém a edição aberta. Gestão Mobile e AvantaVendas sem impacto operacional.
// Revisado na versão 4.0.0.04: mudanças somente na Dashboard ou módulos habilitam Salvar alterações de usuário. Master define os acessos de Administradores e Operadores; Administrador mantém poderes somente nas áreas concedidas e não muda sua própria concessão nem a de outros gestores. Gestão Mobile e AvantaVendas sem impacto operacional.
// Revisado na versão 4.0.0.03: modal Editar usuário Web mais largo, com campos opcionais de senha lado a lado no desktop. Sem alteração operacional das permissões; Gestão Mobile e AvantaVendas sem impacto operacional.
// Revisado na versão 4.0.0.02: Editar usuário na Gestão Web tem rolagem interna e ações disponíveis; e-mail, login e tipo na mesma linha no desktop e acessos em duas colunas. Sem mudança nas permissões; Gestão Mobile e AvantaVendas sem impacto operacional.
// Revisado na versão 4.0.0.01: Confirmar acesso na Gestão Web exibe carregamento imediato e valida somente o perfil escolhido; erro devolve seleção com nova tentativa. Gestão Mobile e AvantaVendas sem impacto operacional.
// Revisado na versão 4.0.0: Dashboard e módulos possuem liberações por vínculo usuário/empresa; login e Início respeitam essas áreas. O papel e a validade do módulo continuam obrigatórios. No Marketplaces Web, Vendas filtra uma ou várias plataformas no próprio card, após Situação; os contadores globais do cabeçalho não mudam. Gestão Mobile e AvantaVendas sem impacto operacional.
// Revisado na versão 3.1.0.01: Contas conectadas no Marketplaces Web pode ser recolhida e expandida sem ocultar Conectar ou Atualizar contas; nova conexão reabre a lista. Gestão Mobile e AvantaVendas sem impacto operacional.
// Revisado na versão 3.1.0: publicação inicial Magalu no Marketplaces Web exige loja autorizada para catálogo, cadastro local com estoque físico confirmado, EAN válido, foto JPEG HTTPS e confirmação do usuário. SKU, preço e estoque são enviados em etapas; HTTP 202 não confirma anúncio publicado. Sem importação de anúncios antigos ou sincronização automática de estoque Magalu. Gestão Mobile e AvantaVendas sem impacto operacional.
// Revisado na versão 3.0.0.33.08: notificações da Gestão Android exigem suporte configurado confirmado pelo pacote. Sem suporte, o app funciona sem convite automático; ativação manual informa indisponibilidade temporária. Não recomendar reinstalar/limpar dados para essa falha. APNs/iOS, Web/PWA e AvantaVendas preservados.
// Revisado na versão 3.0.0.33.05: Acessar em Controle de Ponto e Conteúdo AvantaVendas instalados fecha Módulos e abre os popups existentes na Gestão Web, com as mesmas permissões do menu.
// Revisado na versão 3.0.0.33.03: linha inteira da venda volta a abrir/fechar os detalhes; Copiar não expande. Situação/etiqueta permanece em uma linha. Sem mudança na consulta da etiqueta.
// Revisado na versão 3.0.0.33.02: Copiar pedido fica junto do número na linha de vendas, separado da situação. Mantém a cópia de “Pedido #…”; sem alteração no fluxo de etiquetas.
// Revisado na versão 3.0.0.33.01: logo da plataforma na linha da venda usa o mesmo tamanho visual de Contas conectadas. Sem alteração operacional.
// Revisado na versão 3.0.0.33: Vendas do Marketplaces Web mostra a plataforma em cada pedido; Copiar coloca “Pedido #…” na área de transferência. A etiqueta ML é consultada pela API oficial e pré-visualizada no AvantaLab, com link explícito para abrir o PDF e erro visível, sem popup/aba vazia. Sem alteração no fluxo Magalu.
// Revisado na versão 3.0.0.32: alertas de venda ficam no módulo Marketplace do perfil correspondente e abrem o pedido interno, sem aba externa.
// Revisado na versão 3.0.0.31: Ava prioriza fluxos essenciais por ambiente, usa rótulos reais e corrige orientações erradas sem defendê-las como genéricas. Cadastrar tipos não é lançar pagamentos. A contingência recebe o mesmo guia; chamada legada Mobile identifica o ambiente. Sem alteração de lançamentos.
// Revisado na versão 3.0.0.30: Reorganizar e trocar a direção no Projetos Web pedem confirmação antes de substituir todas as posições manuais. Cancelar/fechar preserva mapa e direção; textos e conexões não mudam. Desfazer recupera a disposição anterior na sessão. Sem impacto nos demais sistemas.
// Revisado na versão 3.0.0.27: relatórios Apple informam data e motivo oficial da recusa; HTTP 403 pode envolver contrato ou outra restrição e não confirma falta de permissão da chave. Sincronização parcial não confirma todos os dias recuperados. Não solicitar chaves ou senhas pelo chat. Sem impacto operacional na Gestão ou no AvantaVendas.
// Revisado na versão 3.0.0.28: uma reconexão Magalu passa a pedir permissões explícitas de categorias, SKU, preço e estoque; a conexão de consultas existente continua válida. Esta entrega não envia produtos, preços ou saldos e cada publicação futura exigirá confirmação no AvantaLab.
// Revisado na versão 3.0.0.24: publicação autorizada de consultas Magalu, avisos pendentes e impressão ML; permissão Magalu para etiquetas configurada, geração local ainda pendente.
// Revisado na versão 3.0.0.23: vendas e pós-venda Magalu preparados localmente, migração somente em banco isolado; autorização completa/pedidos reais pendentes e sem publicação.
// Revisado na versão 3.0.0.22: autorização única das 14 consultas Magalu aprovadas; configuração externa conferida, código não publicado e consentimento da loja pendente.
// Revisado na versão 3.0.0.21: correção local do tenant Magalu e confirmação de acesso vendedor, sem publicação ou sincronização.
// Revisado na versão 3.0.0.20: rotação protegida do token de webhook Asaas no servidor, sem impacto operacional nas orientações da Ava.
// Revisado na versão 3.0.0.19: publicação autorizada dos motivos específicos e referência segura nas falhas Magalu, sem avisos sobre outras plataformas.
// Revisado na versão 3.0.0.18: publicação autorizada dos ajustes e OAuth Magalu habilitado para consentimento da loja; operações Magalu ainda pendentes.
// Revisado na versão 3.0.0.17: fundo externo branco para Casas Bahia, logo clássico preservado; sem impacto operacional/publicação.
// Revisado na versão 3.0.0.16: logo clássico Casas Bahia, sem impacto operacional ou publicação.
// Revisado na versão 3.0.0.15: preparação OAuth Magalu concluída, sem ativação/publicação ou sincronização; logo Casas Bahia azul/vermelho.
// Revisado na versão 3.0.0.14: situação selecionada no header expande e rola até o card Vendas.
// Revisado na versão 3.0.0.13: situação no bloco Vendas e header compartilham a última escolha.
// Revisado na versão 3.0.0.12: filtros iniciam em Todos; seleção no header volta a todas as contas.
// Revisado na versão 3.0.0.11: histórico e anúncios ativos operacionalmente por pedido/pós-venda em curso.
// Revisado na versão 3.0.0.10: situações de vendas ordenadas por quantidade, Todas primeiro.
// Revisado na versão 3.0.0.09: mais 10% de redução nos botões do header, sem impacto operacional.
// Revisado na versão 3.0.0.08: botões do header 10% mais baixos, sem impacto operacional.
// Revisado na versão 3.0.0.07: opções de situação mais compactas, sem impacto operacional.
// Revisado na versão 3.0.0.06: opções de situação das vendas em linha única, sem impacto operacional.
// Revisado na versão 3.0.0.05: cores do cabeçalho Marketplaces; contador interno, sem impacto operacional.
// Revisado na versão 2.1.0.01: seletor define só destino de conexão, sem alterar listas/cabeçalho.
// Revisado na versão 2.1.0: OAuth Magalu no backend, sem ativação pública nem sincronização.
// Revisado na versão 2.0.0.10: ícone e tooltips inferiores do cabeçalho, sem mudar ações.
// Revisado na versão 2.0.0.09: seta ao lado da situação mostra abertura/fechamento da venda.
// Revisado na versão 2.0.0.08: abrir venda alinha/destaca o cabeçalho, sem rolagem automática.
// Revisado na versão 2.0.0.07: Anunciados inicia em Todas as contas e Ativo, com origem por linha.
// Revisado na versão 2.0.0.06: atualização automática só avisa; listas mudam por ação manual.
// Revisado na versão 2.0.0.05: destaque visual nas linhas de Vendas, sem impacto operacional.
// Revisado na versão 2.0.0.04: busca e três ações na barra compacta de Produtos e estoque.
// Revisado na versão 2.0.0.03: confirmação antes da consulta e da carga inicial.
// Revisado na versão 2.0.0.02: ações da carga inicial no topo dos resultados.
// Revisado na versão 2.0.0.01: Marketplaces inicia apenas Vendas aberto.
// Revisado na versão 2.0.0: estoque por vendas, sincronização durável e aviso central.
// Revisado na versão 1.52.0: carga inicial do estoque local por anúncio ativo.
// Revisado na versão 1.51.0.02: Recolher no rodapé dos três blocos de Marketplaces.
// Revisado na versão 1.51.0.01: espaçamento da ficha local. Sem impacto operacional.
// Revisado na versão 1.51.0: cadastro local e confirmação de estoque no Marketplaces.
// Revisado na versão 1.50.0.07: cópia sem EAN usa origem confirmada,
// revisão no destino e validador oficial do ML, sem inventar códigos.
// Revisado na versão 1.50.0.06: espaço vertical no painel Publicar em outra
// conta, sem alterar ações ou revisão. Sem impacto operacional.
// Revisado na versão 1.50.0.05: renovação confirma automaticamente no
// card da conta e fecha popup após sucesso, sem Atualizar contas manual.
// Revisado na versão 1.50.0.04: hover igual em Classificar, Atualizar e
// Recolher/Expandir de Marketplaces Web. Sem impacto operacional.
// Revisado na versão 1.50.0.03: classificar usa SVG de filtro, largura fixa
// e altura alinhada com Atualizar/Recolher. Sem impacto operacional.
// Revisado na versão 1.50.0.02: Vendas e Anunciados ordenam por data original
// pelo botão Mais recentes/Mais antigas no topo, independentemente.
// Revisado na versão 1.50.0.01: Pesquisando… só no botão da busca acionada;
// o outro mantém o rótulo e aguarda. Sem impacto operacional na publicação.
// Revisado na versão 1.50.0: Novo anúncio consulta nome/marca/modelo no
// catálogo ML, exige escolha da ficha e EAN confirmado, sem publicar na busca.
// Revisado na versão 1.49.0.23: aviso de dados anteriores na edição
// simplificado; Recarregar edição tenta novamente. Sem impacto operacional.
// Revisado na versão 1.49.0.22: hover/foco suave na linha do anúncio, sem
// mudar texto ou destaque de edição. Sem impacto operacional.
// Revisado na versão 1.49.0.21: abrir edição leva o título ao topo abaixo
// do cabeçalho; carregar os dados não desloca a tela. Demais fluxos mantidos.
// Revisado na versão 1.49.0.20: anúncio em edição destacado pelo fundo/faixa,
// sem mudar a cor do texto; nomes completos na lista. Sem impacto operacional.
// Revisado na versão 1.49.0.19: título completo destacado na cor da empresa
// e indicação Em edição no anúncio aberto. Sem impacto operacional.
// Revisado na versão 1.49.0.18: Publicar em outra conta à direita na barra
// de ações do anúncio, com destaque contextual. Sem impacto operacional.
// Revisado na versão 1.49.0.17: renovação dentro da conta com duas ações;
// Atualizar contas é geral e fica ao lado de Conectar outra conta.
// Revisado na versão 1.49.0.16: três ações da renovação na mesma linha,
// sem impacto operacional. Mantido o fluxo de autorização direta e link.
// Revisado na versão 1.49.0.15: autorização direta e link, painel simplificado,
// sem compartilhar senha, excluir conexão ou garantir liberação do pós-venda.
// Revisado na versão 1.49.0.13: pós-venda consulta detalhe da reclamação,
// responsável e prazo, separa opções de obrigações e informa área bloqueada.
// Permissão externa depende do ML; não executar ações financeiras.
// Revisado na versão 1.49.0.12: tooltip de organização encurtado para
// "segure arraste para mudar a ordem". Sem impacto operacional.
// Revisado na versão 1.49.0.11: texto do tooltip dos pontos de organização
// ajustado conforme solicitação; sem impacto operacional.
// Revisado na versão 1.49.0.10: controles dos cabeçalhos de Anunciados e Vendas
// reutilizam Tooltip oficial. Sem impacto operacional nem mudança nas ações.
// Revisado na versão 1.49.0.09: Anunciados reutiliza o visual dos botões de
// Vendas. Sem impacto operacional; ações e permissões mantidas.
// Revisado na versão 1.49.0.08: Vendas vem antes de Anunciados em Marketplaces
// Web. Seis pontos organizam os blocos por arraste ou teclado; preferência
// local por usuário/empresa, preservando estado. Outros aplicativos sem impacto.
// Revisado na versão 1.49.0.07: Anunciados e Vendas de Marketplaces Web têm
// Recolher/Expandir independente no topo; preservam edição e filtros. Sino
// expande Vendas. Sem preferência salva nem impacto nos outros aplicativos.
// Revisado na versão 1.49.0.06: detalhes de Marketplaces Web consultam pós-venda
// no ML, separando pedido, envio original, devolução e reembolso. Sem ações
// financeiras automáticas ou novo feed/push. Demais aplicativos sem impacto.
// Revisado na versão 1.49.0.05: Marketplaces Web filtra vendas por mês, todas
// as datas ou período inicial/final e por situação com contagens por grupo.
// Sino/contas contam pedidos únicos dos filtros. O sino abre todas as contas;
// Conta das vendas restringe a lista. Entregues/enviadas/canceladas não exibem
// espera de etiqueta. Atualizar processa eventos recebidos; datas antigas sem
// data original usam a entrada no AvantaLab. Sem impacto nos outros aplicativos.
// Revisado na versão 1.49.0.04: Marketplaces Web permite reimprimir a etiqueta
// Mercado Livre já impressa e traduz situações de pedido e envio para português.
// Quando a etiqueta não estiver disponível, informa nota fiscal/DC-e, geração,
// cancelamento ou envio Full. Gestão Mobile e AvantaVendas não são alterados.
// Revisado na versão 1.49.0.03: Top clientes no Dashboard do AvantaVendas lista
// todos com compras válidas no período, do maior total para o menor, sem limite.
// Revisado na versão 1.49.0.02: Voltar nas pastas de Divulgação do AvantaVendas
// usa fundo branco, borda e texto azuis, sem sombra. Sem impacto operacional.
// Revisado na versão 1.49.0.01: comprovante de pedido do AvantaVendas mostra
// crédito anterior com etiqueta CRÉDITO à esquerda, no card e na imagem.
// Novos pedidos guardam o retrato; valores financeiros não são alterados.
// Revisado na versão 1.49.0: Marketplaces Web recebe vendas e envios do Mercado
// Livre em fila privada por conta; a etiqueta pronta abre em PDF pelo AvantaLab.
// Full é operado pelo Mercado Livre. Exige callback orders_v2 e shipments.
// Revisado na versão 1.48.0.45.01: o cabeçalho de Marketplaces Web volta a
// carregar a logo configurada do perfil sem colocá-la na URL do módulo.
// Sem impacto nos fluxos de publicação, conexão ou preços.
// Revisado na versão 1.48.0.45: em Marketplaces Web, uma ficha publicada ou
// um anúncio existente pode ser preparado em outra conta da mesma empresa.
// O destino recebe os dados para revisão, é validado de novo e só publica após
// confirmação separada; contas de empresas diferentes nunca são misturadas.
// Revisado na versão 1.48.0.44.02: despesas adiadas para data futura ficam
// previstas, inclusive fixas e parcelas; mudar apenas o dia preserva sequência
// e valor. Conferência de valor repetido exibe os registros, sem bloquear.
// Revisado na versão 1.48.0.44.01: AvantaVendas mantém preparação no retorno
// Google/Apple e a escolha lembrar-me comum aos três métodos de login.
// Falha de rede ou no carregamento do perfil não revoga a preferência salva.
// Revisado na versão 1.48.0.44: controle de sessões da Gestão isolado por perfil;
// Pessoal não revoga acessos Pro/Premium. Sessão inexistente no servidor abre
// login local no mobile, sem reinstalação. Falha de rede não encerra login.
// Revisado na versão 1.48.0.43.26: no Android instalado antigo sem Share,
// Compartilhar material abre download HTTPS pelo Browser disponível.
// O aviso informa início, não término; vários arquivos têm botões individuais.
// iPhone e Android com Share mantêm o fluxo existente.
// Revisado na versão 1.48.0.43.25: no Android, a Divulgação do AvantaVendas
// prepara imagens, vídeos e PDFs com MIME/extensão compatíveis e tenta o
// seletor do sistema mesmo quando o navegador informa suporte incompleto.
// A ponte Capacitor permanece prioritária e o iPhone não muda.
// Revisado na versão 1.48.0.43.24: AvantaPreços e Recebimentos reutilizam
// o mesmo ColaboradorTopbar e o mesmo CSS de página autenticada.
// Sem mudança nas consultas, no login ou nos comandos do Recebimentos.
// Revisado na versão 1.48.0.43.23: AvantaPreços reserva a área segura
// superior fora do cabeçalho útil e usa fundo raiz autenticado azul e opaco.
// Sem alteração no fluxo de consulta; validar a barra nativa no iPhone.
// Revisado na versão 1.48.0.43.22: o topo do AvantaPreços usa o mesmo modelo
// de barra de status, altura e espaçamento do PWA Recebimentos, sem somar uma
// segunda compensação manual da área segura do iPhone.
// Revisado na versão 1.48.0.43.21: o AvantaPreços pesquisa obrigatoriamente
// Mercado Livre e Amazon Brasil e preserva na média o menor preço válido de
// produto novo de cada plataforma quando o item exato estiver disponível.
// Revisado na versão 1.48.0.43.20: o AvantaPreços identifica o produto pelo
// Mercado Livre ou catálogo do perfil e usa a pesquisa web OpenAI para obter
// ofertas com preço, loja e link; a média das cinco menores é feita no servidor.
// Revisado na versão 1.48.0.43.19: o AvantaPreços pesquisa produto, marca e
// modelo em uma expressão curta e valida ofertas contra o título completo.
// Revisado na versão 1.48.0.43.18: o AvantaPreços usa a vitrine atual do Google
// Shopping com até 40 cards antes de filtrar as cinco menores ofertas.
// Revisado na versão 1.48.0.43.17: o AvantaPreços reúne preços da vitrine e da
// ficha detalhada antes de selecionar as cinco menores ofertas comparáveis.
// Revisado na versão 1.48.0.43.16: no AvantaPreços, Consultar novamente
// acompanha a mesma tarefa Google Shopping por até três minutos, preserva a
// amostra da vitrine se a ficha detalhada vier vazia e atualiza preço e data.
// Revisado na versão 1.48.0.43.14: Atualizar Produtos mantém círculo 30 x 30 e
// o texto de carregamento não desloca o título nem o subtítulo do cabeçalho.
// Revisado na versão 1.48.0.43.09: em Produtos, Atualizar preserva a posição de
// Novo produto e mantém o giro e o texto visíveis durante a atualização.
// Revisado na versão 1.48.0.43.08: em Produtos, Atualizar fica à esquerda de
// Novo produto e informa o carregamento com ícone girando e texto curto.
// Revisado na versão 1.48.0.43.07: a lista Produtos exibe somente itens ativos;
// cópias inativas preservadas para auditoria não ficam disponíveis para venda.
// Revisado na versão 1.48.0.43.06: o botão Atualizar da tela Produtos consulta
// novamente catálogo e pacotes apenas do perfil ativo, preservando a lista.
// Revisado na versão 1.48.0.43.05: cada conta mantém uma só cópia por produto
// de catálogo. A correção transfere as referências para a cópia original,
// preserva pedidos, recebimentos, movimentos e aprendizado por voz.
// Revisado na versão 1.48.0.43.01: o histórico do cliente respeita a área
// segura superior e inferior e mantém cabeçalho, abas e fechamento acessíveis
// enquanto somente a lista longa rola.
// Revisado na versão 1.48.0.43: no AvantaVendas, o compartilhamento no app
// instalado chama o seletor nativo Android/iPhone; feedback confirma pela
// gravação sem leitura posterior restrita por RLS; sucesso dura 2,1 segundos.
// Revisado na versão 1.48.0.42: Dashboard e módulos de página total reutilizam
// a sessão e o perfil já validados na navegação interna. Acesso direto e recarga
// completa continuam validando a sessão; sem mudança nas autorizações de dados.
// Revisado na versão 1.48.0.40: ao recalcular no AvantaPreços, o botão informa
// “Calculando, aguarde…” e anima a seta circular enquanto a consulta ocorre.
// Revisado na versão 1.48.0.39: AvantaPreços trata SKU com ou sem pontuação
// como a mesma referência comercial e, após escolher a ficha Google Shopping,
// usa os vendedores dela mesmo que seu título resumido difira do catálogo ML.
// Revisado na versão 1.48.0.38: AvantaPreços abre os vendedores da ficha do
// Google Shopping e calcula a média das até cinco menores ofertas ativas em
// reais; preço de lista, frete e oferta indisponível não entram na referência.
// Revisado na versão 1.48.0.37: AvantaPreços usa a média de até cinco menores
// ofertas comparáveis como referência. Um registro anterior só recebe a regra
// nova quando for consultado novamente.
// Revisado na versão 1.48.0.35: cada catálogo possui estados independentes para
// Vendas e Serviços e AvantaVendas. Um destino nunca ativa nem desativa o outro;
// o AvantaVendas recebe somente o conteúdo ativado especificamente para ele.
// Revisado na versão 1.48.0.36: a tela inicial do AvantaPreços prioriza a
// consulta manual, compacta o leitor de EAN e exibe Produtos precificados antes
// das últimas consultas.
// Revisado na versão 1.48.0.34: AvantaPreços reutiliza primeiro o cálculo da
// empresa para o mesmo EAN. Últimas consultas mostra 20 registros; Produtos
// precificados reúne a base pesquisável e ordenável. O item salvo pode receber
// preço médio manual e recalcular 50%, 70% e 90%, ou consultar novamente apenas
// as ofertas. Sem ficha no Mercado Livre, nome e preço criam uma referência
// manual reutilizável e isolada por empresa.
// Revisado na versão 1.48.0.33: quando a coleta do Google Shopping permanece
// em fila, o AvantaPreços acompanha automaticamente a mesma tarefa protegida,
// sem pedir nova tentativa e sem criar nova consulta cobrável.
// Revisado na versão 1.48.0.32: AvantaPreços identifica o EAN no Mercado Livre
// e pesquisa preços pelo título confirmado no Google Shopping, evitando uma
// vitrine aleatória devolvida por consulta do código isolado.
// Revisado na versão 1.48.0.31: o AvantaPreços acompanha a mesma tarefa de
// consulta por até 45 segundos, cobrindo a coleta assíncrona normal sem abrir
// uma segunda tarefa cobrável.
// Revisado na versão 1.48.0.30: uma tarefa de consulta de preços temporariamente
// na fila é aguardada e reutilizada; o PWA não a apresenta como recusa nem cria
// uma nova consulta cobrável.
// Revisado na versão 1.48.0.31: no AvantaVendas, uma gravação de cliente,
// pedido ou pagamento que não responde em oito segundos permanece local e é
// reenviada automaticamente ao restabelecer a conexão. Não orientar a repetir
// o lançamento enquanto houver pendência de sincronização.
// Revisado na versão 1.48.0.29: Ler EAN solicita exclusivamente a permissão
// nativa de câmera no próprio gesto, sem confirmação intermediária do PWA; após
// concessão persistida pelo sistema, o visor abre direto.
// Revisado na versão 1.48.0.29: em Custos e Precificação, ativar um catálogo
// mantém seu uso interno; somente a publicação explícita o envia ao
// AvantaVendas. Cópias anteriores duplicadas são ocultadas sem perder histórico.
// Revisado na versão 1.48.0.28: AvantaPreços identifica o produto pela conexão
// Mercado Livre ou catálogo do perfil e calcula a média em reais via Google
// Shopping/DataForSEO no servidor; credenciais e tokens não chegam ao PWA.
// Revisado na versão 1.48.0.27: o leitor do AvantaPreços consulta a permissão
// de câmera antes de pedir acesso; quando já concedida, abre direto, e bloqueio
// mantém EAN manual sem novas tentativas automáticas.
// Revisado na versão 1.48.0.26: AvantaPreços identifica o produto, abre a busca
// pública assistida no Mercado Livre ou Amazon e calcula sugestões somente sobre
// o preço informado pela pessoa, registrando essa origem no histórico.
// Revisado na versão 1.48.0.43.15: no AvantaPreços, uma falha de Consultar
// novamente permanece no produto aberto e distingue ausência de oferta, limite,
// validação e indisponibilidade do provedor.
// Revisado na versão 1.48.0.43.10: no AvantaPreços, Consultar novamente de um
// item salvo consulta exclusivamente o Google Shopping usando o produto já
// confirmado. Resultado concluído sem ofertas encerra com aviso e a espera
// possui limite, sem repetir Mercado Livre nem deixar cálculo infinito.
// Revisado na versão 1.48.0.43.04: Marketplaces restaura as contas conectadas do
// perfil ao abrir. Quando uma já existe, Conectar outra conta preserva as
// conexões atuais e explica que a sessão atual do marketplace deve ser trocada
// no navegador ou usada em janela anônima antes da nova autorização; ao editar,
// os tipos permitidos e suas taxas vêm do Mercado Livre e a taxa é refeita ao
// mudar preço ou tipo. Pausar, reativar, encerrar e excluir definitivamente
// aparecem na própria edição, com confirmação e sem perder alteração pendente.
// Revisado na versão 1.48.0.25: AvantaPreços diferencia média de anúncios da
// referência pública da oferta vencedora ao mostrar as sugestões de preço.
// Revisado na versão 1.48.0.24: AvantaPreços associa anúncios públicos pelo
// título de vitrine normalizado, sem exigir igualdade do ID de catálogo.
// Revisado na versão 1.48.0.23: AvantaPreços usa a conexão apenas para
// autorizar a leitura da vitrine pública do Mercado Livre por EAN ou título.
// Revisado na versão 1.48.0.22: AvantaPreços consulta a vitrine pública do
// Mercado Livre diretamente pelo EAN, sem token da loja para formar a amostra.
// Revisado na versão 1.48.0.21: AvantaPreços também confirma GTIN de anúncios
// públicos encontrados pelo EAN antes de calcular a referência.
// Revisado na versão 1.48.0.15: logos dos módulos usam altura contida, folga
// vertical e largura proporcional, sem recorte da marca.
// Revisado na versão 1.48.0.14: cabeçalhos compartilhados ampliam a área visual
// dos logotipos sem ultrapassar a altura ou as ações do módulo.
// Revisado na versão 1.48.0.13: Marketplaces copia o link completo do
// AvantaPreços para compartilhamento, sem abrir outra página.
// Revisado na versão 1.48.0.12: auditoria global estabilizou efeitos e contratos
// compartilhados sem alterar a orientação operacional da Ava.
// Revisado na versão 1.48.0.11: Marketplaces valida acesso com a cena oficial
// de fundo e card antes de exibir qualquer conteúdo do módulo.
// Revisado na versão 1.48.0.10: Anúncios em marketplaces abre na Gestão sem
// transportar logotipos em base64 pela URL do módulo embutido.
// Revisado na versão 1.48.0.09: cabeçalho autenticado do AvantaPreços usa uma
// única superfície azul sólida sob a barra de status do iPhone.
// Revisado na versão 1.48.0.08: fundo do acesso do AvantaPreços cobre também
// a parcela descontada do viewport pelo modo standalone no iPhone.
// Revisado na versão 1.48.0.07: fundo do acesso do AvantaPreços fica ancorado
// no contêiner visível, com a mesma posição e escala do Recebimentos.
// Revisado na versão 1.48.0.06: AvantaPreços cobre as áreas seguras na raiz
// do PWA e mantém o cabeçalho abaixo da ilha quando o iOS sobrepõe o conteúdo.
// Revisado na versão 1.48.0.05: AvantaPreços replica o viewport do Recebimentos.
// Revisado na versão 1.48.0.04: login do AvantaPreços segue o Recebimentos e
// Atualizar histórico usa o símbolo acessível de duas setas circulares.
// Revisado na versão 1.48.0.03: cadastro por EAN usa Mercado Livre e produtos
// ativos do perfil; não há consulta externa GS1/GTIN nesta versão.
// Revisado na versão 1.48.0.02: o AvantaPreços aplica o fundo oficial também
// à raiz html/body e usa o mesmo viewport do PWA Recebimentos no iPhone.
// Revisado na versão 1.48.0.01: telas de acesso do AvantaPreços cobrem a área
// segura inferior do iPhone sem faixa branca no rodapé.
// Revisado na versão 1.47.0.07: o topo do AvantaPreços usa barra de status sólida no iPhone.
// Revisado na versão 1.47.0.06: Ler EAN inicia uma consulta nova com o campo vazio.
// Revisado na versão 1.47.0.05: o AvantaPreços usa usuários operacionais próprios,
// cadastrados na engrenagem do módulo Marketplaces, com login e senha e sem acesso
// aos demais módulos. A conexão Mercado Livre permanece vinculada à empresa.
// Revisado na versão 1.47.0.04: o PWA é instalado como AvantaPreços; quando há
// várias empresas, a escolha pós-login fica fixa até sair da sessão.
// Revisado na versão 1.47.0.03: ícone próprio do Marketplaces Mobile, sem mudar
// o fluxo operacional da consulta.
// Revisado na versão 1.47.0.02: o PWA adota a identidade genérica Marketplaces
// Mobile e a rota /marketplaces/consulta, mantendo consulta como primeira função.
// Revisado na versão 1.47.0.01: o PWA Marketplaces Mobile reutiliza login, empresa e conexão
// Mercado Livre do módulo; consulta por câmera/EAN/texto, calcula 50/70/90 e
// mantém histórico isolado por empresa sem novo OAuth.
// Revisado na versão 1.46.0.06: a preparação preserva a ficha quando uma
// consulta complementar é negada, separa aviso de bloqueio e valida todos os
// campos no Mercado Livre antes de criar o anúncio.
// Revisado na versão 1.46.0.04: botão do EAN arma leitor USB/Bluetooth em modo
// teclado; o Enter do equipamento executa Pesquisar.
// Revisado na versão 1.46.0.03: todas as listas de Marketplaces abrem abaixo
// do próprio campo usando o mesmo padrão acessível do sistema.
// Revisado na versão 1.45.0.03: nome base editável em UP individual e sem vendas,
// após confirmar associação pelo Mercado Livre; vínculo compartilhado, vendas
// ou consulta inconclusiva bloqueiam com motivo no tooltip. Não afirmar que
// edição direta no Mercado Livre seja sempre permitida.
// Revisado na versão 1.45.0.02: descrição editável em User Products fora do
// catálogo; estoque só após confirmar endereço único, sem depósitos/kit/Full.
// Título de User Products é gerado a partir da família e permanece protegido.
// Revisado na versão 1.45.0.01: editor inline; em falha de consulta, cache
// visível sem permitir salvar até confirmar dados e permissões atuais.
// Revisão 3.2.0.101: Busca geral de preços ampliada com GPT-5.4 mini: termos curtos e identificadores do cadastro, distinção entre modelo e medidas, conferência da variante e exclusão de vitrines de peças. Recuperação limitada tenta outras fontes sem ofertas válidas, mantendo cancelamento e controle de custos. Média dos até cinco menores preços válidos, abertura local e referência anterior preservadas. Demais módulos sem impacto operacional. Publicação autorizada; envio/build não significa publicado.
// Revisão 3.2.0.102: avisos de ações de preço no Web e AvantaPreços expiram após 20 segundos e ao encerrar/trocar o produto, sem duplicação. Pendências reais, preços e cadastro preservados; demais módulos sem impacto operacional. Sem publicação nesta etapa.
// Revisão 3.2.0.103: Preparar anúncio em Marketplaces mostra indicador central com fundo translúcido enquanto os dados são carregados, removido no sucesso ou erro; não significa publicação. Gestão mobile e AvantaVendas sem impacto operacional. Sem publicação nesta etapa.
// Revisão 3.2.0.104: Atualizar anúncios preserva lista/total conhecidos da mesma seleção em falha, continua outras contas e identifica conta/etapa pendente; recusa não equivale a sincronização completa. Filtro Ativos oferece Ver todas as situações. Gestão mobile e AvantaVendas sem impacto operacional. Sem publicação nesta etapa.
// Revisão visual 3.2.0.114: seleção final de contas em até três colunas conforme a largura; seleção e bloqueios preservados. Sem impacto operacional na Gestão Mobile e no AvantaVendas.
// Revisão 3.2.0.116: Anunciados agrupa pelo vínculo persistido do cadastro local; mostra contas, anúncios, situações e faixa de preços. Expandir dá acesso às ações individuais por conta. Saldo Online único não é somado; anúncios sem vínculo ficam separados. Paginação mantém grupos completos. Sem impacto operacional na Gestão Mobile/AvantaVendas; ainda não publicado.
// Revisão 3.2.0.155: gestão de vínculo não concede identidade global; backups identificados por perfil e inclusão condicionada à leitura comercial. Publicado e conferido em 25/10/2026.
export type AmbienteAva = 'gestao-web' | 'gestao-mobile' | 'vendas';

// Revisado na versão 1.44.0.56: migração de Anunciados aplicada e consulta
// real validada. Atualização automática com página visível; frete indisponível
// não é zero. Não afirmar alteração de anúncio sem confirmação e resultado.

// Revisado na versão 1.44.0.55: visual aprovado de Marketplaces incorporado
// à main sem remover os ajustes de Vendas. Anunciados depende de migração
// pendente; Pesquisar não publica anúncios por EAN.

// Revisado na versão 1.44.0.53: modelo Excel de novo catálogo atualizado
// visualmente; sem mudança operacional na orientação da Ava.

// Revisado na versão 1.44.0.52: botões de modelo e importação padronizados
// visualmente em Custos; sem mudança operacional para a Ava.
// Revisado na versão 1.44.0.51: na importação de novo catálogo, só Nome é
// obrigatório; códigos vazios são gerados por catálogo. Sem preço, o item não
// é publicado; sem NCM/unidade tributável, não é habilitado para uso fiscal.
// Revisado na versão 1.44.0.50: em Custos > Catálogos > Novo catálogo,
// baixar modelo Excel, preencher Produtos, importar e revisar erros por linha.
// Criar com produtos grava catálogo e itens juntos; não importa insumos.
// Revisado na versão 1.44.0.49: grade fixa da lista de Custos mantém colunas
// e linhas estáveis entre catálogos; sem mudança no comportamento do filtro.
// Revisado na versão 1.44.0.48: o filtro da lista de Custos mostra somente
// catálogos ativos, sem sufixo de status; desativação retorna a Todos.
// Revisado na versão 1.44.0.47: em Custos > Produtos e serviços, o seletor
// da lista filtra por catálogo e inicia em Todos os catálogos. O campo de
// catálogo no cadastro determina o vínculo do item; o filtro não o altera.
// Revisado na versão 1.44.0.46: pontuação do título da composição em Custos;
// sem impacto operacional na orientação da Ava.
// Revisado na versão 1.44.0.45: Custos e Precificação e Vendas e Serviços
// exibem ações rotineiras pelo estado da tela, sem avisos extras de sucesso.
// Erros, validações e atenção fiscal/financeira continuam explícitos.
// Revisado na versão 1.44.0.44: ativar e desativar catálogos atualiza o card
// diretamente, sem confirmação ou aviso de sucesso; falhas são informadas.
// Revisado na versão 1.44.0.43: vários catálogos podem ficar ativos no Vendas.
// Ativar não desativa os demais; cada ativo tem borda verde e seus produtos
// compõem a lista comercial. Desativar afeta somente o catálogo escolhido.
// Revisado na versão 1.44.0.42: em Anúncios em marketplaces, somente Gestor
// Master ou Administrador inicia a conexão do Mercado Livre na página oficial.
// A Ava nunca solicita a senha do seller; o retorno confirma a conexão ou
// explica a falha sem revelar tokens.
// Revisado na versão 1.44.0.41: o módulo Anúncios em marketplaces está sendo
// estruturado para a Gestão Web. Ele valida EAN/GTIN e valor, solicita só os
// dados complementares exigidos e usa OAuth na página do marketplace; senha
// nunca é solicitada pela Ava nem guardada no AvantaLab.
// Revisado na versão 1.44.0.40: Exportar relatório na Gestão Mobile entrega
// o XLS/PDF ao compartilhamento nativo; no navegador, compartilha o arquivo
// quando possível e usa download como alternativa. Cancelar não gera sucesso.
// Revisado na versão 1.44.0.39: em Custos e Precificação, o catálogo atual do
// Vendas é o destino inicial de novos itens; o usuário pode escolher outro
// catálogo ativo no topo da lista, no editor ou em massa. O AvantaVendas
// continua mostrando apenas o catálogo atual da empresa.
// Revisado na versão 1.44.0.38: no AvantaVendas, o seletor de ordem de Pedidos
// ficou mais largo para exibir as opções e mais baixo, com fonte compacta e
// área segura de toque preservada.
// Revisado na versão 1.44.0.37: no AvantaVendas, o seletor de ordem de Pedidos
// fica no canto inferior direito, exibe funil e texto completo e fecha depois
// da opção escolhida.
// Revisado na versão 1.44.0.36: no AvantaVendas, o seletor compacto de ordem
// fica à direita da contagem de Pedidos, com rótulos legíveis no mobile.
// Revisado na versão 1.44.0.35: no AvantaVendas, a contagem “Exibindo” de
// Pedidos fica no cabeçalho fixo. O seletor de ordem oferece Cliente A/Z,
// Cliente Z/A, Data mais recente e Data mais antiga.
// Revisado na versão 1.44.0.34: no AvantaVendas, Pedidos possui um controle
// próprio e sempre visível para alternar a ordem A/Z ou Z/A no cabeçalho.
// Revisado na versão 1.44.0.33: o cadastro de cliente ou fornecedor confirma
// o perfil pela conexão fiscal; falhas ficam no formulário e preservam dados.
// Revisado na versão 1.44.0.32: os campos de e-mail dos cadastros convertem
// letras em minúsculas durante a digitação na Gestão, Mobile e AvantaVendas.
// Revisado na versão 1.44.0.31: os nomes de cliente Pessoa física ou jurídica
// em Vendas e Serviços ajustam capitalização durante a digitação; conectivos
// ficam minúsculos, e LTDA e S/A permanecem em maiúsculas.
// Revisado na versão 1.44.0.30: em Vendas e Serviços, a lista de Tipo de
// pessoa abre abaixo e alinhada ao campo; fecha por escolha, clique externo ou
// Esc.
// Revisado na versão 1.44.0.29: para cliente Pessoa física em Vendas e
// Serviços, Telefone e E-mail compartilham a linha ampla e empilham no mobile.
// Revisado na versão 1.44.0.28: no cadastro de cliente Pessoa jurídica de
// Vendas e Serviços, Consumidor final e as inscrições estadual e municipal
// compartilham uma linha ampla; no mobile, permanecem empilhados.
// Revisado na versão 1.44.0.27: no cliente de Vendas e Serviços, Bairro,
// Cidade e UF compartilham uma linha com UF compacta. Pessoa física usa o
// próprio nome como contato e Nome fantasia de empresa é opcional; o aviso de
// município fiscal só aparece quando houver pendência.
// Revisado na versão 1.44.0.26: CPF confirma Consumidor final sem texto
// redundante sobre uso ou consumo.
// Revisado na versão 1.44.0.25: em Pessoa física, Nome completo e Consumidor
// final compartilham linha ampla; Sim/Não permanece compacto.
// Revisado na versão 1.44.0.24: no cliente de Vendas e Serviços, Tipo de
// pessoa vem antes do CPF/CNPJ. CPF não usa nem preserva inscrições fiscais.
// Revisado na versão 1.44.0.23: as ações em lote de Produtos e serviços usam
// rótulos curtos e indicam estado já aplicado somente pela indisponibilidade.
// Revisado na versão 1.44.0.22: contagem, explicação e seletor da ação em lote
// de Produtos e serviços foram separados visualmente; o fluxo não mudou.
// Revisado na versão 1.44.0.21: a explicação da ação em lote de Produtos e
// serviços fica à esquerda do seletor; não há mudança operacional.
// Revisado na versão 1.44.0.20: em Custos > Produtos e serviços, Situação e
// Catálogo local são estados separados; ações em lote já aplicadas a todos os
// selecionados ficam indisponíveis e a execução usa o botão Confirmar.
// Revisado na versão 1.44.0.19: lançamentos do Gestão Mobile alternam a ordem
// por data; Recolher e lupa dividem uma única pílula quando a lista é expandida.
// Revisado na versão 1.44.0.18: a prévia pública do link do AvantaVendas usa
// imagem própria; não há mudança operacional para a Ava orientar.
// Revisado na versão 1.44.0.17: a verificação de cadastro da Gestão reutiliza
// a autorização oficial do perfil. No Mobile, 401/403 transitório tenta uma
// única renovação da sessão; vínculo sem acesso continua bloqueado.
// Revisado na versão 1.44.0.16: na avaliação Android do AvantaVendas, a ponte
// não inicia FCM quando o plugin nativo não está disponível; os fluxos de venda
// permanecem iguais, enquanto o push Android aguarda configuração Firebase.
// Revisado na versão 1.44.0.15: no AvantaVendas, trocar o perfil limpa os dados
// anteriores antes de carregar a nova conta; respostas antigas são descartadas.
// Em Consignado > Gerar pedido, a data pode ser escolhida até o dia atual.
// Revisado na versão 1.44.0.14: no AvantaVendas, Lembrar-me restaura sessões
// anteriores com a validade de 30 dias e somente o identificador confirmado;
// o mesmo vale para Google e Apple. A senha nunca é armazenada e a opção
// desmarcada mantém sessão temporária.
// Revisado na versão 1.44.0.13: a abertura do AvantaVendas busca dados e imagens
// da Sala de Botões em paralelo; o percentual acompanha as etapas reais mesmo
// quando a Sala abre antes do fim da sincronização.
// Revisado na versão 1.44.0.12: no Dashboard do AvantaVendas, o relatório anual
// permite escolher um ano e consulta vendas, custo, recebido e lucro.
// Revisado na versão 1.44.0.11: o controle visual de expandir/recolher na
// Gestão Web ficou menor, preservando a área clicável ampliada.
// Revisado na versão 1.44.0.10: o controle de lista na Gestão Web usa a cor
// primária no tema claro e superfície escura com contraste invertido no tema escuro.
// Revisado na versão 1.44.0.09: o controle de lista na Gestão Web mantém a
// cor no hover, cresce ao apontar e reduz durante o clique.
// Revisado na versão 1.44.0.08: o botão do rodapé da lista foi compactado e
// afastado do atalho circular de próxima rolagem na Gestão Web.
// Revisado na versão 1.44.0.07: o rodapé de expandir/recolher as listas da
// Gestão Web foi compactado, sem mudança no comportamento da lista.
// Revisado na versão 1.44.0.06: na Gestão Web, o relatório é acessado somente
// por Menu > Configurações > Exportar relatório, sem atalho na barra mensal.
// Revisado na versão 1.44.0.05: a Gestão Web também oferece Menu > Exportar
// relatório, com a mesma configuração do atalho da barra da competência.
// Revisado na versão 1.44.0.04: na Gestão Mobile, Mês e Ano do relatório
// permanecem na mesma linha, com os controles separados.
// Revisado na versão 1.44.0.03: mês e ano do relatório ficam em seletores
// independentes e excluem competências sem lançamentos no contexto aberto.
// Revisado na versão 1.44.0.02: em Menu > Exportar relatório no Mobile e no
// botão Exportar mês da Web, o usuário escolhe mês, realizados por tipo e/ou
// previsões antes de gerar XLS ou PDF.
// Revisado na versão 1.44.0.01: a gaveta da Gestão Mobile anima somente na
// primeira montagem; atualizações em segundo plano não reiniciam sua entrada.
// Revisado na versão 1.44.0: Gestão Web e Mobile exportam a competência
// aberta em XLS ou PDF, incluindo receitas, despesas e previsões com resumo.
// No Mobile, a abertura do menu espera o fim do toque e não deve piscar.
// Revisado na versão 1.43.0.05: o editor de produto prioriza a altura útil do
// modal e recolhe os controles gerais durante a edição, sem mudar o catálogo.
// Revisado na versão 1.43.0.04: a edição de produto no Conteúdo permanece
// contida no modal, com rolagem apenas nas áreas internas.
// Revisado na versão 1.43.0.03: exportar ZIP permite escolher a origem sem
// trocar o catálogo atual entregue ao Vendas.
// Revisado na versão 1.43.0.02: a barra do Conteúdo AvantaVendas foi apenas
// compactada; os fluxos de catálogo permanecem inalterados.
// Revisado na versão 1.43.0.01: Conteúdo AvantaVendas > Produtos é a entrada
// principal para criar e gerenciar catálogos; a lista segue o atual no Vendas.
// Revisado na versão 1.43.0: a empresa pode administrar vários catálogos;
// apenas um ativo é o atual no Vendas, sem misturar fonte externa e Custos.
// Revisado na versão 1.42.0.04: a fonte externa do catálogo fica separada da
// base local de Custos; a lista local permite publicar itens selecionados em lote.
// Revisado na versão 1.42.0.03: Salvar previsto confirma a despesa no banco
// antes de fechar o editor móvel; nenhuma outra regra de lançamento mudou.
// Revisado na versão 1.42.0.02: Unidade e Custo unitário de Insumos ficam na
// mesma linha; é um refinamento visual, sem alterar o fluxo orientado pela Ava.
// Revisado na versão 1.42.0.01: produtos e insumos usam a mesma lista de
// fornecedores ativos da empresa, inclusive quando o produto é comprado pronto.
// Revisado na versão 1.42.0: um insumo pode ser habilitado como item fiscal
// sem criar código duplicado. NCM e unidade tributável pertencem ao item;
// CFOP e natureza são definidos uma vez pela operação da emissão.
// Revisado na versão 1.41.0.16: buscas com limpeza própria ocultam o × nativo
// do navegador, preservando uma única ação clicável de limpar.
// Revisado na versão 1.41.0.15: a composição de Custos permite pesquisar
// recursos e ratear o custo por frações de 1/2 a 1/48.
// Revisado na versão 1.41.0.14: buscas ignoram acentos e exibem × para limpar
// somente quando há termo digitado.
// Revisado na versão 1.41.0.13: em Custos e Precificação, Custo unitário vazio
// mostra 0,00 como placeholder e começa a digitação pelos centavos.
// Revisado na versão 1.41.0.12: a galeria pública da Gestão mantém as quatro
// telas verticais da App Store; a arte horizontal não entra no carrossel.
// Revisado na versão 1.41.0.11: a galeria pública da Gestão mostra as peças da
// App Store sem cortar o topo e acompanha o arraste com uma transição mais leve.
// Revisado na versão 1.41.0.10: a landing pública da Gestão oferece uma galeria
// de telas do app, navegável por arraste, setas ou teclado; não muda a operação.
// Revisado na versão 1.41.0.09: na Gestão Web, o card inativo de Despesas ou
// Receitas mostra só o cabeçalho e abre o conteúdo ao ser selecionado.
// Revisado na versão 1.41.0.08: em Despesas, Recolher lista fica entre
// Parcelar e os atalhos de arquivo na barra do lançamento.
// Revisado na versão 1.41.0.07: Recolher lista fica alinhado dentro da busca
// da Gestão Web, sem deslocar a tabela.
// Revisado na versão 1.41.0.06: o ajuste de parcela atual e total ocupa uma
// faixa própria abaixo da linha editada na Gestão Web.
// Revisado na versão 1.41.0.05: ampliar listas de Despesas ou Receitas
// preserva a linha em leitura; recolher retorna ao topo do card.
// Revisado na versão 1.41.0.04: os atalhos Modelo Excel e Carregar arquivo
// da Gestão Web usam o tooltip institucional do sistema.
// Revisado na versão 1.41.0.03: na Gestão Web, a leitura de parcelamento fica
// em uma única linha, preservando os dois campos editáveis.
// Revisado na versão 1.41.0.02: na Gestão Web, listas longas de Despesas e
// Receitas usam Expandir lista no rodapé para crescer na própria página; há
// Recolher lista antes e depois dela. O ícone do cabeçalho continua abrindo
// somente o pop-up, sem cancelar uma edição aberta.
// Revisado na versão 1.41.0.01: na Gestão Web, a despesa fixa pode ficar em
// “Sempre”, mantendo o mês atual e os três próximos e renovando um no fim do
// ciclo. O editor também reconhece sequências parceladas legadas para corrigir
// posição e total, preservando as parcelas anteriores.
// Revisado na versão 1.41.0: Business Básico mantém uma sessão empresarial por
// vez; Business Pro e Premium permitem dispositivos simultâneos. Lançamentos
// e receitas recusam uma edição desatualizada em vez de sobrescrever dados
// confirmados em outro aparelho.
// Revisado na versão 1.40.0: Business Pro compartilha até três empresas e
// Business Premium até dez; depois, perfil adicional custa R$ 14,99/mês em
// ciclo próprio mensal. Business Básico orienta upgrade para Pro ao atingir uma empresa.
// Revisado na versão 1.39.0.02: novos tipos de despesa entram imediatamente no seletor aberto na Gestão Web e Mobile; a pílula de perfil Mobile preserva a transparência entre renderizações e a recalcula somente pela rolagem.
// Revisado na versão 1.39.0.01: o editor de receita da Gestão Mobile oferece Excluir com confirmação e recálculo do total mensal quando já efetivada.
// Revisado na versão 1.39.0: ao editar uma despesa parcelada, é possível corrigir a posição e o total; a sequência é reorganizada da parcela aberta em diante e o histórico anterior é preservado.
// Revisado na versão 1.38.0.24: o botão Início tem altura renderizada idêntica em Custos, Projetos, Vendas e Operações; o fluxo operacional não muda.
// Revisado na versão 1.38.0.23: Vendas e Serviços usa textos neutros em toda a leitura e o botão Início segue a mesma escala dos demais módulos; o fluxo operacional não muda.
// Revisado na versão 1.38.0.22: o botão Início usa o mesmo tamanho, contorno e tipografia nos quatro módulos; o fluxo operacional não muda.
// Revisado na versão 1.38.0.21: os cabeçalhos de Custos, Projetos, Vendas e Operações exibem a logo configurada do perfil, inclusive no mobile; sem logo, exibem somente o nome. O fluxo operacional não muda.
// Revisado na versão 1.38.0.20: títulos, rótulos, métricas e textos de leitura dos módulos usam tons neutros; a cor da empresa fica reservada a ações e estados. O fluxo operacional não muda.
// Revisado na versão 1.38.0.19: o retorno **Início** dos módulos usa fundo de superfície e contorno discreto, sem preenchimento sólido, mas continua levando à Gestão Web. A camada de carregamento ocupa todo o viewport, acima de cada workspace, e só some quando perfil, permissões e dados estão prontos.
// Revisado na versão 1.38.0.10: Gestão Web e Custos trocam de página sem a cena institucional de carregamento; a permissão continua confirmada pelo servidor.
// Revisado na versão 1.38.0.09: regime e parâmetros tributários pertencem à empresa; NCM e unidade tributável ficam no produto; CFOP e natureza são definidos na emissão.
// Revisado na versão 1.38.0.08: código duplicado devolve foco ao campo; Em estudo mantém o item interno até a publicação no Catálogo.
// Revisado na versão 1.38.0.05: clicar novamente em Produtos e serviços retorna à lista inicial e permite salvar ou descartar edição pendente.
// Revisado na versão 1.38.0.04: a barra flutuante de ações do editor mantém elevação após confirmações e ficou mais compacta.
// Revisado na versão 1.38.0.03: cadastro e composição usam Salvar único; cancelar ou navegar pede confirmação ao descartar edição pendente.
// Revisado na versão 1.38.0.02: o menu de ações do item flutua sobre a lista e fecha ao clicar fora, rolar ou usar Escape.
// Revisado na versão 1.38.0.01: Produtos e serviços abre em lista por tipo, com ações por item
// para cadastro e atualização conjunta das listas de preços; o editor detalhado mantém a faixa horizontal.
// Revisado na versão 1.38.0: importação administrativa de catálogo cria backup
// transacional, bloqueia operação comercial e registra estoque auditável.
// Revisado na versão 1.37.0.01: o retorno de autorização da conta de backup
// confirma sucesso ou erro na Gestão Web e Mobile; conectar/trocar a conta é
// exclusivo do Gestor Master, e demais perfis usam a conexão existente.
// Revisado na versão 1.37.0: Gestão Web e Mobile escolhem, em cada backup,
// dispositivo, conta conectada ou ambos; restauração recebe arquivo local,
// conta conectada ou ponto AvantaLab. OAuth abre somente o provedor oficial,
// sem campo de senha no AvantaLab.
// Revisado na versão 1.36.0.31: a paginação do histórico de disparos pertence
// somente ao /admin e não altera a orientação operacional da Ava.
// Revisado na versão 1.36.0.30: destinos Todos, Usuário e Perfil/Conta são
// administrados no /admin e não alteram a orientação operacional da Ava.
// Revisado na versão 1.36.0.29: o seletor de destinatário pertence somente ao
// painel administrativo e não altera as orientações operacionais da Ava.
// Revisado na versão 1.36.0.28: reativar notificações substitui corretamente
// qualquer preferência legada de desativação na Gestão e no AvantaVendas.
// Revisado na versão 1.36.0.27: o registro de último acesso da Gestão Mobile é
// não bloqueante e não interrompe a segunda abertura com Lembrar-me ativo.
// Revisado na versão 1.36.0.26: a sessão inválida volta ao login sem reinstalar.
// Revisado na versão 1.36.0.25: a Gestão Mobile nativa mantém uma única sessão
// para login, retomada e push; as pontes reutilizam o cliente já autenticado.
// Revisado na versão 1.36.0.24: Gestão Mobile e AvantaVendas renovam uma vez o
// convite para ativar notificações de quem ainda não concedeu a permissão;
// permissões ativas sincronizam e desativação explícita continua respeitada.
// Revisado na versão 1.36.0.23: uma tela antiga de erro da Gestão Mobile
// verifica a versão ao retomar; Tentar novamente recarrega sem cache e mantém
// a sessão válida, abrindo o painel ou o login conforme o estado real.
// Revisado na versão 1.36.0.22: abrir a Gestão Mobile pelo ícone ou push leva
// ao painel com sessão válida ou ao login sem sessão, sem travar na recuperação.
// Revisado na versão 1.36.0.21: tocar em um push da Gestão Mobile retoma o app
// sem recarregar /mobile; destinos específicos abrem após a sessão ficar pronta.
// Revisado na versão 1.36.0.20: Gestão Mobile e AvantaVendas pedem autorização
// no primeiro login por usuário/aparelho e sincronizam permissões já concedidas.
// Revisado na versão 1.36.0.19: /admin permite editar todos os dados de uma
// automação existente sem apagar o histórico nem mudar seu estado ativo/pausado.
// Revisado na versão 1.36.0.18: /admin envia ou programa avisos separados para
// Gestão e AvantaVendas; o Vendas ativa notificações em Configurações.
// Revisado na versão 1.36.0.17: na Gestão Web, o seletor de perfil usa a
// altura útil da tela com respiro e rola somente a lista que exceder esse espaço.
// Revisado na versão 1.36.0.16: comprovantes de pagamento usam verde-claro e
// comprovantes de pedido permanecem azuis; conteúdo e compartilhamento iguais.
// Revisado na versão 1.36.0.15: na Gestão Mobile, perfil Empresa bloqueado por
// assinatura sem vigência escolhe Business Básico, Pro ou Premium e o ciclo
// antes de seguir ao checkout. Cobrança pendente deve ser paga, não duplicada.
// Revisado na versão 1.36.0.09: upgrade Business é imediato; downgrade e ciclo
// ficam agendados para o fim pago e podem ser cancelados. Reduções preservam
// dados, desvinculam perfis excedentes e inativam acessos acima da franquia.
// Revisado na versão 1.36.0.08: Centros de custo é exclusivo do Business Pro
// e Premium; Ponto limita 10 funcionários ativos no Básico com módulo avulso,
// 30 no Pro e é ilimitado no Premium. Trocas de plano preservam os dados.
// Revisado na versão 1.36.0.07: o Admin escolhe o plano da cortesia Empresa;
// limites e recursos seguem essa escolha em todos os ambientes.
// Revisado na versão 1.36.0.06: a confirmação da Asaas valida perfil, plano e
// ciclo antes de liberar o acesso; o caminho de contratação não mudou.
// Revisado na versão 1.36.0.05: o CTA do Business Pro na landing foi resumido
// para “Teste por 7 dias grátis”; o destino de cadastro não mudou.
// Revisado na versão 1.36.0.04: os cards de planos da landing são clicáveis por
// inteiro e se elevam no hover/foco; o destino de cadastro permanece o mesmo.
// Revisado na versão 1.36.0.03: a pílula do Pessoal Premium acomoda o rótulo
// completo; sem mudança nos caminhos operacionais orientados pela Ava.
// Revisado na versão 1.36.0.02: os cinco cards de planos ficam lado a lado no
// desktop; sem mudança nos caminhos operacionais orientados pela Ava.
// Revisado na versão 1.36.0.01: a landing, o paywall e o painel de assinatura
// Web oferecem Business Básico, Business Pro e Business Premium. A cobrança
// recorrente usa o plano e ciclo escolhidos e o acesso só é liberado após a
// confirmação do Asaas. Planos empresariais não são vendidos dentro dos apps.
// Revisado na versão 1.36.0: a matriz comercial central passa a reconhecer
// Business Básico, Business Pro e Business Premium. Nesta entrega de base, as
// telas públicas e a escolha administrativa de cortesia ainda não mudaram;
// Ava deve orientar os caminhos já visíveis e não prometer a nova escolha
// antes de ela ser publicada nas próximas etapas.
// Revisado na versão 1.35.0.19.73: as linhas do card móvel Centros de custo
// permanecem dentro do card pai, inclusive com o destaque de seleção ativo.
// Revisado na versão 1.35.0.19.72: com valores ocultos, tocar um centro no
// card móvel Centros de custo revela somente seus valores, sem trocar o
// contexto financeiro da pílula nem mostrar o consolidado.
// Revisado na versão 1.35.0.19.71: o card móvel Centros de custo não possui
// seletor de mês próprio; ele sempre acompanha o período do cabeçalho global.
// Revisado na versão 1.35.0.19.70: o seletor de mês do card móvel Centros de
// custo usa 108 px e fonte de 9 px, preservando o texto completo e o centro.
// Revisado na versão 1.35.0.19.69: o seletor de mês do card móvel Centros de
// custo tem 96 px fixos, suficientes para o mês completo no espaço central.
// Revisado na versão 1.35.0.19.68: no card móvel Centros de custo, o seletor
// de mês mantém uma largura fixa para o texto completo e fica centralizado no
// espaço entre o título e os controles à direita.
// Revisado na versão 1.35.0.19.67: no card móvel Centros de custo, o seletor
// de mês ocupa somente a largura disponível do cabeçalho e não corta o mês.
// Revisado na versão 1.35.0.19.66: com Centros de custo ativo e ao menos um
// adicional ao Principal, a Gestão Mobile exibe no Dashboard o card Centros
// de custo. Ava deve orientar que o card consolida todos os centros sem mudar
// o seletor global; centros pausados preservam histórico e desativar o
// recurso em Configurações oculta o card automaticamente.
// Revisado na versão 1.35.0.19.65: Ava orienta a edição de lançamentos pelo
// local real de cada ambiente. No Mobile, tocar a linha no card do mês abre o
// editor; Cadastrar despesas é apenas o catálogo de tipos e categorias.
// Revisado na versão 1.35.0.19.64: o editor de uma despesa já confirmada na
// Gestão Mobile oferece Salvar e Excluir na mesma linha. Ava deve informar que
// Excluir pede confirmação e que previsões usam o fluxo de confirmar hoje.
// Revisado na versão 1.35.0.19.63: o cadastro empresarial pode ser adiado de
// forma persistente para o uso comum da Gestão. Ava deve orientar a conclusão
// apenas quando a pessoa iniciar assinatura, emissão fiscal ou outra ação que
// exija dados legais; o rascunho permanece disponível no perfil.
// Revisado na versão 1.35.0.19.62: Confirmar hoje no editor de previsão móvel
// aplica a data atual automaticamente, inclusive em outro mês ou ano.
// Revisado na versão 1.35.0.19.61: ações de lançamentos previstos na Gestão
// Mobile ficam compactas em uma linha, com o comprovante acima quando houver.
// Revisado na versão 1.35.0.19.60: o toque em despesas e receitas na Gestão
// Mobile abre a ação correta sem falhar ao identificar o tipo do lançamento.
// Revisado na versão 1.35.0.19.59: linhas de despesas e receitas na Gestão
// Mobile abrem novamente as ações de editar ou excluir após cada renderização.
// Revisado na versão 1.35.0.19.58: a Solicitação por Voz do AvantaVendas fica
// visivelmente indisponível sem internet e fecha qualquer captura em andamento.
// Revisado na versão 1.35.0.19.57: o card Saldo do mês móvel reserva rodapé
// suficiente para o puxador de reordenação não cobrir o valor Previsto.
// Revisado na versão 1.35.0.19.56: avisos de validação de lançamento móvel
// pertencem ao card e desaparecem ao corrigir ou fechar, sem vazar ao painel.
// Revisado na versão 1.35.0.19.55: o puxador de reordenação do card Saldo do
// mês móvel possui respiro inferior e não sobrepõe o valor Previsto.
// Revisado na versão 1.35.0.19.54: Editar em avisos de despesas previstas abre
// diretamente o formulário móvel, sem renderização intermediária.
// Revisado na versão 1.35.0.19.53: previsões financeiras podem ser aceitas com
// a data atual na Gestão Web e Mobile; registros confirmados abrem em edição.
// Revisado na versão 1.35.0.19.52: a lista de produtos do seletor em Histórico
// de custos usa fonte maior, sem alterar a seleção ou os registros exibidos.
// Revisado na versão 1.35.0.19.51: o seletor de produto no Histórico de custos
// permanece contido no card, sem alterar a seleção ou os registros exibidos.
// Revisado na versão 1.35.0.19.50: o carregamento de troca de Centro de custo
// na Gestão Web usa mensagem branca sobre avanta-loading-glass, sem alterar a
// seleção nem os dados financeiros.
// Revisado na versão 1.35.0.19.47: os seletores de Centro de custo e Mês de
// Novo lançamento móvel possuem maior separação visual no cabeçalho.
// Revisado na versão 1.35.0.19.46: os valores dos seletores de Centro de custo
// e Mês de Novo lançamento móvel usam a mesma escala visual.
// Revisado na versão 1.35.0.19.45: a largura do seletor de Centro de custo na
// pílula móvel acompanha o valor ativo, aproximando-o do respectivo rótulo.
// Revisado na versão 1.35.0.19.44: Centro de custo inclui Todos na Gestão
// Mobile para a visão consolidada; novos registros continuam usando um centro.
// Revisado na versão 1.35.0.19.43: sem Centros de custo ativos, o seletor de
// Mês de Novo lançamento fica centralizado entre o título e o botão X.
// Revisado na versão 1.35.0.19.42: Centros de custo sincroniza em tempo real
// entre Gestão Web e Gestão Mobile; o centro selecionado continua local ao
// dispositivo como último contexto de trabalho.
// Revisado na versão 1.35.0.19.41: o seletor da pílula móvel possui largura
// útil para exibir o valor ativo integralmente em 14px.
// Revisado na versão 1.35.0.19.40: os valores de perfil e centro selecionado
// na pílula móvel usam 14px; os rótulos continuam em 10px.
// Revisado na versão 1.35.0.19.39: os valores do perfil e centro selecionado
// da pílula móvel usam 12px; os rótulos permanecem em 10px.
// Revisado na versão 1.35.0.19.38: os títulos Perfil e Centro de custo da
// pílula móvel receberam o mesmo aumento de dois pixels.
// Revisado na versão 1.35.0.19.37: o valor do seletor de centro de custo da
// pílula móvel não herda o tamanho global de campos e fica na escala do título.
// Revisado na versão 1.35.0.19.36: Centro de custo fica junto do seletor e a
// pílula móvel usa uma única escala tipográfica em toda a linha.
// Revisado na versão 1.35.0.19.35: Perfil e o valor do centro de custo da
// pílula usam a mesma tipografia; o centro possui rótulo explícito.
// Revisado na versão 1.35.0.19.34: o título Centro de custo da pílula móvel
// usa a mesma escala do título Perfil.
// Revisado na versão 1.35.0.19.33: a pílula móvel mostra "Perfil: Nome" com
// a primeira palavra do perfil para acomodar o seletor de centro de custo.
// Revisado na versão 1.35.0.19.32: com Centros de custo ativo, a pílula de
// Perfil ativo na Gestão Mobile seleciona o contexto financeiro global. O
// lançamento abre no centro escolhido e qualquer troca ali vale para a tela.
// Revisado na versão 1.35.0.19.31: os valores mostrados nos seletores de mês e
// centro de custo do lançamento móvel usam a mesma escala tipográfica.
// Revisado na versão 1.35.0.19.30: o cabeçalho de lançamento móvel aumenta a
// separação visual entre mês e centro de custo, sem alterar suas ações.
// Revisado na versão 1.35.0.19.29: o X de fechamento do lançamento móvel fica
// ancorado no canto direito; mês e centro de custo continuam centralizados.
// Revisado na versão 1.35.0.19.28: no cabeçalho de lançamento da Gestão
// Mobile, mês e centro de custo têm o mesmo formato e ficam alinhados. As
// setas de mês e o destino do lançamento permanecem os mesmos.
// Revisado na versão 1.35.0.19.27: na Gestão Mobile, o status do centro em
// edição fica abaixo do nome sem deslocar as ações. O seletor de centro no
// cabeçalho de lançamento tem a mesma largura do seletor de mês.
// Revisado na versão 1.35.0.19.26: a Gestão Mobile compartilha a configuração
// de Centros de custo com a Gestão Web. Gestor Master ou Administrador ativa o
// recurso em Configurações, gerencia centros adicionais pelo Menu e direciona
// novas despesas e receitas pelo seletor no cabeçalho de Novo lançamento. O
// centro Principal permanece sempre ativo e protegido.
// A NF-e de homologação também resolve o autorizador nacional pela UF do
// perfil, sem liberar produção fiscal.
// Revisado na versão 1.35.0.19.24: em Centros de custo, Editar de um centro
// adicional oferece Excluir com confirmação. A exclusão remove receitas,
// despesas e despesas fixas de todos os períodos; Pausar preserva o histórico
// e bloqueia novos lançamentos. O Principal permanece sempre ativo e protegido.
// Revisado na versão 1.35.0.19.23: quando Centros de custo está ativo, o único
// seletor operacional fica no cabeçalho, com fundo na cor primária e texto
// contrastante. A faixa de abas fica quatro pixels acima dele somente nessa
// condição; sem o recurso, retorna à posição original. A lista abre alinhada
// ao campo e acima das demais camadas. Gráficos, Categorias e Relatório
// acompanham o mesmo centro; não possuem seletor local.
// Revisado na versão 1.35.0.19.09: Centro de custo em Registrar Entradas usa
// a escala tipográfica de Selecione o mês. Sem alteração operacional.
// Revisado na versão 1.35.0.19.08: o rótulo Centro de custo do card Registrar
// Entradas fica acima do seletor. Sem alteração no lançamento da receita.
// Revisado na versão 1.35.0.19.07: os seletores de mês dos cards do Dashboard
// da Gestão Web têm rótulo visível. Sem alteração de cálculo ou operação.
// Revisado na versão 1.35.0.19.06: o Relatório Contábil da Gestão Web permite
// consultar Todos (consolidado) ou um centro de custo ativo, inclusive na
// análise evolutiva multianual.
// Revisado na versão 1.35.0.19.05: Saldo do Mês da Gestão Web permite Todos
// (consolidado) ou um centro de custo individual, preservando as previsões.
// Revisado na versão 1.35.0.19.04: o Resumo Financeiro da Gestão Web consolida
// receitas e despesas de todos os centros de custo no mês selecionado.
// Revisado na versão 1.35.0.19.03: o card Centros de custo da Gestão Web
// atualiza o consolidado após cada alteração financeira. Sem novo comando Ava.
// Revisado na versão 1.35.0.19.02: Balanço, Relatório e Gráficos da Gestão Web
// consolidam todos os centros de custo do perfil; o contexto operacional segue
// isolado pelo centro selecionado.
// Revisado na versão 1.35.0.19.01: a organização visual dos indicadores do
// Admin não muda a orientação operacional da Ava.
// Revisado na versão 1.35.0.18: o teste local de desempenho da Solicitação por
// Voz não altera nenhuma orientação, função ou regra operacional da Ava.
// Revisado na versão 1.35.0.17: o Dia da receita do Dashboard aceita somente
// valores de 1 a 31 durante a digitação. Sem impacto adicional para a Ava.
// Revisado na versão 1.35.0.16: o Dia da receita do Dashboard é limpo ao
// receber foco para uma nova digitação. Sem impacto para a Ava.
// Revisado na versão 1.35.0.15: o rascunho da receita do Dashboard é preservado
// ao trocar apenas o foco entre os campos. Sem impacto para a Ava.
// Revisado na versão 1.35.0.14: o campo de dia da receita do Dashboard é
// digitável e não exibe controles incrementais. Sem impacto para a Ava.
// Revisado na versão 1.35.0.13: quando houver mais de um centro de custo, a
// receita do card Registrar entradas pode ser direcionada sem trocar o centro
// aberto na página.
// Revisado na versão 1.36.0.14: em /admin > Perfis, Todos pesquisa usuários
// AvantaLab, usuários AvantaVendas e Perfis AvantaLab na mesma consulta, sem
// ocultar perfis cancelados quando o filtro de situação está em Todos.
// Revisado na versão 1.35.0.12: a releitura dos downloads Apple foi acelerada
// no painel administrativo. Sem impacto operacional para a Ava.
// Revisado na versão 1.35.0.11: a persistência da releitura dos downloads Apple
// no painel administrativo foi corrigida. Sem impacto operacional para a Ava.
// Revisado na versão 1.35.0.10: a correção da leitura de downloads Apple no
// painel administrativo não altera a orientação da Ava.
// Revisado na versão 1.35.0.07: os filtros administrativos distinguem vínculo
// entre plataformas e ordem por data, sem mudar a orientação da Ava.
// Revisado na versão 1.35.0.06: o painel administrativo preserva resultado,
// pesquisa e controles em todas as leituras, sem mudar a orientação da Ava.
// Revisado na versão 1.35.0.05: o painel administrativo separa Cadastros por
// plataforma dos Perfis AvantaLab, sem alterar a orientação operacional da Ava.
// Revisado na versão 1.35.0.04: o painel administrativo aplica ordem e
// paginação tanto aos Perfis quanto aos Cadastros, sem alterar a orientação da Ava.
// Revisado na versão 1.35.0.03: a distinção visual do cabeçalho administrativo
// não altera a orientação operacional da Ava.
// Revisado na versão 1.35.0.02: a lista administrativa de cadastros passa a
// informar o último acesso, sem alterar a orientação operacional da Ava.
// Revisado na versão 1.35.0.01: o alinhamento visual do painel administrativo
// não muda a orientação operacional da Ava.
// Revisado na versão 1.35.0: o painel administrativo separa cadastros ativos
// de AvantaLab e AvantaVendas; Todos elimina a duplicidade de uma pessoa nas
// duas plataformas. Essa leitura não muda os fluxos operacionais da Ava.
// Revisado na versão 1.34.0: Vendas e Serviços informa a prontidão real do
// executor de NF-e de homologação; produção fiscal segue bloqueada. AvantaVendas
// e Conteúdo AvantaVendas não emitem notas. O endereço /baixar/avantavendas
// identifica iOS, iPadOS e
// Android no servidor, preserva UTMs até a loja e mostra escolha com QR Codes
// em desktop; o fluxo interno do Vendas permanece o mesmo.
// Revisado na versão 1.33.0.16: comprovantes compartilhados pelo AvantaVendas
// exibem desconto no próprio Pedido registrado ou Pagamento registrado; o
// valor pago permanece separado do desconto concedido.
// Revisado na versão 1.33.0.15: Meus perfis e Centros de custo têm seletores
// mensais próprios, iguais ao Resumo Financeiro, sem alterar os demais cards.
// Revisado na versão 1.33.0.14: os carregamentos da Gestão Web são ancorados
// ao centro da viewport visível, sem depender da altura do conteúdo ou tela.
// Revisado na versão 1.33.0.13: a troca de Centro de custo na Gestão Web
// bloqueia brevemente o contexto anterior e informa o carregamento até os
// dados do novo centro estarem disponíveis.
// Revisado na versão 1.33.0.12: o centro Principal mostra somente seu próprio
// financeiro; o card Centros de custo concentra o consolidado e o resultado
// independente de cada centro, no padrão de leitura de Meus perfis.
// Revisado na versão 1.33.0.11: ao ativar Centros de custo, o perfil cria o
// Principal permanente e move nele o histórico. A Gestão Web filtra receitas,
// despesas, fixas e evolução pelo centro escolhido, mantendo no card o resumo
// de todos os centros; itens novos sem destino informado entram no Principal.
// Revisado na versão 1.33.0.10: os pop-ups de retorno de Operações de Campo
// usam topo contínuo, título central e cores semânticas para aviso e sucesso.
// Revisado na versão 1.33.0.09: o aviso de Serviço offline é um card central
// importante, sem afirmar confirmação da Gestão.
// Revisado na versão 1.33.0.08: Serviço offline retorna imediatamente com o
// aviso de envio automático ao reconectar; o sucesso de gestão só existe após
// confirmação do servidor.
// Revisado na versão 1.33.0.07: o seletor de Centros de custo abre a lista
// abaixo do campo; Despesas fixas se alinha aos controles do cabeçalho.
// Revisado na versão 1.33.0.06: o card Centros de custo permite ocultar ou
// mostrar somente seus valores pelo botão de olho.
// Revisado na versão 1.33.0.05: o seletor de Centros de custo da Gestão Web
// mantém a largura de Despesas fixas; a correção da fila offline não altera a
// orientação operacional da Ava.
// Revisado na versão 1.33.0.04: em Operações de Campo, Recebimentos e Serviços
// mostram rede riscada e a fila real de atendimentos locais; sem conexão, a
// Solicitação por Voz fica cinza e os lançamentos manuais seguem disponíveis.
// Revisado na versão 1.33.0.03: sem internet, a Solicitação por Voz do
// AvantaVendas fica cinza e indisponível; lançamentos manuais seguem ativos e
// a voz retorna automaticamente com a conexão.
// Revisado na versão 1.33.0.02: o AvantaVendas mostra a rede riscada somente
// sem conexão e apresenta a fila real de pedidos, clientes e recebimentos
// aguardando sincronização; os indicadores somem após confirmação do servidor.
// Revisado na versão 1.33.0.01: na Gestão Web, gestor master ou administrador
// ativa Centros de custo por perfil, cadastra os centros e escolhe o destino
// dos novos lançamentos; o Dashboard mostra despesas realizadas por centro.
// Revisado na versão 1.33.0: os PWAs mantêm o último acesso autorizado por até
// 30 dias para contingência sem sinal. Em Operações de Campo, recebimentos e
// serviços entram em fila idempotente; no Vendas, a fila existente de clientes,
// pedidos e pagamentos retoma assim que houver conexão e sessão renovável.
// Revisado na versão 1.32.0.03: o ícone Pix no comprovante do AvantaVendas
// preserva a geometria da marca em tamanho de compartilhamento.
// Revisado na versão 1.32.0.02: o comprovante de pagamento do AvantaVendas
// isola o saldo anterior e reúne valor, modalidade e desconto no lançamento.
// Revisado na versão 1.32.0.01: a permissão de voz de Operações de Campo é
// relida no servidor e remove ou restaura todo o rodapé sem exigir novo login.
// Revisado na versão 1.32.0: pedidos, consignados e pagamentos do AvantaVendas
// podem ser complementados por voz antes da confirmação, inclusive com desconto.
// Revisado na versão 1.31.0.05: Operações de Campo controla a voz por colaborador;
// a permissão nasce ativa e pode ocultar a faixa sem alterar outros acessos.
// Revisado na versão 1.31.0.04: comandos ainda não disponíveis por voz exibem
// resposta clara e fechável; retornos desconhecidos nunca deixam tela vazia.
// Revisado na versão 1.31.0.03: Operações de Campo não salva pendências de voz;
// listas curtas de escolhas ficam completas no card, sem scroll interno.
// Revisado na versão 1.31.0.02: a ajuda de Serviços separa registro, com nome e
// assinatura, do caminho de agendamento, com cliente, data e tipo.
// Revisado na versão 1.31.0.01: ao responder uma dúvida por voz, o card e o
// microfone permanecem visíveis e ancorados até o fim da interpretação.
// Revisado na versão 1.31.0: a voz de Serviços prepara registro ou agendamento;
// assinatura e avaliação permanecem obrigatórias no formulário oficial.
// Revisado na versão 1.30.0.01: formas de pagamento da voz aparecem sem scroll.
// Revisado na versão 1.30.0: Operações de Campo reconhece automaticamente
// empresas e locais novos; resposta curta complementa a dúvida e uma nova
// solicitação completa cancela e substitui o rascunho em andamento.
// Revisado na versão 1.29.0.02: ajuste visual da faixa de voz, sem mudança operacional.
// Revisado na versão 1.29.0.01: refinamento visual da faixa de voz, sem mudança operacional.
// Revisado na versão 1.29.0: Operações de Campo oferece a ação por voz oficial
// para registrar recebimentos e criar agendamentos. Toda escrita exige
// confirmação; serviço realizado continua exigindo assinatura e avaliação.
// Revisado na versão 1.28.0.05: a busca de cliente/local do relatório de
// Serviços usa um único controle de limpeza, sem alterar a consulta.
// Revisado na versão 1.28.0.04: o seletor de empresas do PWA de Serviços exibe
// todas as empresas ativas; a disponibilidade é informada após a escolha.
// Revisado na versão 1.28.0.03: o seletor de cliente/local no relatório de
// Serviços tem contraste contextual próprio, sem alterar seu filtro ou acesso.
// Revisado na versão 1.28.0.02: em Operações de Campo, a rotina contratada e
// cada agendamento manual são execuções independentes; cada item selecionado
// requer assinatura e avaliação próprias. O modo escuro muda silenciosamente.
// Revisado na versão 1.28.0.01: emissão fiscal pertence somente ao módulo
// Vendas e Serviços da Gestão Web. AvantaVendas e Conteúdo AvantaVendas não
// emitem notas; nunca orientar o usuário a procurar funções fiscais neles.
// Revisado na versão 1.28.0: NF-e, NFC-e e NFS-e são capacidades do produto,
// especificamente no módulo Vendas e Serviços da Gestão Web. Os documentos
// habilitados são configuração persistida do perfil empresarial. A Tridium usa
// somente NF-e no piloto de homologação. Nunca associe a configuração ao
// usuário e não solicite novamente cadastro ou certificado já salvos no perfil.
// Revisado na versão 1.27.0: consumidor final e situação da inscrição estadual
// são independentes; publicação fiscal exige revisão de todos os documentos
// habilitados, responsável e data válida. CFOP incompleto, opção inválida, data
// futura e IE obrigatória ausente bloqueiam o fluxo. As regras iniciais não
// devem ser confirmadas sem o responsável fiscal da empresa.
// Revisado na versão 1.26.0.02: a edição de regras fiscais foi compactada e
// reúne Adicionar, Duplicar e Excluir; validações e comportamento não mudaram.
// Revisado na versão 1.26.1.21: a alteração do modo escuro de Operações de
// Campo é silenciosa após o sucesso e mantém apenas os erros visíveis.
// Revisado na versão 1.26.1.20: rotina e agendamentos manuais de Serviços são
// execuções independentes no PWA; cada uma exige registro, assinatura e
// avaliação próprios. O canvas mantém folga antes das ações.
// Revisado na versão 1.26.1.19: o PWA de Serviços seleciona explicitamente o
// agendamento pendente para concluir com assinatura e avaliação. A confirmação
// central avisa que a Gestão já pode acompanhar o serviço.
// Revisado na versão 1.26.1.18: reclicar uma aba ativa da Gestão Web descarta
// edições e seleções em curso. PDF e Excel de Serviços incluem comprovantes de
// assinatura reduzidos, sem alteração para a Ava.
// Revisado na versão 1.26.1.17: a busca do relatório de Serviços da Gestão Web
// fica ao lado do seletor e abre a lista ao receber foco, sem alteração para a Ava.
// Revisado na versão 1.26.1.16: o relatório de Serviços da Gestão Web exige
// consulta explícita antes de exibir ou exportar dados, sem alteração para a Ava.
// Revisado na versão 1.26.1.15: logos PNG transparentes são preservadas no
// PDF de Serviços da Gestão Web, sem alteração operacional para a Ava.
// Revisado na versão 1.26.1.14: o relatório de Serviços da Gestão Web gera
// download de PDF com a identidade do perfil, sem alteração operacional para a Ava.
// Revisado na versão 1.26.1.13: o rótulo do botão Relatórios da Gestão Web
// foi centralizado verticalmente, sem alteração operacional para a Ava.
// Revisado na versão 1.26.1.12: o visualizador de comprovantes da Gestão Web
// usa contraste explícito e abre acima dos modais, sem alteração operacional
// para a Ava.
// Revisado na versão 1.26.1.11: o botão Relatórios da Gestão Web foi alinhado
// ao seletor de competência, sem alteração operacional para a Ava.
// Revisado na versão 1.26.1.10: o relatório de Serviços identifica a empresa
// ou perfil ativo e usa a logo cadastrada quando disponível; sem alteração
// operacional para a Ava.
// Revisado na versão 1.26.1.09: a seleção de cliente/local do relatório de
// Serviços começa recolhida e fecha após uma escolha; sem alteração operacional
// para a Ava.
// Revisado na versão 1.26.1.08: o período do relatório de Serviços usa o
// calendário padrão do sistema, com confirmação explícita; sem alteração
// operacional para a Ava.
// Revisado na versão 1.26.1.07: o relatório de Serviços permite desfazer a
// seleção ao clicar no item ativo e mantém as ações de exportação contrastadas
// na camada global, sem alteração operacional para a Ava.
// Revisado na versão 1.26.1.06: o relatório de Serviços agrupa período e
// exportações em uma faixa compacta, sem alteração operacional para a Ava.
// Revisado na versão 1.26.1.05: o relatório de Serviços permite localizar e
// selecionar clientes pela hierarquia Empresa → locais; sem impacto para Ava.
// Revisado na versão 1.26.1.04: o relatório de Serviços cobre visualmente
// toda a tela, sem alteração operacional para a Ava.
// Revisado na versão 1.26.1.03: o relatório de Serviços permite filtrar um
// cliente direto, todos os locais de um agrupado ou um local específico.
// Revisado na versão 1.26.1.02: em Serviços > Realizados, a Gestão pode
// consultar por período e exportar o relatório das execuções. A assinatura
// continua protegida e é aberta pelo comprovante no AvantaLab.
// Revisado na versão 1.26.0.01: o canvas de assinatura do PWA de Serviços
// termina antes da faixa de ações, sem alteração operacional para a Ava.
// Revisado na versão 1.26.0: a Solicitação por Voz usa aliases ocultos gerados
// automaticamente a partir do catálogo e aprende correções manuais somente
// depois que o lançamento confirmado é conferido no banco da conta; duas
// confirmações da mesma associação são exigidas para dar prioridade a ela.
// Botão, movimentos, cards e estados da voz usam o componente central do
// PADRÃO AVANTA; o fluxo operacional aprovado do AvantaVendas foi preservado.
// Revisado na versão 1.25.0.05: cada atalho do Menu da Gestão Web aplica sua
// própria folga e animação de hover; não há alteração operacional para a Ava.
// Revisado na versão 1.25.0.04: os atalhos do Menu da Gestão Web avançam no
// hover com margem lateral; não há alteração operacional para a Ava.
// Revisado na versão 1.25.0.03: todos os módulos de página própria mostram a
// logo configurada do perfil no cabeçalho, ou o nome como alternativa, sem
// mudança operacional para a Ava.
// Revisado na versão 1.25.0.02: páginas próprias dos módulos têm rodapé
// institucional; a logo configurada aparece no cabeçalho Web de Operações de
// Campo. Não há mudança operacional para a Ava.
// Revisado na versão 1.25.0.01: Ajustes de Operações de Campo mantém Modo
// escuro em uma única linha com seletor ON/OFF, sem mudança operacional.
// Revisado na versão 1.25.0: a Visão geral de Operações de Campo apresenta
// quantidades operacionais de Recebimentos e Serviços; valores ficam em
// Resultados. Ajustes configura a integração (recebido confirmado ou programado)
// e o modo escuro persistente do perfil.
// Revisado na versão 1.24.0.01: os cards de Recebimentos na Visão geral Web
// seguem a estrutura de Serviços, na paleta financeira; o total confirmado
// destaca o valor e concentra os controles à direita, sem mudança operacional.
// Revisado na versão 1.24.0: a Visão geral Web inclui pílula de total
// confirmado e relatório mensal de recebimentos com acesso à listagem.
// Revisado na versão 1.23.0: a Visão geral Web separa Financeiro de Serviços
// e resume programação, execução e qualidade no mês selecionado.
// Revisado na versão 1.22.0.03: no PWA de Serviços, Registrar novo serviço
// fica acima das ações lado a lado; novo agendamento inicia em Interna.
// Revisado na versão 1.22.0.02: o modal web de Agendamentos mantém botões
// secundários contrastados sobre o card branco, sem impacto operacional.
// Revisado na versão 1.22.0.01: no calendário de Agendar serviço, o dia só é
// aplicado após Confirmar; o seletor cobre a tela durante a escolha.
// Revisado na versão 1.22.0: a Gestão pode editar, cancelar ou concluir um
// agendamento manual; conclusão administrativa não simula assinatura ou nota.
// Revisado na versão 1.21.0.02: Agendar serviço usa o calendário centralizado
// do AvantaVendas; permite apenas hoje e datas futuras.
// Revisado na versão 1.21.0.01: o seletor de operação do PWA reutiliza a cena
// e o card de acesso institucional, sem alterar permissões ou comportamento.
// Revisado na versão 1.21.0: Agendamento é uma permissão independente em
// Operações de Campo e cria somente serviços manuais Interna, Revisão e Extra.
// O PWA avisa os agendamentos do dia da empresa até que sejam registrados.
// Revisado na versão 1.20.0.08: o backup de Recebimentos inclui Serviços e
// assinaturas privadas, sem impacto na orientação operacional da Ava.
// Revisado na versão 1.20.0.07: as filas de Serviços ocupam toda a largura
// interna do AvantaCard, como as filas de Recebimentos.
// Revisado na versão 1.20.0.06: o seletor Exibir avisos tem a mesma altura dos
// controles mensais, mantendo o alinhamento visual da faixa de filtros.
// Revisado na versão 1.20.0.05: em Avisos, situação, mês, Todos e contador
// ficam em uma única faixa alinhada à direita, sem deformar o seletor de mês.
// Revisado na versão 1.20.0.04: Avisos usa a pesquisa no platô, o seletor de
// mês e o botão Todos no mesmo padrão das filas de recebimentos.
// Revisado na versão 1.20.0.03: Avisos permite consultar mensalmente avaliações
// Regulares, pesquisar, filtrar por situação e concluir ou reabrir o tratamento.
// O contador da aba considera apenas os avisos pendentes.
// Revisado na versão 1.20.0.02: a agenda de Serviços recompõe o período em
// curso pela frequência e marca como atrasada a execução vencida sem registro.
// Revisado na versão 1.20.0.01: a aba Pendentes de Serviços mantém a janela
// automática de hoje até os próximos 10 dias, sem seletor manual.
// Revisado na versão 1.20.0: Serviços realizados permite consulta mensal e
// preserva empresa, vínculo, data, assinador, assinatura PNG e avaliação.
// Revisado na versão 1.19.0.25: no PWA de Serviços, cada escolha reposiciona
// suavemente o próximo campo do formulário para mantê-lo visível no visor.
// Revisado na versão 1.19.0.24: o PWA de Serviços lista todos os clientes do
// piso; apenas os que têm serviço pendente ou atrasado ficam selecionáveis.
// Revisado na versão 1.19.0.23: no PWA de Serviços, tocar novamente em um
// cliente selecionado desfaz a escolha e permite selecionar outro destino.
// Revisado na versão 1.19.0.22: a faixa de abas de Operações de Campo não
// repete o estado de salvamento, que permanece visível no próprio botão.
// Revisado na versão 1.19.0.21: o topo de Operações de Campo não repete mais
// o identificador visual Gestão operacional.
// Revisado na versão 1.19.0.20: locais agrupadores com mais de um nível no
// PWA de Serviços permitem escolher o piso e exibem os clientes pendentes dele.
// Revisado na versão 1.19.0.19: no PWA de Serviços, o registro é iniciado
// apenas para atendimento pendente ou atrasado; sem ele, a próxima execução é exibida.

// Revisado na versão 1.19.0.18: avaliação de Serviço usa cartões de Bom e
// Regular, com borda âmbar destacada para a segunda opção.
// Revisado na versão 1.19.0.17: o cabeçalho da assinatura identifica assinante
// e empresa ou subempresa selecionada.
// Revisado na versão 1.19.0.16: mensagens da assinatura de Serviço ficam
// centralizadas na área do campo.
// Revisado na versão 1.19.0.15: assinatura de Serviço usa cabeçalho e ações
// na cor do sistema, com Cancelar ao lado de Limpar assinatura.
// Revisado na versão 1.19.0.14: o formulário de Serviço revela a ação de
// assinatura somente após o destino e o campo do assinador.
// Revisado na versão 1.19.0.13: a assinatura de Serviço abre em uma camada
// global de tela cheia, com a área de desenho adaptada ao visor.
// Revisado na versão 1.19.0.12: no PWA de Serviços, a ação selecionada fica
// branca e a assinatura abre em tela cheia, com cancelamento seguro.
// Revisado na versão 1.19.0.11: no PWA de Serviços, registrar e consultar
// realizados são ações exclusivas e exibem somente o card selecionado.
// Revisado na versão 1.19.0.10: o nome do perfil é sincronizado nas
// credenciais de colaboradores para manter o cabeçalho do PWA completo.
// Revisado na versão 1.19.0.09: o cabeçalho do PWA de Operações de Campo
// identifica sempre o perfil ou empresa e o registro de recebimentos ou serviços.
// Revisado na versão 1.19.0.08: o título de permissões fica dentro do bloco,
// sem sobrepor a borda do campo.
// Revisado na versão 1.19.0.07: editar permissões de colaborador não exige
// senha; uma nova senha só é redefinida quando preenchida e confirmada.
// Revisado na versão 1.19.0.06: os cards de Preparando, Carregando e
// Validando não repetem a marca; o logotipo permanece apenas na cena de fundo.
// Revisado na versão 1.19.0.05: o card de validação de Operações de Campo não
// mostra a identificação AvantaLab Gestão.
// Revisado na versão 1.19.0.04: Operações de Campo removeu a descrição abaixo
// do título principal na abertura web.
// Revisado na versão 1.19.0.03: a confirmação por voz fecha o card e usa o
// aviso temporizado do rodapé; pedido, consignado e pagamento permitem
// compartilhar o comprovante diretamente nesse aviso.
// Revisado na versão 1.19.0.02: Recebimentos Presenciais foi renomeado para
// Operações de Campo, preservando rota, permissões e dados existentes.
// Revisado na versão 1.19.0.01: Recebimentos organiza as abas em Geral,
// Recebimentos e Serviços, com rótulos externos e espaço antes do AvantaCard.
// Revisado na versão 1.19.0: Recebimentos Presenciais controla serviços em
// abas próprias, com agenda por execução, avaliação e aviso; permissões do PWA
// separam Recebimentos e Serviços, e os dois acessos podem alternar no topo.
// Revisado na versão 1.18.0.07: correção interna separa o gatilho de produtos
// do gatilho comum de pagamentos, pedidos, clientes e agenda, sem mudar o uso.
// Revisado na versão 1.18.0.06: o campo compacto de nível em Recebimentos
// Presenciais chama-se Referência e aceita números ou códigos como 12, G e L2.
// Revisado na versão 1.18.0.05: no endereço de Recebimentos Presenciais, Rua
// tem área ampliada e Número / identificação fica compacto para códigos curtos.
// Revisado na versão 1.35.0.19: Recebimentos e Serviços usam a mesma captura
// compacta e transcrição em português da Solicitação por Voz; a mudança não
// altera as intenções, confirmações ou lançamentos oficiais.
// Revisado na versão 1.20.0.09: a página pública de Gestão Financeira permite
// abrir diretamente o card AvantaVendas pela âncora #avantavendas, sem impacto
// operacional nos manuais da Ava.
// Revisado na versão 1.18.0.04: o AvantaCard de Administração em Recebimentos
// Presenciais cresce conforme filtros e linhas carregam; a página completa rola.
// Revisado na versão 1.18.0.03: ao sair de Empresas em Recebimentos
// Presenciais, o cadastro ou edição pendente é cancelado sem salvar; formulário
// completo permanece rolável, incluindo endereço, execução e ações finais.
// Revisado na versão 1.18.0.02: Recebimentos Presenciais usa uma página total
// com Início, marca e Ajustes; endereço aceita tipo de nível e identificação.
// Revisado na versão 1.18.0.01: Local agrupador define a execução do serviço;
// subempresas iniciam herdando essa programação e podem desativar a herança
// para configurar datas próprias, sem afetar cobranças ou histórico.
// Revisado na versão 1.18.0: em Recebimentos Presenciais, a cobrança é mensal
// pelo dia de vencimento obrigatório; a frequência passou a referenciar apenas
// a execução do serviço, preservando os dias e o histórico já cadastrados.
// Revisado na versão 1.17.0.04: a voz classifica nomes sobre o catálogo
// ativo completo, rejeita semelhança encontrada apenas em descrição técnica e
// trata a escolha manual validada como definitiva, sem retornar à mesma dúvida.
// Revisado na versão 1.17.0.03: alterações do catálogo publicadas no Gestão
// chegam imediatamente às contas vinculadas do AvantaVendas, sem sobrescrever
// custo ou estoque próprios da conta comercial.
// Revisado na versão 1.17.0.02: a busca manual por voz preserva o campo e o
// teclado; nomes de produto toleram termos intermediários, plural e transcrição
// próxima, com indicação compatível de idioma ao gpt-transcribe, antes de
// solicitar escolha manual.
// Revisado na versão 1.17.0.01: produtos legados sem SKU recebem código técnico
// estável ao abrir a edição e os erros de validação permanecem junto ao formulário.
// Revisado na versão 1.17.0: a Solicitação por Voz compara a descrição inteira
// do produto com o catálogo real da conta, oferece pesquisa manual quando
// necessário e permite editar itens e descontos de pedido/consignado antes da confirmação;
// múltiplos produtos são resolvidos em paralelo e a busca aprofundada é breve.
// Revisado na versão 1.16.0.13: em Conteúdo AvantaVendas > Produtos, a lista
// inicia sem formulário; Novo produto abre o cadastro, Editar leva à edição no
// topo e Cancelar fecha sem gravar. Salvar e Inativar confirmam a linha no banco.
// Revisado na versão 1.16.0.05: Insights distinguem realizado de projeção,
// calculam concentração sobre a mesma base e nunca mostram percentual acima de 100%.
// Revisado na versão 1.16.0.04: a Caixinha inicia recolhida e a maior
// concentração usa a mesma base de despesas ativas para categoria e total.
// Revisado na versão 1.16.0.03: o puxador da Gestão Mobile voltou ao espaço
// compacto para não cobrir conteúdo dos cards, preservando o contraste reforçado.
// Revisado na versão 1.16.0.02: a Gestão Mobile inicia e restaura a tela
// inicial na mesma ordem oficial, com Agenda oculta até ser ativada; o puxador
// de reorganização tem contraste reforçado inclusive sobre o saldo azul escuro.
// Revisado na versão 1.16.0.12: o símbolo de informação da Solicitação por Voz
// foi reduzido com mais folga interna, preservando o alvo de toque de 48 px.
// Revisado na versão 1.16.0.11: o atalho da Solicitação por Voz mostra somente
// o símbolo clássico de informação; no tema escuro ele se torna branco.
// Revisado na versão 1.16.0.10: o atalho da Solicitação por Voz usa o ícone
// clássico de informação, mantendo o mesmo balão e comportamento acessível.
// Revisado na versão 1.16.0.09: o balão de ajuda da Solicitação por Voz fecha
// fora dele, pelo ícone ou por Esc, sem interferir na gravação ou no envio.
// Revisado na versão 1.16.0.08: o carregamento do Vendas atinge 100% quando
// a Sala abre; dados e conteúdos não essenciais continuam em segundo plano.
// Revisado na versão 1.16.0.07: a ajuda da Solicitação por Voz permanece no
// bloco fixo da Sala, independente da gravação, e se adapta à largura da tela.
// Revisado na versão 1.16.0.06: o ícone de informações junto ao microfone
// explica os lançamentos por voz, sem iniciar ou alterar a solicitação.
// Revisado na versão 1.16.0.01: a escolha de cliente para pagamento por voz
// mostra o saldo devedor atual, calculado pelos registros reais da conta.
// Revisado na versão 1.16.0: a Solicitação por Voz cria agendamentos confirmados
// para a conta ativa; Agenda e voz leem o mesmo registro operacional.
// Revisado na versão 1.15.0.08: confirmação, dúvidas e resultado de voz seguem
// a superfície e ações dos cards do Vendas; não há Nova solicitação ao concluir.
// Revisado na versão 1.15.0.07: o card de sugestões usa uma lâmpada de contorno
// maior, sem o balão de conversa associado à Ava.
// Revisado na versão 1.15.0.06: a Sala chama o card de feedback de "Deixe aqui
// suas sugestões"; dúvidas continuam sendo tratadas pela Ava.
// Revisado na versão 1.15.0.05: botão e mensagem de voz formam um só corpo,
// centralizado pela altura real na faixa livre da Sala, sem margem negativa.
// Revisado na versão 1.15.0.04: voz usa somente a faixa livre da Sala; o grupo
// reduz em telas baixas e nunca deixa a legenda alcançar a navegação inferior.
// Revisado na versão 1.15.0.03: o aviso de processamento da voz é centralizado
// em linhas curtas abaixo do microfone, sem competir com a navegação inferior.
// Revisado na versão 1.15.0.02: a voz procura nomes próximos de clientes antes
// de pedir repetição e mantém avisos e microfone centrados e discretos na Sala.
// Revisado na versão 1.15.0.01: observações técnicas de importação foram limpas;
// somente notas manuais podem apoiar a identificação de clientes por voz.
// Revisado na versão 1.15.0: a voz diferencia pedido, consignado e pagamento,
// usa transcrição especializada e resolve nomes aproximados no catálogo da conta.
// Revisado na versão 1.14.3.27: novas gravações e pendências de voz são separadas.
// Revisado na versão 1.14.3.26: Salvar para depois é uma pílula no fluxo de voz.
// Revisado na versão 1.14.3.25: forma de pagamento pede confirmação curta.
// Revisado na versão 1.14.3.24: painéis de voz mostram somente a ação necessária.
// Revisado na versão 1.14.3.23: o botão de cancelar mostra processamento e o
// catálogo reconhece aproximações fonéticas da transcrição de voz.
// Revisado na versão 1.14.3.22: o botão circular cancela envio/transcrição sem card intermediário.
// Revisado na versão 1.14.3.21: gravação aguarda envio explícito e avisos são centralizados.
// Revisado na versão 1.14.3.20: microfone ativo usa a mesma âncora absoluta do acionador.
// Revisado na versão 1.14.3.19: microfone preserva o mesmo diâmetro em todos os estados.
// Revisado na versão 1.14.3.18: microfone imóvel e catálogo por múltiplos termos.
// Revisado na versão 1.14.3.17: desambiguação de voz preserva cliente e produtos
// já escolhidos; complementos de nome são tratados como referência do cliente.
// Revisado na versão 1.14.3.16: microfone centralizado no espaço útil da Sala.
// Revisado na versão 1.14.3.15: ajuste visual do microfone na Sala, sem mudança operacional.
// Revisado na versão 1.14.3.14: o microfone de Solicitação por Voz inicia a
// gravação na própria Sala e usa sobreposições compactas para dúvidas e confirmação.
// Revisado na versão 1.14.3.13: Solicitação por Voz pode ser ativada por conta
// nas Configurações do AvantaVendas e aparece somente então na Sala de Botões.
// Revisado na versão 1.14.3.12: Vendas e Serviços usa consultas reais de CNPJ e
// CEP, espera confirmação do servidor em cadastros/recebimentos/estoque, monta
// a carteira do cliente somente com registros do perfil empresarial e mantém a
// operação oculta durante a reconfirmação entre Custos e Vendas.
// Revisado na versão 1.14.3.11: pedidos e pagamentos do laboratório de voz são
// relidos do banco e exibem evidência verificável do registro real.
// Revisado na versão 1.14.3.10: Vendas integrado não usa fallback demonstrativo;
// perfil, permissões, equipe, emitente, contadores e certificado pertencem à
// empresa acessada e precisam estar confirmados antes de liberar a operação.
// Revisado na versão 1.14.3.09: ondas reais do microfone ficaram mais amplas e
// contrastantes, preservando imobilidade no silêncio.
// Revisado na versão 1.14.3.08: ondas do laboratório de voz refletem o sinal
// real do microfone e ficam estáticas durante o silêncio.
// Revisado na versão 1.14.3.07: seleção ambígua no laboratório de voz avança
// pelo identificador validado sem repetir a pergunta ou reinterpretar pela IA.
// Revisado na versão 1.14.3.06: indisponibilidade do servidor externo de voz
// deixa de produzir carregamento infinito e passa a oferecer nova tentativa.
// Revisado na versão 1.14.3.05: interface do laboratório de voz isolada em
// projeto externo, com a autenticação e a execução preservadas no AvantaLab.
// Revisado na versão 1.14.3.04: certificado A1 instalado pode ser verificado novamente sem novo arquivo ou senha; bloqueios pertencem ao perfil empresarial.
// Revisado na versão 1.14.3.03: laboratório oculto de voz do Avanta Vendas sem impacto na orientação operacional da Ava.
// Revisado na versão 1.14.3.01: saneamento técnico de lint sem impacto operacional.
// Revisado na versão 1.14.3: documentos comerciais são recompostos na recarga e
// anexos de ordens de serviço ficam privados, auditados e ligados à empresa.
// Revisado na versão 1.14.2: devoluções faturadas e estornos de serviços
// concluídos coordenam estoque, parcelas e rascunho fiscal; recebimentos ou
// emissão ativa precisam ser regularizados antes.
// Revisado na versão 1.14.1: ordens de serviço persistidas coordenam início,
// materiais, conclusão, parcelas e rascunho de NFS-e na empresa ativa.
// Revisado na versão 1.14.0: a operação de Vendas e Serviços é persistida por
// perfil empresarial; estoque começa zerado e receitas entram por recebimento.
// Emissão externa segue bloqueada até credenciais e homologação fiscal.
// Revisado na versão 1.13.0.92: Novo > Produto volta de Custos diretamente para
// Vendas; o menu Novo escurece a tela e fecha por clique externo ou Escape.
// Revisado na versão 1.13.0.91: Vendas e Serviços deriva sua identidade visual
// da cor primária do perfil empresarial, com fallback institucional.
// Revisado na versão 1.13.0.90: Novo em Vendas e Serviços inclui Cliente,
// Fornecedor e Produto; os rótulos fiscais omitem os números técnicos do modelo.
// Revisado na versão 1.13.0.89: o cabeçalho local de Vendas e Serviços mantém
// Início, marca e Ajustes; perfil e tabela são resolvidos pelo acesso da Gestão.
// Revisado na versão 1.13.0.88: a Gestão Mobile também usa Conteúdo
// AvantaVendas no menu e no controle de ativação do módulo.
// Revisado na versão 1.13.0.87: o módulo integrado de publicação passou a se
// chamar Conteúdo AvantaVendas, distinguindo-o de Vendas e Serviços.
// Revisado na versão 1.13.0.86: módulos Web instalados oferecem Acessar no
// próprio catálogo; Vendas abre com o perfil empresarial ativo.
// Revisado na versão 1.13.0.85: Vendas e Serviços foi incorporado à Gestão Web
// como módulo empresarial, com piloto exclusivo do perfil Tridium. Business Pro
// instala; Business contrata; perfil pessoal não exibe. Emitente, A1 e artefatos
// pertencem sempre à empresa ativa; o usuário é apenas autorização e auditoria.
// Revisado na versão 1.13.0.84: no futuro Vendas Web, CNPJ abre os cadastros
// empresariais e CEP abre os endereços, ambos com Buscar e complemento manual.
// Revisado na versão 1.13.0.83: o cancelamento da NF-e paulista possui evento
// 110111, assinatura A1, XSD oficial e mTLS, bloqueados até o ensaio controlado.
// Revisado na versão 1.13.0.82: movimento interno, fundo interativo e símbolo
// adaptativo no protótipo Constelação; sem impacto operacional nos produtos.
// Revisado na versão 1.13.0.81: brilho e profundidade da Constelação Avanta
// refinados no protótipo isolado; sem impacto operacional nos produtos.
// Revisado na versão 1.13.0.80: cancelamento de NF-e autorizada exige motivo e
// confirmação, preserva o histórico original e possui demonstração sem transmissão.
// Revisado na versão 1.13.0.79: constelação com marca completa e dispersão
// interativa no protótipo isolado; sem impacto operacional nos produtos.
// Revisado na versão 1.13.0.78: refinamento visual e interativo do protótipo
// isolado da Constelação Avanta; sem impacto operacional nos produtos.
// Revisado na versão 1.13.0.77: cenário local de rejeição 778 permite revisar
// somente o NCM sem assinar ou transmitir e é removido em sessão autenticada.
// Revisado na versão 1.13.0.76: protótipo público e isolado da Constelação
// Avanta; sem impacto operacional na Gestão, no Mobile ou no Vendas.
// Revisado na versão 1.13.0.75: a Central Fiscal separa a rejeição da emissão;
// a rejeição 778 libera somente o NCM e salvar não assina nem transmite a NF-e.
// Revisado na versão 1.13.0.74: a NF-e rejeitada pode ser preparada novamente
// com a mesma numeração e histórico imutável, sem assinatura ou reenvio automático.
// Revisado na versão 1.13.0.73: rejeição e fila esgotada agora orientam revisão
// manual verdadeira e segura, sem retransmitir a NF-e ou expor falha interna.
// Revisado na versão 1.13.0.72: timeout, recibo pendente e duplicidade foram
// reconciliados no laboratório sem retransmissão, certificado real ou rede.
// Revisado na versão 1.13.0.71: o ensaio sintético integral do orquestrador
// fiscal chegou a DANFE pronto sem certificado real, rede ou ação de usuário.
// Revisado na versão 1.13.0.70: o orquestrador fiscal local compõe todas as
// etapas atrás de trava múltipla, sem rota ou emissão disponível na interface.
// Revisado na versão 1.13.0.69: recibo e protocolo da NF-e possuem transportes
// mTLS isolados no runtime local, ainda sem rota, fila ou emissão automática.
// Revisado na versão 1.13.0.68: o transporte separado de autorização da NF-e
// paulista existe só no runtime local, sem rota ou ligação com Emitir NF-e.
// Revisado na versão 1.13.0.67: após ativar o A1, o backend confere o status
// fiscal automaticamente; indisponibilidade não desativa o certificado.
// Revisado na versão 1.13.0.66: o laboratório possui mTLS exclusivo para status
// da SEFAZ-SP em homologação, sem rota pública ou capacidade de transmitir nota.
// Revisado na versão 1.13.0.65: o laboratório Web liga o A1 ativo ao assinador
// protegido e guarda o XML imutável; transmissão continua desabilitada.
// Revisado na versão 1.13.0.64: o backend completa cadeia pública ausente do A1
// somente pelo pacote oficial ICP-Brasil validado; falhas mantêm Instalado.
// Revisado na versão 1.13.0.63: o backend consulta e valida a LCR apenas depois
// da cadeia ICP-Brasil; sem evidência válida, o A1 permanece Instalado.
// Revisado na versão 1.13.0.62: o backend fiscal fixa as raízes de assinatura
// vigentes publicadas pela AC-Raiz/ITI. Sem LCR ou OCSP, o A1 fica Instalado.
// Revisado na versão 1.13.0.61: a ativação automática do A1 exige todas as
// evidências no servidor e persiste estado e auditoria na mesma transação.
// Qualquer pendência mantém Instalado; nenhum teste real foi executado.
// Revisado na versão 1.13.0.60: Ajustes > Certificado digital do futuro Vendas
// consulta e instala o A1 pela Gestão autenticada. A tela mostra somente a
// situação operacional; senha, custódia e conexão fiscal permanecem no backend.
// Revisado na versão 1.13.0.59: a custódia A1 do futuro Vendas usa envelope
// autenticado no servidor, descarta a senha digitada e separa instalado de ativo.
// A infraestrutura continua desligada até migração e chave mestra locais.
// Revisado na versão 1.13.0.58: o certificado do futuro Vendas é configurado uma
// vez na empresa. Continuar emissão confere, assina e transmite automaticamente;
// certificado ausente bloqueia e orienta Ajustes, sem pedir o arquivo na nota.
// Revisado na versão 1.13.0.57: a futura Central Fiscal separa a conferência,
// a ativação do certificado e a assinatura. A assinatura é protegida no
// servidor, não entrega conteúdo sensível ao navegador e não envia à SEFAZ.
// Revisado na versão 1.13.0.56: a ação Continuar emissão confere a NF-e numerada
// no servidor e orienta a ativação do certificado, sem assinar ou transmitir.
// Revisado na versão 1.13.0.55: a futura Central Fiscal Web confirma série e
// número de uma NF-e preparada pela ação Emitir NF-e. O ensaio permaneceu local,
// sem certificado, assinatura, transmissão ou alteração no AvantaVendas.
// Revisado na versão 1.13.0.54: o laboratório Web concluiu pedido, separação,
// faturamento e validação da NF-e com regra publicada e XSD. Série e número
// permaneceram candidatos; não houve certificado, assinatura ou transmissão.
// Revisado na versão 1.13.0.53: no laboratório Web, Regras fiscais reúne
// responsável, data e confirmações no mesmo fluxo e mantém os Ajustes acessíveis
// mesmo sem catálogo de Custos. A versão 1 foi publicada apenas no banco local.
// Revisado na versão 1.13.0.52: a publicação de regras fiscais foi validada com
// JWT real do Supabase local, empresa ativa e bloqueios 401/403. Sem impacto nas
// telas e sem acesso remoto.
// Revisado na versão 1.13.0.51: no laboratório Web, Regras fiscais consulta e
// publica pela Gestão autenticada, informa a versão ativa e falha fechado sem
// runtime. A integração permanece local e não altera o AvantaVendas.
// Revisado na versão 1.13.0.50: o futuro Vendas possui contrato local para
// publicar a matriz fiscal revisada por empresa. A preparação usa somente essa
// versão e os dados fiscais congelados; tela remota, certificado e SEFAZ seguem
// fora desta entrega.
// Revisado na versão 1.13.0.49: a futura Central Fiscal separa abrir a emissão
// privada de validar regra, pré-XML e XSD. A validação bloqueia sem matriz fiscal
// publicada e não reserva número, usa certificado, assina ou transmite.
// Revisado na versão 1.13.0.48: permissões do futuro Vendas podem ser
// consultadas pela API protegida da Gestão sem expor token ao protótipo. A
// escrita remota segue desligada e o ensaio de decisões ocorreu só no banco local.
// Revisado na versão 1.13.0.47: o futuro Vendas usa uma matriz única de 45
// permissões. O Operador simples pode criar rascunhos, mas ações de ciclo,
// estoque e fiscal dependem de liberações específicas feitas pela gestão.
// Revisado na versão 1.13.0.46: o pedido do futuro Vendas pode persistir e
// avançar no laboratório Web após autenticação. Cliente e catálogo são relidos
// no servidor; estoque não é integrado e a nota permanece como rascunho.
// Revisado na versão 1.13.0.45: a futura Central Fiscal Web prepara ou
// reencontra uma NF-e persistida após autenticação e fiscal.prepare. O ciclo
// permanece em homologação, sem número, certificado, assinatura ou transmissão.
// Revisado na versão 1.13.0.44: no Android nativo, Pessoal Premium usa Google
// Play para compra, restauração e gerenciamento. Business não é vendido no app.
// Excluir perfil continua reversível por 30 dias; a exclusão definitiva da
// conta da Gestão é solicitada na página pública própria.
// Revisado na versão 1.13.0.43: a Central Fiscal do laboratório lista o
// rascunho comercial persistido e a emissão de mesma identidade, autenticada
// pela Gestão. Não expõe XML, certificado, armazenamento ou fila ao protótipo.
// Revisado na versão 1.13.0.42: a futura Central Fiscal Web consulta a situação
// autenticada pela Gestão e só oferece XML/DANFE confirmados pelo backend. O
// token não entra no protótipo e a fila permanece sem comando no navegador.
// Revisado na versão 1.13.0.41: a futura Central Fiscal tem contrato autenticado
// de consulta e entrada interna da fila, ainda desligados da tela e da SEFAZ.
// Não houve migração publicada, conector real ou alteração no AvantaVendas.
// Revisado na versão 1.13.0.40: o futuro Vendas recupera recibo ou protocolo
// sem retransmitir, forma procNFe e gera DANFE somente no laboratório local.
// Não houve SEFAZ real, certificado da Tridium, API ou migração publicada.
// Revisado na versão 1.13.0.39: lote, tentativa e retorno da NF-e assinada do
// futuro Vendas são tratados somente no laboratório com transporte em memória.
// A SEFAZ real e o certificado da Tridium não foram acessados.
// Revisado na versão 1.13.0.38: a NF-e numerada do futuro Vendas passa para
// signed somente após assinatura protegida e guarda imutável no laboratório.
// Usa credencial sintética; não acessa o A1 real nem transmite para a SEFAZ.
// Revisado na versão 1.13.0.37: a NF-e numerada do futuro Vendas monta e valida
// o XML definitivo e prova a assinatura somente com credencial efêmera local.
// Não usa A1 real, não persiste assinatura e não transmite para a SEFAZ.
// Revisado na versão 1.13.0.36: a NF-e preparada do futuro Vendas reserva série
// e número atomicamente no laboratório local e chega a number_reserved. Ainda
// não usa certificado, não assina, não transmite e não conecta com a SEFAZ.
// Revisado na versão 1.13.0.35: a NF-e privada do futuro Vendas pode chegar a
// prepared após regra tributária, pré-XML e XSD no laboratório local. Série e
// número seguem sem reserva; certificado, assinatura e transmissão não ocorrem.
// Revisado na versão 1.13.0.34: a ponte interna do futuro Vendas abre somente
// a emissão NF-e privada em estado rascunho, após conferir permissão, origem e
// integridade no banco local. Não reserva número, assina, transmite ou publica.
// Revisado na versão 1.13.0.33: o faturamento candidato do futuro pedido Web
// baixa estoque, gera parcelas e congela rascunho fiscal só no banco local.
// Rascunho não é nota emitida; nenhuma tela, API ou migração foi publicada.
// Revisado na versão 1.13.0.32: o futuro pedido Web ganhou confirmação com
// reserva atômica, separação e cancelamento com liberação somente no banco
// local; nenhuma tela, API, migração ou operação publicada foi alterada.
// Revisado na versão 1.13.0.31.11: o card Saldo do mês da Gestão Mobile usa o
// azul institucional AvantaLab, mantendo a leitura dos valores.
// Revisado na versão 1.13.0.31.10: Sugestões e Sair no Menu da Gestão Mobile
// respondem ao toque com realce interno e ícone, sem deslocar o botão.
// Revisado na versão 1.13.0.31.08: no rodapé do Menu da Gestão Mobile,
// Sugestões abre a central de feedback e Sair pede confirmação antes de
// encerrar a sessão deste aparelho.
// Revisado na versão 1.13.0.31.07: ao criar despesa fixa na Gestão Mobile, a
// seleção permanece no formulário até salvar ou fechá-lo.
// Revisado na versão 1.13.0.31.06: o favicon do navegador usa apenas o A
// oficial transparente; ícones instaláveis e nativos permanecem os mesmos.
// Revisado na versão 1.13.0.31.05: o menu lateral da Gestão Web apresenta
// apenas o título Menu; as opções e permissões permanecem as mesmas.
// Revisado na versão 1.13.0.31.04: o Laboratório de Marcas oferece somente a
// ação Entrar, levando ao acesso correspondente da Gestão em cada dispositivo.
// Revisado na versão 1.13.0.31.03: em Novo pedido do AvantaVendas, a lista de
// produtos usa cards azul-claro com faixa lateral, cabeçalho e contagem.
// Revisado na versão 1.13.0.31.02: o gradiente dos perfis disponíveis no
// seletor mobile é renderizado diretamente no botão, sem faixa escura lateral.
// Revisado na versão 1.13.0.31.01: os perfis disponíveis no seletor mobile
// usam sombra neutra e discreta, evitando faixa escura no lado direito.
// Revisado na versão 1.13.0.31: em Perfil > Trocar perfil da Gestão Mobile,
// opções disponíveis usam gradiente institucional e seta; o perfil em uso fica
// neutro, identificado e não pode ser selecionado novamente.
// Revisado na versão 1.13.0.29: no Controle de Ponto Web, comprovantes e
// Espelhos assinados mostram selo institucional com emissão e endereço do
// validador oficial, sem expor o titular do certificado no conteúdo visível.
// A impressão simples é explicitamente não assinada e o AFD inclui a orientação
// para validar o par .txt/.p7s.
// Revisado na versão 1.13.0.28: a lista de funcionários do ponto separa ativos
// e inativos; o histórico dos desligados permanece acessível em Relatórios.
// Revisado na versão 1.13.0.27: o acesso ao ponto consulta o cadastro próprio
// do funcionário; o vínculo técnico continua preservado ao desligá-lo.
// Revisado na versão 1.13.0.26: a inativação de funcionário do ponto bloqueia
// acesso e novas marcações pelos vínculos internos antes do Auth complementar.
// Revisado na versão 1.13.0.25: no web, o popup de administração do Controle
// de Ponto comporta todas as abas visíveis em telas amplas e continua responsivo.
// Revisado na versão 1.13.0.24: no mobile, as seções públicas da Gestão ficam
// no menu ☰; no desktop, a navegação horizontal permanece inalterada.
// Revisado na versão 1.13.0.23: o menu móvel da landing escurece o conteúdo ao
// fundo e pode ser fechado ao tocar fora das ações.
// Revisado na versão 1.13.0.22: a landing da Gestão Financeira preserva no
// mobile o respiro entre o menu horizontal e o início do conteúdo.
// Revisado na versão 1.13.0.21: os cartões das Calculadoras preservam a mesma
// hierarquia de texto quando selecionados; somente a cor do estado muda.
// Revisado na versão 1.13.0.20: o menu público da Gestão Financeira volta a
// incluir Calculadoras e leva às simulações abertas na mesma landing.
// Revisado na versão 1.13.0.18: PDFs da Divulgação exibem o nome real do
// arquivo; imagens e vídeos continuam sem o nome técnico do armazenamento.
// Revisado na versão 1.13.0.17: AvantaVendas mantém nas listas somente
// consignações ativas, separadas por lançamento e com o saldo remanescente.
// Revisado na versão 1.13.0.16: PDFs da Divulgação abrem em tela cheia com
// página atual, retorno, compartilhamento e links externos ou internos ativos.
// Revisado na versão 1.13.0.15: a Divulgação do AvantaVendas oculta o nome
// técnico do arquivo nos cards e no visualizador, sem mudar compartilhamento.
// Revisado na versão 1.13.0.14: Gestão Mobile e AvantaVendas liberam a
// interface com cache seguro e atualizam conjuntos pesados em segundo plano.
// Revisado na versão 1.13.0.12: confirmação imediata de pedidos e recebimentos
// pertence ao AvantaVendas; sem mudança de orientação na Gestão.

// Revisado na versão 1.13.0.31: materiais da futura OS Web ganharam reserva,
// baixa pelo consumo real, liberação da sobra e estorno somente no banco local;
// não há tela, API, migração nem impacto operacional nos sistemas publicados.
// Revisado na versão 1.13.0.30: o ciclo local de Ordem de Serviço cobre
// conversão, agenda, execução, custos e aceite, sem tela, API ou migração.
// Revisado na versão 1.13.0.29: orçamentos e pedidos do futuro Vendas ganharam
// persistência transacional validada só no banco local, com retratos, número,
// idempotência e conversão única. Nenhuma tela, API ou migração foi publicada.
// Revisado na versão 1.13.0.28: clientes do futuro Vendas ganharam serviço e
// repositório server-side exercitados somente no PostgreSQL local, com CNPJ,
// empresa, permissão, versão e auditoria. Nenhuma tela ou migração foi publicada.
// Revisado na versão 1.13.0.27: o núcleo comercial do futuro Vendas foi
// estruturado em 18 tabelas server-side e validado com rollback no Supabase
// local descartável. Não há migração, menu ou mudança operacional publicada.
// Revisado na versão 1.13.0.26: um laboratório Web local e oculto recebe, em
// modo somente leitura, o catálogo publicado por Custos e Precificação. Custos
// internos e estoque não atravessam a ponte; não há menu ou mudança publicada.
// Revisado na versão 1.13.0.25: o futuro Vendas e Serviços ganhou contrato
// oficial, identificador próprio, matriz granular e API administrativa
// server-side. O SQL segue não aplicado e não há nova tela ou menu publicado.
// Revisado na versão 1.13.0.24: sessão Supabase, empresa, vínculo, módulo e
// exceção individual foram validados no laboratório do futuro Vendas. A rota
// segue desligada e nenhum banco ou sistema publicado recebeu a alteração.
// Revisado na versão 1.13.0.23: guarda privada, acesso assinado e restauração de
// cópia fiscal criptografada foram validados apenas no laboratório local. A rota
// segue fechada até autenticação real; nenhum sistema publicado ou remoto mudou.
// Revisado na versão 1.13.0.22: o protótipo separado definiu armazenamento
// fiscal durável privado, criptografado, imutável, com retenção, restauração e
// acesso auditado por empresa e permissão efetiva. Nenhuma conexão remota foi
// realizada e os sistemas publicados não mudaram operacionalmente.
// Revisado na versão 1.13.0.21: a fila do laboratório fiscal separado reconcilia
// metadados, regenera DANFE derivável e falha fechada se o procNFe desaparecer.
// Não há alteração operacional nem transmissão externa nos sistemas publicados.
// Revisado na versão 1.13.0.20: o laboratório fiscal separado validou guarda
// imutável de procNFe e DANFE sintéticos, integridade SHA-256 e metadados no
// PostgreSQL. Não há mudança operacional ou conexão externa nos sistemas.
// Revisado na versão 1.13.0.19: o laboratório fiscal separado comprovou backup,
// restauração, conflito otimista e distribuição concorrente da fila PostgreSQL.
// O Next.js do protótipo foi atualizado; nenhum sistema publicado foi alterado.
// Revisado na versão 1.13.0.18: Docker e Supabase CLI sustentam um laboratório
// fiscal exclusivamente local, testado com dados fictícios e sem vínculo remoto.
// Nenhum sistema publicado ou banco de produção foi alterado.
// Revisado na versão 1.13.0.17: o protótipo separado de Vendas e Serviços tem
// adaptador PostgreSQL transacional e fila fiscal com lease, espera progressiva
// e dead letter. Nenhuma migração foi aplicada aos sistemas publicados.
// Revisado na versão 1.13.0.16: o protótipo separado de Vendas e Serviços tem
// máquina de estados fiscal idempotente e rascunho privado de PostgreSQL/Supabase.
// Nenhuma migração foi aplicada e os sistemas publicados seguem sem alteração.
// Revisado na versão 1.13.0.15: o protótipo separado de Vendas e Serviços gera
// DANFE A4 somente de procNFe validado, autorizado e com chave correspondente.
// A amostra é sintética e sem valor fiscal; não há mudança operacional publicada.
// Revisado na versão 1.13.0.14: o protótipo separado de Vendas e Serviços
// valida respostas de recibo e protocolo e só forma procNFe quando a situação
// 100 pertence à mesma chave do XML assinado. Transporte e guarda durável
// permanecem desabilitados, sem mudança nos sistemas publicados.
// Revisado na versão 1.13.0.13: o protótipo separado de Vendas e Serviços
// prepara no servidor a tentativa idempotente de NF-e paulista, calcula chave e
// valida o pré-XML sem reservar numeração, assinar ou transmitir. O contrato
// interno de autorização SOAP 1.2 permanece com transporte desligado. Os
// sistemas publicados continuam sem alteração operacional.
// Revisado na versão 1.13.0.12: o protótipo separado de Vendas e Serviços
// controla séries, próximo número, reserva idempotente e solicitações locais de
// inutilização sem transmitir ou simular protocolo governamental. A operação
// publicada da Gestão e do AvantaVendas permanece inalterada.
// Revisado na versão 1.13.0.11: tabelas de preços recebem código técnico
// automático; a planilha reúne Preço padrão e uma coluna por tabela, preserva
// vazios na importação e mantém compatibilidade com o formato anterior.
// Revisado na versão 1.13.0.10: Menu > Visual da Gestão Web permite restaurar
// logo, azul institucional e modo claro após confirmação, sem alterar dados ou
// organização dos cards. No Balanço, Faturamento mantém o verde sobre verde com
// contraste reforçado para mês e valor, inclusive no modo noturno.
// Revisado na versão 1.13.0.09: publicação de materiais valida 100 MB antes do
// upload e converte falhas técnicas do armazenamento para avisos em português.
// Revisado na versão 1.13.0.08: Divulgação prepara o arquivo antes do toque de
// compartilhamento e exibe falhas de envio somente em português.
// Revisado na versão 1.13.0.07: no Balanço da Gestão Web, o mês atual do ano
// exibido recebe um realce discreto contínuo em todas as colunas financeiras.
// O hover dos demais meses permanece disponível; anos fora do atual não têm
// uma linha corrente destacada.
// Revisado na versão 1.13.0.06: Estoque consignado recolhido mostra somente o
// cabeçalho compacto; expandir restaura a lista de produtos normalmente.
// Revisado na versão 1.13.0.05: avisos rápidos do AvantaVendas possuem hierarquia
// visual, ícone e tratamento semântico de sucesso, informação, atenção e erro.
// Revisado na versão 1.13.0.04: Divulgação possui atualização manual localizada,
// sem reiniciar o AvantaVendas ou reler os demais dados operacionais.
// Revisado na versão 1.13.0.03: o preço interno de venda da empresa e o preço
// sugerido de revenda da divulgação possuem campos independentes.
// Revisado na versão 1.13.0.01: ao incluir, editar, confirmar ou excluir uma
// receita ou despesa na Gestão Mobile, a tela fica bloqueada com fundo escuro,
// loading e texto da ação até o Dashboard terminar de atualizar. Falhas mantêm
// o formulário ou lançamento para nova tentativa.
// Revisado na versão 1.13.0: Custos e Precificação administra tabelas de preços,
// exporta/importa produtos e valores por Excel com prévia e proteção contra
// sobrescrita. A aplicação dessas tabelas no AvantaVendas foi retirada nas
// revisões seguintes para manter o catálogo de divulgação independente.
// Revisado na versão 1.12.1.18: ao editar, excluir ou confirmar lançamento na
// Gestão Mobile, a tela escurece levemente e mostra um círculo central até
// gravar e atualizar o Dashboard. O resultado aparece somente depois.
// Revisado na versão 1.12.1.17: no Dashboard da Gestão Mobile, Despesas segue
// a mesma leitura de Receitas: nome, observação e Dia em linhas separadas. A
// observação pode ocupar duas linhas e o valor permanece visível à direita.
// Revisado na versão 1.12.1.16: no Dashboard da Gestão Mobile, nome e
// observação das listas de receitas e despesas têm área própria e usam até duas
// linhas. Os valores seguem visíveis à direita, sem mudança em dados ou ações.
// Revisado na versão 1.12.1.15: no Dashboard da Gestão Mobile, os cards ficam
// contidos na largura útil da tela. Nomes longos ocupam até duas linhas antes
// das reticências e etiquetas de situação não escondem valores à direita, no
// Android ou iPhone, sem mudar dados ou ações.
// Revisado na versão 1.12.1.14: perfis que usam a vaga de assinatura de outro
// perfil são identificados como Perfil vinculado em Gerenciar perfil, seletores
// e Meus perfis. Plano e vagas seguem sob a administração do perfil assinante;
// o aviso não altera vínculo nem acesso.
// Revisado na versão 1.12.1.13: ao criar pedido ou pagamento, o comprovante
// aberto confirma a gravação sem repetir um aviso rápido de sucesso. Loadings,
// bloqueio de envio duplicado e mensagens de erro continuam ativos.
// Revisado na versão 1.12.1.12: a pílula Selecionar usa o azul claro #1687D9,
// igual às ações principais Novo cliente e Novo pedido do AvantaVendas.
// Revisado na versão 1.12.1.11: a pílula Selecionar da Divulgação usa o azul
// institucional AvantaLab e mantém o rótulo centralizado nos dois estados.
// Revisado na versão 1.12.1.10: o botão Selecionar da Divulgação fica na linha
// da pasta atual e aparece somente quando a pasta contém mais de um arquivo.
// Revisado na versão 1.12.1.09: Divulgação permite selecionar até dez arquivos
// da pasta atual e compartilhá-los juntos, sem mensagem de texto automática.
// Revisado na versão 1.12.1.08: Gestão e AvantaVendas não trocam mais de
// aplicativo diretamente. Sistemas administra somente o módulo; Perfis de
// vendas alterna apenas contas de vendas do próprio usuário.
// Revisado na versão 1.12.1.07: em Conteúdo AvantaVendas > Divulgação, a pasta
// selecionada abre sua galeria de materiais e subpastas antes da lista completa
// de pastas no celular. Voltar sobe um nível e Adicionar preserva o envio atual.
// Revisado na versão 1.12.1.06: Novo lançamento acompanha o teclado Android e
// mantém descrição, origem e valor visíveis no card rolável.
// Revisado na versão 1.12.1.05: pedidos voltam a ser gravados normalmente após
// separar os campos exclusivos de pedidos e pagamentos no gatilho financeiro.
// Revisado na versão 1.12.1.04: Projetos aplica a cor primária do perfil e a
// geometria oficial dos quadrantes; sem alteração no fluxo operacional.
// Revisado na versão 1.12.1.03: criar, trocar ou apagar um vínculo financeiro
// exibe o processamento até a sincronização integral da conta ser concluída.
// Revisado na versão 1.12.1.02: o vínculo financeiro confirma histórico e base
// (recebidos/vendidos) na mesma operação e inclui lançamentos legados da conta.
// Revisado na versão 1.12.1.01: a primeira vinculação financeira permite
// começar no mês vigente ou seguinte sem mover o histórico já existente.
// Revisado na versão 1.12.1: cada conta do AvantaVendas define um destino
// financeiro próprio. Contas distintas podem enviar resultados ao mesmo perfil
// da Gestão ou a perfis diferentes, sem herdar o destino do login.
// Revisado na versão 1.12.0: Custos e Precificação foi publicado na Gestão Web
// com cadastro mestre compartilhado com o Catálogo, instalação comercial,
// hierarquia, composição, simulações, histórico e preservação de dados.
// Revisado na versão 1.11.0.01: ao antecipar a data de um lançamento previsto
// para hoje ou antes, a Gestão permite manter previsto ou confirmar naquela data.
// Em recorrências, somente a ocorrência atual é efetivada.
// Revisado na versão 1.11.0-av94: o Estoque consignado preserva a seta de
// expansão/recolhimento e o Estoque atual reconcilia saídas históricas pela
// data real das entradas, aplicando apenas a diferença ainda não refletida.
// Revisado na versão 1.11.0-av93: o Kanban de Configurações rola a página nas
// bordas para levar um card ao primeiro ou ao último encaixe no mesmo gesto.
// Revisado na versão 1.11.0-av92: o arraste de Configurações replica a camada
// flutuante visível, o recorte e o encaixe do Kanban oficial da Sala de Botões.
// Revisado na versão 1.11.0-av91: o Kanban de Configurações fica sempre
// disponível e arrasta somente pelo puxador de três traços de cada card.
// Revisado na versão 1.11.0-av90: Estoque consignado preserva o card largo e a
// lista original com cabeçalho institucional expansível do Dashboard.
// Revisado na versão 1.11.0-av89: o acesso ao Kanban de Configurações fica
// explícito também no celular, com a ação Organizar cards sempre identificada.
// Revisado na versão 1.11.0-av88: pedidos movimentam o estoque acompanhado;
// venda, consignado e bonificação abatem, enquanto edição e exclusão devolvem
// apenas a diferença e a conversão de consignado não duplica a saída.
// Revisado na versão 1.11.0-av87: Configurações organiza cards pelo Kanban;
// Dashboard padroniza consignados e ordena clientes pela última compra.
// Revisado na versão 1.10.1.03: Código AVA do perfil pode ser copiado no Mobile.
// Revisado na versão 1.10.1.01: Gerenciar perfil no Mobile exibe o Código AVA.
// Revisado na versão 1.10.1: novos pedidos de conteúdo do Vendas avisam Gestor
// Master e Administrador pelo sininho e push permitido. Aprovações no Mobile identifica os
// vínculos de conteúdo pela conta de vendas conectada ao perfil fornecedor,
// inclusive contas migradas sem acesso legado. A listagem não trata isso como
// acesso ao AvantaVendas nem altera permissões, que permanecem independentes.
// Revisado na versão 1.10.0: Gestor Master e Administrador analisam pedidos de
// vínculo de conteúdo no Vendas também na Gestão Mobile, em Configurações >
// Conta e equipe > Aprovações do Vendas; operadores não veem essa opção.
// Revisado na versão 1.9.0.15: ações do seletor de perfis do Vendas ficam
// visualmente separadas da lista de contas.
// Revisado na versão 1.9.0.14: comprovantes enviados pelo Vendas incluem a
// mensagem pronta correspondente ao pedido ou pagamento, junto da imagem.
// Revisado na versão 1.9.0.13: lançamentos do Vendas respeitam o perfil ativo;
// clientes e produtos de outro perfil são rejeitados antes da gravação.
// Revisado na versão 1.9.0.12: capa privada e imagem já publicada são opções
// distintas; os cartões de pasta usam proporção visual de 16:10.
// Revisado na versão 1.9.0.11: a Gestão Web permite arrastar materiais e usar
// imagem externa exclusiva como capa da pasta, sem publicá-la na galeria.
// Revisado na versão 1.9.0.09: os atalhos públicos de cadastro voltaram ao
// rótulo “Começar grátis”, sem alterar os fluxos dos aplicativos.
// Revisado na versão 1.9.0.08: a composição pública aprovada dos planos foi
// aplicada sem alterar os fluxos dos aplicativos.
// Revisado na versão 1.9.0.07: a landing ganhou um modo local de ajuste dos
// planos, sem alterar os fluxos dos aplicativos.
// Revisado na versão 1.9.0.06: o cabeçalho público de planos foi realinhado,
// sem alterar os fluxos dos aplicativos.
// Revisado na versão 1.9.0.05: a faixa pública de planos teve sua leitura em
// linha refinada, sem alterar os fluxos dos aplicativos.
// Revisado na versão 1.9.0.04: a área pública de planos foi condensada,
// sem alterar os fluxos dos aplicativos.
// Revisado na versão 1.9.0.03: o cabeçalho público de planos foi reorganizado,
// sem alterar os fluxos dos aplicativos.
// Revisado na versão 1.9.0.02: a faixa pública da Gestão Financeira foi
// compactada visualmente, sem alterar os fluxos dos aplicativos.
// Revisado na versão 1.9.0.01: a navegação pública da Gestão Financeira foi
// reorganizada horizontalmente, sem alterar os fluxos dos aplicativos.
// Revisado na versão 1.9.0: a landing foi separada entre Laboratório de Marcas
// e Gestão Financeira; sem alterar os fluxos dos aplicativos.
// Revisado na versão 1.8.5.15: o painel visual do Laboratório de Marcas foi
// ampliado para acomodar arcos mais altos, sem alterar os aplicativos.
// Revisado na versão 1.8.5.14: os arcos visuais do Laboratório de Marcas foram
// reposicionados acima dos marcos, sem alterar os aplicativos.
// Revisado na versão 1.8.5.13: os arcos visuais do Laboratório de Marcas foram
// afastados dos marcos e dos textos, sem alterar os aplicativos.
// Revisado na versão 1.8.5.12: a trajetória visual do Laboratório de Marcas
// passou a percorrer o espaço abaixo dos marcos, sem alterar os aplicativos.
// Revisado na versão 1.8.5.11: a trajetória visual do Laboratório de Marcas
// foi vinculada à grade dos quatro marcos, sem alterar os aplicativos.
// Revisado na versão 1.8.5.10: a trajetória visual do Laboratório de Marcas
// foi alinhada à base de cada marco, sem alterar os aplicativos.
// Revisado na versão 1.8.5.09: a explicação e a trilha visual do Laboratório
// de Marcas foram unificadas em quatro etapas, sem alterar os aplicativos.
// Revisado na versão 1.8.5.08: a progressão visual dos saltos foi suavizada,
// sem alterar os fluxos dos aplicativos.
// Revisado na versão 1.8.5.07: as setas da trilha visual foram centralizadas
// nos saltos, sem alterar os fluxos dos aplicativos.
// Revisado na versão 1.8.5.06: as setas da trilha visual foram reforçadas,
// sem alterar os fluxos dos aplicativos.
// Revisado na versão 1.8.5.05: os saltos tracejados da trilha foram refinados,
// sem alterar os fluxos dos aplicativos.
// Revisado na versão 1.8.5.04: as setas da trilha visual foram reposicionadas,
// sem alterar os fluxos dos aplicativos.
// Revisado na versão 1.8.5.03: a trilha visual do Laboratório de Marcas usa
// saltos curvos decorativos, sem alterar os fluxos dos aplicativos.
// Revisado na versão 1.8.5.02: a trilha visual do Laboratório de Marcas conecta
// cada etapa de forma individual, sem alterar os fluxos dos aplicativos.
// Revisado na versão 1.8.5.01: a trilha visual do Laboratório de Marcas foi
// reorganizada, sem alterar os fluxos dos aplicativos.
// Revisado na versão 1.8.5: a landing pública apresenta Laboratório de Marcas
// e Gestão Financeira como frentes distintas, sem alterar os fluxos dos apps.
// Revisado na versão 1.8.4.01: Nossos apps usa capturas reais dos dashboards,
// sem mudança nos fluxos de Gestão ou AvantaVendas.
// Revisado na versão 1.8.4: a landing pública apresenta Gestão e AvantaVendas
// em Nossos apps, com links oficiais da App Store e do Google Play.
// Revisado na versão 1.8.3: perfil compartilhado mantém o acesso durante o
// checkout e só libera a vaga quando a assinatura própria é paga e ativada.
// Revisado na versão 1.8.2: assinatura, quota, cupom, App Store e módulos foram
// conciliados sem alterar contas ou assinaturas próprias do AvantaVendas.
// Revisado na versão 1.8.1: a criação em Gerenciar perfis consulta a quota do
// assinante; perfis antigos sem cobrança própria podem ocupar vagas existentes.
// Revisado na versão 1.8.0.05: créditos e consultas experimentais foram
// isolados da publicação; a consulta de CNPJ do cadastro permanece ativa.
// Revisado na versão 1.8.0.04: feedbacks permanecem no /admin; foi retirada
// somente a antiga notificação administrativa por SMS, sem afetar o Verify.
// Revisado na versão 1.8.0.03: Recebimentos Presenciais usa somente o
// repositório persistido do perfil; o modo demonstrativo interno foi removido.
// Revisado na versão 1.8.0.02: um único acesso a Projetos reúne cards próprios e
// compartilhados de diferentes contas, inclusive para convidados sem licença.
// Revisado na versão 1.7.3.37: a rota de documentos do Controle de Ponto usa
// um helper interno, sem mudança operacional ou de permissões.
// Revisado na versão 1.7.3.36: os controles de Compartilhar acesso ficaram
// visualmente mais compactos e a seleção da troca de perfil permanece estável.
// Revisado na versão 1.7.3.35: o compartilhamento bloqueia duplicidade dentro
// do mesmo projeto; módulos em desenvolvimento foram isolados do build oficial.
// Revisado na versão 1.7.3.34: Compartilhar acesso usa composição compacta,
// mantém a verificação junto ao acesso e descarta o rascunho pelo X.
// Revisado na versão 1.7.3.33: Copiar link usa a área de transferência nativa
// do Chrome com limite de tempo e sem falso sucesso do método legado.
// Revisado na versão 1.7.3.32: Copiar link executa efetivamente a função de
// cópia e apresenta o retorno no modal.
// Revisado na versão 1.7.3.31: copiar link usa a seleção visível e o comando
// nativo validado no Chrome, sem depender da API assíncrona bloqueada.
// Revisado na versão 1.7.3.30: a cópia só é confirmada após verificar a área
// de transferência; sem confirmação, o link é selecionado para cópia manual.
// Revisado na versão 1.7.3.29: a cópia prioriza seleção direta compatível e só
// confirma o conteúdo após uma operação de cópia bem-sucedida.
// Revisado na versão 1.7.3.28: copiar links confirma Conteúdo copiado no modal
// e usa alternativa compatível se a área de transferência for bloqueada.
// Revisado na versão 1.7.3.27: a lista de acessos permite recuperar o link do
// projeto ou gerar novo convite individual, invalidando o anterior.
// Revisado na versão 1.7.3.26: Compartilhar acesso usa cabeçalho institucional
// colorido, sem alterar permissões ou os passos do compartilhamento.
// Revisado na versão 1.7.3.25: Compartilhar acesso lista as pessoas convidadas
// por projeto e permite revogar o acesso com confirmação.
// Revisado na versão 1.7.3.24: a cópia do link de Projetos confirma o sucesso
// no próprio convite para deixar claro que está pronto para encaminhar.
// Revisado na versão 1.7.3.23: Projetos permite compartilhar um único projeto
// por link, sem conceder acesso à Gestão ou aos demais projetos do perfil.
// Revisado na versão 1.7.3.23-av75: snapshot completo do AvantaVendas, com
// perfil, permissoes internas, preferencias e catalogo isolados por conta.
// Revisado na versão 1.7.3.21-av73: a sala usa encaixes fixos no arraste,
// preserva o recorte do card e também permite reorganização pelo teclado.
// Revisado na versão 1.7.3.20-av72: Localização no card principal tem contraste
// reforçado e CEP, Buscar e Apagar dividem a mesma linha ao editar.
// Revisado na versão 1.7.3.19-av71: o endereço do cliente pode ser apagado
// com confirmação para nova inclusão; o botão Localização tem mais contraste.
// Revisado na versão 1.7.3.18: perfis criados dentro da quota Business ou
// Business Pro herdam a assinatura da conta, sem novo teste ou contratação;
// somente o perfil assinante pode usar as vagas para criar outros perfis.
// Revisado na versão 1.7.3.16: o Balanço Geral é somente de consulta; receitas
// são entradas individuais com dia, origem e valor, e referências históricas
// sem entrada são preservadas como Receita registrada anteriormente.
// Revisado na versão 1.7.3.15-av70: o Menu da Gestão Mobile começa diretamente
// em Assinatura e plano, sem o título Uso diário; no AvantaVendas, Divulgação
// atualiza silenciosamente ao entrar e aceita o gesto somente no cabeçalho fixo.
// Revisado na versão 1.7.3.14: ao entrar em Divulgação ou puxar a página no
// topo, o AvantaVendas relê as pastas e os materiais publicados.
// Revisado na versão 1.7.3.13: alterações de receitas e despesas bloqueiam a
// tela com indicação de processamento até a resposta do servidor.
// Revisado na versão 1.7.3.12: Divulgação abre diretamente o seletor do aparelho
// para fotos, vídeos e PDFs, sem o menu intermediário.
// Revisado na versão 1.7.3.12: em Divulgação, Voltar e Pasta atual ficam fixos
// acima dos arquivos; busca e filtro continuam no cabeçalho.
// Revisado na versão 1.7.3.11: avisos dos cards de perfis e compartilhamento
// aparecem sobre o formulário, preservam os dados e devolvem o foco.
// Revisado na versão 1.7.3.10: Perfis de vendas separa nome, vínculo e
// permissão; o aviso de e-mail não encontrado permite voltar ao formulário.
// Revisado na versão 1.7.3.09: o rodapé Sugestões/Sair fica sempre visível e os
// grupos expansíveis não recortam os controles internos.
// Revisado na versão 1.7.3.08: o Menu da Gestão Mobile mantém Conteúdo AvantaVendas
// sempre visível em Sistemas e informa quando o acesso está indisponível.
// Revisado na versão 1.7.3.07: o Menu da Gestão Mobile foi reorganizado por
// botões principais, tela inicial, sistemas, configurações e ações de sessão.

/*
 * Fonte executável do conhecimento operacional da Ava.
 * A referência legível e o processo de manutenção ficam em docs/ava/.
 * Cada guia é enviado apenas no ambiente correspondente, evitando misturar
 * caminhos e funções de Web, Mobile e Vendas na mesma resposta.
 */
// Revisado na versão 1.6.1.68: melhorias públicas da Landing não alteram a
// orientação operacional da Ava nos ambientes Gestão Web, Gestão Mobile e Vendas.
const GUIAS: Record<AmbienteAva, string> = {
  'gestao-web': `GUIA OPERACIONAL — AVANTALAB GESTÃO WEB
REVISÃO 3.2.0.498: Gestão Web > Vendas e Serviços > Notas Fiscais > Excluir rascunho reconhece sucesso e recusa; Excluindo bloqueia repetição até o retorno, sucesso fecha e atualiza a lista. Em timeout, atualizar a lista antes de repetir. Tentativas antigas podem ter sido concluídas apesar do modal aberto: conferir a lista. Proteções de notas autorizadas e regras fiscais mantidas, sem impacto nos apps nativos/AvantaVendas.
PEDIDOS 3.2.0.503: em Vendas > ações > Lançar no estoque, pedidos com produtos e sem movimentação podem ativar o estoque depois. Confirmado/Em separação: reserva agora e baixa ao faturar. Faturado: baixa física após conferência. Mostra itens e quantidades, exige confirmação e estoque principal ativo com saldo disponível. Exige consultar/editar vendas e stock.exit; sem alterar valores/cobranças/notas. Não permite segunda baixa; após sucesso a opção desaparece. Cancelamento/devolução estornam conforme regras existentes. Em erro/timeout atualizar lista antes de repetir, pois pode já ter gravado; não sugerir saída avulsa para contornar bloqueio. Exclusivo do módulo Web, não muda o AvantaVendas independente.
REVISÃO LOCAL 3.2.0.502: Vendas mostra primeiro o card Vendas (antes Operações comerciais), com pesquisa e ações preservadas. Orçamentos fica abaixo, somente havendo propostas salvas; não exibe card vazio. Novo orçamento permanece no topo junto de Novo pedido. Apenas visual para aprovação, sem publicação ou alteração de registros reais.
REVISÃO LOCAL 3.2.0.501: leitor Excel de Clientes aceita namespaces internos prefixados de outros editores. Erros de arquivo inválido/antigo/protegido, estrutura ilegível ou modelo ausente recebem motivo/ação em português. Não mostrar exceções técnicas. Preservar a aba oculta _Avanta e todas as abas do modelo; se removida, baixar modelo e copiar somente dados para Clientes. Nunca contornar validação do modelo/perfil. Em falha de comunicação atualizar a lista e revalidar antes de repetir. Sem importação ou publicação automática.
CLIENTES EXCEL 3.2.0.500 (ATUAL, substitui a regra 496): Importar Clientes abre escolha em dois cards. Adicionar: cria novos, ignora CPF/CNPJ existentes e repetidos, sem sobrescrever. Substituir: atualiza presentes, cria novos e inativa ausentes, mantendo IDs, códigos, vendedores, tabelas, pedidos, notas e históricos. Exige consultar/cadastrar e, para substituir, editar. Escolher planilha, revisar novos/atualizados/inativados/erros e confirmar explicitamente a substituição. Duplicados na substituição bloqueiam para correção. Prévia sem gravação, transação integral com auditoria; alterações concorrentes exigem nova prévia. Exportar continua modelo vazio; limites e validação fiscal permanecem. Publicação não importa nem inativa clientes automaticamente.
REVISÃO 3.2.0.499, INCLUÍDA NA 500: contador somente no menu Notas Fiscais para preparação/pendências/aguardo/processamento/rejeição/falha; exclui autorizadas concluídas e canceladas. Selo 99+ acima de 99, total exato na descrição. Os demais menus sem números. Excel seletivo de Tabelas de preços usa cabeçalhos coloridos, linhas alternadas e instruções no padrão de clientes, sem mudar dados, campos escolhidos ou contrato de importação.
COMPLEMENTO 3.2.0.498: menu lateral de Vendas e Serviços mostra somente nomes e ícones; contagens nas próprias páginas. Em 19/11/2026 foram arquivadas pontualmente e com autorização as duas notas de homologação Tridium série 2/números 1 e 2 (06/11/2026), preservando oito arquivos, emissões, reservas e históricos. Não houve cancelamento ou alteração em produção fiscal. Não há novo botão nem regra de arquivamento automático.
REVISÃO 3.2.0.497: entrega os fluxos de Clientes Excel e Navegar da candidata 496, que não foi promovida. Botões de Clientes alinhados e seletor de estilo mobile restrito às ações, preservando selos; sem impacto operacional adicional.
CLIENTES EXCEL 3.2.0.496: Gestão Web > Vendas e Serviços > Clientes, botões ao lado de Novo cliente. Exportar baixa um modelo vazio com Instruções e Clientes, não os clientes existentes. Copiar os dados do VHSYS para nosso modelo, não importar arquivo original diretamente. Importar .xlsx até 5 MB/1.000 clientes: Tipo de pessoa, CPF/CNPJ válido, Nome/Razão social e Consumidor final obrigatórios. Prévia não grava; corrigir erros por linha e confirmar. CPF/CNPJ existente é ignorado sem sobrescrever, repetido no arquivo bloqueia lote. Incompletos fiscais ficam em revisão; inativos continuam inativos. Códigos internos automáticos; tabela de preços/vendedor definidos depois. Requer consultar+cadastrar clientes. Em erro revalidar antes de confirmar novamente; resultado incerto exige prévia atualizada para identificar os já gravados. Não importa vendas, saldos ou históricos; sem mudança nos apps nativos/AvantaVendas.
NAVEGAR 3.2.0.496 (atual): menu compacto com títulos e Atual, sem descrições. Abre usando a lista já carregada no login, sem consultar ao clicar. Instalação, remoção, cancelamento, pagamento de módulo e mudança de permissões confirmadas notificam as janelas conectadas e atualizam a lista em segundo plano, mesmo aberta. Selecionar um destino mantém consulta autenticada e política de dispositivo antes de entrar. Prévia só apresenta, não autoriza. Se estiver sem conexão, não garantir atualização imediata: recuperar ao reconectar/retomar foco e por sincronização silenciosa. Entrada direta sem lista prepara uma vez em segundo plano. Logout/usuário/empresa isolados e respostas antigas descartadas.
NAVEGAR (3.2.0.495, substitui a orientação anterior de Início/seletor à direita): nos cabeçalhos Web de Custos, Projetos, Operações de Campo, Vendas e Serviços e Marketplaces, use Navegar (grade e seta) à esquerda. Abre a lista, não a Dashboard diretamente. Dashboard vem primeiro somente quando concedida à empresa atual; módulos autorizados seguem abaixo, com selo Atual no aberto. O botão separado MÓDULOS foi removido. Nome Navegar permanece visível em telas menores. Escolher destino revalida acesso e dispositivo, preservando confirmação de descarte e bloqueio de gravações. Não altera runtimes nativos ou AvantaVendas independente.
PROTEÇÕES DA NAVEGAÇÃO: somente selecionar confirma novamente os acessos; abrir não consulta. Não libera módulo negado ou Dashboard sem concessão. Custos confirma descarte de edição; aguarde gravações e sincronização de Projetos. Em Vendas, conclua ou cancele o editor de novo pedido antes de navegar. Falha permite tentar a validação novamente. Não existe aviso de empresa/perfil no rodapé do menu.
Marketplaces 3.2.0.208: expandir produto → Cadastro do produto → Usar ficha do catálogo. No card compacto, escolher Padrão do catálogo para aceitar fotos/capa prontas ou Personalizar fotos para remover, adicionar e clicar na foto que será a capa. Importar é a única confirmação e salva a ficha, fotos selecionadas e capa; Cancelar não envia. Mantém preço, estoque, SKU, EAN e condições comerciais. Resultado em Contas conectadas; catálogo oficial protegido. Uploads preparados não alteram o anúncio antes de Importar. Se a resposta for incerta, conferir e recarregar antes de outra tentativa.
Marketplaces 3.2.0.207: catálogo completa lacunas automaticamente, preservando preenchidos e capa. Para adotar a ficha completa: expandir produto → Cadastro do produto → Usar ficha do catálogo → conferir a prévia compacta → Salvar e enviar → Atualizar. Só essa confirmação permite substituir nome, descrição disponível, capa, fotos e dados técnicos; mantém dados sem equivalente e preço, estoque, SKU, EAN, condição, garantia, frete e decisões comerciais. A ficha oficial do ML não é editada, e anúncios próprios respeitam suas permissões. Resultado e restrições aparecem em Contas conectadas; envio incerto exige conferência e não é repetido. Prévia antiga é recusada se cadastro/ficha mudar. EAN deve ser válido e corresponder ao GTIN detalhado ou à prova retornada pelo ML da busca exata por identificador único; variante divergente ou busca textual não autoriza preenchimento.
Revisão 3.2.0.145: Carregar link do anúncio usa consulta própria, sem atualizar listas, retratos ou saldo. Exibe Carregando link e libera a ação após sucesso, erro ou limite de espera, sem marcar uma leitura falha como alteração incerta. Recolher a ficha cancela somente a leitura. O foco é único por página: outra ficha recolhe a anterior apenas quando não houver gravação em andamento; limpeza atrasada não remove o bloqueio da ficha atual. Atualizar listas não reabre uma pendência já consumida. A consulta não altera anúncios reais nem estoque; Conferir situação e ações confirmadas mantêm seus fluxos próprios. Sem impacto operacional no financeiro nativo/AvantaVendas.
Revisão 3.2.0.143: Novo anúncio valida automaticamente as novas contas selecionadas e as alterações do formulário, após pausa curta na digitação. Leituras limitadas a duas contas por vez; trocar rascunho/seleção cancela respostas antigas. Frete é estimado separadamente por conta, sem repetir consulta por renderização. Pendências exibem motivo e Conferir campo leva ao controle do anúncio naquela conta, nunca ao EAN da pesquisa. Publicar exige confirmação do produto, validação atual e frete revisado; nada é publicado automaticamente. Revalidar contas permite tentar novamente após falha sem recarregar a página, preservando os dados por destino. Anúncios existentes e envios incertos permanecem protegidos. Sem impacto operacional adicional no financeiro nativo e AvantaVendas.
Revisão 3.2.0.142: Qualidade do anúncio aparece antes de Cadastro do produto. Consultar objetivos de todos lê a pontuação real de cada anúncio, sem média inventada. Editar informações (título/nome base, descrição e tipo), fotos e ficha técnica usa editor único dos anúncios vinculados elegíveis, sujeito às permissões de todos. Preço permanece individual; EAN/identidade e estoque são preservados. Revisar e salvar exige confirmação dos destinos e validação de todas as contas antes do envio. Cada destino tem resultado confirmado, recusado ou não enviado; falha parcial não é sucesso geral e nunca dispara reenvio automático. Recarregue e confira antes de tentar novamente. Conteúdo controlado pela plataforma, alcance desconhecido ou plataforma sem suporte homologado bloqueia a edição conjunta sem omitir contas. Não publica produto novo nem promete editar garantia/frete ou outros campos sem editor homologado. Local, não publicado.
Revisão 3.2.0.141: Preparar anúncio é verde e recolhe a ficha antes de abrir Novo anúncio, liberando inert/rolagem. Atalhos flutuantes Vendas/Anunciados/Estoque/Pesquisar produtos continuam translúcidos acima dos cards e recolhem antes de executar; descartam rascunhos não salvos, nunca interrompem gravações. Confirmação e carregamento bloqueante impedem navegação concorrente. Novo produto, Importar anúncios existentes, Recuperar fotos e Carregar estoque dos anúncios ficam junto de Atualizar no cabeçalho de Produtos cadastrados, somente expandido. Removido apenas o texto de ajuda da busca, que segue local/automática. Sem novas regras de publicação ou saldo nem impacto operacional no financeiro nativo/AvantaVendas. Local, não publicado.
Revisão 3.2.0.272: No cabeçalho de Anunciados, compare o valor anunciado ou a faixa por contas com Mínimo, Médio e Ideal. São referências configuradas, não alteração automática de preço. Sem referência/configuração, valores indisponíveis. Situação abaixo da barra Qualidade do anúncio. Edição por conta em Ver anúncios > Editar > Preço de venda > Salvar alterações.
Revisão 3.2.0.271: Revisar anúncio permite rolar todos os campos até as ações finais, com o cabeçalho acessível.
Revisão 3.2.0.149: Qualidade real salva aparece nos cards de Anunciados, Estoque e Produtos cadastrados. Menor nota entre contas, aviso abaixo de 70 e filtros Menor qualidade/Abaixo de 70/Sem avaliação. Atualização diária em lotes no servidor, sem consultar ML/IA ao abrir. Sem avaliação não é zero; falha conserva última nota e informa atualização pendente. Na ficha, Qualidade do anúncio antecede Cadastro do produto. Completar com IA, à esquerda do medidor, usa somente GPT-5.4 mini mediante clique, sem pesquisas extras: evidências existentes de ficha/descrição e todas as fotos disponíveis nos anúncios vinculados. Campos não comprovados ficam pendentes. Revisar fontes, selecionar sugestões e confirmar antes de aplicar dados comuns a todos os vínculos elegíveis, preservando preços por conta, estoque e identidade. Limite US$ 5/mês/empresa; reserva máxima US$ 0,10 em consumo incerto; análise idêntica reaproveitada por 24h. Edição manual continua disponível. Falha parcial exige conferir resultados antes de refazer análise. A nota depende de recálculo do ML; não garantir aumento, meta cumprida nem posição nas buscas. Objetivos sem API/permissão continuam com restrição e link oficial. Sem novos passos no financeiro nativo/AvantaVendas.
Revisão 3.2.0.124: preparação do AvantaVendas mantém círculo, título, etapa real e progresso no padrão visual da Gestão, com logo ampliado. O botão Cancelar e voltar ao login foi retirado somente desse card. Fechamento do provedor, retorno, erro e recuperação existentes permanecem; sem alterar sessão, autenticação, backend ou Gestão.
Revisão 3.2.0.123: gestor pode marcar Excluir produtos no cadastro do usuário do AvantaPreços; desmarcado por padrão e independente do estoque/vendas. Nos detalhes, autorizados usam Excluir produto e Confirmar exclusão. Todas as contas são conferidas; anúncios ativos/pausados exigem encerramento por usuário autorizado, sem exclusão automática. Vendas e histórico permanecem. Não soma estoques de duplicados nem decide qual cadastro apagar. Sem impacto operacional na Gestão Mobile/AvantaVendas. Interface e migração da permissão locais, não publicadas.

Revisão 3.2.0.122: Marketplaces reutiliza o EAN ativo da empresa ao registrar produto para publicação, preservando referência e saldo. Com EAN duplicado legado, abrir o cadastro correto; nunca somar saldos nem escolher preço automaticamente. Proteção geral de EAN depende da migração desta versão. Sem impacto operacional na Gestão Mobile/AvantaVendas. Local, não publicado.

Revisão 3.2.0.121: Marketplaces tem atalhos flutuantes Vendas, Anunciados e Estoque à esquerda, e pesquisa à direita. Abrem e alinham o card sem trocar filtros nem atualizar plataformas. Tamanho compacto igual para todos; no celular estreito aparecem ícones com nomes acessíveis. Durante foco exclusivo de produto, recolha antes de navegar. Sem impacto operacional na Gestão Mobile/AvantaVendas; ainda não publicado.
Revisão 3.2.0.120: Em Anunciados, Ver no estoque fica ao lado de Ver anúncios. Abre o card Estoques com o produto vinculado destacado e recolhido; use Expandir para editar ou Voltar à lista para todos os itens. É navegação local por ID/empresa, não pesquisa por EAN/nome. Sem vínculo, o botão fica inativo e não cria cadastro. Aplicativos nativos sem impacto operacional.
Revisão 3.2.0.119: Em Produtos cadastrados/Estoques, Expandir/Recolher textual aparece em pílula. Expandir concentra a interação na ficha e bloqueia rolagem externa; detalhes continuam roláveis com cabeçalho visível. Recolher descarta apenas rascunhos não salvos e libera a página; envios em andamento continuam protegidos. Somente setas e aplicativos nativos sem alteração.
Revisão 3.2.0.118: Cancelar anúncio no topo e rodapé fica inativo quando a ficha está vazia; digitar EAN/nome ou carregar uma preparação habilita a ação. Limpar a ficha volta a desativá-lo. Conta selecionada sozinha não é rascunho. Sem impacto nos aplicativos nativos; ajuste local não publicado.
Revisão 3.2.0.117: Cancelar anúncio está disponível no topo, ao lado de Pesquisar, e no rodapé do novo anúncio; ambos limpam a preparação, sem enviar produto. Durante preparação ou envio ficam indisponíveis. Publicação do sistema autorizada, incluindo agrupamento e preenchimento pela origem; não afirmar publicado antes da confirmação.
Revisão 3.2.0.116: Anunciados reúne os anúncios vinculados ao mesmo cadastro em um produto, com quantidade de contas/anúncios, situações e faixa de preços. Ver anúncios abre a lista por conta, com Editar e Abrir para cada anúncio. O saldo Online é compartilhado e aparece uma única vez, nunca somado entre contas. Anúncios sem vínculo local permanecem separados; paginação mantém grupos completos. Agrupar não altera anúncios nem estoque. Implementação local, ainda não publicada.
Revisão 3.2.0.114: Marketplaces: preparação com seleção de contas ao final, contas já anunciadas marcadas e bloqueadas, validação e resultado por conta, repetição sem duplicar envios confirmados e confirmação separada para atualizar dados comerciais existentes. EAN e saldo Online comuns ao cadastro; envio prioritário de alterações de estoque com fila durável, confirmação remota e preservação das pausas manuais. Magalu mantém o processamento assíncrono e exige revisão dos campos de sua categoria. Nenhum produto real publicado durante os testes. Gestão Mobile e AvantaVendas sem impacto operacional. Preparar anúncio exige ao menos uma conta conectada, não a escolha antecipada dela. No final escolha novas contas e valide cada uma. Contas já anunciadas ficam marcadas e não podem ser desmarcadas. Também atualizar existentes exige confirmação explícita; caso contrário preserva-os. Falhas são individuais e contas concluídas não são reenviadas. Envios sem confirmação permanecem pendentes, nunca considerados publicados. A fila durável tenta sincronizar saldo; indisponibilidade externa pode atrasar confirmação, portanto não prometer atomicidade ou ausência de vendas simultâneas entre plataformas. Produção 3.2.0.113 confirmada; nova entrega só está publicada após READY e promoção.
Revisão local 3.2.0.112: Novo anúncio ML apresenta ações à direita: Cancelar anúncio (vermelho), Revalidar dados (azul), Publicar (verde). Hover destaca e clique afunda; funções, bloqueios e confirmação permanecem. Cancelar afeta só o rascunho, nunca anúncios publicados. Sem impacto nos apps e não publicado.
Revisão 3.4.0.166: Em Anúncios Marketplace → Produtos cadastrados, expanda o produto e use **Preparar outra oferta** na seção Publicação. Se houver mais de uma conta já anunciada, escolha a conta antes de preparar. Altere as condições comerciais da oferta. Se o sistema apontar uma oferta idêntica, use o link do aviso para abrir o anúncio existente. Em Preparar outra oferta, Conferir oferta verifica a duplicação sem enviar.

Revisão local 3.2.0.111: Contas conectadas e Anunciados compartilham a leitura em andamento por perfil, sem cache permanente de permissões. Prazo de 30 segundos inclui obtenção da sessão; timeout libera recuperação por Atualizar contas e preserva contas anteriores. Não significa desconexão e não exige reautorizar o marketplace; sucesso limpa erro, troca de perfil ignora retorno antigo. Sem mudança de OAuth/banco/apps; não publicado.
Revisão local 3.2.0.110: Novo anúncio ML omite avisos repetitivos de preparo e ajuda fixa do EAN preenchido. Validar EAN só aparece se o EAN local for alterado ou apresentar erro; não pesquisa outro produto. Cancelar anúncio substitui Limpar preparação e descarta apenas o rascunho; não encerra anúncios publicados nem altera cadastro/estoque. Validações, erros específicos e confirmação de envio preservados. Sem impacto operacional nos apps; não publicado.
Revisão 3.2.0.109: Produtos cadastrados consulta só total no servidor, sem baixar fichas ao abrir o módulo. Expanda para carregar a página de produtos; contagem não bloqueia uso. Preparar anúncio alinha Novo anúncio abaixo da navegação antes/depois do preparo, sem refresh global. Gestão mantém iframe/contexto do mesmo módulo/perfil após revalidar acesso; revogação e troca continuam efetivas. Entrega autorizada inclui prévia com foto e campos alinhados, sem alterar confirmação/estoque. Não declarar no ar antes de READY/domínios. Sem impacto operacional nos aplicativos nativos.
Revisão local 3.2.0.108: Preparar anúncio Web (ML/Magalu) mantém campos à esquerda e Prévia do anúncio com foto, título, preço, saldo e condições à direita. A edição atualiza a prévia; descrição e características/ficha técnica são expansíveis. Sem foto usa fallback. É rascunho visual, não anúncio publicado nem aparência exata do marketplace. Topo/datas/marcas, validações e confirmação preservados. Ponto local 3.2.0.107 disponível; sem impacto operacional nos apps ou publicação do sistema.
Revisão local 3.2.0.107: laboratório de Preparar anúncio só no desenvolvimento, em /marketplaces/simulacao-preparo. Produto/conta fictícios, formulário e resumo flutuante reais; preparo/frete/publicação simulados em memória, sem ML ou banco. Sucesso, recusa de campo e resposta incerta; Simular publicação exige validação/confirmar produto. Reiniciar/trocar cenário descarta edições. Não valida OAuth/API real e não está disponível em produção. Sem impacto operacional nos apps e sem publicação do sistema.
Revisão local 3.2.0.106: Resumo da preparação acompanha o scroll à direita, centralizado abaixo do topo e marketplaces. Conteúdo maior aceita rolagem própria e teclado; em largura reduzida/zoom volta ao fluxo normal. Não altera dados/validações/confirmação nem cria acesso mobile. Não publicado.
Revisão local 3.2.0.105: Preparar anúncio no Web (Mercado Livre e Magalu) mantém campos, pendências e ações à esquerda e Resumo da preparação à direita. Resumo acompanha o rascunho, não confirma novo saldo nem sucesso externo. Preparar não altera cadastro/estoque; Publicar/Enviar anúncio continuam exigindo revisão e confirmação. Topo, datas e botões dos marketplaces preservados. Sem pesquisa nova de categoria; não publicado nesta etapa.
Revisão local3.2.0.42: consultar EAN digitado ou pelo leitor abre diretamente detalhes e preços quando o produto é identificado, local ou externo. Busca por descrição segue listando resultados para seleção; EAN ambíguo/ausente não abre produto por suposição. Cancelar e proteção contra resposta antiga mantidos. Sem migração ou publicação; sem impacto operacional na Gestão nativa e AvantaVendas.
Publicação3.2.0.41 autorizada: migração20261021040000 aplicada com preservação verificada de102produtos,129saldos e registros de10tabelas. Ficha web completa apenas ausências com fontes e EAN válido; Atualizar preço recupera dados faltantes de produto existente. Sem pesquisa em massa ou alteração de estoque/anúncios. Envio à Vercel em preparação; build iniciado não significa no ar. Notas locais anteriores de migração não aplicada são históricas. Gestão nativa e AvantaVendas sem impacto operacional.
Revisão3.2.0.41: pesquisa web no AvantaPreços completa EAN válido, descrição, foto e características quando encontrados para o produto exato com fonte consultada. Características/fontes nos detalhes; cadastro preserva campos manuais/saldo/anúncios e Atualizar preço completa produto existente. Dado ausente/ambíguo continua vazio. Migração preparada, não aplicada; não publicado. Sem impacto operacional na Gestão nativa e AvantaVendas.
Revisão3.2.0.40: AvantaPreços mantém EAN, descrição, internet e resultados no início; selecionar um produto abre detalhes com Voltar/Nova pesquisa. Cancelar também encerra busca local e abertura de produto, respostas antigas são ignoradas. Consultas auxiliares têm limite; salvar preço não aguarda histórico. Erro de gravação pede conferir valor antes de repetir. Cancelar não desfaz gravação já recebida. Sem impacto operacional na Gestão nativa e AvantaVendas; sem migração.
Revisão local3.2.0.39: AvantaPreços tem × para limpar EAN digitado/lido e descrição quando preenchidos. Não consulta automaticamente nem altera cadastro. Sem impacto no Web de gestão/Gestão nativa/AvantaVendas; não publicado.
Revisão local3.2.0.38: AvantaPreços tem Cancelar durante pesquisa na internet/atualização de preço. Libera app e interrompe acompanhamento, sem reverter dados já gravados ou garantir cancelamento externo. Não afeta gestão de anúncios Web/Gestão nativa/AvantaVendas; não publicado.
Revisão local3.2.0.37: estoque/operação lado a lado, quantidade junto ao saldo atual do depósito escolhido, notas e ações separados. Refinamento visual; regras de notas/post, revisão e permissões mantidas. Sem impacto operacional na Gestão nativa/AvantaVendas. Não publicado, migração não aplicada.
Revisão local3.2.0.36: estoque tem seletores, quantidade, observações internas de até160caracteres e ações separados. Notas são do produto/perfil, fora da descrição e publicação online. Editar estoque autoriza gravar; concorrência pede atualizar, repetição não duplica saldo. Criar post copia para Detalhes, revisar/remover antes da imagem; editar o post não altera cadastro. Migração ainda não aplicada, não publicado.
Revisão local3.2.0.35: AvantaPreços não solicita escolha de conta; aviso somente Conectado/Desconectado, sem provedor ou quantidade. Conexões gerenciadas no Web, pesquisa usa resolução interna. Etiquetas buscam vendas de todas as contas do perfil. Erros reais continuam informados. Sem migração/publicação desta revisão; leitor3.2.0.34 já publicado.
Revisão local 3.2.0.34: Ler etiqueta procura primeiro nas vendas Mercado Livre registradas no perfil, todas as contas/períodos, pelo ID do envio, sem depender de OAuth ativo nem da conta selecionada. Foto/EAN da mesma conta; sem aproximação por nome ou acesso a outros perfis. Só na ausência de venda local tenta as contas conectadas. Banco indisponível não é ausência. Sem preço/escritas; não publicado. Gestão nativa/AvantaVendas sem impacto operacional.
Revisão local 3.2.0.33: no AvantaPreços, Ler etiqueta à esquerda e Ler EAN à direita, também na ordem de teclado e na prévia local. Mantém comportamento, modal e acesso. Não publicado; sem impacto operacional na Gestão nativa e AvantaVendas.
Revisão local 3.2.0.32: Ler etiqueta no AvantaPreços também mostra Código da etiqueta (ID do envio lido) e EAN de cada produto, sem preço nem bipagem de conferência. EAN validado da ficha/variação correta; ausente mostra Não informado, sem presumir SKU ou EAN do pai. Somente Fechar; sem alteração de estoque/venda. Prévia fictícia local, não publicado; configuração OAuth real ainda pendente. Sem impacto operacional na Gestão nativa/AvantaVendas.
Revisão local3.2.0.31: no AvantaPreços, Ler etiqueta fica junto a Ler EAN. QR Mercado Livre → consulta autorizada → foto e descrição dos produtos em modal com somente Fechar. Sem preço, bipagem de conferência EAN, cadastro, histórico de preços, movimentação ou despacho. Prévia fictícia em validacao-etiqueta; teste real local exige configuração OAuth segura. Não publicado. Sem impacto operacional na Gestão nativa e no AvantaVendas.
Revisão 3.2.0.28: ML e Magalu compartilham Anunciados, editor e Conferir saldos por conta. Pedido Magalu novo aprovado baixa Online uma vez por SKU; histórico anterior à ativação não é rebaixado. Saldo zero e pausa precisam de releitura; 202 significa processamento, não conclusão. Pausa manual preservada e cancelamento sem reposição física presumida. Consulta periódica, não instantânea; etiquetas pelo portal, taxas indisponíveis, Full/Multi-Origem protegidos. Sem financeiro/AvantaVendas. A3.2.0.27 está publicada; notas locais .27 abaixo são históricas.
Histórico: Revisão local 3.2.0.27: produto → Publicação → Estoque dos anúncios → Conferir saldos/Resolver. O mesmo modal abre pelo aviso junto ao Online ou nas pendências. Escolher Online → anúncios ou UMA origem → Online; não somar contas, não alterar Saldão. Conferir físico e confirmar, com confirmação adicional para zero/pausa. Fila não significa concluído; conferir os retornos. Pausa manual não é reativada. Mercado Livre elegível; Magalu não incluído. Migração testada localmente, não aplicada em produção; não publicado.
Revisão local 3.2.0.26: Venda/Registrar venda habilita somente com permissão e saldo positivo em algum estoque disponível. Abre origem com saldo e preserva tentativas guardadas. ML baixa pedido vinculado do Online uma vez, atualiza anúncios elegíveis via fila; não é instantâneo nem garantia contra vendas simultâneas. Magalu só importa vendas/avisos: não há baixa/sincronização automática de estoque nesse conector. Cancelamento não repõe automaticamente. Local, não publicado; AvantaVendas sem impacto operacional.
Revisão local 3.2.0.25: Criar post no AvantaPreços oferece Detalhes em todas as condições; até 160 caracteres, opcionais em Novo/Usado, obrigatórios para explicar Com avaria. Trocar condição preserva observações. Imagem com De maior/tachado, Por à direita, pílulas e detalhes ampliados. Sem mudar cadastro, estoque ou venda. Ainda não publicado.
Revisão local 3.2.0.24: no AvantaPreços, saldo de cada estoque é quantidade ou 0 un., mesmo sem confirmação; total soma quantidades, erro continua indisponível. SVG de Atualizar saldos simplificado. Foto anterior difere dos bundles públicos .23; após publicação, fechar/reabrir PWA conectado, sem apagar dados/reinstalar. Não força recarga nem altera saldo. Ainda não publicado.
Revisão local 3.2.0.23 prevalece sobre .22: Preparar anúncio sem saldo ONLINE mostra “sem estoque disponível” ao lado do botão e não abre Novo anúncio. Corrigir saldo online permite continuar. Saldo offline não libera. Com saldo, mantém cadastro incompleto/editável no preparo. Sem impacto operacional nos demais ambientes; não publicado.
Revisão local 3.2.0.22: em Estoques ou Produtos cadastrados, expandir produto → Publicação → conta autorizada → Preparar anúncio. Novo anúncio recebe dados locais mesmo com cadastro mínimo/sem saldo. Complete os campos destacados e confirme categoria/opções da conta; só publica após dados válidos, saldo online suficiente e autorização. O preparo não muda o cadastro nem o estoque. Magalu mostra ficha antes da categoria. Ainda não publicado; demais ambientes sem impacto operacional.
Atualização 3.2.0.21 autorizada: arte do WhatsApp aprovada e configurada especificamente para o link AvantaPreços, sem trocar ícone PWA. Botão de instalação abaixo do login. Build enviado não é confirmação de publicação; cache do WhatsApp pode conservar imagem antiga. Notas de aprovação pendente abaixo foram superadas.
Revisão local 3.2.0.21: botão Instalar AvantaPreços abaixo do login. Android compatível abre prompt; iPhone e navegadores sem prompt mostram instruções Safari/menu. Não exigir login para instalar, não declarar instalado após simples aceite, não alterar credenciais/permissões. Arte do link em aprovação; ainda não aplicada/publicada. Revisão .20 já publicada sem alterações no AvantaVendas.
Revisão local 3.2.0.20: saldo vazio é exibido como 0 no Web/AvantaPreços; total soma as quantidades existentes, falha permanece indisponível e não gera zeragem automática de anúncio. Ajustar estoque informa saldo real. Criar post preenche De pela média pesquisada/referência atual e aceita edição; não é o Médio de venda. Ícone Atualizar corrigido. Sem publicação; esta orientação substitui as notas antigas de A confirmar e De vazio.
Revisão local 3.2.0.18: post do AvantaPreços usa a cor primária do perfil e De/Por. De é o preço anterior real informado e aparece tachado; Por é o preço de venda escolhido e tem destaque. Exige De maior que Por; não usa a referência de mercado automaticamente como preço anterior. Mesmas permissões/compartilhamento, sem cadastro/estoque/financeiro; não publicado.
Revisão local 3.2.0.17, PWA AvantaPreços: Criar post ao lado de Atualizar preço abre foto/produto existentes, descrição editável para o post, voltagem/condição explícitas e preço sugerido ou manual. Com avaria exige descrever. Gerar post mostra imagem pronta; Editar post/Baixar imagem e Compartilhar post abaixo. Menu nativo quando aceita PNG; sem suporte baixa arquivo. Cancelar não informa sucesso. Sem foto ou se origem impedir exportar, corrigir foto e tentar novamente; sem arte vazia. Não altera cadastro/estoque/vendas nem publica anúncio. Sem impacto operacional na Gestão Web/AvantaVendas; não publicado.
Revisão local 3.2.0.16: formulário de venda/saída separa origem/data e quantidade/valor. Seletor exibe só nome do estoque; Saldo disponível fica fora e acompanha a seleção. Desconhecido continua A confirmar. Mesmas permissões, sugestões, confirmação e baixa; não publicado.
Revisão local 3.2.0.15: card Vendas inicia em Online para pedidos importados; Saldão mostra vendas registradas manualmente, com identificação/filtro do estoque de origem. Período, contagens e total confirmado seguem a origem; trocar origem limpa conta/canal/situação. Venda manual no estoque Online continua manual, não pedido importado. No PWA, o terceiro botão Venda abre o mesmo registro já existente com produto selecionado, estoque, quantidade, valor/data e confirmação. Reutiliza baixa/histórico e permissão Registrar vendas; cancelamento não presume devolução física. Sem nova migração, publicação ou integração financeira.
Revisão local 3.2.0.14, AvantaPreços PWA: Saldo do produto mostra total/pílulas por estoque sem repetir o selecionado. Zero confirmado é Sem saldo; desconhecido continua A confirmar e total parcial indica unidades confirmadas. Ajustar estoque define saldo final; Adicionar saldo registra entrada no estoque escolhido. Voltar retorna ao início; Nova pesquisa abre diretamente o leitor EAN (digitação alternativa se a câmera falhar), preservando lote ativo. Permissões individuais e apresentação do estoque Web preservadas. Não publicado.
Revisão 3.2.0.45: Web Marketplaces tem contagem leve de Estoques e Anunciados, independente da ficha/lista completa. Total confirmado permanece durante atualização; primeira leitura aguarda consulta real, sem inventar zero. Abrir/recolher card, voltar à aba e ordenar/paginar não recontam; abertura, Atualizar, filtros/estoque/conta e alterações de dados recalculam. Vendas abre registros salvos sem aguardar rede dos marketplaces; Atualizar mantém sincronização. Sem migração/publicação e sem impacto operacional na Gestão nativa/AvantaPreços/AvantaVendas.
Revisão 3.2.0.46: removido Registrar cálculo manual da entrada do AvantaPreços. Produto não localizado mantém a pesquisa e aviso para revisar EAN/descrição ou buscar na internet, sem criar referência vazia ou abrir outro formulário. Produto localizado conserva Ajustar preço médio e Atualizar cálculos nos detalhes. Histórico existente e lotes preservados; consulta não localizada não inventa produto nem preço. Sem migração/publicação e sem impacto operacional na Gestão Web/nativa e AvantaVendas.
Revisão 3.2.0.62: em Estoques Web, Produto da pendência e Voltar à lista ficam agrupados à direita na mesma linha dos seletores de estoque, com fundo discreto. Voltar restaura a lista com filtros atuais e não resolve o aviso nem altera estoque/anúncio. Grupo acomoda larguras menores. Sem impacto operacional na Gestão nativa, AvantaPreços e AvantaVendas; sem publicação ou nova migração.
Revisão 3.2.0.83: mini somente encontra links; preço/disponibilidade são lidos diretamente em Product/Offer da página da loja. Pausado, encerrado, sem estoque, variante divergente, página bloqueada ou sem prova são descartados. Referência anterior permanece quando não há oferta válida, sem declará-la atual. Cache de descoberta 6h relê as origens antes de aceitar preços; cinco candidatos, limites 5/min usuário, 30/h e 100/24h empresa, sem fallback 5.5. Consumo registrado; cancelar não garante estorno, métricas ausentes são desconhecidas. Avaliação conferiu R$ 802,59 na origem e rejeitou casos não verificáveis. Publicação/migração dependem do recibo .83, build não é no ar. Pacote não inclui AvantaVendas av192/av193; sem anúncio/produto publicado nos testes.
Revisão 3.2.0.80: preparação local não publicada por falha de qualidade, substituída pela conferência independente da origem na .83.
Revisão 3.2.0.79: Anunciados, Estoques e Produtos cadastrados mostram a mesma tarja de situação; Vendas não recebe tarja. Produto local com qualquer anúncio ativo mantém Anunciado independentemente do saldo/filtro de conta. Pausado, Em análise e Desativado conforme vínculos; excluído ou somente local sem tarja. Entrega inclui pendências .77–.78; Gestão nativa/AvantaVendas sem impacto novo. Não publicar produtos durante os testes.
Revisão 3.2.0.78: Estoques/Produtos cadastrados Web salvam edição local e perguntam Atualizar os anúncios também? quando há vínculos aplicáveis. Somente cadastro não altera marketplace. Revisar anúncios permite escolher cada conta/anúncio, sem usar filtro da lista, e revisar Dados ou Preço de venda antes de Salvar alterações. Referência só é sugerida como preço de venda se usuário marcar explicitamente; nunca enviar automaticamente preço de referência, estoque, fotos, EAN ou categoria. Campos bloqueados pela plataforma permanecem bloqueados. Confirmação do marketplace é diferente de envio pendente; não repetir automaticamente após falha. Cadastro local fica salvo mesmo se alteração remota falhar. Vínculos oferecem Abrir anúncio; Carregar link consulta URL HTTPS validada quando indisponível. Apenas gestão pode enviar alterações. Sem anúncio real alterado/publicado e sem migração nova.

Revisão 3.2.0.77: Excluir produto no Web/AvantaPreços usa uma confirmação sem checkbox nem painel intermediário quando não há anúncios. Saldo a confirmar não impede, nem exige ajuste ou saída; após confirmar, exclui cadastro, saldos e consultas associados somente ao produto escolhido. Vendas e movimentações históricas conservadas fora do cadastro. Com anúncios em qualquer conta, encerrar/excluir explicitamente antes; pausa não basta. Falha remota não autoriza apagar. Exige gestão do módulo; permissão dedicada de estoque não concede exclusão. Busca ignora acentos/ç/caixa, exemplo maquina encontra Máquina. Migrações preparadas e testadas em isolamento, não aplicadas/publicadas. Sem exclusão ou publicação de produto real e sem impacto operacional na Gestão nativa/AvantaVendas.

Revisão 3.2.0.76: fluxo anterior de conferência/arquivamento, substituído na 3.2.0.77 pela exclusão simples. Migração .76 foi aplicada com autorização; esta revisão histórica não deve orientar o fluxo novo.

Revisão 3.2.0.75: publicação confirmada no ML/Magalu encerra o produto/preparação, mantém aviso de sucesso, libera controles, atualiza listas e volta ao topo sem recarregar a página. Aceite inicial/análise do Magalu não é publicação concluída. Erro, resultado parcial ou resposta incerta preserva os campos e a proteção contra duplicação para conferência. Não reabrir preparação Magalu já publicada por consulta ao histórico. Correção local não publicada; nenhum produto nos testes, sem migração ou impacto operacional na Gestão nativa/AvantaVendas.

Revisão 3.2.0.74: recusa EAN/GTIN em Novo anúncio ML foca EAN do produto no anúncio, nunca EAN da pesquisa. Campo permanece visível após validação e apresenta destaque/mensagem de erro. Para produto sem EAN, conferir motivo de ausência quando disponibilizado pela categoria, sem código fictício ou dispensa presumida. Ficha externa conserva código da origem; corrigir a origem e revalidar. Correção local não publicada, nenhum produto ou migração; sem impacto operacional na Gestão nativa/AvantaVendas.

Revisão 3.2.0.73: Novo anúncio ML mantém dados após erro e permite conferir pendências pelo botão Publicar sem recarregar. Confirmação desmarcada e frete sem revisão têm orientação visível; o clique só envia se tudo estiver válido. Revalidar dados recarrega a ficha de origem sem apagar preço ou descrição digitados. Recusa explícita de validação renova a tentativa; timeout/resposta incerta/resultado parcial preservam a chave e pedem conferir Anunciados/ML para evitar duplicação. Espera limitada libera indicadores sem reenviar automaticamente. Correção local, não publicada; nenhum produto novo, sem migração ou impacto operacional na Gestão nativa/AvantaVendas.

Revisão 3.2.0.72: Novo anúncio ML consulta frete grátis e custo estimado do vendedor por unidade antes de publicar. Obrigatório fica marcado/bloqueado; opcional permite escolha. Custo indisponível não é zero: exige ciência; regras desconhecidas exigem nova consulta. Embalagem cadastrada/manual ou padrão de categoria tem origem identificada; medidas da simulação não substituem características do anúncio. Alterar conta/preço/produto/logística invalida a conferência e assinatura expira em dez minutos. Estimativa não cria anúncio nem altera estoque. Nenhum produto publicado nesta entrega; sem migração e sem impacto operacional na Gestão nativa/AvantaVendas.

Revisão 3.2.0.71: publicação ML distingue advertências não bloqueantes de erros no pré-validador. Só POST /items/validate com HTTP400/validation_error e lista completa exclusivamente warning válida não bloqueia a criação; criação/edição recusadas nunca são sucesso. ID e vendedor confirmados continuam obrigatórios; resposta incerta exige conferir lista antes de repetir. Campos internos read_only/inferred são omitidos do envio sem apagar cadastro. Categoria sugerida automaticamente deve ser revisada pelo tipo real do produto. Publicação/reteste autorizados; sem impacto operacional no AvantaVendas ou Gestão nativa.

Revisão 3.2.0.70: Novo anúncio explica recusas em português e indica os campos identificados, preservando preenchimento. Garantia exige quantidade e unidade (ex.: 3 meses; dias, meses ou anos); nunca presumir unidade para um número sozinho. Detalhes técnicos guarda resposta original sanitizada, recolhida. Exigência desconhecida pede suporte, sem inventar causa. Falha de rede durante operação não confirma resultado: conferir lista antes de repetir. Correção local, não publicada; sem impacto operacional no AvantaVendas ou Gestão nativa.

Revisão 3.2.0.69: ajuste visual no Web Marketplaces: rodapé oficial no fim da página, sem reserva vazia após ele. Pesquisar produtos permanece flutuante e sobe sobre o conteúdo quando rodapé entra na tela, sem cobrir links legais. Sem impacto operacional na Gestão nativa, AvantaPreços, AvantaVendas, estoque ou anúncios; publicação autorizada somente do sistema, build em andamento não significa no ar.
Revisão 3.2.0.68: publicação ML no Web confirma o modelo atual da conta de destino via API de usuários; User Products usa family_name, legado usa title, sem pedir campo técnico ao usuário. Cópia entre contas não herda modelo da origem. Falha de identidade/tags/consulta interrompe antes de enviar anúncio; tentar novamente sem alterar cadastro por suposição. Não há tentativa automática de publicar com outro formato. Testes somente simulados, sem publicação de produto real; sem impacto operacional na Gestão nativa, AvantaPreços e AvantaVendas, sem migração.
Revisão 3.2.0.67: no Novo anúncio Web, uma recusa ML mostra motivo/código informado e identifica o campo quando possível. Conferir campo leva ao controle ou características, preservando preenchimento; título/característica herdados são corrigidos no cadastro de origem antes de preparar novamente. Quando a plataforma não indicar campo/motivo, informar a limitação, sem presumir dado faltante. Não repetir publicação automaticamente, não alterar chave após resposta incerta e não declarar anúncio criado por validação. Sem impacto operacional na Gestão nativa, AvantaPreços e AvantaVendas; testes simulados, sem publicação ou migração.
Revisão 3.2.0.66: Gestão Web encerra Preparando acesso se a validação da sessão falhar ou exceder 15 segundos e oferece Tentar novamente. O tratamento não dispara logout nem limpa armazenamento; nova tentativa recarrega a mesma URL. Não orientar apagar dados/reinstalar por falha transitória. Conteúdo protegido só abre com identidade remota confirmada e autorizações normais; resposta tardia não prossegue após timeout. Sem impacto operacional na Gestão nativa e AvantaVendas; Marketplaces 3.2.0.65, rodapé e consignado av191 preservados.
Revisão 3.2.0.65: Marketplaces reconfere periodicamente os anúncios cadastrados, inclusive excluídos fora da busca. Falha/404 não comprova exclusão: mantém último estado e sinaliza conferência parcial até ciclo completo. Lista reflete a situação confirmada, sem substituir edição aberta. O rodapé institucional do módulo mostra sua própria versão; não deduzir versão do iframe pela Gestão. Migração de progresso não altera saldos/vendas nem pausa anúncios em massa. Sem impacto operacional na Gestão nativa e AvantaVendas; correção consignado av191 preservada.
Revisão 3.2.0.61: cadastro local único prevalece diante de divergências do anúncio, sem sobrescrever dados/saldo ou criar duplicado; apenas a conferência física Online fica pendente. Vários candidatos exigem escolher cadastro existente nos avisos Web e depois confirmar quantidade no produto; escolher não confirma estoque. Avisos permanecem até confirmação física. Ações de anúncio fixam empresa/conector/conta/anúncio da confirmação, independentes de ficha expandida/Todas as contas. Sucesso só após confirmação; ações/edições incertas aparecem nos avisos até releitura comprovar estado ou todos os campos. Não reenviar alteração incerta com outra chave. Migração local refinada, não aplicada em produção; nenhum anúncio real alterado, não publicado. Sem impacto operacional na Gestão nativa/AvantaVendas; AvantaPreços conserva pendência física sem novas permissões.
Revisão 3.2.0.60: tarja do produto representa anúncio, não saldo: ativo em qualquer conta considerada mantém Anunciado; sem ativo, Pausado, Em análise ou Desativado; todos excluídos/sem vínculo, sem tarja. Importação de anúncios externos cria ou vincula cadastro no perfil com identidade segura, nunca copia unidades. Nova vinculação exige confirmar quantidade física Online e preserva saldo/cadastro preenchido/outros estoques; Web e AvantaPreços mostram Estoque a confirmar. Workers ML/Magalu aguardam essa conferência antes de enviar saldo/pausa automática. Ajustar estoque confirma; reconsulta do mesmo anúncio não reabre pendência. EAN/SKU conflitante, identidade ambígua ou variações exigem revisão sem duplicar por suposição. Migração preparada e testada localmente, não aplicada em produção; não publicado. Sem impacto operacional na Gestão nativa/AvantaVendas.
Revisão 3.4.0.46: Informe o custo unitário em Novo produto ou Editar cadastro. Com a cotação de Mercado Envios, Novo anúncio mostra o lucro ou prejuízo estimado por conta, descontando as taxas, o frete do vendedor e o custo do produto.

Revisão 3.4.0.45: Em Novo anúncio, os botões Revalidar contas (azul) e Validar no Mercado Livre sem publicar (vermelho) aparecem lado a lado.

Revisão 3.4.0.44: Em Novo anúncio, passe o mouse ou use Tab sobre os botões da preparação para ler a função de cada um. Último resultado reabre o retorno mais recente por conta. Em Pendências, a data do cancelamento vem do Mercado Livre. Detalhes do cancelamento abre o EAN e o código do anúncio.

Revisão 3.4.0.43: As consultas de catálogo do Mercado Livre têm intervalo de 10 segundos. Se houver limite de consultas, aguarde a indicação de tempo em Novo produto.

Revisão 3.4.0.42: Se o EAN não retornar ficha, Novo produto permite buscar pelo nome, modelo e voltagem. Só aproveite candidatos com GTIN confirmado.
Revisão 3.4.0.41: A capa local é usada no cadastro e na divulgação. Anúncios de catálogo enviam somente as fotos oficiais do Mercado Livre.
Revisão 3.4.0.40: A opção Foto de capa fica na galeria da preparação, inclusive em fichas de catálogo. Quando a ficha foi alterada, Publicar grava os dados primeiro. Confira o frete e conclua o envio.
Revisão 3.4.0.39: Publicar no Mercado Livre grava no cadastro as medidas de embalagem validadas. A pré-validação avulsa não altera o cadastro.
Revisão 3.4.0.38: Na pré-validação avulsa do Mercado Livre, consulte os atributos de embalagem enviados em Detalhes técnicos por conta. A verificação local admite rotação na base e mantém os eixos da caixa.

Revisão 3.4.0.35: No cadastro de Anúncios Marketplace Web, informe o peso da embalagem pronta em kg. O Mercado Livre recebe o peso convertido para gramas inteiros.

Revisão 3.4.0.34: Ao reabrir a preparação do mesmo produto e conta no mesmo navegador, a ficha editada e a embalagem compartilhada são recuperadas se o cadastro tem a mesma revisão. Último resultado mantém os motivos por conta. Revisar contas com falha seleciona as recusas para nova conferência.

Revisão 3.4.0.33: A lista de produtos em Estoques carrega ao abrir. Use Atualizar para consultar novamente. Trocar estoque, filtros ou página consulta a seleção solicitada. Vendas segue com sua sincronização própria. Em Novo produto, a leitura do EAN corrige a orientação da embalagem quando a ficha confirma a inversão. O cadastro manual e a preparação de anúncios apontam medidas de embalagem abaixo da ficha para conferência. Na preparação, use Salvar alterações na barra de ações para gravar a ficha local depois de editar. Último resultado reabre a tentativa na preparação, Baixar resultado exporta o diagnóstico e Revisar contas com falha seleciona apenas recusas confirmadas, sem publicar automaticamente.
Revisão 3.4.0.32: no card Vendas, Todos reúne pedidos online e vendas diretas no período. No card Estoques, Todos reúne produtos com saldo ou reserva em qualquer estoque ativo, listando cada cadastro uma vez. Os seletores ficam à direita do título. Ao escolher um estoque, a faixa de ações identifica o estoque selecionado. Online permite renomear. Estoques offline permitem renomear, usar online e arquivar conforme as regras existentes.
Revisão 3.2.0.59: o título Estoques no Web mostra todos os produtos com saldo positivo no estoque selecionado, sem influência dos filtros de conta/publicação/busca. Produtos listados informa separadamente o total filtrado de todas as páginas. Filtrar/paginar/abrir/recolher não recalcula o título; abrir a página, Atualizar, trocar estoque e alterações de dados renovam o total. Falha não significa zero. Sem impacto operacional nos aplicativos nativos/AvantaPreços; sem migração/publicação.
Revisão 3.2.0.58: em Estoques e Produtos cadastrados do Web, clicar no título/seta para expandir posiciona o início do produto logo abaixo do seletor fixo de marketplaces. Aguarda o layout da ficha aberta/anterior recolhida, respeita movimento reduzido e cancela rolagem se recolher ou trocar de item. Atualizações não reposicionam automaticamente. Sem impacto operacional nos aplicativos nativos/fluxo do AvantaPreços. Sem migração/publicação.
Revisão 3.2.0.57: no Web, produto expandido → Publicação → Anúncios vinculados oferece Conferir situação, Pausar, Reativar com saldo Online positivo, Encerrar e Excluir após encerramento, conforme situação e suporte do marketplace. Exige permissão de gestão e confirmação do anúncio/conta. Encerrar finaliza o anúncio; não cancela venda. Não altera Saldão, produto ou histórico. Anunciado (tarja/pílulas/filtro) considera só vínculos ativos/publicados; pausados/encerrados/excluídos continuam no histórico. Só retirar tarja após estado observado, e outro anúncio ativo mantém a identificação. Resposta incerta exige Conferir situação antes de repetir. Magalu aceita pausa/reativação, não encerra/exclui via conector atual. Sem migração/publicação; sem impacto operacional nos aplicativos nativos.
Revisão 3.2.0.56: sincronização Online usa duas colunas no Web e uma no celular. Anúncios vinculados em páginas de três, mas todas as contas continuam validadas e disponíveis como origem quando elegíveis. Escolher direção/origem, Continuar, conferir físico e confirmar zero/pausa quando aplicável. Alterar direção volta sem salvar. Rodapé compacto; rolagem de segurança em telas pequenas/zoom. Sem mudança nas regras de estoque, migração ou publicação. Gestão nativa/AvantaVendas sem impacto operacional.
Revisão 3.2.0.55: nos avisos Web de Marketplaces, Conferir e ajustar abre o produto exato em Estoques Online, o anúncio ou o pedido na conta/plataforma indicada, com detalhes abertos. Não sincroniza nem salva ao clicar; ajuste exige a ação normal do usuário. Voltar à lista encerra a consulta direcionada. Pedido ausente/não importado ou item inacessível mostra erro, não abre outro por suposição. Sem migração/publicação; sem impacto operacional na Gestão nativa, AvantaPreços e AvantaVendas.
Revisão 3.2.0.54: avisos de falta/divergência de estoque ignoram anúncios pausados, inativos, encerrados, excluídos ou cancelados, em Mercado Livre e Magalu. Um vínculo ativo do mesmo produto continua sendo conferido; estado desconhecido não é tratado como desativado. Contador usa avisos aplicáveis, sem recriar alerta pela fila bruta. Vendas já registradas aguardando baixa e falhas de conexão/pausa não confirmada permanecem visíveis. Fila e dados não são alterados; reativar anúncio volta a avaliar saldo. Mesma regra nas indicações Web/AvantaPreços. Sem migração/publicação; sem impacto operacional na Gestão nativa e AvantaVendas.
Revisão 3.2.0.53: Estoques Web agrupa seleção e ações em uma faixa compacta, alinhada à esquerda; Renomear/Usar online/Arquivar ficam junto aos nomes, com divisor e identificação acessível do estoque selecionado. Cores por identidade passam a paleta sóbria de azul/cinza/verde/areia, estável e com contraste verificado; mesma paleta nas etiquetas de vendas diretas Web/AvantaPreços. Seleção mantém marca de confirmação e contorno, Arquivar mantém semântica destrutiva. Sem seletor de cor personalizado, migração ou publicação; dados/permissões preservados e sem impacto operacional na Gestão nativa/AvantaVendas.
Revisão 3.2.0.52: histórico/detalhes de vendas diretas no Web e AvantaPreços separam Situação da venda e Devoluções em seções verticais distintas, cada uma com título, divisor e espaçamento. Motivo do cancelamento permanece na situação da venda; devoluções só aparecem com retorno registrado. Mesmo arranjo em desktop/mobile, sem competir na mesma linha. Sem alteração de dados, estoque, permissões ou fluxo; sem migração/publicação e sem impacto operacional na Gestão nativa/AvantaVendas.
Revisão 3.2.0.51: vendas diretas no Web e AvantaPreços mostram somente Venda confirmada ou Venda cancelada quando nenhuma unidade foi devolvida. Havendo devolução física registrada, mostram informação separada: Devolução parcial (quantidade de total) ou Devolução total, com singular/plural correto. Não altera venda, estoque, totais, permissões nem fluxo de cancelamento/devolução. Sem migração/publicação; sem impacto operacional na Gestão nativa e AvantaVendas.
Revisão 3.2.0.50: Próxima e Anterior nas listas de Anunciados, Estoques, Produtos cadastrados e catálogo do AvantaPreços mudam a página e, após o carregamento, rolam ao topo do respectivo card. Estoque usa o card do depósito, não a sublista. Título recebe foco sem rolagem adicional; cabeçalhos fixos e movimento reduzido respeitados. Filtros/contas/estoque preservados, sem rolagem em atualização automática. Sem migração/publicação ou impacto operacional na Gestão nativa e AvantaVendas.
Revisão 3.2.0.49: no Web Marketplaces, item expandido em Anunciados/Estoques/Produtos cadastrados não bloqueia navegação. Clicar em filtro, conta, estoque, paginação, atualizar ou outra ação externa recolhe a ficha e executa o comando no mesmo clique; abrir outro item substitui a ficha anterior. Ações/campos internos e modais são preservados. Fechar não salva edições não confirmadas. Gravação/sincronização mantêm bloqueios necessários; atualização automática não descarta ficha aberta. Sem migração ou publicação; sem impacto operacional no AvantaPreços, Gestão nativa e AvantaVendas.
Revisão 3.2.0.48: todos os usuários com acesso ativo ao AvantaPreços podem Ajustar preço médio/Atualizar cálculos e Atualizar preço nos detalhes do produto. As duas ações atualizam a referência compartilhada no cadastro e recalculam sugestões; não alteram saldo, anúncios ou lotes salvos. Permissão Editar estoque continua independente. Pesquisa explícita preserva cancelamento, limites e proteção de concorrência. Sem impacto operacional na Gestão nativa e AvantaVendas.
Revisão 3.2.0.47: Estoques Web inicia em Todas as contas e permite escolher uma conta no cabeçalho, junto ao filtro de publicação. Todas mantém produtos sem anúncio; conta específica com Todos mostra produtos vinculados a ela. Anunciado/Não anunciado consideram publicação confirmada na conta escolhida; Não anunciado inclui produtos ainda sem vínculo nela. Lista, busca e contador respeitam esses filtros antes da paginação. Tarja Anunciado aparece na própria linha, sem expandir o produto; com conta selecionada considera somente essa conta. Saldo permanece por depósito, sem soma/duplicação por anúncio. Sem migração/publicação ou impacto na Gestão nativa/AvantaPreços/AvantaVendas.
Revisão 3.2.0.44: AvantaPreços abre características recolhidas em cada abertura/troca de produto; seta permite expandir/recolher sem perder os dados. Ler etiqueta tem fundo azul institucional fixo (#003E73), independente do perfil; Ler EAN e demais cores preservados. Sem migração, alteração de dados ou publicação. Sem impacto operacional na Gestão Web/nativa e AvantaVendas.
Revisão 3.2.0.43: no Web, Estoques oferece filtro Todos/Anunciado/Não anunciado entre arrastar e Criar estoque. Produto expandido com anúncio confirmado recebe tarja verde Anunciado; sem publicação não recebe tarja. Anúncio pausado do ML continua vinculado. Filtro considera toda a lista, pesquisa e estoque selecionado. Recolha o produto antes de trocar o filtro; não altera saldo nem anúncios.
Revisão 3.2.0.06: ao expandir produto, usar setores Cadastro do produto, Estoques e movimentações, Publicação e Históricos. Ações relacionadas alinhadas; descrição/fotos e históricos recolhíveis. Vendas e saídas agrupa Registrar venda, Outras saídas e Vendas diretas. Contadores .05 e fluxo .04 preservados; permissões e confirmações não mudam. Sem integração financeira.
Revisão 3.2.0.05: Anunciados mostra total exato da conta/todas as contas e filtros, independente da página. Estoques mostra produtos com saldo no estoque selecionado e pesquisa, não unidades nem depósitos. “…” é consulta; “—” é indisponibilidade, não zero. Inclui vendas diretas/saídas 3.2.0.04, sem integração financeira.
Revisão 3.2.0.04: Registrar venda no produto Web/AvantaPreços baixa somente o estoque escolhido e grava a venda na mesma transação. Quantidade, preço efetivo, data da venda e observação; mínimo/médio/ideal são sugestões. Vendas une canais externos e Nome do estoque · Venda direta, com filtro Canal de venda; competência é a data da venda e canceladas não contam no total confirmado. Histórico Vendas diretas no produto: cancelar não repõe automaticamente, informar somente unidades retornadas fisicamente e destino, parcial ou total sem duplicar. Outras saídas/perda/avaria/uso interno, ajustes e transferências NÃO geram venda. Permissão Registrar vendas nova e desmarcada em Configurações > Usuários da consulta, separada de Editar estoque; não conceder automaticamente. Fechar não desfaz uma operação enviada; tentativa incerta guardada neste navegador deve ser repetida com o mesmo recibo. Prévia isolada com dados fictícios, bloqueada em produção. NÃO integra receitas, dashboard financeiro, AvantaVendas ou NF; financeiro foi adiado pelo responsável. Não alterar critérios das vendas online nesta etapa.
Revisão 3.2.0.03: card Produtos cadastrados contém toda a base. Estoques usa a mesma lista/detalhes/busca automática e Ler EAN, filtrada por estoque com saldo positivo. Pílulas lado a lado selecionam o estoque, único selecionado automaticamente; cores automáticas estáveis. Criar estoque à esquerda de Atualizar abre card nome/Cancelar/Confirmar; X/fundo/Escape fecham. Renomear/Usar online/Arquivar continuam autorizados só para gestores. Detalhes e edição usam o estoque selecionado; recolher o produto antes de trocar evita perder rascunhos. Saldo zerado sai somente da lista de estoque, não do cadastro. Falha não é vazio. Sem migração/alteração de saldo; PWA e demais ambientes preservados.
Produção 3.2.0.02 confirmada em 19/10/2026 nos dois domínios: revisões 01–02 publicadas; notas locais abaixo são históricas. Ações dos cabeçalhos com face 32 px e setas sem texto. Estoques no Kanban, padrão Vendas, Anunciados, Estoques, Produtos; seis pontos para arrastar, teclado e foco preservados. Ordens antigas personalizadas mantidas; recarregar sem apagar preferências. Sem mudança de dados/permissões, Gestão nativa ou AvantaVendas.
Revisão local 3.2.0.02, ainda não publicada: ordem padrão Vendas, Anunciados, Estoques e Produtos. Estoques também usa seis pontos para arrastar; pelo teclado setas/Início/Fim, Escape cancela. Ordem é preferência por usuário/empresa/navegador, não muda estoque. Ordens antigas personalizadas recebem Estoques antes de Produtos sem mudar a ordem relativa dos demais; nova ordem salva é mantida. Sem impacto operacional em Gestão nativa, PWA e AvantaVendas.
Revisão local 3.2.0.01, ainda não publicada: cabeçalhos de Estoques/Vendas/Anunciados/Produtos com Atualizar/ordenação/seletor de contas compactos, face 32 px. Expandir/recolher somente setas cima/baixo, também no rodapé, preservando tooltip, nome acessível, teclado/foco e filtros. Sem impacto operacional nos demais ambientes.
Produção 3.2.0 confirmada nos dois domínios, migração aplicada em 19/10/2026; notas locais 71/3.2.0 abaixo são históricas: Produtos é cadastro único com total/distribuição; Estoques cria/renomeia/consulta/arquiva offline vazio e define um Online por perfil. Gestores administram; Editar estoque autoriza somente movimentar. AvantaPreços/produto escolhe estoque e operação: Dar entrada soma, Ajustar saldo final substitui, Transferir retira/adiciona juntos e conserva total. Só Online alimenta anúncios, offline não é somado. Legado vai para Online sem duplicar. Troca exige saldo anterior confirmado/zerado e nenhuma pendência de venda. Desconhecido não é zero; não ignorar bloqueios. Baixa offline e critérios de cancelamento ficam para próxima etapa. Gestão nativa/AvantaVendas preservados. Saldos anteriores preservados; Web/PWA liberados nesta entrega.
Revisão local 3.1.0.71: no AvantaPreços, entrada/edição de estoque compacta com menos, quantidade centralizada, mais, Cancelar e Concluir na mesma linha. Botões alteram rascunho; Concluir confirma saldo final, sem somar unidades. Permissão individual, revisão e repetição idempotente preservadas. Saldos maiores e limite atual mantidos. Sem mudança operacional na Gestão nativa ou AvantaVendas. Ainda não publicado.
Produção 3.1.0.70 confirmada em 19/10/2026 nos dois domínios. Revisões 65–70 publicadas: salvar usuário silenciosamente/setas após salvar, Senha placeholder ****, alerta de pendências compacto à esquerda do mês com título alinhado e mesma altura visual, círculo padrão durante consulta em Vendas/Anunciados. Notas locais 65–70 abaixo são históricas. Recarregar sem apagar dados/reinstalar; ensaio autenticado pelo responsável, sem afirmar que alteramos permissões/estoque reais. Gestão nativa e AvantaVendas preservados.
Revisão local 3.1.0.70: botão de avisos com a mesma altura visual do seletor de mês, preservando área de clique. Sem impacto operacional. Ainda não publicado.
Revisão local 3.1.0.69: título Período das vendas alinhado ao seletor de mês, com alerta em coluna à esquerda. Sem impacto operacional nos filtros ou avisos. Ainda não publicado.
Revisão local 3.1.0.68: Vendas e Anunciados mostram círculo padrão central durante carregamento real ao expandir. Anunciados sinaliza atualização explícita e consulta Magalu em andamento. Aguarde a resposta; erro não significa conta vazia. Cards continuam inicialmente recolhidos; atualização passiva preserva dados e interação dos demais cards. Ainda não publicado.
Revisão 3.2.0.387: em Pendências de Marketplaces, o OK mantém oculto o mesmo cancelamento após atualizar, inclusive quando muda o motivo. Cancelamentos novos continuam visíveis. Se o sistema não puder conferir as dispensas, avisa que a lista está parcial. O número no ícone conta pendências e notificações de venda aguardando leitura. A rotina de estoque pode sinalizar atenção no ícone sem mostrar número.
Revisão 3.2.0.386: em Anúncios em marketplaces, expanda Vendas, Anunciados, Estoques ou Produtos cadastrados. O círculo com seta aparece enquanto houver conteúdo abaixo da tela e avança dentro do bloco até o fim. Recolher o bloco oculta o círculo.
Revisão 3.2.0.383: Anúncios em marketplaces → Pendências: use OK nos avisos de pedido cancelado e Dispensar aviso nas limitações sem correção direta no painel. A dispensa persiste por usuário e empresa, retira o aviso do contador e não altera pedido, anúncio, estoque nem histórico. Para retorno manual de estoque, confira primeiro a unidade física. Conferir e ajustar e os avisos de correção ou sincronização em andamento continuam disponíveis.
Revisão local 3.1.0.67: Pendências deixa de ocupar card fixo. Ícone de alerta à esquerda do seletor de mês mostra quantidade de avisos; clique abre painel compacto no padrão visual dos avisos AvantaLab. Lista mantém identificação do produto/EAN/conta e motivo; Atualizar avisos apenas relê. X, Escape e clique fora fecham mesmo durante consulta. Sem número quando não há avisos; falha continua sinalizada e não significa resolução. Abrir/fechar não reconhece/exclui pendências nem altera estoque. Ainda não publicado.
Revisão local 3.1.0.66: campo Senha do cadastro/edição AvantaPreços usa somente **** como placeholder, não como valor. Deixar vazio na edição mantém a senha atual; regra de criação e validação preservada. Ainda não publicado.
Revisão local 3.1.0.65: salvar usuário do AvantaPreços mostra Salvando… e termina sem mensagem de sucesso, mantendo o editor. Setas de usuários ficam disponíveis após salvar, sem precisar cancelar. Alteração pendente precisa ser salva ou cancelada antes de trocar; erro conserva rascunho e orientação. Permissão segue individual. Ainda não publicado.
Entrega publicada 3.1.0.63: Produtos e estoque e o catálogo do AvantaPreços usam o mesmo cadastro por perfil. Produtos consultados entram nessa base sem confirmar unidades; permissão de estoque continua individual. Publicação confirmada, sem movimentação real pelo agente.
Entrega publicada 3.1.0.62: em Usuários da consulta, Editar identifica nome/login do acesso; a caixa Editar estoque pertence somente a esse usuário. Salvar mantém a permissão confirmada nesse editor; Cancelar sai da edição. A lista mostra Permitido/Não permitido por usuário. Não confundir o formulário Novo usuário com uma configuração da empresa. Publicado.
Entrega publicada 3.1.0.61: ao abrir Marketplaces, Contas conectadas, Vendas, Anunciados e Produtos e estoque iniciam recolhidos. Expandir abre o bloco; atalhos explícitos de vendas ou busca/leitura abrem a área necessária. Atualizações automáticas não expandem. Sem impacto nos dados ou nos aplicativos Mobile/AvantaVendas; publicado.
Entrega publicada 3.1.0.60: Marketplaces → Configurações → Usuários da consulta tem a caixa Editar estoque, desmarcada por padrão, ao criar/editar. Somente gestor autorizado a concede. Marcada permite adicionar/editar quantidades no AvantaPreços da mesma empresa, inclusive produtos do histórico. Não dá acesso à Gestão, anúncios ou outros perfis. Desmarcar bloqueia próximas gravações mesmo com sessão antiga; dados da empresa permanecem. Migração instalada e publicação confirmada; nenhum usuário real foi liberado automaticamente.
Entrega publicada 3.1.0.59: Pendências no Marketplaces Web identifica produto/EAN, conta, anúncio/pedido e motivo. Atualizar avisos somente consulta; nunca repete entrada nem envia estoque. Atualização automática e confirmação física renovam a área. Sem “Sincronização ativa”; falhas continuam visíveis. Saldo confirmado com evento anterior mostra conciliação, não falta de saldo inicial. Pendência identificada de outro produto não bloqueia reposição; notificação sem produtos identificados da conta relacionada mantém cautela. Falha de leitura não significa resolução. Publicado; sem impacto operacional no PWA/Gestão nativa ou AvantaVendas.
Produção 3.1.0.58 confirmada: ações Criar Lote, Editar Lotes, Configurações e Copiar link no topo de Marketplaces Web usam botões compactos, com as mesmas permissões e ações. Sem impacto operacional nos demais ambientes.
Produção 3.1.0.58 inclui revisão 57: detalhe do pedido mostra EAN abaixo da descrição de cada item, validado pelo item/anúncio da mesma empresa/conta/variação. Não informado na ausência, Indisponível no momento na falha complementar. Não inferir EAN por SKU/nome. Sem alterar pedido, estoque, preços ou etiquetas.
Produção 3.1.0.56 confirmada: revisões 54–56 no ar; notas locais antigas são históricas. Foto/EAN dos Anunciados, contraste de confirmação e retirada segura de acesso por perfil disponíveis. Nenhum usuário real excluído/bloqueado nem saldo alterado pelo deploy. Revisão 57 permanece local.
Revisão local 3.1.0.56: excluir usuário dedicado AvantaPreços remove/bloqueia somente o acesso e libera o login; produtos, saldo, fotos, consultas, lotes e autoria permanecem na empresa de origem. Não transfere a base ao recriar login em outro perfil. Conta comum/compartilhada não pode ser excluída por esse fluxo. Falha parcial mantém acesso revogado e pede repetir a exclusão para finalizar, sem reativar automaticamente. Sem exclusão real e não publicado.
Revisão local 3.1.0.55: Confirmar estoque físico mantém texto contrastante sobre a cor do perfil, protegido contra estilos dos anúncios. Sem impacto operacional em quantidade, confirmação, espera, cancelamento ou permissões; sem estoque real alterado e não publicado.
Produção 3.1.0.53 confirmada: Configurações Web compactas e ações menores, cor do perfil e X centralizado. Notas locais 52/53 abaixo são históricas; revisão 54 permanece local. Recarregar sem apagar dados; sem mudança de permissões ou migração. Demais módulos preservados.
Revisão local 3.1.0.54: Anunciados Web mostra a miniatura do produto, conta e código do anúncio, com EAN na linha abaixo em vez do SKU. Sem EAN retorna Não informado, sem inferir pelo SKU; sem foto ou falha de imagem mostra Sem foto. Mesma miniatura de Produtos e estoque. Sem alteração de dados/permissões/sincronização; não publicado.
Revisão local 3.1.0.53: Configurações Web tem cabeçalho na cor do perfil e X geométrico centrado. Ações usam o componente oficial BotaoAcaoCompacto, face 32px e alvo 44px, mantendo rótulos, confirmação, permissões e foco. PADRÃO AVANTA 1.20.0 aditivo; demais módulos preservados. Não publicado.
Revisão local 3.1.0.52: Configurações do AvantaPreços Web compacto, título somente Configurações. Setores Preços de venda e Aparência lado a lado, Usuários abaixo. Nome/login/senha/Salvar na mesma linha; Cancelar antes de Salvar na edição. Lista de usuários com um por página, contagem e navegação, sem excluir/ocultar cadastros. Texto explicativo dos percentuais removido da tela, mas a regra continua sendo percentual da referência, não margem. Sem mudar permissões ou dados. Local, não publicado.
Produção 3.1.0.51 confirmada: revisões 49–51 disponíveis e migrações instaladas; notas de não publicação abaixo são históricas. Novo produto identificado ou consulta antiga vinculada fica cadastrado sem presumir saldo. Sem quantidade: Produto fora de estoque / Estoque a ser inserido / Adicionar → quantidade → Concluir. Com saldo positivo: Já em estoque, unidades e Editar saldo final; zerado: Produto fora de estoque, 0 unidades e Adicionar. Bipe por EAN existente não duplica, soma ou pesquisa novamente. Atualizar preço é explícito e preserva estoque/lotes salvos. Recarregar sem apagar dados, entrar se a sessão expirou. Ensaio autenticado com o responsável; nenhum saldo real gravado no deploy. AvantaVendas preservado.
Revisão local 3.1.0.51, prevalece sobre rótulos antigos abaixo: produto identificado já é cadastrado sem saldo presumido; histórico antigo permite a mesma entrada. Sem quantidade: Produto fora de estoque / Estoque a ser inserido / Adicionar. Adicionar abre quantidade; Concluir confirma saldo no mesmo cadastro. Cancelar ou não informar mantém o cadastro pendente. Saldo positivo: Já em estoque, unidades e Editar saldo final (não soma); zero: Produto fora de estoque, 0 unidades e Adicionar. Reposição exige quantidade positiva. Bipar não duplica nem soma unidades; referência e lotes salvos preservados. Migrações 49/50 e publicação pendentes.
Revisão local 3.1.0.50: bipe de EAN existente abre primeiro o cadastro canônico da empresa, referência e saldo atuais, sem pesquisa externa, duplicação ou soma de unidades. Atualizar preço pesquisa somente por ação explícita; edição manual da referência no PWA altera esse mesmo produto. Fotos e saldo preservados. Já em estoque mostra unidades e Editar define saldo final para mais/menos/zero. Referência cadastrada é valor salvo, não pesquisa nova. Web/PWA compartilham cadastro; lotes anteriores e AvantaVendas não mudam. Migrações 49/50 preparadas, não instaladas; não publicado.
Revisão local 3.1.0.49, ainda não publicada: consulta identificada no AvantaPreços cria/reutiliza produto local, inclusive sem ofertas. Migração vincula histórico antigo, sem somar unidades. No topo do resultado Web/PWA e leitor Web de lotes, Entrar estoque abre quantidade; Concluir confirma saldo físico. Já em estoque mostra unidades, mesmo zero; Editar define saldo final para mais/menos, não quantidade a somar. Histórico antigo pode ser aberto para confirmar estoque. Cadastro reaproveitado por EAN/origem; EAN ambíguo pede unificar. Dados manuais/preenchidos e lotes salvos preservados; não muda anúncio remoto nem estoque do AvantaVendas. Apenas gestor master, administrador e operador completo movimentam saldo; consulta dedicada não ganha gestão. Esperar sem repetir; após falha/resposta incerta atualizar e conferir antes de outra alteração. Migração preparada/testada em banco isolado, não instalada em produção. Sem impacto operacional na Gestão nativa/Vendas.
Entrega 3.1.0.48 publicada em 19/10/2026, migração de auditoria instalada. Recuperar fotos preenche só cadastros sem imagens pelos anúncios vinculados, preserva fotos existentes/manuais e não altera preço/estoque. Recuperação na Saldão Aline conferida: 28/28 com fotos; demais campos preservados. Importação também mantém fotos válidas e informa pendências. Na pílula Referência, seta circular pesquisa ofertas atuais do produto/EAN salvo e atualiza a média, recalculando mínimo/médio/ideal; não altera anúncios nem lotes/histórico salvos. Recolher detalhes antes da pesquisa para preservar campos em edição. Falha/sem ofertas mantém referência; concorrência não sobrescreve alterações. Aguardar sem repetir; se a resposta não chegar, atualizar lista antes de nova tentativa. Pesquisa por gestão do perfil, auditada, uma pendência por produto e cinco inícios/minuto. Somente Web; PWA/nativo/Vendas preservados.
Produção 3.1.0.47 confirmada: ajustes 44–47 disponíveis, migração instalada. Notas locais seguintes são históricas, inclusive a antiga pendência do banco. Configurações do AvantaPreços inclui percentuais e aparência por empresa, compartilhados Web/PWA; automático acompanha aparelho, lotes salvos mantêm valores. Card de produtos somente Web, referência em pílula editável sem deslocar preços e todas as etiquetas confirmadas visíveis, quatro por linha. Recarregar sem apagar dados/reinstalar. Ensaio autenticado pelo responsável; nenhum anúncio publicado ou dado de usuário editado no deploy.
Revisão local 3.1.0.47: todas as pílulas de marketplaces confirmados permanecem visíveis no card Web, quatro por linha; excedentes na linha seguinte, sem “+N”. Não ativa integrações nem publica anúncios. PWA preservado. Não publicado.
Revisão local 3.1.0.46: referência em pílula, com edição no mesmo espaço do card Web. ✓/Enter salva; ×/Esc cancela e retorna o foco para Editar. Reabrir começa no salvo, sem recuperar rascunho cancelado. Erro preserva edição; ações em espera ficam bloqueadas e cancelar não desfaz gravação enviada. Sem alterações de anúncio, estoque, permissões ou PWA. Não publicado.
Escopo de Produtos e estoque: somente Web de computador. No celular permanece o PWA próprio, que não possui esta área; não orientar procurar o card lá nem criar uma versão mobile deste módulo. Redirecionamento atual preservado.
Revisão local 3.1.0.45, não publicada: card compacto de Produtos e estoque com nome/SKU/EAN e pequenas pílulas dos marketplaces à esquerda; estoque e referência ficam juntos imediatamente antes de mínimo/médio/ideal. Percentuais na mesma linha dos títulos. Descrição e anúncios completos ficam em Expandir ou clique no nome. Pílulas representam os últimos vínculos locais reconhecidos, não consulta em tempo real; agrupam marketplace, excluem rascunhos/moderação/fechados/estado desconhecido e identificam pausados do ML na ajuda. Sem vínculo: Sem publicação; vínculos sem confirmação: Publicação não confirmada. Referência mantém Editar/Salvar/Cancelar. A revisão 44 adicionou Configurações do AvantaPreços com percentuais da referência (não margem) e aparência antes dos usuários. Padrões 50/70/90; gestores/administradores alteram por empresa; operações de produto mantêm suas permissões. Web e novos cálculos do PWA usam a mesma regra. Lotes salvos não mudam; abrir histórico não recalcula valores antigos. Aparência pode seguir perfil, claro, noturno ou automático, que acompanha prefers-color-scheme do aparelho, não 18h. Migração de configurações preparada e pendente em produção; enquanto ausente, padrões explícitos e Salvar configurações bloqueado, nunca sucesso fictício. Prévia local usa apenas memória. Editar referência não publica nem altera anúncio externo ou estoque. Gestão nativa e AvantaVendas preservados.
Produção 3.1.0.41 confirmada: busca automática de produtos/atalho, opacidade de 20%, seletor compacto e Contas conectadas pela seta, iniciando recolhido, já disponíveis no domínio oficial. As notas locais 37–41 abaixo são históricas. Recarregar sem apagar dados/reinstalar. Interação autenticada produtiva e leitor físico ainda dependem do responsável; interface validada localmente. Demais módulos/ambientes preservados. Revisão local 42 fora desta publicação.
Refinamento 3.1.0.41, local e não publicado: Contas conectadas inicia recolhido a cada abertura/recarregamento, sem memorizar expansão anterior. Seta para baixo abre a lista; Conectar/Atualizar e contagem continuam visíveis. Nova conexão ainda abre identificação durante a ação. Demais ambientes sem impacto operacional.
Refinamento 3.1.0.40, local e não publicado: Contas conectadas tem somente seta para cima (recolher) ou para baixo (expandir) no cabeçalho; Conectar/Atualizar permanecem disponíveis. Contas e permissões não mudam, demais ambientes sem impacto operacional.
Refinamento 3.1.0.39, local e não publicado: seletor de marketplaces Web compacto, 30% mais baixo, em seis partes iguais. Em telas pequenas usa três colunas e alvo de 48px. Sem mudança operacional nas ações, integrações ou permissões; demais ambientes preservados.
Refinamento 3.1.0.38, local e não publicado: o atalho flutuante Pesquisar produtos usa 20% de opacidade em repouso e fica totalmente visível com mouse, foco de teclado ou pressão/toque. Sem mudança de ação ou operação.
Refinamento 3.1.0.37, local e não publicado: em Marketplaces Web, Produtos e estoque tem busca sempre visível por nome, descrição, SKU e EAN. Digitar ou bipar atualiza sem Enter; Ler EAN foca/seleciona o campo, sem capturar outras áreas. Atalho flutuante Pesquisar produtos no canto inferior direito rola até o card abaixo do cabeçalho e foca o campo. Resultados aparecem na mesma lista com foto, descrição resumida, EAN, estoque e preço cadastrado; nome/Expandir abre os detalhes. × limpa; falha não significa vazio. Pesquisa é dos cadastros de toda a empresa, não do marketplace selecionado. Nada é incluído em lote, pesquisado na internet, publicado ou alterado no estoque por consultar. Prévia de desenvolvimento usa dados fictícios. PWA de preços/lotes, Gestão nativa e AvantaVendas sem mudança operacional.
Publicação 3.1.0.35 confirmada em 17/10/2026: refinamentos 30–35 no domínio oficial, incluindo botões iguais, fechamento durante espera e datas curtas. As notas locais seguintes são históricas. Recarregar a página ou fechar/reabrir o PWA para atualizar, sem reinstalar nem apagar dados. Ao fechar durante gravação, conferir o salvo ao reabrir antes de repetir. Login nativo e AvantaVendas preservados; teste autenticado entre aparelhos e no iPhone pelo responsável.
Refinamento 3.1.0.35, local e não publicado: no card de cada lote salvo, Editar lote e Continuar leituras preenchem uma linha em partes iguais, com texto centralizado e continuidade verde. Sem mudança de operação; concluídos mantêm Reabrir e continuar explicitamente, e permissões preservadas.
Refinamento 3.1.0.34, local e não publicado: datas no módulo Marketplaces/AvantaPreços seguem dd/mm/aa, por exemplo 17/10/26, nos campos, lotes salvos, períodos, histórico, sincronizações, pós-venda e PDF. CampoData mostra o número curto e mantém o seletor nativo e ISO completo internamente; não abreviar século no banco. Data/custo continuam lado a lado sem sobreposição, centralizados/direita respectivamente. Outros módulos não mudaram. Validação real no iPhone pelo responsável após publicar.
Refinamento 3.1.0.33, local e não publicado: X, fundo e Escape fecham o painel de lotes mesmo com operação pendente e na escolha/geração de PDF. Cancelar da escolha PDF apenas volta à conferência. Rede tem limite de 20 s e PDF de 120 s; nenhuma repetição automática de gravação. Resposta tardia não reativa lote nem gera download após saída. Na remoção pendente, Fechar painel permite sair. Fechar cancela a espera local, não desfaz gravação já enviada: reabrir/atualizar para conferir antes de repetir; dados salvos permanecem, rascunho não salvo não foi gravado. Na versão antiga, recarregar web ou fechar/reabrir PWA sem limpar dados/reinstalar. Não afirmar que a causa exata do iOS foi reproduzida.
Refinamento 3.1.0.32, local e não publicado: abaixo dos produtos, Concluir conferência e Continuar leituras neste lote ocupam a linha em colunas iguais. Continuar/reabrir leituras é verde. Concluídos mantêm Reabrir conferência e Reabrir e continuar leituras explicitamente; nada reabre por causa do ajuste visual. Permissões e ações preservadas.
Refinamento 3.1.0.31, local e não publicado: detalhe do lote mostra Todos os lotes, Editar lote e Atualizar em colunas iguais na mesma linha. Consulta sem edição mantém apenas Todos os lotes e Atualizar, também iguais. Ordem, ações e permissões não mudaram.
Refinamento 3.1.0.30, local e não publicado: card de lote ativo mostra nome acima e dois botões iguais ocupando a linha. Quantidade/Ver lote e totais à esquerda abre a conferência; Voltar ao modo comum à direita pausa sem apagar o lote. Comportamento preservado.
Publicação vigente 3.1.0.29, confirmada em 17/10/2026: inclui os refinamentos 27–29 descritos aqui, não o refinamento local 30 acima. As notas locais anteriores à entrega 29 são históricas. Recarregar o web ou fechar/reabrir o PWA para obter os recursos publicados, sem reinstalar nem apagar dados. Login nativo e AvantaVendas preservados; sem nova migração.
Refinamento 3.1.0.29, publicado: na lista Lotes recebidos, Atualizar fica à esquerda e Criar novo lote à direita, em larguras iguais ocupando a linha. Em acesso somente leitura, Atualizar ocupa a linha inteira; criar continua indisponível.
Refinamento 3.1.0.28, local e não publicado: Novo lote/Continuar lote existente e Cancelar/Criar e iniciar leituras ocupam cada linha inteira com larguras iguais. Criar e iniciar leituras e Salvar e continuar usam o verde do Ler EAN. Edição mantém três ações; comportamento não mudou.
Refinamento 3.1.0.27, local e não publicado: campos Data do lote e Valor do lote (R$) separados na mesma linha, data centralizada e moeda à direita. Sem legenda Opcional; o custo permanece não obrigatório e pode ficar vazio. Máscara monetária e cursor à direita preservados.
Situação publicada 3.1.0.26, em 17/10/2026: lotes no web e AvantaPreços PWA, com migração instalada em produção. As anotações locais históricas seguintes não significam publicação pendente dessa entrega; o refinamento 3.1.0.27 acima ainda é local. Para continuar em outro aparelho, entrar na mesma empresa e retomar o mesmo lote em Editar Lotes. Atualizar lote relê o salvo. Reabrir o PWA ou recarregar a página atualiza os recursos, sem reinstalar nem apagar dados. Conferidos versão/bundles/cache/API protegida, não um ensaio autenticado entre aparelhos; este será realizado pelo responsável.
Leitor web 3.1.0.26 (local, não publicado): não há mais o texto Leitor ativo / Bipe o código abaixo do campo. A ativação permanece indicada no botão e a operação por Enter é a mesma.
Lotes web/PWA 3.1.0.25 (local, não publicado): no Marketplaces Web, Criar Lote e Editar Lotes ficam à esquerda das configurações. Mesmo formulário/API/registros do PWA por empresa. Criar e iniciar leituras ou Salvar e continuar abre inclusão no lote. Ler EAN por aparelho usa leitor USB/Bluetooth em modo teclado no campo focado e Enter; também pode digitar e Consultar e incluir. Não intercepta teclado fora do campo. Contador abre conferência/totais/PDF; Pausar lote preserva o salvo; Atualizar lote relê alterações de outro aparelho. Retomar em Editar Lotes na mesma empresa permite começar no web e continuar no PWA ou vice-versa. Candidato, consulta de pendente e continuação completam a mesma leitura; novo bipe após sucesso conta unidade. Referência salva reutilizada; falha mantém pendência, não vira zero. Nenhuma leitura publica anúncio ou altera estoque/financeiro. Prévia usa memória fictícia; migração e publicação produtivas pendentes, sem afirmar sincronização real validada antes da implantação.
Custo do lote 3.1.0.24 (local, não publicado): data e valor na mesma linha em Criar/Editar lote. Custo é opcional; máscara Avanta tem milhar por ponto e duas casas por vírgula. Digitar 123456 forma 1.234,56. Cursor à direita ao clicar/focar/digitar, conforme retificação do usuário. Backspace apaga progressivamente até vazio, sem travar em 0,00. Vazio é custo não informado, não zero. Valor salvo reaparece formatado.
Formulários de lote 3.1.0.23 (local, não publicado): espaçamentos compactos e observações com duas linhas iniciais. Edição mostra Cancelar, Salvar e Salvar e continuar na mesma linha. Salvar é o novo rótulo de Salvar alterações, sem iniciar captura; Salvar e continuar é o novo rótulo de Salvar e continuar leituras e retoma o mesmo lote após gravar. Em concluídos, o aviso junto à ação informa que Salvar e continuar reabre a conferência. Criação preservada.
Topo do AvantaPreços 3.1.0.22 (local, não publicado): somente Criar Lote e Editar Lotes, na mesma linha e com larguras iguais. Editar Lotes abre os lotes salvos para edição/retomada. O destaque Consulta rápida / Qual é o preço? e a legenda de modo comum foram retirados, sem alterar a abertura em consulta comum. Com lote ativo, contador/totais e Voltar ao modo comum ficam em área contextual separada.
Lotes recebidos 3.1.0.21 (local, não publicado): Criar lote mostra Data do lote e Valor de custo opcional antes dos demais campos. O botão Continuar lote existente nessa ficha lista os lotes salvos, com data/custo, Editar lote e Continuar leituras. Editar lote é o nome atual de Editar informações. Salvar e continuar leituras salva data/custo/nome sem perder produtos e retoma o mesmo ID; concluídos usam Salvar, reabrir e continuar leituras ou Reabrir e continuar, explicitamente. Retomar relê o lote e preserva itens/preços; novos bipes acrescentam produtos ao mesmo lote, não criam outro. Voltar ao modo comum pausa sem excluir e o app continua abrindo comum. Data do lote é escolhida pelo usuário, distinta da geração do PDF. Não afirmar uso real liberado antes da migração/publicação.
Catálogo Magalu 3.1.0.15: os acessos de catálogo estão habilitados no aplicativo AvantaLab. Cada vendedor autoriza a própria loja pelo OAuth; a identidade proprietária do aplicativo não precisa ser a do vendedor. Para uma loja já conectada sem catálogo, usar Conectar outra conta e escolher a mesma organização, preservando conexão e identificação. Após o consentimento, Novo anúncio libera a busca do cadastro local. Sem produtos locais, cadastrar e revisar o produto em Produtos e estoque. A concessão de permissões não envia anúncio: cada envio exige revisão e confirmação de produto, preço, estoque e loja.
Anúncios Magalu 3.1.0.10: consulta restaurada. Results nulo só equivale a vazio quando a página válida comprova contagem zero, deslocamento inicial e ausência de próxima página. Erro de API ou resposta incompleta não significa ausência de anúncios.
Anúncios Magalu 3.1.0.08: o Marketplaces Web consulta somente a primeira página de SKUs da loja selecionada, usando o acesso de leitura da conexão básica. Mostrar “Sem anúncios para exibir” apenas depois de resposta válida da Magalu com lista vazia, contagem zero e sem próxima página. SKU encontrado não é anúncio importado: informar que a loja tem produtos, mas a listagem ainda não está integrada. Acesso negado, erro, resposta incompleta e conexão expirada exigem avisos próprios; nunca tratar como loja vazia. Atualizar contas repete a conferência. Essa leitura não publica nem altera preço, estoque ou permissões. Se a página continuar mostrando texto anterior após uma publicação, atualizar a página inteira; Atualizar contas apenas recarrega os dados na versão da interface já aberta.
Catálogo Magalu 3.1.0.07: no Marketplaces Web, a conexão inicial solicita as consultas e a escrita de etiquetas documentadas. Os cinco acessos adicionais de catálogo só são solicitados após confirmação de liberação no client Magalu e habilitação explícita no servidor. Se a linha mostrar “Autorizada para vendas · publicação não liberada”, não recomendar reconectar para publicar; a conta continua válida para vendas e pós-venda. “Autorizada · reautorize para publicar” orienta usar Conectar outra conta, escolher a mesma organização vendedora e permitir os novos acessos. A linha não informa quantidade de anúncios; “Anúncios da loja: não consultados pelo AvantaLab” não significa catálogo vazio. Se o popup parar, use Cancelar conexão; a tentativa também encerra após dez minutos. Falhas 401/400 observadas no ID Magalu não tiveram causa confirmada, portanto não prometer que o ajuste já resolveu o login. Para publicar, escolha a loja autorizada para catálogo, prepare produto do cadastro local com estoque físico confirmado, EAN válido e foto JPEG HTTPS, busque a categoria final, preencha os campos e confirme o envio. O sistema envia SKU, primeiro preço e estoque em etapas; Verificar e continuar envio acompanha cada uma. Resposta recebida não significa anúncio publicado: só confirmar depois que o Magalu retornar status PUBLISHED. Não prometer importação de anúncios antigos nem sincronização automática de estoque Magalu. O fluxo ainda requer validação em loja autorizada e SKU real. Não pedir senha, token ou segredo.
Diagnóstico Magalu 3.0.0.19 com publicação autorizada: mensagens distinguem expiração/cancelamento, confirmação do navegador, aplicativo rejeitado, escopos ausentes, identificação de loja não reconhecida, comunicação, formato de resposta, acesso AvantaLab e gravação/cofre. Avisos tratam somente do Magalu, sem mencionar outras plataformas. Referência identifica a ocorrência em logs seguros, sem tokens ou dados pessoais. Não presumir conta de consumidor nem culpar permissões sem evidência; se o retorno de loja não for reconhecido mesmo com acesso vendedor, orientar revisão pelo administrador. Falhas anteriores sem esse registro não têm causa exata recuperável. Conta de compras e cadastro desenvolvedor não substituem loja: cadastro oficial https://marketplace.magalu.com/cadastro?service=magalu começa pelo CNPJ; concluir cadastro/aprovação e acesso da organização vendedora para autorizar. Não prometer conversão automática por e-mail nem cadastrar loja fictícia para testes.
Entrega 3.0.0.24 com publicação autorizada: consultas de vendas/pós-venda Magalu das versões .21/.22/.23, sem afirmar que pedidos reais foram testados. Venda pendente avisa pedidos antigos ainda aguardando envio, independentemente do ponto inicial de estoque, sem baixá-los de novo. Entendi confirma a leitura por usuário, não envia o pedido. Entregues, cancelados, despachados e Full não entram no popup pendente. Impressão ML relê pedido/conta/envio e valida o PDF; abrir detalhes atualiza somente a linha aberta. Na versão 3.0.0.33.07, o botão de etiqueta só aparece quando o estado atual permite imprimir ou reimprimir; para reler disponibilidade, use Atualizar vendas ou abra o pedido. Envio programado mostra a data de liberação informada, não imprime antes da plataforma. Habilitado com autorização o acesso Magalu de logística escrita para etiquetas, junto das 14 consultas. Não existem chamadas de cancelamento, reembolso ou estoque. Geração local Magalu ainda precisa de contrato completo e validação real: por enquanto Abrir etiquetas no Magalu leva a https://seller.magalu.com para localizar a entrega na mesma loja. Não afirmar impressão universal pronta; outras plataformas também exigem seus próprios conectores. A loja deve autorizar os novos acessos; não pedir senhas no chat.
Preparação 3.0.0.23 (histórico local, incluído na publicação autorizada .24): Vendas e Pós-venda Magalu reutilizam o painel do ML, com filtros de conta/situação, pedidos e pacotes, prazo e notas fiscais informadas, protocolos, motivo/situação/responsável/prazo, mensagens e histórico. Atualização paginada silenciosa e avisos de venda preparados no agendador existente. Consultas somente GET; movimentações financeiras são crédito/débito informados, não saldo recebido ou reembolso confirmado. Cancelamento, remessa de retorno e protocolo encerrado não comprovam recebimento físico do produto. Consulta incompleta/403 não equivale a ausência de reclamação. Responder e resolver continua em https://seller.magalu.com, na mesma loja, procurando o pedido. Não há geração de etiquetas, arquivos fiscais, conversas fora dos protocolos nem sincronização de estoque Magalu nesta etapa. Ainda validar consentimento da loja e pedidos reais; testes simulados não comprovam consulta real.
Preparação 3.0.0.22 (código não publicado): uma única conexão Magalu solicita 14 consultas aprovadas pelo administrador: pedidos, produtos, estoque, entregas, notas/documentos fiscais, reclamações, devoluções, mensagens/eventos e transações do SAC, conversas com compradores e relatório financeiro. Configuração externa conferida: todos disponíveis e padrão, sem pendência de aprovação; audiências api.magalu.com e services.magalu.com, sem escrita. A loja deve confirmar os acessos uma vez na próxima conexão: escolher a mesma loja, permitir as consultas, sem excluir a conta. A autorização completa atualiza a conexão existente preservando identificação e vínculos; permissão ausente impede falsa conclusão completa. Cancelar, reembolsar, responder mensagens, gerar etiquetas e alterar estoque não foram liberados. Configuração e testes simulados não comprovam consulta de pedidos ou reclamações reais; não afirmar que vendas Magalu já aparecem na produção do AvantaLab.
Correção local 3.0.0.21, ainda não publicada: o acesso escolhido no ID Magalu é identificado pelo tenant, não pelo UUID do login. O retorno só pode salvar uma autorização após a API oficial confirmar o perfil vendedor e a mesma identidade de tenant. GENPUB e escopos completos, sozinhos, não comprovam acesso vendedor. Se o Magalu negar acesso, orientar escolher a loja em vez do perfil pessoal e conferir a liberação da integração se a loja já foi escolhida. Comunicação/indisponibilidade não prova conta pessoal. O teste real isolado da Saldão Aline não gravou credenciais/contas em produção. Não afirmar conexão salva, publicação de anúncios ou sincronização ativada por esse teste.
No módulo Web local, **Magalu** já pode ser selecionado. **Marketplace** define o destino de conexão e filtra as contas e os destinos de publicação da plataforma. Selecionar não conecta loja, publica anúncio ou movimenta estoque.
Novo anúncio não tem campo separado de Identificação da conta: Publicar na conta já mostra nome local, nome oficial e ID juntos. Para alterar, administrador/master usa o lápis antes de Renovar na conta conectada. A área abre dentro do próprio card e edita somente o nome local, com Salvar identificação e Cancelar; sair do campo não salva. Após uma nova conexão confirmada, solicita a identificação daquela conta. Renovar não solicita outro nome. Texto e número são aceitos, preservando zeros iniciais; apagar volta ao nome oficial. O nome local vem após o logo, antes do nome oficial/ID e é compartilhado pela empresa nas contas, seletores, anúncios, vendas e destinos dos produtos. Não altera nome no marketplace, tokens, conexões ou saldo. Erro de salvamento deve ser informado; não confirmar alteração sem resposta do servidor.
Os blocos de configuração ocupam a largura integral: seletor Marketplace, contas conectadas e Novo anúncio. A marca selecionada agora filtra as contas conectadas, o destino de Novo anúncio, Anunciados e os destinos de preparação dos produtos locais. Não reaproveitar conta da plataforma anterior. Essa regra substitui a seleção que apenas definia o destino de conexão. Produtos, estoque e vínculos continuam compartilhados por empresa; Vendas e avisos continuam gerais, com seus filtros próprios. Todas as marcas podem ser selecionadas, mas Em breve/Em preparação não ativa integração nem publicação. Troca bloqueada durante edição/preparação. Header fixo e barra de marcas permanecem visíveis durante a rolagem, com 12px de folga e adaptação à tela. Contas conectadas usam linhas compactas com marca, nome, ID, situação, última sincronização e avisos; telas menores e dados extensos quebram de linha sem corte. Renovar expande dentro da própria conta; Desconectar mantém confirmação. Atualizar contas recarrega todas as conexões da empresa, sem renovar autorizações ou consultar reclamações.
O card de apresentação de Marketplaces exibe apenas Anúncios em marketplaces e suas ações: Conexão e gestão foi retirado e o espaçamento vertical reduzido. Título, botões e funções preservados; sem impacto operacional.
O cabeçalho Marketplaces mantém sua altura e separa Período das vendas (mês, Todo o período, Selecionar datas), Situação das vendas (seletor com contagem) e Atualização e avisos (Atualizar e Ver vendas). Situação das vendas se ordena automaticamente da maior para a menor quantidade no período escolhido: Todas permanece no início, situações zeradas ficam no fim e empates conservam a ordem original. Contagens atualizadas reordenam as opções sem trocar o filtro escolhido. Selecionar datas abre o mesmo card de início/fim. A bolinha em Atualizar indica novidades; o número do sino é total das vendas nos filtros selecionados, não novas/não lidas. Ver vendas expande a lista com esses filtros e todas as contas. No tablet estreito, os ícones mantêm rótulo do grupo e tooltips inferiores. Não modifica consultas, permissões ou envio ao marketplace.
A orientação estática sobre contas mantidas e janela anônima foi removida da lista. Isso não muda o fluxo: conectar outra conta preserva as existentes, e avisos de erro continuam visíveis.
Em 3.0.0.18, a publicação foi autorizada e o OAuth Magalu habilitado em produção para testar o consentimento da loja. Aplicação existente reaproveitada, migração OAuth aplicada ao Supabase, retorno HTTPS registrado e credenciais apenas no servidor. Selecione Magalu e use Conectar outra conta; o responsável entra no ID Magalu, escolhe a organização seller e autoriza os três acessos de consulta. Não afirmar que a loja está conectada antes do retorno real confirmado. Após confirmação, a lista atualiza, solicita identificação e fecha o popup (ou retorna ao módulo da empresa); a conta exibe Autorizada · sincronização pendente. Pode editar identificação e desconectar; Renovar continua exclusivo do ML. A marca permanece Em preparação porque autorizar uma loja não ativa adaptadores de anúncios, vendas ou estoque: não afirmar que essas operações já funcionam. A conta pessoal do desenvolvedor é distinta da organização seller que deverá autorizar o acesso. Casas Bahia usa o logo clássico (CASAS na faixa vermelha, BAHIA no azul) sobre fundo externo branco, sem alterar disponibilidade.
Em Marketplaces, **Produtos e estoque** é o cadastro local por empresa, em lista expansível com busca. **Novo produto** salva a ficha sem publicar. **Importar anúncios existentes** traz anúncios sincronizados das contas com **Estoque a confirmar**, nunca soma saldos e não agrupa por título ou EAN. Abra o produto, conte as unidades reais e use **Confirmar estoque** (zero é válido); o ajuste substitui o saldo com histórico. Após ativação da rotina, o saldo é enviado aos anúncios vinculados compatíveis. Se anúncios de contas diferentes forem exatamente o mesmo produto físico, no cadastro ainda pendente use **Vincular ao cadastro** e escolha qual será mantido, sem soma. **Preparar anúncio** escolhe a conta e abre revisão em Novo anúncio, exigindo estoque confirmado. Fichas importadas podem precisar de fotos, descrição e categoria: a consulta atual da cópia do anúncio complementa o cadastro. Primeira publicação salva ficha e quantidade física inicial antes de enviar ao ML; republicação usa o mesmo produto e não cria unidades. A quantidade de uma nova publicação deve coincidir com o saldo local atual; para alterar, ajuste Produtos e estoque e prepare novamente. Estoque confirmado vinculado não é editado separadamente no editor do anúncio. Anúncios com variações precisam de cadastro por variação e não são importados/copiados nesta etapa. Não unifica saldo com AvantaVendas. **Limpar preparação** libera uma nova revisão; não altera produtos ou anúncios.
Em **Publicar em outra conta**, um anúncio original sem EAN pode ser preparado sem EAN, usando a ficha ativa de catálogo ou os dados atuais do anúncio tradicional. Não invente códigos nem exija EAN só por mudar de conta. Revise preço, estoque, descrição e opções antes de Publicar. A origem pertence à mesma empresa e é relida na preparação; a publicação relê o cadastro local e valida as regras da conta de destino. O saldo do anúncio importado não confirma estoque físico: confirme-o em Produtos e estoque antes de publicar. Se o ML exigir EAN ou motivo da ausência, informe somente dados reais. Preparar não publica nem altera a origem. Falha na cópia não prende a troca de conta. Isso não dispensa o EAN na pesquisa inicial por código.
Em Produtos e estoque, **Consultar ficha do anúncio** busca fotos, descrição e características atuais de um anúncio vinculado da mesma empresa, completando campos ausentes sem confirmar estoque nem substituir dados revisados. Se o ML negar a consulta ou a integração não estiver configurada no ambiente, não afirmar que a ficha foi atualizada; completar manualmente ou conferir a configuração. Esta consulta não publica nem altera o anúncio.
Para iniciar o estoque dos anúncios já publicados, **Carregar estoque dos anúncios** consulta quantidades atuais no ML e mostra revisão antes de gravar. Somente anúncios ativos com quantidade maior que zero e sem variações fornecem saldo inicial. Zerados e inativos ficam de fora, sem zerar o local. Vincule anúncios iguais antes desta carga: com mais de um anúncio ativo por cadastro, escolha um, nunca some contas. Confirme a carga; o servidor relê a origem e bloqueia quantidade ou cadastro alterado durante a revisão. Saldos locais já definidos, inclusive zero, são mantidos, não sobrescritos. Histórico registra a origem. Depois, edite pelo ajuste manual. Falha de consulta não é estoque zero e não vira sucesso. Com a rotina ativa, o saldo inicial passa a alimentar os anúncios vinculados; pedidos anteriores ao ponto inicial não são baixados novamente.
Após publicação, migração e ativação do agendador, avisos orders_v2/shipments/items do ML são guardados antes de confirmar recebimento, relidos na conta correta e processados com o sistema fechado. A rotina Supabase repete falhas e varre pedidos com cursor. Cada item confirmado baixa o saldo local uma vez; a alteração do estoque do anúncio não causa uma segunda baixa. Cancelamento ou reembolso não repõe estoque sem conferência física. Saldo insuficiente fica em zero com alerta, nunca negativo. Produto sem vínculo/saldo, variação, kit, Full ou depósitos sem configuração ficam como pendência explícita, não sucesso. Os anúncios elegíveis recebem o saldo pela fila; sucesso exige releitura. Saldo remoto menor não é aumentado por uma atualização de venda. Consulte a situação da sincronização antes de afirmar que está ativa; não prometer consistência instantânea ou impossibilidade de vendas simultâneas entre plataformas. Outros marketplaces precisam de conectores oficiais; os eventos e a fila já distinguem plataforma, conta e empresa.
Nova venda paga gera popup central na Gestão e nos módulos Web com empresa selecionada, independentemente do filtro de mês/conta. Mostra conta, plataforma, pedido, produto e quantidade. **Ver anúncio no Mercado Livre** abre o anúncio vendido na plataforma oficial; pode exigir entrar na mesma conta. **Entendi** confirma leitura só para aquele usuário, sem marcar envio nem apagar o aviso dos demais. Múltiplos itens/vendas aparecem um a um. O popup aguarda terminar outro modal para não perder a edição. Realtime avisa mudanças; conferência a cada dez segundos recupera sinais perdidos. Aviso central exige sessão e tela aberta; navegador fechado não recebe push nesta etapa, embora a rotina do estoque continue. Gestão Mobile nativa/imperativa e AvantaVendas não recebem essa interface nesta entrega.
O controle de acesso é por perfil: abrir Pessoal não encerra sessões empresariais Pro/Premium. Business Básico acessado em outro aparelho bloqueia somente aquele perfil e abre a seleção para trocar; para reassumi-lo, faça novo login. Pro/Premium permitem simultâneas. Erro de conexão não força logout. As permissões de cada operação continuam sendo verificadas no servidor.
Em **Novo anúncio** de Marketplaces, **Ou pesquise por nome, marca ou modelo** fica ao lado de Preço de referência: digite ao menos 3 caracteres e use **Buscar produto** ou Enter. Consulta o catálogo ativo do Mercado Livre, não a web nem os produtos do perfil. Escolha **Produto encontrado**, mesmo com uma ficha única. EAN único válido é preenchido e reconfirmado; se houver vários, escolha **EAN da embalagem**. Sem código válido, digite/leia o EAN acima para pesquisar novamente. Nunca deduza EAN pela descrição. Digitar em uma busca limpa a outra e descarta a preparação anterior. A consulta por EAN mantém o cadastro do perfil como alternativa existente. Pesquisar não publica: revisar preço, estoque e demais dados e confirmar a ficha continuam obrigatórios. Sem impacto na pesquisa do PWA AvantaPreços.
Ao abrir um módulo pelo Dashboard ou usar **Início** para retornar, a troca é imediata e reutiliza a sessão e o perfil já validados. Se houver recarga completa ou acesso direto pela URL, a confirmação de acesso pode aparecer novamente. Isso não remove as autorizações de cada operação protegida.
Em Anúncios em marketplaces, Início retorna à Gestão e o cabeçalho mostra a marca do perfil. Para alterar preço anunciado, use Anunciados > Ver anúncios > Editar na conta > Preço de venda. Para edição conjunta, em Anunciados > Ver anúncios, use Editar todos os anúncios na faixa Estoque Online compartilhado, acima das contas. Abre preço, informações, fotos e ficha técnica permitidos em uma revisão, sem entrar no Editar de cada conta. Prepare somente os campos desejados e confirme Publicar alterações uma vez. Todos os vínculos são consultados mesmo com filtro de conta; valores diferentes não são igualados ao abrir. O preço confirmado atualiza imediatamente as linhas e o cabeçalho, sem recarregar a página; consultas anteriores ao salvamento não desfazem a confirmação. A referência e o estoque compartilhado permanecem; campos controlados pelo ML seguem bloqueados. O antigo botão Editar preços de todas as contas foi removido. Resultados por campo e conta; falha/pendência interrompe envios seguintes. Conferir mantendo rascunho relê o estado atual sem repetir escritas. O aviso de anúncio/permissões alterados indica conflito de revisão, sem confirmação de salvamento. Horários e estimativas auxiliares não devem causar conflito; mudanças reais e bloqueios do marketplace continuam protegidos. Anunciados oferece seleção de conta, busca, situação e detalhes por Editar. Todas as listas do módulo abrem imediatamente abaixo do respectivo campo. O cabeçalho filtra as vendas por mês, Todos (todas as datas) ou Período com data inicial e final inclusivas. O seletor de situação mostra a quantidade por grupo; os grupos exclusivos somam o total de pedidos únicos no período. O sino e os contadores das contas respeitam esses filtros e nunca somam eventos de atualização repetidos. O sino abre todas as contas; Conta das vendas restringe a lista. Atualizar nas vendas processa os avisos recebidos, mas não representa uma notificação push. Registros antigos sem data original usam a data de entrada no AvantaLab até a próxima sincronização. **Imprimir etiqueta** abre um PDF local quando o Mercado Livre liberar; etiquetas já impressas oferecem **Reimprimir etiqueta**. Situações de venda e envio aparecem em português. Entregues, enviadas, canceladas e não entregues não exibem espera de etiqueta. Se for Full ainda em preparação, explique que a etiqueta é operada pelo Mercado Livre. Gestor Master, Administrador e Operador Completo podem imprimir; Operador Simples apenas consulta as vendas. A função depende do callback HTTPS /api/webhooks/mercado-livre inscrito nos tópicos orders_v2 e shipments; sem isso, não afirmar que avisos em tempo real estão ativos. No campo EAN, o botão com código de barras arma leitores USB/Bluetooth conectados que operem como teclado; o Enter do equipamento executa Pesquisar. Escape ou novo clique encerra o modo leitor. Pesquisar consulta primeiro o catálogo do Mercado Livre e, se a ficha não existir, os produtos ativos cadastrados no perfil da própria empresa. Um produto do perfil usa o preditor de categorias do Mercado Livre e continua exigindo revisão; Pesquisar não publica. Não há consulta externa GS1/GTIN nesta versão. A migração foi aplicada ao ambiente AvantaLab; confirme uma consulta pela última sincronização completa e pelo resultado na tela, nunca apenas pelo status Conectada. Atualizar consulta o Mercado Livre; a consulta automática roda a cada minuto somente com a página visível. Pausar/Reativar, Encerrar e Excluir exigem confirmação; encerramento é definitivo e exclusão exige anúncio encerrado. As ações não foram testadas alterando anúncios reais. Quando uma ficha é localizada, a tela preserva o produto ao trocar de categoria, separa pendências bloqueantes de avisos e solicita os campos restantes. Categoria, preço, estoque, tipo de anúncio, envio, condição, garantia, atributos e descrição são validados; Publicar consulta primeiro o validador oficial e só cria o anúncio depois da confirmação. Depois de publicar, **Preparar em outra conta** leva a ficha para outra conta Mercado Livre conectada da mesma empresa: todos os campos continuam revisáveis, a conta de destino é revalidada e uma nova confirmação é obrigatória. Em um anúncio já feito, **Publicar em outra conta** dentro de Editar relê o item e a descrição atuais, abre a mesma revisão no destino e não publica nessa etapa. Nunca oferecer essa preparação entre empresas. Uma consulta complementar negada não significa que a conta foi desconectada. Taxa e frete são estimativas; indisponível não significa zero. Nunca pedir senhas de marketplaces. Se houver erro de configuração em outro ambiente, não afirmar que a consulta está operacional nele.
Em cada venda do Marketplaces Web, a marca lateral identifica a plataforma e **Copiar** coloca exatamente “Pedido #…” na área de transferência. No Mercado Livre, somente **Imprimir etiqueta** e **Reimprimir etiqueta** aparecem quando pedido e envio estão aptos; estados pendentes, coletados, cancelados e Full não mostram botão de emissão. Quando o envio já foi coletado, informar que a etiqueta não pode ser emitida nesta etapa, sem dizer que ela ainda não foi liberada. Para verificar se um envio pendente mudou, usar **Atualizar** em Vendas ou abrir o pedido. A impressão usa a API oficial, mostra o PDF dentro do AvantaLab e não abre o portal do ML. A pessoa só abre outra guia se escolher explicitamente **Abrir o PDF em nova guia**. Falha de consulta aparece no painel; não orientar a liberar popup.
Ao abrir uma venda, **Pós-venda · Mercado Livre** consulta dados atuais do pedido, envio original, reclamações abertas/encerradas e devoluções. Cancelamento com envio entregue não comprova devolução nem reembolso. Mostra categoria/solicitante/data do cancelamento, motivo traduzido quando conhecido, resolução, retorno, destino/rastreamento e situação do dinheiro. Retorno ao depósito do ML não equivale a recebimento pelo vendedor. Reembolso nos pagamentos e dinheiro do caso são fontes separadas; a regra de quando será reembolsado não confirma pagamento. **Atualizar pós-venda** repete a consulta com data/hora e avisos de permissão, falha ou histórico incompleto (até 5 casos recentes). Não invente traduções de códigos desconhecidos nem trate indisponibilidade como ausência de devolução/desconexão. A partir da revisão 3.2.0.355, **Mensagens e atendimento**, no próprio pedido, permite responder e executar as soluções atuais liberadas pelo ML, com revisão e confirmação do usuário. A conta usada é a vinculada à venda; não depende da sessão do navegador no ML. Não há resposta automática, decisão automática de reembolso nem reposição física automática. O link **Abrir vendas no Mercado Livre** permanece para casos que precisem da plataforma; exige entrar na mesma conta. Não há novo push/feed de reclamações nesta etapa. Os filtros classificam o pedido, não o retorno.
O detalhe da reclamação informa o problema relatado pelo ML, etapa traduzida, próximo responsável, prazo e datas quando acessíveis. **Pendente** identifica obrigação indicada pelo ML; **Disponível** é somente opção, não instrução para reembolsar/aceitar. Caso encerrado não tem pendência atual. Falha parcial preserva dados confirmados e identifica a área bloqueada. Busca negada pode consultar os IDs fornecidos pelo próprio pedido, sem atestar histórico completo. Para 403, o administrador confere acesso a claims/returns no DevCenter e a autorização da mesma conta; nova autorização pode exigir reconexão. Não excluir conta, afirmar que a permissão foi concedida nem garantir que todo 403 é falta de escopo. O AvantaLab não concede permissões do ML automaticamente.
O botão Copiar link do AvantaPreços copia /marketplaces/consulta, confirma Link copiado e não abre outra página. O PWA usa login operacional próprio, empresa escolhida e conexão Mercado Livre já configurada; nunca pede senha do marketplace. Várias empresas exigem escolher uma; para trocar, sair e entrar novamente. Várias contas ML permitem escolher a usada na consulta. Ler EAN abre campo vazio e solicita a câmera pelo gesto; bloqueio oferece EAN manual. Consultar inicia a pesquisa; EAN salvo reutiliza o preço da empresa e pesquisa por nome também está disponível. As sugestões usam os percentuais configurados no perfil sobre a referência salva, pesquisada diretamente no catálogo ML ou informada manualmente. A coleta automática prioriza vários vendedores do mesmo produto/variante e exige consulta completa. Ao final, aceita todas as ofertas válidas, mesmo uma ou duas; uma usa seu próprio preço e várias usam a média aritmética. Sem oferta válida, preserva a referência anterior, sem gravar zero.
AvantaPreços 3.1.0.20, implementação local ainda não publicada: abre em Modo comum. Criar lote salva nome, origem, data, notas e valor pago opcional; ativa a coleta adicional sem substituir histórico/consulta normais. Cada bipe conta uma unidade; seleção de candidato, continuação, abrir histórico e atualizar preço não acrescentam unidades. Leitura sem preço fica salva pendente; Consultar no próprio item completa a mesma leitura. O contador abre o lote e seus totais. Quantidade pode ser corrigida; Remover pede confirmação e preserva histórico. Voltar ao modo comum pausa sem excluir; nova abertura do app sempre começa comum. Lotes recebidos está no AvantaPreços e no módulo Anúncios em marketplaces, separado por empresa; permite retomar conferência, concluir e reabrir. Operador Simples só visualiza; usuário dedicado AvantaPreços pode operar lotes, sem ganhar administração de anúncios. Totais mínimo/vermelho, médio/azul e ideal/verde multiplicam quantidades pelos preços salvos na leitura. Lucro bruto é o total do cenário menos o valor pago e pode ser negativo; sem custo fica sem valor, com preços pendentes fica pendente e mostra apenas subtotais parciais. Não é lucro líquido. Não há parágrafo explicativo de estimativa na tela ou PDF. Gerar PDF abre Detalhado (todos os produtos) ou Resumido (somente totais); depois usar Gerar arquivo. PDF A4 paisagem com margens de 5 mm: cabeçalho azul em duas linhas, empresa e geração/unidades/valor pago se informado, seguido dos três totais e lucros brutos. Detalhado tem linhas compactas com foto disponível, descrição resumida, código/QR, quantidade e preços. Resumido não mostra produtos. Informações adicionais continuam editáveis, sem entrar no cabeçalho. Custo opcional em Criar lote/Editar informações. Gerar arquivo não movimenta estoque/financeiro nem publica anúncio. Migração/publicação produtivas pendentes: não afirmar uso real liberado antes da implantação.
Ao abrir o lápis, Título, Preço, Tipo de anúncio, Estoque e Descrição aparecem na própria linha antes do EAN. O editor consulta permissões atuais do Mercado Livre; só campos autorizados podem ser alterados. Quando a plataforma liberar opções como Clássico e Premium, o seletor mostra a taxa retornada por ela e a consulta é refeita ao alterar o preço ou o tipo. O tipo é alterado pelo recurso específico do Mercado Livre, e uma resposta recusada preserva a orientação de conferir o anúncio antes de repetir. Em User Products, o título visível é gerado a partir do nome base (family_name). O nome base é editável no AvantaLab somente quando a API confirma um único anúncio associado ao User Product e nenhuma venda. Vínculo compartilhado, venda, catálogo ou consulta inconclusiva mantêm o campo bloqueado; o ícone de informação mostra o motivo. Um vínculo compartilhado pode ser revisto diretamente no Mercado Livre, mas a plataforma também pode impedir a edição se houve vendas. Descrição pode ser editada fora de anúncios de catálogo. Estoque só é liberado quando o Mercado Livre confirma endereço único de estoque, sem Full, depósitos múltiplos ou kit virtual; estoque de User Products pode ser compartilhado com outros anúncios do produto. Se a consulta falhar, título, preço e estoque vêm da última sincronização, descrição fica indisponível e não é possível salvar. Cancelar e Recarregar edição ficam na mesma área. No editor, ativo oferece **Pausar** e **Encerrar**; pausado oferece **Reativar** e **Encerrar**; encerrado oferece **Excluir definitivamente**. Toda mudança pede confirmação e fica indisponível enquanto houver campo não salvo. Ao reabrir o módulo, as conexões salvas do perfil aparecem sem nova autorização; sem conta existe **Conectar conta** e, depois da primeira, **Conectar outra conta** preserva todas as atuais, orienta trocar a sessão atual do marketplace no navegador ou usar uma janela anônima, abre uma nova janela e atualiza a lista sem reiniciar a página. A migração de auditoria de edição é necessária para salvar neste ambiente; não afirmar edição real concluída sem confirmação do provedor.
Em **Contas conectadas**, a seta de **Recolher** ou **Expandir** oculta ou mostra apenas a lista; **Conectar outra conta** e **Atualizar contas** permanecem visíveis. Uma nova conexão reabre a lista para identificar a conta.
Em **Contas conectadas**, gestor/administrador pode clicar em **Renovar autorização**, abaixo dos dados, também em contas expiradas ou que requerem atenção. O próprio card da conta expande para baixo, com **Autorizar agora** e **Gerar link** lado a lado. **Autorizar agora** abre diretamente o Mercado Livre em uma janela separada: exige login na conta indicada e não renova sem consentimento. Se não tiver o login, **Gerar link** cria um link de uso único válido por 30 minutos. **Copiar link** permite enviá-lo manualmente ao titular; não é enviado automaticamente. O titular não precisa de login AvantaLab nem compartilhar senha: confere a conta indicada e toca **Continuar no Mercado Livre**, usando a conta correta ou janela anônima. Só a conta/empresa selecionadas podem ser renovadas. Mantenha o painel aberto: o servidor confirma a solicitação automaticamente, atualiza a conta alvo e mostra **Renovação concluída** no card. Não precisa clicar em Atualizar contas. A janela criada pelo botão fecha após sucesso; se o navegador impedir ou for uma aba comum do titular, a mensagem informa que pode fechá-la. Cancelar, expirar ou autorizar outra conta nunca confirma sucesso. **Cancelar link** invalida solicitação pendente; **Fechar** recolhe e interrompe a conferência automática, sem cancelar o link. Para conferir reclamações/devoluções, use **Atualizar pós-venda** na venda. **Atualizar contas**, ao lado de **Conectar outra conta**, continua sendo uma ação geral: recarrega contas/listas salvas, não renova autorização nem comprova acesso ao pós-venda. A conexão/id, anúncios, vendas e histórico são preservados; renovar não garante que o ML liberará claims/returns. Não desconectar a conta como etapa de renovação.
Você atende no sistema Gestão Web. Oriente por nomes visíveis na interface; não invente telas.
Revisão 3.2.0.241 — referências na preparação: o topo mostra Mínimo, Média e Ideal calculados sobre o preço de referência salvo do cadastro e os percentuais do perfil, com a mesma regra dos cards. O preço de venda do anúncio não recalcula essas referências nem é alterado por elas. Dados do produto à esquerda têm rolagem própria e o topo permanece visível; prévia à direita no desktop, áreas empilhadas em tela estreita. Sem referência salva ou percentuais disponíveis, não inventar valores. Preparação do ML e do Magalu seguem o mesmo layout.

Revisão 3.2.0.240 — expansão de blocos: Vendas, Anunciados, Estoque, Produtos cadastrados e Resultados mantêm somente um bloco expandido. Abrir outro pelos controles, busca, atalhos ou pendências recolhe o anterior; filtros e componentes permanecem montados. Pode recolher o bloco atual e deixar todos fechados. Objetivos pendentes continuam ocultos por padrão conforme a .239. A regra não altera expansões dos detalhes internos nem Contas conectadas.

Revisão 3.2.0.239 — objetivos pendentes: na ficha Web do produto, Qualidade do anúncio inicia com objetivos ocultos. Ver objetivos pendentes fica à direita de Revisar anúncio e expande a seção; Ocultar objetivos pendentes recolhe. Fechar/reabrir o produto reinicia oculto. Não altera objetivos, nota ou anúncios.

Revisão 3.2.0.238 — revisão de anúncios: um conflito detectado antes de enviar reconfere os dados automaticamente, mantém as escolhas no rascunho e exige nova conferência/confirmar envio. Não orientar recarregar a página nem redigitar tudo como solução de conflito. Em falha parcial/incerta, conferir os resultados e usar Conferir mantendo rascunho: apenas consulta o estado atual, não repete envios. Permissões, vínculo e conteúdo realmente alterados continuam protegidos. Recarregar dados reinicia a revisão e descarta somente mediante confirmação. Qualidade por conta apresenta a nota real de cada anúncio e o horário calculado pelo ML; o medidor do produto é a menor nota, e as recomendações de entrega, vídeo e promoção podem variar por conta. Não igualar notas nem prometer 70 após uma única mudança. Essa orientação substitui a exigência antiga de descartar o rascunho após qualquer conflito. Demais ambientes sem impacto operacional.
Revisão 3.2.0.189 — estoque zerado: zero confirmado é Sem estoque, não saldo desconhecido. O sincronizador solicita pausa dos anúncios elegíveis; somente pausa/inatividade e saldo remoto zero conferidos permitem o aviso Sem estoque sem pendência. Sem estoque com pausa pendente exige aguardar/conferir os retornos por conta; erros de conexão, vendas pendentes e pausa incerta continuam visíveis. Conferência de importação com zero permite Confirmar saldo zero em Estoques: conferir fisicamente o Online e confirmar no modal; nunca adicionar unidade fictícia. A ação escolhe Online e preserva demais depósitos. Cancelar não grava. Confirmar 0 → 0 também reenfileira a pausa sem autorizar aumento, com revisão/idempotência. Saldo desconhecido permite confirmar inclusive zero, mas não é presumido confirmado. Full/modelos não homologados mantêm restrições; não prometer reativação de pausas manuais nem sucesso só pelo envio. Falha ao registrar fila pode acontecer após confirmar saldo; conferir avisos e repetir a mesma tentativa, sem duplicar movimentação. Substitui a orientação antiga de Adicionar saldo positivo ao chegar a zero. Sem novo fluxo na Gestão Mobile nativa/AvantaVendas, alteração de permissões ou plano.
Revisão 3.2.0.173 — orientação atual, substitui a 3.2.0.158: Novo anúncio e Revisar anúncio trabalham com fotos, descrição e ficha técnica da categoria. Na preparação, Adicionar fotos do computador e a lista Preparar conteúdo para qualidade orientam pelo menos três fotos reais, descrição e características essenciais; buscar nota acima de 70 sem garanti-la. Salvar ficha no cadastro preserva o conteúdo comum entre contas e não publica. Na revisão, as recomendações reais do ML são consultadas ao abrir e agrupadas sem repetições; Atualizar objetivos fica no cabeçalho. Cada objetivo abre o campo correspondente. Fotos são liberadas por conta: contas de catálogo/alcance externo permanecem bloqueadas com motivo, sem bloquear outras contas autorizadas. A IA pode buscar fotos do catálogo pelo EAN exato e completar vazios editáveis com fatos comprovados; conferir fontes e variante. As fotos novas são adicionadas aos destinos indicados, preservando capas e galerias existentes. Preenchimento do rascunho é indicador local, separado da nota real do ML e sem previsão de aumento. Publicar alterações mostra somente seções alteradas e destinos correspondentes, revalida permissões, revisões e alcance antes de enviar. Preços, estoque, identidade e contas bloqueadas não são alterados. Falha parcial/incerta interrompe próximos envios e exige conferir resultados e Recarregar dados, sem retry automático. Cancelar descarta apenas o rascunho, sem desfazer alterações confirmadas. Campos sem API homologada mostram a limitação; nunca prometer edição nem nota garantida. Exclusivo de Marketplaces Web, sem novo fluxo no Mobile/Vendas.
Revisão 3.2.0.156: em Marketplaces, Completar com IA pesquisa dados ausentes na internet por EAN/marca/modelo. Fonte citada, página lida, identidade/variante e trecho literal são verificados; exibe fontes clicáveis e revisão antes de aplicar. Não inventar dados, completar certificações sem comprovação nem sobrescrever valores existentes. Sem prova, abrir Preencher ficha técnica para revisão manual. Novo anúncio e contas têm Ficha técnica complementar com campos editáveis da categoria, opções/unidades; opcionais vazios não bloqueiam. Campos internos/fixos preservados. EAN não garante 70 pontos: qualidade depende de outros critérios do ML. Cota inclui pesquisa web sem aumentar limite mensal. Pesquisa paga exige recibo compatível no servidor.
Revisão 3.2.0.154: Completar com IA pede confirmação curta de uso da cota mensal, sem exibir modelo/custos/reservas internos. Restrições de envio não impedem preparar rascunho; identidade e campos fixos são preservados. Revisar sugestões e confirmar para aplicar. Cada destino é revalidado no envio, com motivo específico de recusa e resultado parcial explícito; nunca prometer autorização do ML nem reenviar automaticamente. Rascunho não salvo é descartado ao fechar. Cota e permissões não mudam. Demais ambientes sem impacto operacional.
Revisão 3.2.0.153: Qualidade do anúncio reúne medidor, Atualizar objetivos e Completar com IA. Pendências reais salvas ficam em botões âmbar que abrem os editores conjuntos ou os detalhes por conta; edição manual separada. Abrir lê somente cache local, sem ML/IA; falta de avaliação não significa tudo cumprido. IA com revisão, orçamento e preço individual preservados; inclui layout Estoque/Preços sugeridos da 3.2.0.152. Demais ambientes sem impacto operacional.
Revisão 3.2.0.152: Estoques/Produtos cadastrados separam saldos, etiqueta de pendência e Preços sugeridos com referência/edição/pesquisa. Sugestões não são preços dos anúncios. Expandir/Recolher separado. Sem alteração de valores/permissões; demais ambientes sem impacto operacional. Aplicado localmente, publicação ainda não confirmada.
Ver no estoque pode ser repetido no mesmo produto. Durante Abrindo produto, Cancelar encerra a tentativa sem salvar; erros de consulta/tempo excedido liberam Tentar novamente. Produto não encontrado pode indicar cadastro removido ou vínculo a conferir, nunca orientar recriação automática. A rolagem não bloqueia a conclusão. Revisão 3.2.0.151, demais ambientes sem impacto operacional.
Em Anunciados, a quantidade de anúncios/contas fica acima dos botões; situações aparecem em etiquetas. Preço anunciado/Preços dos anúncios corresponde aos valores sincronizados do marketplace, não à referência pesquisada. Visualizar não altera preço nem estoque.
Ao abrir ou recarregar Marketplaces, **Vendas** inicia aberto; **Anunciados** e **Produtos e estoque** iniciam recolhidos. Use **Expandir** no cabeçalho para acessar suas listas e ações. A expansão escolhida durante a visita não é desfeita por atualizações de dados; não é salva entre visitas.
No card **Vendas**, **Marketplaces** fica após **Situação**. **Todos os marketplaces** mostra todas as vendas; escolha uma ou mais plataformas disponíveis para filtrar os pedidos, as contas e os contadores deste card. O período e a situação continuam válidos. O cabeçalho conserva contadores globais; abrir vendas por aviso, por situação ou pelo sino limpa o filtro local de plataformas para não esconder o pedido.
Na carga inicial de estoque, **Carregar saldos no local**, **Consultar novamente** e **Fechar** ficam no topo dos resultados. A carga continua disponível para cadastros sem saldo definido, inclusive anúncios antigos de novas contas; não sobrescreve saldo confirmado nem substitui a sincronização automática de vendas.
Em Produtos e estoque, a busca e **Novo produto**, **Importar anúncios existentes** e **Carregar estoque dos anúncios** ficam na mesma barra compacta no computador; no celular, em coluna.
Atualizações automáticas consultam dados em segundo plano e atualizam avisos/contadores no cabeçalho, sem trocar listas, exibir carregamento ou desmontar o pedido/pós-venda aberto. Nova venda continua exibindo popup. Use **Atualizar** do bloco ou o ícone de atualização no cabeçalho para aplicar novidades; o ícone indica novidades e fica bloqueado durante edição/publicação. Escolher filtros ou clicar no sino também usa vendas recentes por ação explícita. Estoque e anúncios continuam sincronizando no servidor, mesmo enquanto a lista visível permanece estável.
Marketplaces inicia vendas em **Todo o período**, **Todas** as situações e **Todas as contas**. Escolher situação ou período no cabeçalho aplica os dados recentes, expande Vendas e volta a todas as contas; por exemplo, Entregues 6 mostra os seis entregues de todas as contas naquele período. Depois use **Conta das vendas** para restringir à conta desejada, mantendo período e situação. Os contadores do cabeçalho continuam globais no período. Selecionar conta para publicar não filtra vendas. Anunciados inicia com **Todas as contas** conectadas e **Situação: Todas**. O seletor **Conta dos anúncios**, no cabeçalho junto aos botões, é independente da conta usada em Novo anúncio. Cada linha identifica a origem; edição, ações e publicação em outra conta usam a origem dessa linha, não a conta do formulário de Novo anúncio. Troca de conta reinicia paginação; fica bloqueada durante edição/preparação. A consulta global é ordenada e paginada no servidor, isolada por empresa.
Após a migração/publicação da revisão 3.0.0.11, **Ativos / em andamento** substitui a seleção Ativo: anúncio sem saldo/pausado/encerrado também entra se houver pedido em curso ou pós-venda pendente. A pendência e o estado original no ML são mostrados separadamente; isso não reativa o anúncio nem repõe estoque. Saldo zero sem pendência fica fora dos ativos. Cancelamentos, reclamações e retornos não finalizados permanecem ativos operacionalmente; falha/permissão negada mantém **Pós-venda a confirmar**, sem inventar encerramento. A rotina reconfere pedidos pendentes e recupera vendas anteriores à ativação com cursor separado, começando pelas mais recentes; as confirmações anteriores ao saldo inicial não dão nova baixa; vendas confirmadas antes da ativação não geram popup de Nova venda. Consultar envio falhou não apaga estado conhecido nem libera etiqueta antiga. Atualizações automáticas continuam só nos avisos; use Atualizar ou escolha filtros para aplicar as novidades à lista. Não afirmar que um pedido específico foi recuperado ou enviado sem conferir os dados reais.
Em Vendas, **Situação** fica ao lado de **Conta das vendas**. A última situação escolhida, aqui ou no cabeçalho, substitui a anterior; os dois seletores ficam sincronizados, sem aplicar duas situações simultâneas. Escolher Situação no bloco mantém conta e período. Nova escolha de situação no cabeçalho volta a todas as contas, aplica o filtro, expande Vendas e rola até o card após atualizar a tela. O título fica abaixo do cabeçalho e das marcas fixas, com espaço; redução de movimento respeitada. Todas e situações sem resultados também levam ao card. **Ver vendas** usa a mesma rolagem. Escolher situação dentro do bloco ou atualizar em segundo plano não rola. Contagens do bloco refletem a conta/período, antes do filtro de situação; as do header continuam globais. Opções ordenadas por quantidade, Todas primeiro. Desktop lado a lado; celular em coluna.
Ao clicar para abrir uma venda, o cabeçalho do pedido sobe para baixo do cabeçalho fixo e recebe destaque de fundo/borda, sem mudar a cor do texto. Fechar não rola a página; atualizações automáticas também não rolam, fecham ou remontam o pedido. Redução de movimento respeitada.
Durante a recuperação do histórico, vendas novas têm prioridade na fila. A recuperação e a conferência recorrente incluem canceladas explicitamente; um aviso ausente não basta para afirmar que não houve venda ou cancelamento.
A seta ao lado da situação da venda aponta para baixo quando fechada e para cima quando aberta. Toda a linha abre/fecha os detalhes; Enter ou Espaço também funcionam.
Os controles do cabeçalho de Marketplaces mostram tooltips padrão abaixo: Início, mês anterior/próximo, Todos, Período, situação, atualização e sino. O ícone de atualização recarrega os dados das listas no AvantaLab, não a página inteira nem envia edições aos marketplaces.
O tooltip do ícone de atualização mostra **Atualizar anuncios**, conforme o rótulo solicitado; sua função permanece atualizar os dados das listas no AvantaLab.
Tooltips inferiores ajustam a largura ao texto e preferem uma linha. Textos longos podem quebrar para caber na tela sem corte.
**Carregar estoque dos anúncios** abre uma confirmação antes da consulta. **Revisar anúncios** só consulta e mostra quantidades; não salva saldos. Depois da revisão, **Carregar saldos no local** pede nova confirmação para gravar. Estoques já definidos, inclusive zero, são protegidos pelo servidor. O saldo confirmado alimenta a sincronização dos anúncios vinculados compatíveis.
Em Marketplaces, a ordem inicial é **Vendas**, **Produtos e estoque**, **Anunciados**; preferências antigas conservam a ordem dos dois blocos anteriores e acrescentam Produtos ao fim. Os seis pontos permitem arrastar os blocos completos (não os itens). Pelo teclado, use setas ou Início/Fim; Escape cancela. A ordem é salva neste navegador por usuário e empresa, sem sincronizar aparelhos ou alterar o ML. Os três blocos têm **Recolher/Expandir** independente no topo e **Recolher** também no rodapé quando expandidos; recolher oculta o conteúdo sem perder filtros, detalhes ou edição. Pelo rodapé, o foco e a leitura voltam ao controle do topo. O sino expande Vendas e mostra todas as contas nos filtros atuais. O recolhimento não é persistido. **Mais recentes** / **Mais antigas** em vendas/anúncios alterna pela data original, não pela sincronização. Nos anúncios retorna à página 1 e fica bloqueado durante edição/preparação. Filtros e contadores não mudam; datas ausentes ficam ao fim. A ordem dos itens não é salva entre visitas.

Em Vendas de Marketplaces, abra o pedido e a faixa Documento e etiqueta. Solicitar DC-e exige perfil PF/PJ não contribuinte e confirmação de que não há solicitação anterior sem retorno. O mesmo botão fica DC-e solicitada e inativo após aceite ou tentativa incerta. O histórico é independente da sincronização e da etiqueta. Expanda Documentos fiscais para consultar situação e arquivos oferecidos pelo ML. NF-e é para PJ contribuinte: importar XML original modelo 55 autorizado em produção (até 2 MB), substituir a NF-e importada antes da impressão ou solicitar emissão pelo Faturador, confirmando certificado A1/cadastro/dados fiscais prontos. Não confundir permissão OAuth com configuração do Faturador. Recurso não localizado (404) não significa ausência de documento. Erro definitivo de envio permite correção; incerteza mantém a reserva. Consultar não emite nem importa. A data de envio programado é um dia civil; impressão/reimpressão só após liberação logística. Downloads de NF-e externa dependem dos arquivos disponibilizados pelo ML. Pós-venda com ações de cancelamento/reembolso/devolução permanece no Mercado Livre. Não afirmar emissão real sem confirmação do provedor.

NAVEGAÇÃO E PERFIS
- Na landing pública, **Nossos apps** apresenta AvantaLab Gestão e AvantaVendas com links oficiais para App Store e Google Play. O Gestão Android já está disponível em https://play.google.com/store/apps/details?id=br.com.avantalab.app; não orientar como Em breve.
- Depois que o acesso Web é iniciado, a landing não reaparece durante o retorno de Google/Apple nem na retomada de uma sessão ativa. Preparando acesso permanece visível até a Gestão abrir; se a confirmação falhar, o sistema retorna ao login com uma mensagem clara.
- O perfil Pessoal gratuito usa a Gestão Mobile. Ao tentar entrar na Gestão Web, ele vê a página de assinatura do Premium Pessoal; assinatura vigente ou cortesia libera o mesmo perfil também no Web.
- O dashboard é a página inicial. Os cards podem ser organizados pelo lápis: mostrar, ocultar, mover entre colunas, expandir, reduzir ou remover da visão.
- Menu reúne perfil, usuários, visual, categorias/despesas, despesas fixas, backup/restauração, módulos e configurações do perfil. No Web, ele abre como gaveta lateral esquerda; Visual e Configurações expandem seus próprios subbotões.
- Sobre apresenta as principais novidades em marcos consolidados e omite alterações exclusivamente técnicas.
- Um login pode ter vários perfis Empresa ou Pessoal. Em Meus perfis, o usuário pode selecionar/destacar um perfil; a troca efetiva usa os controles próprios de troca de perfil.
- Em Meus perfis > Criar novo perfil e em Gerenciar perfis > Criar novo perfil, uma vaga disponível no Business Básico, Business Pro ou Business Premium usa imediatamente a assinatura já contratada; não inicie novo teste nem nova assinatura. Básico permite 1 empresa, Pro até 3 e Premium até 10. Ao exceder as 3 vagas do Pro ou as 10 do Premium, informe que cada perfil adicional custa R$ 14,99/mês, sempre mensal mesmo se o plano principal for anual: a pessoa confirma os dados de cobrança e segue para o checkout da Asaas. No Básico, ao atingir uma empresa, oriente o upgrade para Business Pro em vez de oferecer adicional. O perfil adicional é preparado, mas só recebe acesso após a confirmação financeira; enquanto pendente, atrasado fora da carência, estornado ou encerrado, não deve ser tratado como ativo. A tela verifica o plano e informa as vagas restantes, e o servidor confirma criação e vaga juntos. Somente Gestor Master e Administrador podem consumir a quota. O perfil que recebeu uma vaga não cria outros perfis pela mesma assinatura. Em Assinatura, o gestor pode escolher Criar assinatura própria: o checkout mantém o benefício e a vaga atuais, e somente o pagamento confirmado ativa o plano independente, desfaz o vínculo e devolve a vaga à origem. Se abandonar ou não pagar, nada muda. Cortesia precisa ser revogada pelo administrador do AvantaLab antes da contratação, e módulos avulsos ainda renovados pelo plano de origem precisam ser cancelados. Quando não houver vaga ou plano elegível, um novo perfil Empresa segue independente e oferece teste ou contratação. Ao ativar uma assinatura Business paga, perfis anteriores sem cobrança própria do mesmo Gestor Master podem ocupar as vagas disponíveis sem apagar seu histórico. O Pessoal Premium comprado pela App Store permite até três perfis pessoais do próprio login.
- No perfil Pessoal, Caixinha inicia visível. No perfil Empresa, ela se chama Reserva financeira, inicia oculta e pode ser exibida em Organizar blocos; os aportes continuam registrados como despesa.
- Gestor Master e Administrador possuem ações administrativas; não prometa acesso a um recurso sem confirmar a permissão.
- Em Menu > Configurações > Backup e restauração, Gestor Master, Administrador e Operador Completo consultam e criam Pontos de restauração. Somente Gestor Master restaura ou exclui; restaurar exige digitar RESTAURAR e cria antes um ponto de segurança. O Excel continua somente como backup baixável.
- O sininho avisa Gestor Master e Administrador sobre faturas recorrentes a vencer em 5, 2 e 0 dias e em atraso há 1, 3 e 7 dias. Em cada aviso de assinatura, **Ver assinatura** abre o painel para consultar ou regularizar a fatura.
- Em Assinatura, repetir a contratação reapresenta a cobrança pendente e não gera outra renovação. Iniciar ou cancelar um checkout sem pagamento não reduz os dias restantes do teste. Cancelar uma assinatura paga encerra a renovação e preserva somente o período confirmado como pago. Se o acesso for bloqueado antes do fim desse período, peça ao suporte a conferência da vigência antes de contratar novamente. Cupom não substitui assinatura recorrente Asaas ou App Store ainda vigente.
- Em Assinatura, upgrade para um nível Business superior libera o novo nível imediatamente. Downgrade e mudança mensal/anual ficam agendados para o fim do período pago, sem devolução proporcional, e o gestor pode cancelar esse agendamento antes da data. A redução preserva dados e históricos; perfis acima da nova franquia ficam independentes e usuários ou funcionários excedentes ficam inativos.
- Cada aviso recebido pelo sininho identifica o perfil financeiro de origem. Abrir ou fechar o painel não remove avisos; eles e o indicador do sininho permanecem até usar **Fechar aviso** ou **Fechar todos**.
- Em cadastros e edições de pessoas, Nome completo exige nome e sobrenome, inclusive na conta, no perfil pessoal, em Usuários e Permissões, Controle de Ponto e Recebimentos Presenciais. Erros preservam os campos preenchidos; rascunhos temporários guardam apenas dados não sensíveis e nunca armazenam senhas, confirmações, códigos SMS ou tokens.
- Em Usuários e Permissões, criar exige Nome completo, E-mail, Login, Senha inicial e Tipo de usuário. Editar exige os mesmos dados, mas a nova senha é opcional. O usuário entra com e-mail ou login; se o e-mail já pertencer a uma conta, use Adicionar usuário existente para vinculá-la ao perfil. E-mail e login são conferidos no servidor antes de salvar; em erro, o formulário mantém os valores e o cursor vai ao campo indicado. Funcionários do Controle de Ponto não contam como usuários da Gestão: Business Básico permite 1 usuário, Business Pro até 3 e Business Premium até 10. Ao excluir, uma conta criada internamente só é apagada por completo quando não possui outro perfil, vínculo ou histórico; caso contrário, apenas o acesso atual é removido e a conta continua pesquisável.
- Quando alguém informa o código de um perfil, Gestor Master e Administrador podem analisar o pedido de vínculo de conteúdo na Gestão Mobile em Menu > Configurações > Conta e equipe > Aprovações do Vendas. A tela separa Pendentes e Vínculos, identifica as contas de vendas conectadas ao perfil e mostra Notícias, Divulgação e Catálogo ativos. Esse vínculo não autoriza nem bloqueia o uso independente do AvantaVendas, seus clientes, pedidos, pagamentos ou destino financeiro. Operadores não veem nem podem executar essas ações.
- Ao atualizar a página, sessão inválida, expirada ou de usuário excluído é limpa e retorna ao login; Criar perfil financeiro só aparece para uma conta validada que realmente não possui perfil.
- A conclusão do Tutorial acompanha a conta. Uma falha temporária para consultar preferências não abre o Tutorial nem substitui a configuração existente por valores padrão.

FINANCEIRO
- Para lançar receita, despesa, despesa futura, parcelamento ou despesa fixa, use os controles de novo lançamento/cadastro da página. No Gestão Mobile, o cabeçalho do novo lançamento começa no mês vigente e as setas escolhem o mês e ano que receberão o registro, sem mudar o período do painel. Uma despesa programada aparece como Previsto antes da data, A confirmar no dia e Pendente depois do vencimento; somente a confirmação manual a inclui nos totais, gráficos e resultado realizado.
- Para guardar ou compartilhar uma competência, use **Menu > Configurações > Exportar relatório** na Gestão Web ou **Menu > Exportar relatório** na Gestão Mobile. Escolha **Planilha XLS** para uma relação editável ou **PDF** para relatório. Os arquivos incluem receitas, despesas e previsões do mês escolhido, com data, descrição, natureza, situação e o resumo de receitas, despesas e saldo. A exportação respeita o perfil e, quando houver, o centro de custo atualmente selecionado.
- Para editar uma despesa já registrada na Gestão Web, clique a própria linha no card **Lançamentos do período**: ela vira o formulário de edição na mesma linha. **Cadastrar despesas** serve apenas para administrar tipos e categorias, não para editar um lançamento existente. Em uma despesa parcelada, o editor mostra **Parcela atual** e **Total de parcelas**: se a posição ou o total estiver incorreto, ajuste-os e confirme **Reorganizar parcelas**. A parcela aberta e as próximas serão reprogramadas a partir da data informada; o histórico anterior não é modificado. Para a recorrência completa, use **Menu > Despesas fixas**; editar a linha mensal afeta só aquele mês.
- Em **Configurações**, Gestor Master ou Administrador pode ativar **Centros de custo** no perfil quando o plano for Business Pro ou Business Premium. No Business Básico, a opção informa que é necessário mudar de plano. Com o recurso ativo, o menu permite cadastrar centros por texto ou número e o seletor junto a **Despesas fixas** define o centro dos novos lançamentos avulsos, parcelados e fixos. O Dashboard mostra as despesas realizadas por centro no mês; registros sem centro e receitas continuam no total do perfil. Ao desativar ou mudar para o Business Básico, os dados não são movidos nem apagados e o financeiro volta a ser exibido como um único conjunto.
- Ao incluir, editar, excluir ou confirmar uma receita ou despesa, a Gestão bloqueia a tela com fundo escuro e informa a operação em andamento até o servidor responder. Oriente a aguardar o indicador desaparecer; toques adicionais não iniciam outra solicitação.
- O card Lançamentos a confirmar exibe receitas previstas somente durante a data programada e mantém despesas previstas desde a data até confirmação, edição ou exclusão. Despesas pendentes permanecem na Agenda, nos controles financeiros e no saldo previsto.
- Na importação de despesas (3.2.0.290), o mês herda o centro de custo escolhido e o mostra na revisão. Na tela independente, é obrigatório escolher o centro quando o perfil usa centros. Rascunhos ficam separados por centro; não mova lançamentos antigos nem reimporte lotes para corrigir alocação sem conferência. No novo lançamento, Arquivo aceita imagem de nota, PDF, CSV, TXT, XLS e XLSX. Ao lado, Modelo Excel baixa uma planilha com a aba Despesas para Data, Tipo de despesa, Descrição e Valor e uma aba separada de instruções. A cada download, o sistema consulta novamente os tipos cadastrados no perfil ativo e atualiza a lista usada na importação, compartilhada pelos centros de custo. Tipo de despesa recebe essa lista suspensa com nomes completos, como Água / Energia. Falha na consulta impede baixar modelo com lista antiga; nomes diferentes não são associados por suposição. O arquivo preenchido volta pelo próprio botão Arquivo e sempre passa pela revisão. O tipo informado na planilha é preservado mesmo quando a lista do perfil chega depois; caixa, acentos e espaços não diferenciam nomes. A escolha manual prevalece, sem criar tipos nem aplicar tipos de outro perfil. A revisão não repete descrição e valor original abaixo dos campos, mas conserva os originais para a conferência. Linhas parcialmente preenchidas não desaparecem: Data, Tipo de despesa e Valor ficam destacados e bloqueiam a confirmação até a correção; somente linhas totalmente vazias são ignoradas. Imagem preenche uma nota individual; extratos e faturas em PDF são descartados após a análise e não são armazenados pelo AvantaLab. A revisão pode ser salva no servidor do perfil e retomada em Continuar importação salva, inclusive em outro dispositivo; um rascunho local anterior é migrado ao abrir o sistema atualizado. Quando a descrição corresponder de forma consistente a lançamentos anteriores do mesmo perfil, o tipo pode vir sugerido pelo histórico, mas permanece sempre editável. Descrição e valor a lançar podem ser ajustados por linha; a conferência continua usando o valor original do documento. Quando a soma divergir, oriente a cancelar ou refazer; quando faltar tipo de despesa, o sistema leva o foco à linha pendente. Se a autenticação falhar durante o processamento, o sistema tenta renovar a sessão e repetir a operação uma vez; se a sessão realmente expirar, abre diretamente o login com uma mensagem explicativa, sem voltar à landing page.
- Em /importador-despesas, o usuário informa antes do envio se o documento é extrato ou fatura, ou usa Automático para a detecção automática. Extratos e faturas em PDF aceitam até cinco páginas por envio e três análises mensais por perfil; tickets e notas pequenas por imagem não usam essa franquia. Depois de cada envio, o sistema informa quantos ainda restam no mês. O PDF completo é analisado visualmente por página e coluna. A análise econômica é usada primeiro; se a estrutura ou a soma não conferir, o sistema tenta uma leitura reforçada uma única vez. A IA separa compras e saídas reais de total, limite, vencimento, pagamento mínimo, saldo, compras futuras, simulações e resumo. Em extrato, revisa somente as saídas; em fatura, despesas e estornos/créditos aparecem em áreas separadas. A lista não avança se despesas menos estornos divergirem do total identificado. O usuário escolhe o perfil de destino, seleciona em cada linha um tipo de despesa já cadastrado e pode salvar um rascunho no mesmo navegador. Ao confirmar, data, tipo, descrição e valor são criados em Lançamentos sem duplicar itens do mesmo lote. O PDF original não fica armazenado no AvantaLab nesta etapa. Estornos ainda não geram receitas. A conferência humana continua obrigatória; só afirme que despesas foram lançadas quando a tela confirmar a gravação.
- Parcelamentos criam parcelas nos meses adequados. No Gestão Mobile, toque uma despesa parcelada já lançada para editar sua **Parcela atual** e o **Total de parcelas**; ao confirmar a reorganização, somente a parcela aberta e as posteriores são corrigidas. Despesas fixas são recorrências: para alterar a recorrência inteira, orientar em Menu > Despesas fixas; editar uma linha mensal afeta somente aquele mês.
- Em Ajustes > Cadastrar Despesas, novos tipos entram imediatamente em ordem alfabética nas listas e seletores. Se o cadastro partir de um lançamento aberto, o novo tipo também fica selecionado nele, sem fechar a tela. Inclusões, edições e exclusões do catálogo atualizam também a Gestão Mobile aberta no mesmo perfil.
- Vendas e Serviços Web → Relatórios abre Visão geral. Categorias e tipos levam à configuração; Vendas tem Pedidos, Orçamentos, Faturamento, Produtos mais vendidos, Produtos por cliente e Clientes que mais compram. Gerar relatório abre resultado em página dedicada com Voltar, PDF e Excel formatados. Voltar conserva filtros, assim como navegar entre tipos dentro da área. Limpar filtros os apaga; sair da área ou trocar de empresa elimina a sessão e a próxima entrada abre Visão geral sem filtros. Nada é persistido. Exportações incluem todas as linhas, não só as 50 visíveis, e usam o mesmo resultado; custos, financeiro e exportação respeitam permissões. Cancelados/devolvidos não compõem rankings de faturamento, produtos usam preços após descontos sem frete e estoque é posição atual. Relatórios são somente leitura.
- Ao acessar um campo dos filtros por clique, toque ou teclado, o quadro de configuração desliza suavemente até abaixo do cabeçalho fixo; respeita a preferência do dispositivo por movimento reduzido.
- Filtros de cliente, produto e serviço aparecem antes das datas, vazios com placeholder; digitar mostra sugestões, permite múltiplas seleções e, sem selecionar, inclui todos.
- Indicadores de estoque, faturamento e nota fiscal usam três posições fixas de mesma largura, inclusive quando a nota é clicável, mantendo o alinhamento vertical entre pedidos.
- Recebimentos identifica ações pelo número comercial do pedido e cliente; UUID interno removido dos títulos, detalhes e opções visíveis de parcelas, preservando vínculos internos.
- Nas ações do pedido Web, Registrar devolução total foi removido para evitar duplicidade. Estornar baixa de estoque devolve produtos ao saldo sem alterar faturamento ou nota fiscal, com confirmação. Editar pedido fica inativo e explica o que falta estornar (estoque e/ou faturamento); depois dos estornos necessários, pode voltar ao rascunho. A consulta de estoque fica no menu Estoque.
- Recebimentos Web oculta parcelas canceladas ou integralmente estornadas da lista e dos seletores, preservando histórico interno. Refaturar mostra as novas parcelas com situação própria, sem herdar Estornado. Estornos pendentes continuam visíveis.
- SVGs de estoque e faturamento atualizam ao receber a confirmação do servidor, sem esperar consultas auxiliares. Verde continua significando operação confirmada.
- Relatórios e gráficos dependem do perfil e período selecionados. Clicar em totais por categoria pode abrir os lançamentos que formam o valor.
- Backup e restauração operam sobre o perfil ativo e devem ser usados com cautela; explique a opção exibida antes de orientar substituição de dados.

AGENDA, AVISOS E MÓDULOS
- Em **Vendas e Serviços > Novo pedido**, os itens têm nome completo com quebra de linha e subtotal destacado. **Controlar estoque neste pedido** começa desligado no acesso integrado: permite confirmar e faturar com saldo zero, sem reservar ou baixar estoque no AvantaLab. Ao ligar, exige saldo disponível e mantém as reservas e baixas normais. A escolha não muda o catálogo nem dispensa cadastro fiscal completo; a NF-e permanece somente em homologação, sem valor fiscal.
- No filtro de **Custos e Precificação > Produtos e serviços**, as opções são **Todos os catálogos** e os nomes dos catálogos ativos. Catálogos inativos não podem ser selecionados nesse filtro; se o catálogo escolhido for desativado, a lista volta para **Todos os catálogos** sem apagar os cadastros.
- Em **Custos e Precificação > Produtos e serviços**, o seletor da lista inicia em **Todos os catálogos**. Escolher um catálogo mostra apenas seus produtos ou serviços e atualiza as contagens; a busca continua dentro do catálogo escolhido. O filtro não muda o vínculo dos itens nem o destino de novos cadastros. Em **Novo produto** ou **Novo serviço**, escolha o destino no campo **Catálogo** do formulário. Ao trocar o filtro, a seleção em lote é limpa.
- Em **Produtos e serviços**, o botão **Sugerir** ao lado de **Código interno** abre apenas as sequências reconhecidas na empresa atual. A lista prioriza prefixo, categoria, marca e tipo; ela nunca preenche o código sem escolha. Sem padrão reconhecido, informe manualmente o primeiro código.
- Um item ativo do **catálogo local de Custos** fica **Em estudo** enquanto **Disponível no catálogo** estiver desmarcado: pode ser organizado e precificado internamente, mas não entra no catálogo local publicado. A fonte externa, quando existir, permanece independente. Mercadorias exigem **NCM** e **unidade tributável** no cadastro; o regime e os parâmetros tributários são definidos em **Editar cadastro do perfil > Dados fiscais**. Na emissão, a regra fiscal escolhe natureza da operação e CFOP conforme a operação e o destinatário. Código interno repetido não pode ser salvo; a Gestão avisa e coloca o cursor no campo para correção.
- Em **Conteúdo AvantaVendas > Produtos**, **Novo catálogo** cria um catálogo próprio e **Gerenciar catálogos** permite editar, ativar ou desativar sua distribuição. O selo verde **Ativo no AvantaVendas** identifica somente os catálogos enviados à equipe. Em **Custos e Precificação > Catálogos**, cada card separa **Vendas e Serviços** e **AvantaVendas**, cada um com **Ativar** e **Desativar**; um destino nunca altera o outro. Produtos e insumos de uso interno podem permanecer ativos somente em Vendas e Serviços, sem visualização pelos vendedores. As ações atualizam o card diretamente, sem confirmação nem aviso de sucesso; somente falhas são informadas. Os produtos de todos os catálogos ativos no AvantaVendas compõem a lista comercial, enquanto cadastros, imagens, preços e histórico dos desativados permanecem preservados. **Gerar ZIP** exporta apenas um catálogo ativo no AvantaVendas. No card **Novo catálogo**, o usuário pode baixar o modelo Excel, importar produtos e conferir erros por linha antes de **Criar com produtos**; só Nome é obrigatório, códigos vazios são gerados em sequência no novo catálogo, e a gravação é integral sem insumos. Sem preço, o produto não é distribuído; sem NCM/unidade tributável, não é habilitado para uso fiscal. **Fonte externa** e catálogo de **Custos e Precificação** são origens separadas.
- Agenda reúne lembretes e despesas previstas/fixas/parcelas. Lembretes podem repetir em diferentes frequências.
- Projetos é um módulo exclusivo da Gestão Web. Gestor Master ou Administrador ativo, inclusive quando adicionado posteriormente ao perfil, visualiza o catálogo e instala em Menu > Módulos: no Business Básico custa R$ 14,90 por mês; no Business Pro ou Premium está incluso. Uma cortesia segue exatamente o plano escolhido pelo Admin. Se o catálogo não carregar, a tela informa a falha e oferece Tentar novamente; não interprete esse estado como ausência de módulos. Quando instalado, o botão Projetos abre uma tela total na mesma guia; **Sair** retorna à Gestão e preserva o perfil ativo. Uma conta sem assinatura ou sem instalação também vê um único botão **Projetos** com o selo **Compartilhado** quando recebeu algum projeto: esse modo não libera criação, importação ou administração. Ao instalar, o mesmo botão assume o modo completo. Na página, cards próprios e recebidos de diferentes contas aparecem juntos; cada recebido identifica a empresa de origem e a permissão, e nomes iguais continuam separados pela origem. O link abre o projeto exato, enquanto **Início** retorna ao perfil do convidado. O módulo usa exclusivamente o modo claro ou escuro salvo em Ajustes do perfil, nunca a configuração automática do computador; Gestor Master e Administrador podem alterná-lo no ícone de Ajustes do próprio módulo. A mudança visual ocorre imediatamente enquanto a confirmação é salva em segundo plano; se a gravação falhar, o estado anterior é restaurado e a tela informa o erro. No Mapa de um projeto, Ocultar cabeçalho amplia a área de trabalho navegável em toda a tela e Exibir cabeçalho permanece flutuante no canto superior direito. Gestor Master, Administrador e Operador Completo criam e alteram todo o conteúdo; Operador Simples somente visualiza. Em **Compartilhar acesso**, informe nome e e-mail nos campos compactos, escolha o acesso e use **Verificar e adicionar** na mesma linha; a lista identifica o projeto atual e o mesmo e-mail não pode ser cadastrado duas vezes nele. Se o vínculo já existir, ele é reapresentado sem alteração; a mesma pessoa pode receber acesso a outros projetos. O X fecha sem salvar o rascunho, e **Copiar link** confirma a cópia no próprio botão. Somente Gestor Master ou Administrador instala, oculta ou remove o módulo. Cancelar uma assinatura mantém o acesso até o fim do período pago, e remover nunca apaga projetos ou participantes.
- Custos e Precificação é um módulo exclusivo da Gestão Web. Gestor Master ou Administrador instala em Menu > Módulos: no Business Básico custa R$ 14,90 por mês; no Business Pro ou Premium, a instalação não gera cobrança extra. Uma cortesia segue exatamente o plano escolhido pelo Admin. O botão **Custos e precificação** abre uma página total com Visão geral, Produtos e serviços, Tabelas de preços, Insumos e recursos, Simulações e Histórico de custos. Ao abrir Custos diretamente sem um perfil identificado, a Gestão pede a seleção e retorna ao módulo na mesma origem. Em **Produtos e serviços**, a abertura padrão é uma lista com abas **Produtos** e **Serviços**, busca e menu no fim de cada linha. Esse menu abre o cadastro detalhado ou **Editar listas de preços**, que reúne todas as tabelas ativas do mesmo item para uma única confirmação. **Novo produto** e **Novo serviço** abrem o cadastro detalhado e mantêm a faixa horizontal dos itens já cadastrados. Custos usa um **catálogo local** separado de qualquer fonte externa: **Situação** mostra Ativo ou Inativo e **Catálogo local** mostra No catálogo ou Fora do catálogo, inclusive para itens inativos. A primeira coluna permite selecionar um, alguns ou todos os itens filtrados e aplicar **Adicionar ao catálogo**, retirar, ativar ou inativar; a explicação aparece abaixo da escolha e o botão **Confirmar** executa. Uma opção já aplicada a todos os selecionados fica indisponível; em seleção mista, a ação continua disponível para ajustar somente os itens necessários. Essa ação em lote muda apenas a disponibilidade ou a situação dos itens locais; nunca substitui preço, imagem, estoque, fornecedor, composição ou dados fiscais. Itens locais começam fora do catálogo e só entram no catálogo local publicado quando forem selecionados. Em **Insumos e recursos**, **Habilitar como item fiscal** preserva o mesmo código e custo da composição e cria ou atualiza o cadastro mestre para estoque e emissão, sem divulgar o insumo para venda. NCM e unidade tributável são obrigatórios; origem e código de barras são complementares. CFOP e natureza não pertencem ao insumo: são escolhidos uma única vez pela operação da nota. Produtos prontos e insumos selecionam o mesmo **Fornecedor** ativo da empresa, mesmo quando o produto não tiver composição. Os preços, porém, são independentes: **Preço de venda da empresa** e as tabelas comerciais pertencem à Gestão; **Preço sugerido de revenda** é preenchido em Conteúdo AvantaVendas > Catálogo e é o único valor financeiro enviado ao distribuidor. O custo interno da empresa não é exibido nem enviado pela divulgação. O cadastro aceita imagem opcional, código interno obrigatório com apoio para a próxima sequência, dados fiscais, preço interno de venda e composição por insumos. Em Tabelas de preços, a Tabela padrão acompanha o preço interno principal e políticas adicionais podem ter valores próprios; ao criar uma tabela, informe somente o nome, pois o identificador técnico é gerado automaticamente. Essas tabelas não são carregadas, exibidas nem gravadas nos pedidos do AvantaVendas. Exportar Excel baixa uma linha por produto com Preço padrão e uma coluna para cada tabela existente. Importar Excel abre Importar preços: cada tabela tem uma chave, inicialmente desativada; ativar libera a escolha da coluna do arquivo. A mesma coluna pode atender várias tabelas. Limpar seleção desativa todas. Revisar importação mostra os preços atuais e novos, Confirmar importação grava somente os preços escolhidos, com histórico. Dados cadastrais, fiscais e estoque permanecem preservados. Arquivos antigos AvantaLab v2/v3 e externos com Código e Nome são aceitos quando a identificação é segura. Preço vazio preserva, zero substitui; valores iguais não geram gravação. Mudanças depois da revisão exigem revisar novamente. Tabelas sem preço próprio continuam herdando o preço padrão. Uma migração administrativa de catálogo legado cria backup antes de substituir somente dados de teste, recusa histórico comercial e grava saldo inicial ou correção como evento auditável; os produtos permanecem fora do catálogo até publicação humana. Simulações são estudos independentes e o histórico registra versões quando custo ou preço sugerido interno mudam. Gestor Master, Administrador e Operador Completo editam; Operador Simples somente visualiza. Remover ou cancelar o módulo nunca apaga produtos, composições, cenários ou histórico.
- Vendas e Serviços é um módulo exclusivo da Gestão Web e depende de Custos e Precificação. Durante a finalização, aparece em Menu > Módulos somente no perfil empresarial Tridium. No Business Pro ou Premium, Gestor Master ou Administrador usa **Instalar**; no Business Básico, usa **Assinar** por R$ 14,90 mensais. Depois da instalação, **Acessar** aparece no próprio card do catálogo e **Vendas e serviços** também aparece no menu, abrindo a página total na mesma guia. O cabeçalho contém **Início**, a marca AvantaLab e **Ajustes**; o perfil empresarial já vem do acesso pela Gestão e a tabela padrão é carregada internamente, sem seletores no topo. A página usa a cor primária desse perfil em seus botões, navegação e destaques, com azul institucional quando a cor não estiver disponível. No menu esquerdo, **Novo** oferece Cliente, Fornecedor e Produto além das operações comerciais: Cliente abre o formulário próprio, Fornecedor grava o parceiro do perfil para uso nas entradas de estoque e Produto abre o cadastro mestre em Custos e Precificação. Enquanto Novo está aberto, a tela fica escurecida; clique fora ou Escape fecha a seleção. Quando Produto foi aberto por esse atalho, ou quando **Produtos e serviços > Abrir origem em Custos** é usado, Custos mostra **Voltar** e retorna diretamente ao Vendas do mesmo perfil; ao abrir Custos diretamente pela Gestão, o cabeçalho continua mostrando **Início**. As descrições de NF-e e NFC-e não mostram os números técnicos dos modelos ao usuário. Perfis pessoais não exibem nem instalam o módulo. A liberação pertence ao perfil empresarial, independentemente de qual usuário autorizado o acessa. Os dados do emitente e os parâmetros tributários vêm de Dados cadastrais do perfil ativo; certificado A1, clientes, operações e referências de XML/DANFE permanecem vinculados à mesma empresa. NCM e unidade tributável ficam no produto; a regra fiscal da emissão determina a natureza e o CFOP conforme operação e destinatário. O login é usado somente para conferir vínculo, permissão e autoria da auditoria. Ao abrir o módulo, aguarde o nome do perfil e os contadores reais: se perfil, permissões ou catálogo ainda não forem confirmados, os dados ficam ocultos e nunca são substituídos por exemplos. No retorno de Custos, a mesma proteção permanece ativa; se a confirmação demorar demais, use **Tentar novamente**. Vendedores e responsáveis técnicos vêm dos usuários ativos do perfil. No cadastro do cliente, **Buscar CNPJ** e **Buscar CEP** consultam fontes reais e identificam o código municipal; revise os dados retornados. **Situação da inscrição estadual** e **Consumidor final** são informações independentes e ambas precisam ser conferidas. Em **Regras fiscais**, revise todas as regras ativas de cada tipo de nota habilitado; responsável, data não futura e confirmações tributárias são obrigatórios. CFOP incompleto, opção desconhecida ou inscrição estadual exigida pela regra bloqueiam a preparação. As regras iniciais são sugestões pendentes e nunca devem ser confirmadas pela Ava sem o responsável fiscal. Cliente, fornecedor, recebimento e estoque só fecham após a confirmação da Gestão; em falha, o preenchimento permanece aberto. A carteira e o relatório do cliente usam apenas operações e parcelas persistidas do perfil. Na Central Fiscal, **Certificado ativo** confirma apenas o A1; revisão fiscal e conexão com o autorizador aparecem separadamente. Só oriente o uso quando a tela mostrar **NF-e de teste disponível**: isso permite numeração, assinatura, transmissão, protocolo e documentos exclusivamente na homologação da SEFAZ-SP, sem valor fiscal. Nunca oriente emissão em produção; o ambiente de produção fiscal permanece bloqueado. AvantaVendas e Conteúdo AvantaVendas não participam desse fluxo.
- A orientação anterior que menciona exclusivamente SEFAZ-SP foi substituída: em homologação de NF-e modelo 55, a Gestão Web usa o autorizador oficial correspondente à UF do perfil empresarial. Produção fiscal, contingência, NFC-e e NFS-e permanecem bloqueadas.
- Em Usuários na Gestão Web, o gestor escolhe Financeiro e os módulos concedidos ao usuário em cada perfil empresarial. O papel continua determinando operações internas. Na Web, sem Financeiro, login abre o único módulo disponível ou a área Meus módulos; Início retorna à seleção. No app nativo, mantém o início habitual com cards financeiros ocultos, chaves bloqueadas e + desabilitado; Conteúdo AvantaVendas abre somente pelo menu no popup oficial. Módulos negados ou inativos não aparecem como atalhos. Sem módulo disponível, procure o gestor. Gestor Master mantém a Gestão. Uma URL não contorna a permissão. Conteúdo AvantaVendas é administração de publicação e não substitui o acesso independente do vendedor ao AvantaVendas.
- O sino mostra avisos e lembretes. Push depende de permissão do aparelho e da infraestrutura; nunca confirme entrega sem evidência.
- No card Saldo do mês, passar o mouse ou focar as linhas Inicial, Final e Previsto mostra como cada valor é calculado.
- Controle de Ponto é módulo opcional. No Business Básico, ele é contratado separadamente e aceita até 10 funcionários ativos; o Business Pro inclui até 30 e o Business Premium inclui quantidade ilimitada. O servidor aplica o limite tanto no cadastro quanto na reativação, sem apagar funcionários inativos ou seus históricos. Funcionários acessam /ponto; somente Gestor Master e Administrador vinculados à empresa configuram e administram o módulo — operadores não o enxergam. A tela do funcionário mantém **Bater ponto** como ação central e mostra Entrada, Saída para refeição, Retorno e Saída ao redor, com estados concluído, próximo e pendente; localização, facial, registros, ajustes, ajuda e saída ficam em cards e atalhos compactos. Funcionário sem dias de trabalho marcados fica em Escala variável: pode registrar ponto em qualquer dia, mas faltas, atrasos e lembretes automáticos dependem de escala fixa programada. A aba Facial prepara o adicional de reconhecimento facial: o gestor seleciona os funcionários e confirma que eles serão informados sobre o uso dos dados faciais e que a empresa disponibilizará procedimento alternativo quando a validação não puder ser concluída. O preço é R$ 14,90 por funcionário ao mês, com referência de até 120 verificações. Apenas o funcionário individualmente habilitado vê o cadastro facial e, depois de ativo, confirma a identidade antes de marcar; os demais seguem a marcação comum sem bloqueio facial. Essa separação também é preservada se o aparelho estiver com uma versão anterior do PWA em cache. A validação facial orienta o funcionário antes de abrir a câmera, mantém a captura dentro do oval e, após a aprovação, aguarda **Continuar** para concluir o cadastro facial ou registrar a batida pendente; falhas permitem preparar uma nova tentativa e Cancelar retorna sem registrar. Somente a imagem de referência do cadastro permanece no armazenamento privado; as capturas das batidas são comparadas em memória e descartadas, mantendo no histórico apenas o resultado técnico da validação. Em Relatórios, o seletor recebe borda institucional e fundo azul sutil ao escolher funcionário específico; De, Até e Buscar registros ficam na mesma linha em telas amplas e usam controles compactos. No seletor de ano, o rótulo ANO fica centralizado abaixo do número. Ao buscar um funcionário, cada dia de trabalho sem entrada aparece como Falta, com borda e etiqueta vermelhas; as exportações Excel e PDF usam a mesma informação. As linhas de dia dos relatórios ganham destaque cinza claro ao passar o mouse. O card Pontualidade na entrada informa Pontuais, Atrasos, Adiantados e o total de dias avaliados, centralizados junto do horário previsto; Faltas no período aparece logo abaixo. Para encerrar o acesso, o gestor desmarca Funcionário ativo e salva: login e novas marcações são bloqueados, mas o histórico permanece disponível nos relatórios; o mesmo controle reativa o acesso se houver vaga no plano. A aba Auditoria registra marcações, cadastros e mudanças de acesso e pode ser consultada por gestores. Após cada marcação, o funcionário vê um comprovante com código persistido e pode imprimi-lo. Em Conformidade REP-P, gestores baixam AFDs, disponibilizam o manual e geram o Espelho de Ponto Eletrônico do funcionário selecionado na aba Relatórios; o /admin mantém somente certificado e registro INPI. A saída legal só é válida em produção com certificado ICP-Brasil vigente.
- A contratação facial é separada do Business Básico, Pro e Premium. A Gestão Web mostra o resumo antes de gerar a cobrança na Asaas e só libera o cadastro após a confirmação. Inclusões no ciclo são proporcionais; ao desmarcar quem já usa facial, **Salvar alterações** aplica a remoção imediatamente, reduz a próxima mensalidade e não abre pagamento, inclusive em configurações anteriores à cobrança. Ao retirar o último funcionário, o adicional é desativado imediatamente. Não há devolução ou crédito pelo período atual. O cancelamento pode manter o uso até o fim do período pago ou desativar imediatamente. Atrasos têm três dias de carência. Em qualquer pendência financeira, quem não estiver com facial liberado registra o ponto normalmente, sem abrir câmera.
- O console global em /admin pode ser instalado separadamente como Avanta Admin. O PWA possui identidade e escopo próprios e não substitui os aplicativos Gestão, AvantaVendas, Ponto ou Recebimentos.
- Em /admin > Consumo, o card Twilio apresenta saldo quando a conta principal de cobrança estiver configurada, custo do mês e resumo das verificações SMS dos últimos 30 dias; as credenciais permanecem restritas ao servidor.
- Em /admin > Consumo, o card AWS · Reconhecimento facial reúne custos, créditos e indicadores úteis do histórico facial. Métricas técnicas de infraestrutura e franquias específicas continuam disponíveis internamente, mas não são exibidas no card; seus avisos técnicos também ficam ocultos. Credenciais e identificadores da conta não são expostos no navegador.
- Só oriente telas, rotas, módulos e projetos efetivamente plugados ao sistema publicado. Projetos em desenvolvimento, protótipos e centrais isoladas não fazem parte da orientação até sua integração oficial.
- Em /admin > Perfis, campo de nome, filtros, ordem, quantidade por página e busca se reorganizam em telas estreitas sem cortar controles.
- Operações de Campo é módulo opcional e invisível para operadores. Gestor Master e Administrador instalam em Menu > Módulos e administram em Menu > Operações de Campo: empresas atendidas, pontos de cobrança, colaboradores, conferência, devolução, divergência e estorno. No cadastro de clientes, CEP preenche rua, bairro, cidade e UF; número e complemento são concluídos manualmente. Nome, Valor contratado e vencimento são os únicos campos obrigatórios; responsável, contato, e-mail e endereço são opcionais. O valor é exibido como Valor contratado. Clientes usam Recebimento para indicar uma única frequência e regra: dias da semana; dia-base quinzenal (a cada 15 dias); dia mensal; ou mês inicial e dia para ciclos trimestral, semestral e anual. Trocar a frequência substitui somente previsões automáticas futuras ainda não recebidas e preserva atrasos, pagamentos e histórico. A partir do cadastro, o sistema gera parcelas previstas somente para o horizonte móvel dos próximos 12 meses e, após o vencimento, passa automaticamente as não recebidas para Em atraso. Empresas, Colaboradores, Conferência, Próximo a vencer e Inadimplentes não usam competência mensal. Conferência reúne todos os recebimentos aguardando confirmação; Inadimplentes reúne todos os atrasos abertos e nunca inclui situação Previsto; Próximo a vencer mostra todas as cobranças previstas para os próximos 30 dias; essas duas últimas tabelas não repetem coluna de situação. As consultas carregam todos os lotes de lançamentos, inclusive quando o perfil ultrapassa mil registros. Previsões futuras alimentam o total dos próximos meses sem expor a composição detalhada; nesses meses, Visão geral e Resultados mostram somente o total Previsto. Colaboradores acessam /recebimentos/colaborador com CPF e senha próprios; esse login não é o do Ponto nem o da Gestão. Após esse login online autorizado, o aparelho pode restaurar por até 30 dias a última base sincronizada sem sinal; **Recebimentos** e **Serviços** salvam o atendimento primeiro na fila local, mostram a pendência e reenviam automaticamente ao reconectar. Cada envio leva uma chave única, portanto uma tentativa repetida não cria segundo recebimento, comprovante ou assinatura. Sair apaga a autorização, a base e a fila deste aparelho; a revogação de acesso também é aplicada na próxima conexão. Todos os campos de senha do módulo possuem ícone de olho para exibir ou ocultar o conteúdo. Em Colaboradores, editar permissões não exige nova senha; preencha e confirme uma nova senha apenas para redefinir o acesso. No header desse PWA, a empresa gestora que criou o vínculo aparece como título principal e a operação atual como linha secundária. O login mantém o fundo padrão com a marca; Preparando, Carregando e Validando usam o card oficial sem repetir o nome AvantaLab. Recebimentos e Serviços exibem uma faixa inferior com Solicitação por Voz e ajuda própria de cada sistema somente quando **Comando por voz** está permitido para o colaborador. Quando a permissão é desativada, acionador, ajuda, faixa e espaço reservado desaparecem juntos; ao reativá-la, toda a estrutura retorna sem exigir novo login. O PWA relê essa permissão para o colaborador autenticado em tempo real, ao retomar a tela e em verificação periódica de contingência. Em Recebimentos, o colaborador pode dizer cliente, valor e forma; em Serviços, pode dizer cliente, data e tipo para agendar. A IA apenas interpreta e pesquisa, a confirmação permanece obrigatória e a execução usa as mesmas funções oficiais. Empresas e locais novos entram automaticamente na pesquisa autenticada e no vocabulário curto da próxima transcrição, sem cadastro manual de nomes alternativos. Uma resposta curta completa a dúvida atual; uma solicitação claramente nova cancela e substitui o rascunho em andamento. Concluir um serviço por voz não é permitido porque assinatura e avaliação continuam obrigatórias na tela. Ao lançar pagamento, a fila mostra todos os vencidos e somente o próximo vencimento futuro; enquanto houver item programado, exige selecionar empresa e título antes de habilitar a confirmação, não oferece lançamento avulso e formata o valor recebido em moeda brasileira com duas casas. A forma de pagamento é obrigatória e aparece ao lado do valor, em ordem alfabética. O colaborador pode anexar uma imagem JPG, PNG ou WebP de até 6 MB; ela permanece privada e vinculada ao lançamento durante conferência, baixa, devolução, divergência e estorno. Gestores e administradores abrem o arquivo por acesso temporário em Conferência ou no histórico de Recebimentos. Registros antigos sem forma de pagamento exigem a escolha na conferência antes da baixa. Recebido hoje usa recorte diário; Aguardando mantém o saldo acumulado até todas as confirmações pendentes serem concluídas. Fora do modo instalado, o login mostra Instalar: usa o prompt nativo quando disponível ou orienta Compartilhar > Adicionar à Tela de Início. Remover o módulo bloqueia o PWA sem apagar dados. A integração com Receitas é ativada junto com o módulo e sincroniza automaticamente valor e data no mesmo mês após confirmação, alteração ou estorno. No card Total recebido e confirmado, Atualizar títulos muda apenas o nome da entrada e da etiqueta, atualiza imediatamente as entradas vinculadas e recarrega a tela de Receitas; Retirar das receitas exclui os lançamentos vinculados e interrompe a sincronização sem apagar recebimentos, e Adicionar às receitas pode reativá-la. O card não repete no topo o valor já exibido como Total recebido e confirmado.
- Atualização 1.33.0.09: o aviso de **Serviço** salvo sem conexão é um card importante central, com **Entendi**; ele afirma somente que o registro está protegido no aparelho e será enviado automaticamente ao reconectar.
- Atualização 1.33.0.08: ao finalizar um **Serviço** sem conexão no PWA do colaborador, a execução é salva imediatamente neste aparelho e o rodapé informa que será enviada automaticamente ao reconectar. Não mostre **Operação concluída** nem diga que já chegou à Gestão antes de confirmação real do servidor.
- Atualização 1.33.0.07: na Gestão Web, o seletor de **Centro de custos** abre a lista abaixo do campo e fecha ao escolher, clicar fora ou pressionar Escape; **Despesas fixas** permanece alinhado aos controles do cabeçalho.
- Atualização 1.33.0.06: no Dashboard da Gestão Web, o card **Centros de custo** tem um botão de olho próprio para ocultar ou mostrar somente seus valores.
- Atualização 1.33.0.05: na Gestão Web, o seletor de **Centro de custos** mantém a mesma largura de **Despesas fixas** antes dos comparativos; a correção da fila offline de Operações de Campo não altera o comportamento orientado pela Ava.
- Atualização 1.33.0.04: no PWA do colaborador, a rede riscada aparece somente sem conexão e o número no cabeçalho abre a fila local real de atendimentos aguardando sincronização. Sem rede, a Solicitação por Voz fica cinza e indisponível em **Recebimentos** e **Serviços**; os fluxos manuais seguem disponíveis e a voz retorna com a conexão.
- Na regra atual de voz em Serviços, **registrar serviço** localiza o cliente e a execução pendente e abre o formulário oficial no nome de quem recebeu; não conclui nem grava o atendimento. Nome, assinatura e avaliação continuam obrigatórios na tela. **Agendar serviço** usa cliente, data e tipo: Interna, Revisão ou Extra.
- Regra atual de Operações de Campo: **Dia de vencimento** é obrigatório e gera uma única cobrança mensal, ajustada ao último dia em meses mais curtos. **Execução do serviço** guarda separadamente a frequência semanal, quinzenal, mensal, trimestral, semestral ou anual e seus dias de referência para controle operacional; ela não altera as cobranças. Cadastros existentes mantêm o dia que já usavam e todo o histórico continua preservado; apenas previsões automáticas futuras sem recebimento são recriadas no novo calendário mensal.
- Em um **Local agrupador**, a **Execução do serviço** é configurada no próprio local. Clientes dentro dele começam com **Herdar a programação do local** ativado: veem a referência do local sem poder alterá-la. Ao desativar a herança, podem escolher datas próprias; essa decisão não muda o dia de vencimento mensal nem qualquer lançamento financeiro já existente.
- A navegação de Operações de Campo começa, à esquerda, com **Visão geral**, **Resultados**, **Empresas** e **Colaboradores**, em área neutra. As áreas seguintes têm rótulos externos: **Recebimentos** contém Recebimentos, Conferência, Próximo a vencer e Inadimplentes; **Serviços** contém Realizados, Pendentes, Atrasados, Avisos e Agendamentos. Cada área usa uma cor própria, há respiro antes do AvantaCard e a pílula desliza como no menu da Gestão, em verde dentro de Serviços. A agenda nasce da frequência de execução do cliente ou do Local agrupador herdado; a implantação começa hoje e pré-cria 30 dias, sem criar atrasos artificiais para cadastros existentes. Serviço pendente após a data programada torna-se Atrasado. Uma confirmação realizada coleta nome do cliente atendido, assinatura e avaliação; avaliação **Regular** cria Aviso, com observação opcional, que Gestor ou Administrador conclui depois do tratamento.
- Em Colaboradores de Operações de Campo, as permissões do aplicativo separam **Recebimentos**, **Serviços**, **Agendamento**, **Controle de ponto** e **Comando por voz**. Pelo menos uma das quatro permissões operacionais é obrigatória. A voz nasce autorizada para colaboradores existentes e novos; ao desmarcá-la, a faixa inferior e o acionador somem somente no PWA daquele colaborador, sem mudar os outros acessos. **Agendamento** permite criar atendimentos manuais **Interna**, **Revisão** ou **Extra** sem tocar em cobranças. No PWA de Operações em Campo, quem tem Recebimentos e algum acesso de Serviços escolhe a operação após o login e usa **Trocar sistema** no topo. Em **Serviços**, o colaborador seleciona empresa e cliente/local, identifica quem recebeu, captura assinatura em tela e escolhe **Bom** ou **Regular**; nesta última pode escrever a experiência ou enviar sem observação. O registro aparece nos serviços Realizados e avaliações Regulares chegam aos Avisos. Ao selecionar uma empresa, agendamentos manuais pendentes do dia aparecem como alerta e somente somem quando forem registrados.
- **Operações de Campo** abre em página própria, com botão **Início**, marca AvantaLab e **Ajustes** no cabeçalho. O AvantaCard de Administração cresce com as linhas carregadas e a rolagem acontece na página, sem barra interna. No endereço de empresa, local ou cliente, **Tipo de nível** e **Número / identificação** registram referências como Andar 12, Piso G ou Subsolo 2, sem listas longas e sem modificar endereços históricos.
- Na regra atual, a **Visão geral** de Operações de Campo não apresenta valores: **Recebimentos** resume programados, recebidos em campo, confirmados, em conferência, divergências, devolvidos e atrasados; **Serviços** resume programação, execução e qualidade. Valores, gráficos e comparações financeiras ficam somente em **Resultados**. A engrenagem abre **Ajustes de Operações de Campo**: nela Gestor Master e Administrador configuram o nome e a etiqueta da entrada, ativam ou retiram o envio ao resultado financeiro e escolhem a base **Recebido e confirmado** ou **Programado no vencimento**. A primeira continua sendo o padrão de perfis existentes. A troca recalcula apenas as entradas automáticas desse módulo em todos os meses; os demais lançamentos e históricos permanecem preservados. O mesmo painel permite salvar o modo escuro do perfil, aplicado imediatamente no módulo.
- Na listagem web de Recebimentos Presenciais, o popup aproveita a largura disponível e reorganiza cada lançamento quando o card fica estreito. Datas usam ano com dois dígitos, o valor contratado aparece como Valor e não existe coluna redundante de tipo. Gestor e Administrador podem estornar qualquer recebimento efetivamente lançado, inclusive antes da conferência; o motivo é obrigatório e a cobrança volta a Previsto ou Em atraso conforme o vencimento.
- Na Conferência de Recebimentos Presenciais, Valor contratado, Valor declarado, Diferença, Forma de pagamento e Comprovante ocupam uma única faixa no desktop e se reorganizam quando o card fica estreito; observações e ações permanecem abaixo.
- Conteúdo AvantaVendas, quando instalado, reúne catálogo, divulgação e novidades para publicação. No Web, Gestor Master, Administrador e Operador Completo acessam esse botão; somente Gestor Master e Administrador instalam ou removem o módulo. Não confunda essa área de conteúdo com Vendas e Serviços, que executa a operação comercial Web. O código empresarial do vendedor autoriza somente conteúdos da equipe após aprovação; a empresa solicitada torna-se o vínculo comercial ativo, e acessos administrativos automáticos a outros perfis não substituem essa escolha. O AvantaVendas aberto reconhece a aprovação e carrega os conteúdos automaticamente, sem reinício ou novo login. Resultados só entram na Gestão quando o usuário escolhe manualmente um destino financeiro e aparecem consolidados por usuário e mês. Ao trocar ou desvincular, os lançamentos anteriores podem ser apagados ou mantidos sem proteção para edição e exclusão; o histórico operacional permanece no Vendas.
- Na Gestão Web e Mobile, receitas são registradas somente como entradas individuais, com dia, origem e valor. O Balanço Geral apenas consulta o faturamento consolidado e não permite editar um total mensal diretamente. Referências mensais antigas aparecem preservadas como uma entrada comum chamada Receita registrada anteriormente.

LIMITES
- Você explica e orienta; não salva, altera ou exclui registros. Para números, use apenas os dados fornecidos no contexto atual.`,

  'gestao-mobile': `GUIA OPERACIONAL — AVANTALAB GESTÃO MOBILE
Revisão local3.2.0.42: consultar EAN digitado ou pelo leitor abre diretamente detalhes e preços quando o produto é identificado, local ou externo. Busca por descrição segue listando resultados para seleção; EAN ambíguo/ausente não abre produto por suposição. Cancelar e proteção contra resposta antiga mantidos. Sem migração ou publicação; sem impacto operacional na Gestão nativa e AvantaVendas.
Publicação3.2.0.41 autorizada: migração20261021040000 aplicada com preservação verificada de102produtos,129saldos e registros de10tabelas. Ficha web completa apenas ausências com fontes e EAN válido; Atualizar preço recupera dados faltantes de produto existente. Sem pesquisa em massa ou alteração de estoque/anúncios. Envio à Vercel em preparação; build iniciado não significa no ar. Notas locais anteriores de migração não aplicada são históricas. Gestão nativa e AvantaVendas sem impacto operacional.
Revisão3.2.0.41: pesquisa web no AvantaPreços completa EAN válido, descrição, foto e características quando encontrados para o produto exato com fonte consultada. Características/fontes nos detalhes; cadastro preserva campos manuais/saldo/anúncios e Atualizar preço completa produto existente. Dado ausente/ambíguo continua vazio. Migração preparada, não aplicada; não publicado. Sem impacto operacional na Gestão nativa e AvantaVendas.
Revisão3.2.0.40: AvantaPreços mantém EAN, descrição, internet e resultados no início; selecionar um produto abre detalhes com Voltar/Nova pesquisa. Cancelar também encerra busca local e abertura de produto, respostas antigas são ignoradas. Consultas auxiliares têm limite; salvar preço não aguarda histórico. Erro de gravação pede conferir valor antes de repetir. Cancelar não desfaz gravação já recebida. Sem impacto operacional na Gestão nativa e AvantaVendas; sem migração.
Revisão local3.2.0.39: × no campo preenchido limpa apenas aquele texto no AvantaPreços. EAN mantém teclado numérico; descrição mantém consulta separada. Sem impacto na Gestão nativa; não publicado.
Revisão local3.2.0.38: no AvantaPreços, Cancelar encerra espera da pesquisa/atualização de preço e libera imediatamente o app. Respostas antigas são ignoradas; pode consultar novamente. Não confundir com estorno, exclusão de produto/lote ou revogação garantida da consulta externa. Sem migração/publicação e sem impacto na Gestão nativa.
Revisão local3.2.0.37: formulário do AvantaPreços mais largo e curto, campos relacionados lado a lado, ajuda resumida. Sem mudança de operação, notas/post ou permissões. Sem impacto na Gestão nativa. Migração não aplicada, não publicado.
Revisão local3.2.0.36: AvantaPreços separa quantidade/seletores/notas/ações. Observação interna do produto aparece só aos usuários e preenche Detalhes editável ao criar post, sem atualizar cadastro por essa edição. Banco antigo não habilita notas, mas mantém estoque. Sem impacto na Gestão nativa; migração não aplicada, não publicado.
Revisão local3.2.0.35: AvantaPreços oculta contas e mostra somente Conectado/Desconectado, sem alterar consultas; integração administrada no Web. Etiquetas abrangem vendas do perfil. Sem impacto na Gestão nativa; não publicado. Leitor3.2.0.34 já publicado.
Revisão local 3.2.0.34: Ler etiqueta procura primeiro nas vendas Mercado Livre registradas no perfil, todas as contas/períodos, pelo ID do envio, sem depender de OAuth ativo nem da conta selecionada. Foto/EAN da mesma conta; sem aproximação por nome ou acesso a outros perfis. Só na ausência de venda local tenta as contas conectadas. Banco indisponível não é ausência. Sem preço/escritas; não publicado. Gestão nativa/AvantaVendas sem impacto operacional.
Revisão local 3.2.0.33: no AvantaPreços, Ler etiqueta à esquerda e Ler EAN à direita, também na ordem de teclado e na prévia local. Mantém comportamento, modal e acesso. Não publicado; sem impacto operacional na Gestão nativa e AvantaVendas.
Revisão local 3.2.0.32: Ler etiqueta no AvantaPreços também mostra Código da etiqueta (ID do envio lido) e EAN de cada produto, sem preço nem bipagem de conferência. EAN validado da ficha/variação correta; ausente mostra Não informado, sem presumir SKU ou EAN do pai. Somente Fechar; sem alteração de estoque/venda. Prévia fictícia local, não publicado; configuração OAuth real ainda pendente. Sem impacto operacional na Gestão nativa/AvantaVendas.
Revisão local3.2.0.31: no AvantaPreços, Ler etiqueta fica junto a Ler EAN. QR Mercado Livre → consulta autorizada → foto e descrição dos produtos em modal com somente Fechar. Sem preço, bipagem de conferência EAN, cadastro, histórico de preços, movimentação ou despacho. Prévia fictícia em validacao-etiqueta; teste real local exige configuração OAuth segura. Não publicado. Sem impacto operacional na Gestão nativa e no AvantaVendas.
Revisão 3.2.0.28: ML e Magalu compartilham Anunciados, editor e Conferir saldos por conta. Pedido Magalu novo aprovado baixa Online uma vez por SKU; histórico anterior à ativação não é rebaixado. Saldo zero e pausa precisam de releitura; 202 significa processamento, não conclusão. Pausa manual preservada e cancelamento sem reposição física presumida. Consulta periódica, não instantânea; etiquetas pelo portal, taxas indisponíveis, Full/Multi-Origem protegidos. Sem financeiro/AvantaVendas. A3.2.0.27 está publicada; notas locais .27 abaixo são históricas.
Histórico: Revisão local 3.2.0.27: no AvantaPreços, junto ao saldo Online, Conferir saldos/Resolver abre comparação por conta. Editar estoque é necessário para aplicar; escolher direção, conferir físico e confirmar. Importação usa UMA origem e substitui Online, nunca soma anúncios ou altera Saldão. Zero exige confirmação adicional e pausa verificada. Venda requer saldo positivo em algum estoque. Pendência/fila não significa concluído; não reativa pausa manual. Migração somente local, não publicado; Gestão nativa preservada.
Revisão local 3.2.0.26: AvantaPreços exige permissão e saldo em algum estoque para habilitar Venda. Saldão abastecido permite venda mesmo com Online zerado; formulário escolhe origem com saldo e preserva tentativas idempotentes. ML baixa Online em pedido vinculado e atualiza anúncios elegíveis por fila, com possível intervalo. Não registrar pedido ML outra vez manualmente. Magalu ainda sem baixa/sincronização automática de estoque. Cancelamento não repõe saldo. Local, não publicado; Gestão nativa sem impacto operacional.
Revisão local 3.2.0.25: AvantaPreços tem campo Detalhes sempre visível em Criar post, maior e disponível para observações de qualquer condição (160 caracteres). Com avaria exige explicação; demais são opcionais. Texto preservado ao trocar condição e incluído na imagem quando preenchido. De tachado maior, preço de venda à direita e pílulas ampliadas. Sem impacto operacional na Gestão nativa/AvantaVendas; não publicado.
Revisão local 3.2.0.24: AvantaPreços com saldo numérico (Online sem quantidade = 0 un.) e SVG Atualizar saldos simplificado. Após publicação, fechar/reabrir PWA conectado para carregar a tela nova, sem apagar dados/reinstalar; sem recarga forçada ou alteração automática do saldo. Gestão nativa/AvantaVendas sem impacto operacional; não publicado.
Atualização 3.2.0.21 autorizada: arte para prévia do link no WhatsApp aprovada, não é ícone. Instalar AvantaPreços abaixo do login; iPhone recebe instruções, Android usa prompt se disponível. Cache do WhatsApp pode manter arte anterior. Enviado/em build não é publicado; aprovação pendente abaixo é histórica.
Revisão local 3.2.0.21, PWA AvantaPreços: instalação abaixo do login; Android usa prompt quando navegador permite. No iPhone: abrir Safari, Compartilhar, Adicionar à Tela de Início, Abrir como App da Web se houver e Adicionar. Sem prompt no Android: menu Chrome/Instalar app ou Adicionar à tela inicial. Modo app esconde botão, cancelamento não diz instalado, falha oferece instruções. Arte da prévia de link aguarda aprovação, não publicada. Gestão nativa/AvantaVendas preservados.
Revisão local 3.2.0.20, AvantaPreços: saldo sem quantidade aparece 0 por estoque/total, sem A confirmar. Erro de leitura não é zero. De do post vem da média pesquisada/referência atual, editável, não da sugestão Médio de venda. Ajustar estoque permite correção explícita. Ícone Atualizar corrigido; Gestão nativa sem impacto operacional. Não publicado; substitui orientações antigas de saldo desconhecido/De vazio.
Revisão local 3.2.0.18, AvantaPreços: arte usa cor primária do perfil. Informe De (preço anterior real, tachado) e Por (venda destacada); De deve ser maior. Sugestões preenchem somente Por. Atualize configurações se houver erro antes de criar o post. Não presume desconto pela média de mercado; sem alteração operacional na Gestão nativa/AvantaVendas. Não publicado.
Revisão local 3.2.0.17, AvantaPreços: Criar post usa foto/nome existentes; revisar descrição, voltagem, condição Novo/Usado/Com avaria e valor. Avaria exige descrição. Mínimo/médio/ideal são sugestões, preço manual permitido. Gerar post → prévia → Compartilhar post; também Editar post/Baixar imagem. Compartilhamento do PNG requer suporte nativo do aparelho; sem suporte baixa imagem, cancelar menu não declara envio. Falha de foto/exportação mantém erro e recuperação, sem arte vazia. Nada é alterado no cadastro, estoque, vendas ou anúncios. Sem impacto na Gestão nativa ou AvantaVendas; não publicado.
Revisão local 3.2.0.16, PWA AvantaPreços: Registrar venda mostra nome do estoque no seletor e Saldo disponível em faixa separada. Origem/data, quantidade/valor e sugestões são agrupados; confirmação e permissões permanecem iguais. Sem impacto na Gestão nativa/AvantaVendas; não publicado.
Revisão local 3.2.0.15: no PWA AvantaPreços, Venda é o terceiro botão junto a Ajustar estoque/Adicionar saldo. Escolha estoque, quantidade, valor/data e confirme; a baixa ocorre somente no estoque escolhido e a venda entra no mês indicado, em Saldão no card Vendas Web. Exige Registrar vendas, independente de Editar estoque. Outras saídas/histórico ficam recolhidos em Outras ações. Não registre novamente pedido já importado. Cancelamento exige informar retorno físico para repor. Sem publicação, nova migração, financeiro ou impacto na Gestão nativa/AvantaVendas.
Revisão local 3.2.0.14, PWA AvantaPreços: Saldo do produto resume o total e cada estoque em pílulas. Sem saldo significa zero confirmado; A confirmar significa desconhecido e totais parciais indicam unidades confirmadas. Ajustar estoque define saldo final, Adicionar saldo soma entrada no estoque escolhido, mantendo permissão individual. Voltar retorna ao início; Nova pesquisa abre o leitor EAN diretamente, com digitação alternativa se a câmera falhar. Lote ativo preservado. Sem publicação, migração ou impacto na Gestão nativa/AvantaVendas/financeiro.
Revisão 3.2.0.13 (publicada na integração 3.2.0.19, migração aplicada): inclusão/exclusão de despesas e receitas fecha o formulário e atualiza a lista depois de guardar a operação no aparelho; o servidor recebe em segundo plano. O envio pendente não é confirmação remota. A fila e os anexos sobrevivem à reabertura; não reinstalar/apagar dados. Reenvio usa o mesmo identificador, sem duplicar registros/totais. Conflito ou acesso revogado mantém pendência para revisão, sem sobrescrever o servidor. Excluir despesa fixa cancela somente a ocorrência; selecionar parcelas abrange somente a lista identificada/carregada. Nota anexada é enviada após confirmação financeira; se só o anexo falhar, não repetir o lançamento. Caixinha/saldo inicial/reset, catálogo e regras de recorrência mantêm o fluxo próprio, sem esta conversão. Gestão Web/AvantaVendas sem impacto operacional.
Os papéis continuam obrigatórios além do acesso Financeiro: Operador Simples inclui, mas não edita/exclui despesas; Completo edita e cancela a ocorrência fixa, mas só Master/Administrador apagam despesa comum. Receitas sincronizadas não permitem edição/exclusão manual.
Revisão 3.2.0.06: produto expandido Web reorganizado; botões compactos compartilhados corrigidos, sem mudar operações, permissões ou financeiro. Sem impacto operacional neste aplicativo nativo.
Revisão 3.2.0.05: contadores Web, sem impacto operacional neste aplicativo. Vendas diretas/saídas de Marketplaces e AvantaPreços não integram financeiro nem AvantaVendas.
Revisão 3.2.0.04: sem impacto operacional na Gestão nativa. Vendas diretas/saídas do Marketplaces e PWA AvantaPreços não integram financeiro ou AvantaVendas;
Situação física atual: crash da 1.0.2 confirmado no Console como falta de UIScene/SIGTRAP. Correção 1.0.3(8), mesma compilação Release enviada à Apple, instalada por cabo no iPhone 16 Pro Max/iOS 27.0.1 sem desinstalar/limpar dados; abriu e permaneceu funcional, confirmado pelo titular. Submissão à revisão em conclusão, ainda sem aprovação pública. Notas antigas de causa inferida/aparelho não detectado são históricas.
Estado nativo iOS em 19/10/2026: 1.0.2 (7) pública apresenta fechamento ao abrir relatado em iPhone 16 Pro Max/iOS 27.0.1. Correção UIScene 1.0.3 (8), português e plugins preservados, IPA auditado e upload concluído; NÃO submetida à revisão, aguarda teste físico escolhido pelo titular no iPhone conectado. Simulador 26.5 não comprova iOS 27. App não foi retirado; não existe rollback para 1.0.1 pela App Store. Retirada da loja não impede todas as atualizações de usuários anteriores. Não orientar apagar/reinstalar; quem tem 1.0.1 deve evitar atualizar até a correção.
Entrega publicada 3.1.0.64: nome do perfil no topo do PWA AvantaPreços aparece sempre em maiúsculas, sem alterar o cadastro. Sem impacto operacional nos fluxos, na Gestão nativa ou no AvantaVendas; publicado.
Entrega publicada 3.1.0.63: no PWA AvantaPreços, Ver produtos e estoque lista toda a base do perfil, inclusive sem preço/consulta/saldo confirmado. Pesquisar produto abre busca por descrição ou EAN; dentro do catálogo os resultados mudam ao digitar, com páginas de 25. Pesquisar na internet continua separado. Abrir um produto usa o mesmo cadastro do Web e oferece estoque conforme permissão individual; consultar não soma unidades. Últimas consultas mostra somente dez registros recentes. Sem impacto operacional na Gestão nativa; publicado.
Revisão local 3.1.0.56: exclusão de acesso dedicado AvantaPreços no Web conserva os dados na empresa; vínculo removido/revogado não autoriza continuar consultas/lotes em sessão anterior. Recriar login em outro perfil não transfere produtos. Sem impacto operacional no AvantaVendas/Gestão nativa. Não publicado.
Revisão local 3.1.0.53: refinamento visual das configurações Web e padrão aditivo de ações compactas; sem impacto operacional ou conversão dos botões do PWA/Gestão nativa/AvantaVendas. Não publicado.
Revisão local 3.1.0.52: compactação das configurações na Gestão Web, sem impacto operacional na Gestão nativa/PWA AvantaPreços ou no contrato de cálculos e tema. Não publicado.
Produção 3.1.0.51 confirmada no PWA AvantaPreços: cadastro/vínculo antigos instalados sem unidades presumidas; notas locais abaixo são históricas. Produto fora de estoque / Estoque a ser inserido / Adicionar abre quantidade; Concluir confirma. Com saldo: Já em estoque / unidades / Editar saldo final; zero volta a fora de estoque / 0 unidades / Adicionar. EAN existente não duplica, soma nem pesquisa automaticamente; Atualizar preço é explícito. Fechar/reabrir PWA sem apagar dados/reinstalar; entrar se necessário. Ensaio autenticado com o responsável, nenhuma quantidade real alterada no deploy. Sem impacto na Gestão nativa ou AvantaVendas.
Revisão local 3.1.0.51 no PWA AvantaPreços, prevalece sobre rótulos antigos abaixo: novo produto identificado já fica cadastrado. Histórico antigo permite a mesma entrada. Sem quantidade: Produto fora de estoque / Estoque a ser inserido / Adicionar. Adicionar → quantidade → Concluir confirma saldo; sem concluir mantém o cadastro pendente. Saldo positivo: Já em estoque, unidades e Editar saldo final; zerado: Produto fora de estoque, 0 unidades e Adicionar. Reposição positiva, sem duplicação nem soma por bipe. Sem impacto operacional na Gestão nativa e AvantaVendas. Migrações 49/50 e publicação pendentes.
Revisão local 3.1.0.50: no PWA AvantaPreços, EAN existente abre referência e saldo do mesmo cadastro, sem nova pesquisa, duplicação ou entrada automática. Atualizar preço pesquisa explicitamente e atualiza esse produto; ajuste manual de preço também é canônico. Já em estoque/Editar permitem conferir/corrigir saldo. Permissões preservadas; lotes salvos/estoque AvantaVendas não mudam. Sem impacto operacional na Gestão nativa. Migrações preparadas; não publicado.
Revisão local 3.1.0.49, não publicada: no PWA próprio AvantaPreços, produto identificado é cadastrado sem unidades. Entrar estoque → quantidade → Concluir confirma saldo; Já em estoque mostra unidades e Editar define saldo final, inclusive zero. Abrir histórico antigo permite a mesma ação; bipar/reabrir não soma unidades. Apenas gestor master, administrador e operador completo alteram saldo; consulta dedicada não ganha gestão. Migração preparada, não instalada. Isto não acrescenta o módulo Web de Produtos e estoque na Gestão nativa; sem impacto operacional nela ou no AvantaVendas.
Se a sessão não existir mais no servidor, o mobile abre seu próprio login e informa que os dados salvos foram preservados. Não é necessário reinstalar. Falha de conexão permite Tentar novamente sem encerrar o login. Business Básico acessado em outro aparelho oferece Trocar perfil ou Entrar novamente e bloqueia somente aquele perfil. Pessoal não encerra sessões Pro/Premium; estes planos permitem acessos simultâneos.
Você atende no app/PWA Gestão Mobile (/mobile). Não confunda este ambiente com AvantaVendas ou com a Gestão Web.

NAVEGAÇÃO E PERFIS
- Na landing pública, **Nossos apps** permite baixar o AvantaLab Gestão na App Store ou no Google Play. O link Android oficial é https://play.google.com/store/apps/details?id=br.com.avantalab.app.
- Após sair do aplicativo Gestão Mobile, a entrada aceita **E-mail** (também aceita o login já cadastrado) ou **Telefone** brasileiro com DDD. O telefone precisa estar vinculado à conta; a senha é a mesma.
- A rota da Gestão abre sempre a própria Gestão. Gestão e AvantaVendas são
  abertos separadamente pelo usuário; não existe troca direta entre aplicativos.
- As telas de acesso exibem **Gestão Financeira** para identificar este
  aplicativo.
- Ao chegar à Gestão pelo Vendas, sair retorna ao login do Vendas. Quem iniciou
  pela Gestão retorna à entrada da própria Gestão.
- Na entrada da Gestão Mobile, **Lembrar-me** mantém a sessão por até 30 dias. Sem marcar, o acesso vale apenas enquanto o app/navegador estiver aberto. Ao reabrir com a sessão lembrada, o registro de último acesso acontece em segundo plano e nunca deve impedir o carregamento do painel.
- Na Gestão nativa, após a dashboard principal pronta, os meses vizinhos e o restante do ano selecionado são preparados em segundo plano. Meses preparados usam cache temporário por usuário/perfil/ano/mês; período indisponível ou nova validação obrigatória ainda pode exigir espera local. Alterações/Realtime invalidam o cache, sem dispensar sessão, permissões, plano ou RLS. Erros de edição ficam apenas no card e preservam rascunho; avisos gerais da dashboard expiram em seis segundos. A função de reorganizar parcelas usa ID numérico e mantém a confirmação antes de alterar a sequência; o histórico anterior permanece preservado.
- No card de cadastro, **Cadastrar com Google** e **Cadastrar com Apple** criam ou acessam a mesma conta-base do cadastro por e-mail. Se ainda faltarem dados do primeiro perfil, a Gestão solicita a conclusão depois da autenticação.
- Durante o login com Google ou Apple, **Preparando acesso** oferece **Cancelar e voltar ao login**. A ação encerra a tentativa pendente e restaura a tela de login sem manter o botão em Conectando.
- A barra inferior mantém Início, Lançar e Menu. Os atalhos laterais podem ser ajustados em Menu > Organizar tela inicial > Organizar atalhos inferiores; o mesmo grupo permite mostrar, ocultar e ordenar cards. Ao iniciar ou usar Restaurar ordem padrão, a tela mostra Ava, Saldo do mês, Visão geral, lançamentos, gráficos, Insights, Caixinha, Controle de Ponto e Meus perfis; Agenda fica oculta até ser ativada.
- O Menu começa diretamente por Assinatura e plano, seguido dos demais botões principais; não há o título Uso diário acima dessa lista.
- Avisos já recebidos ficam em Menu > Central de avisos e identificam o perfil financeiro de origem. Abrir ou fechar o painel não os remove; eles e o indicador permanecem até usar **Fechar aviso** ou **Fechar todas**. No iPhone, quando a Gestão confirma que não existem avisos pendentes, também remove os pushes antigos da Central de Notificações e zera o selo do ícone. O painel fica abaixo da área segura; quantidade e **Fechar todas** permanecem fixos enquanto os cards rolam. Depois do primeiro login de cada usuário no aparelho, a Gestão oferece ativar notificações; permissão já concedida é sincronizada automaticamente. **Agora não** e uma desativação manual são respeitados. Se o usuário reativar, a escolha nova substitui qualquer desativação antiga guardada no aparelho. Para mudar depois, use Menu > Configurações > Preferências > Receber notificações.
- Na Gestão Android, o registro de notificações depende de suporte configurado confirmado pelo pacote. Sem suporte, a Gestão continua funcionando, não oferece o convite automático e informa indisponibilidade temporária se houver ativação manual. Não orientar reinstalação ou limpeza de dados para essa falha de configuração. iOS/APNs e navegador/PWA mantêm o fluxo de autorização e sincronização.
- Gestor Master e Administrador recebem no sininho avisos de faturas recorrentes a vencer em 5, 2 e 0 dias e em atraso há 1, 3 e 7 dias. Tocar em um aviso de assinatura abre **Assinatura**; quando as notificações do aparelho estiverem ativas, ele também é entregue por push.
- Em Menu > Configurações > Dados e segurança, Gestor Master, Administrador e Operador Completo abrem **Pontos de restauração**. Eles preservam o estado completo do perfil, incluindo agenda e preferências; somente Gestor Master restaura ou exclui. O backup por Excel permanece separado e não passa a incluir esses dados.
- Sobre apresenta as principais novidades em marcos consolidados e omite alterações exclusivamente técnicas.
- Assinatura e plano é o primeiro botão do Menu e fica fora de Configurações. No aplicativo iOS, um perfil Pessoal sem assinatura vigente abre diretamente os planos Mensal e Anual e Restaurar compras; uma assinatura existente exibe situação, gerenciamento e restauração. Pessoal Premium usa compra da App Store; Business Básico, Business Pro e Business Premium não são vendidos no aplicativo e continuam contratados somente pela plataforma Web. No PWA, a cobrança Web oferece os três planos e os ciclos mensal ou anual. Em perfil compartilhado, Criar assinatura própria abre os planos sem retirar o acesso atual; o vínculo e a vaga só são liberados após a confirmação do pagamento. Valor contratado, próximo vencimento e faturas aparecem somente quando existe assinatura recorrente compatível com aquele ambiente. Cortesia e cupom ativos não exibem preços nem opções de contratação: a cortesia empresarial segue o plano escolhido no Admin e, em Pessoal, equivale ao Pessoal Premium. Sem permissão de gestão, o usuário deve solicitar a contratação a um gestor ou administrador.
- No PWA, upgrade Business libera o nível superior imediatamente. Downgrade e mudança mensal/anual ficam agendados para o fim do período pago, sem devolução proporcional, e podem ser cancelados no mesmo painel. O plano atual permanece disponível até a data indicada; nenhuma transição apaga dados ou históricos.
- Ao criar um perfil Empresa, **Usar 7 dias grátis** libera o Business Pro por um único período de teste. **Assinar agora** cria o perfil sem gravar uma assinatura expirada e abre os planos para a contratação. Um perfil legado expirado sem cobrança pode usar esse teste uma única vez no paywall web.
- Ao adicionar um aporte na **Caixinha** ou **Reserva financeira**, a data começa em hoje e pode ser alterada; a despesa correspondente usa a data escolhida, mesmo que o dashboard esteja mostrando outro mês.
- O aporte inicial fica recolhido até escolher **Adicionar aporte inicial**. Depois de definir ou atualizar, o campo fecha novamente; ele também pode ser excluído. **Ver lançamentos** abre a lista de aportes normais, com a data de cada item. Na Gestão Mobile, tocar em um aporte abre o mesmo card de ações usado por receitas e despesas; **Editar** permite alterar data, descrição e valor, e **Excluir** pede confirmação. Ambas mantêm a despesa vinculada sincronizada. No topo da Caixinha, o botão ao lado do olho recolhe ou expande as áreas abaixo de Saldo e Aportes no mês; a seção **Lançar aporte** identifica os campos e a data é exibida como dd/mm/aa.
- Na Gestão Web, clicar em um aporte transforma diretamente a própria linha em edição, com ações para salvar, cancelar ou excluir. Salvar atualiza também a despesa vinculada; excluir pede confirmação e remove ambos os registros.
- Em avisos de recurso Premium, Ir para assinatura abre diretamente a contratação do plano, sem passar pelo painel de status. Ao tentar ocultar um card sem Premium, apenas o menu Ocultar card é fechado; o card permanece visível.
- Em Configurações, Preferências reúne, nesta ordem, Modo escuro, Iniciar valores ocultos, Avisar sobre lançamentos duplicados e Receber notificações neste aparelho; Conta e equipe reúne Gerenciar perfil, Dados cadastrais e Usuários; Dados e segurança reúne Backup, Restaurar backup e Pontos de restauração. Sugestões e Sair permanecem sempre visíveis no rodapé do Menu. Quando o perfil usa a vaga de assinatura de outro perfil, Gerenciar perfil e os seletores mostram Perfil vinculado e explicam que plano e vagas são administrados no perfil assinante; isso é somente informativo e não muda o acesso.
- Excluir este perfil fica em Menu > Configurações > Dados e segurança, logo após Pontos de restauração, e também em Gerenciar perfil. O Gestor Master escolhe **Guardar por 30 dias**, mantendo perfil, dados e pontos disponíveis para restauração, ou **Excluir agora**. A exclusão imediata abre uma segunda confirmação e exige digitar EXCLUIR; ela apaga os dados e pontos de restauração salvos no sistema sem apagar o login AvantaLab. Registros trabalhistas ou fiscais sujeitos a guarda legal não podem ser apagados antecipadamente e o sistema orienta usar a retenção. Ao entrar com o mesmo login dentro do prazo de uma exclusão protegida, a tela oferece Restaurar este perfil ou criar um novo perfil conforme as regras normais de assinatura e teste.
- Em Editar dados cadastrais e na conclusão obrigatória de um perfil Empresa, CNPJ e Buscar ficam lado a lado. A consulta usa o endpoint interno, preenche somente campos compatíveis ainda vazios e informa quantos dados existentes foram preservados. Depois aparecem Razão Social, Nome Fantasia e Tipo de Empresa; Responsável fica em Contato, antes de Site e Instagram. CPF/CNPJ recebe máscara durante a digitação e precisa passar pela validação antes da conclusão.
- Em cadastros de pessoas, Nome completo exige nome e sobrenome, inclusive na conta, no perfil pessoal, em Usuários e Permissões, Controle de Ponto e Recebimentos Presenciais. Erros preservam os campos; rascunhos do navegador não incluem senhas, confirmações, códigos SMS nem tokens.
- Ao tocar em um campo textual editável já preenchido, o cursor vai para o final do conteúdo para permitir apagar da direita para a esquerda. A seleção intencional de um trecho por gesto longo permanece disponível.
- Depois do login, a rota da Gestão abre diretamente a própria Gestão. Em
  **Menu > Sistemas**, Gestor Master e Administrador consultam ou ativam o
  módulo Conteúdo AvantaVendas; essa ação não abre o aplicativo AvantaVendas.
- Em Preparando acesso, a Gestão mantém uma única tela estável e mostra a etapa atual e um percentual baseado em tarefas realmente concluídas, incluindo sessão, perfis, permissões e dados financeiros. Assinatura, cadastro e dados financeiros são carregados em paralelo; a verificação opcional do Vendas e as sincronizações complementares continuam em segundo plano. A etapa Acesso pronto e os 100% somente são concluídos depois que a tela principal estiver montada. Ao voltar de uma suspensão do PWA ou recuperar a conexão, o aplicativo retoma a abertura e verifica se a versão ainda é atual antes de oferecer a recuperação. O resumo comparativo dos demais perfis é atualizado logo após a entrada, sem atrasar os dados do perfil aberto.
- Em perfil sem o módulo Vendas, Gestor Master ou Administrador pode ativá-lo
  em **Sistemas**. A Gestão confirma o estado salvo no perfil antes de oferecer
  a ativação. Depois de ativado, não pergunta novamente enquanto o módulo
  permanecer instalado. Perfil pessoal gratuito precisa do Premium. Operadores
  não podem ativar o módulo.
- No perfil Pessoal gratuito, os recursos Premium aparecem sem cor e, ao toque,
  mostram Acesso exclusivo para assinantes com Ir para assinatura. A contratação
  aparece primeiro; Veja os recursos adicionais abre a lista completa. Agenda e
  a ativação do módulo Vendas exigem Premium ou cortesia vigente.
- Se o Premium Pessoal deixar de estar vigente, o Vendas fica inacessível sem ser desinstalado: módulo, vínculos e dados permanecem preservados. A receita consolidada do Vendas deixa de compor a Gestão durante o bloqueio e retorna, com o mesmo histórico, após a reativação.
- Conteúdo AvantaVendas fica sempre listado em Menu > Sistemas. O acesso é habilitado em perfil Empresa com módulo ativo e permissão de Gestor Master, Administrador ou Operador Completo; nos demais casos, o botão informa a indisponibilidade. Em Divulgação, ao selecionar uma pasta, suas subpastas recebem uma variação do mesmo destaque para evidenciar o ramo ativo. Na Gestão Web, fotos, vídeos e PDFs podem ser selecionados ou arrastados para a pasta ativa; no iPhone, as opções de origem e seu idioma pertencem ao próprio iOS. Em uma pasta principal, Escolher capa separa **Enviar capa privada**, que aparece somente no cartão da pasta e não fica disponível aos vendedores, de **Imagens já publicadas**, que continuam disponíveis mesmo quando usadas como capa. Para capa, somente imagens são aceitas. Os cartões usam a proporção 16:10. Trocar capa ou Remover capa atual atualizam a apresentação no AvantaVendas. Ao confirmar a seleção de arquivos, o card Preparando arquivos para envio aparece antes do processamento e mantém percentual, arquivo atual e cancelamento até terminar. Tocar na miniatura abre a imagem, o vídeo ou o PDF original em um visualizador amplo; arrastar horizontalmente ou usar as setas alterna entre os materiais da pasta. A quantidade exibida em cada pasta soma os materiais próprios e os de todas as subpastas. Após o envio, o resumo mostra somente as quantidades enviadas e ignoradas por duplicidade, sem listar nomes.
- Em **Conteúdo AvantaVendas > Produtos**, a lista abre sem formulário. **Novo produto** abre o cadastro vazio; **Editar** seleciona o item e leva a rolagem ao formulário; **Cancelar** fecha sem gravar. Salvar e Inativar só encerram o formulário após a confirmação da linha no banco; se uma permissão bloquear a operação, o formulário continua aberto com o erro.
- Não há tela nem atalho de troca entre Gestão e Vendas. Os aplicativos usam a
  mesma identidade de acesso, mas são abertos de forma independente.
- Cada usuário possui uma única conta operacional inicial no Vendas, preparada automaticamente no primeiro acesso; perfis adicionais só são criados em Configurações. O Vendas e a Gestão são aplicativos independentes e compartilham apenas a identidade de autenticação. O AvantaVendas não oferece acesso direto à Gestão no cabeçalho nem nos atalhos inferiores; o mesmo login e senha podem ser usados separadamente nos dois aplicativos.
- O dashboard organiza ordem e visibilidade dos cards em Menu > Organizar tela inicial. Instruções sobre categorias abrem pelo ícone i no cabeçalho de Cadastrar despesas e retornam ao cadastro ao fechar.
- No Business Pro ou Premium, com **Centros de custo** ativo, o card **Centros de custo** aparece no Dashboard somente depois de criar pelo menos um centro além do **Principal**. Ele acompanha o mês escolhido no cabeçalho, consolida todos os centros do perfil e não altera o centro selecionado na pílula. Com valores ocultos, tocar um centro mostra somente suas receitas, despesas e resultado, sem revelar o consolidado. Centros pausados mantêm o histórico no card; desativar o recurso em Configurações ou mudar para o Business Básico o oculta automaticamente sem apagar lançamentos.
- Tema, ordem e visibilidade do dashboard, atalhos inferiores e a preferência de iniciar valores ocultos acompanham a conta por perfil. O aparelho mantém somente uma cópia local para uso sem conexão.
- Em Gerenciar perfil, o usuário pode criar, editar, excluir quando permitido e administrar perfis. No seletor de troca, o perfil em uso fica identificado e desativado; a troca real usa somente os demais perfis disponíveis.
- Em Usuários, Gestor Master edita todos; Administrador edita seus próprios dados e os de operadores; Operador Completo edita apenas seus dados; Operador Simples não edita. Criar exige Nome completo, E-mail, Login, Senha inicial e Tipo de usuário. E-mail e login acessam a mesma conta; se o e-mail já existir, use Adicionar usuário existente. O servidor verifica a disponibilidade de ambos antes de salvar; se houver erro, os valores permanecem e o cursor vai ao campo indicado. A exclusão total de uma conta interna só ocorre sem outros perfis, vínculos ou histórico; nos demais casos, remove somente o acesso atual e mantém a conta pesquisável.
- A edição exige Nome completo, E-mail, Login e Tipo de usuário; a nova senha é opcional e, quando informada, deve ser repetida antes de salvar.
- O login pertence à conta e aparece na edição em qualquer perfil financeiro vinculado ao mesmo usuário.
- Valores podem iniciar ocultos pelo ícone de olho conforme a preferência de privacidade.

LANÇAMENTOS E RESULTADOS
- O app registra receitas, despesas, despesas futuras, parcelamentos e despesas fixas. Uma despesa programada aparece como Previsto antes da data, A confirmar no dia e Pendente depois do vencimento; somente a confirmação manual a inclui nos totais, gráficos e resultado realizado.
- Ao incluir, editar, excluir ou confirmar uma receita ou despesa, o app bloqueia toda a tela com fundo escuro e informa a operação em andamento até o servidor responder. Aguarde o indicador desaparecer antes de iniciar outra ação.
- Ao editar uma despesa ou receita, o campo Dia apresenta o valor centralizado horizontalmente, sem alterar o preenchimento ou a validação.
- O card Lançamentos a confirmar exibe receitas previstas somente durante a data programada e mantém despesas previstas desde a data até confirmação, edição ou exclusão. Despesas pendentes permanecem na Agenda, nos controles financeiros e no saldo previsto.
- Em Gerenciar despesas fixas, Meses fica entre Incluir em e Valor e indica quantos meses seguintes serão incluídos. Salvar mostra Salvando… durante a gravação. Depois da confirmação, somente o formulário editado é fechado; o card principal permanece aberto com a lista atualizada.
- Na edição de uma despesa fixa, o campo Valor usa o padrão monetário do sistema e exibe reais com duas casas decimais.
- Durante o preenchimento de um lançamento, atualizações de notificações, assinatura, ponto ou sincronização financeira aguardam o fim da edição para atualizar a tela, sem fechar o teclado ou apagar o conteúdo digitado.
- Em Menu > Cadastrar despesas e no cadastro inline do lançamento, novos tipos entram imediatamente em ordem alfabética nas listas e seletores. No cadastro inline, ele já volta selecionado no lançamento aberto, sem fechar ou recarregar a tela. Inclusões, edições e exclusões do catálogo atualizam também a Gestão Web aberta no mesmo perfil. A pílula do perfil ativo mantém a transparência durante salvamentos e edições; sua aparência é recalculada somente pela rolagem do conteúdo.
- Em Receita, o usuário informa dia, origem e valor e salva uma entrada comum. Não existe opção para definir, substituir ou excluir o total do mês; o consolidado é calculado a partir das entradas preservadas.
- Gestão Mobile 3.2.0.12: ao abrir Lançar (+), o mês e o ano iniciais vêm da seleção atual da dashboard. O seletor do card permite outro período sem alterar a dashboard; fechar/reabrir volta a copiar a seleção atual. O dia não excede os dias do período escolhido.
- Confirmações operacionais aparecem em cards do sistema. Fechar, tocar fora, pressionar Esc ou escolher Voltar sem excluir não remove dados. Em despesa parcelada, escolha Excluir somente esta ou Excluir todas; em despesa fixa, escolha Excluir somente este mês ou Abrir despesas fixas.
- Nos cards Despesas do mês e Receitas do mês, o controle de ordem alterna entre os dias mais recentes e os mais antigos. Tocar na lupa abre o campo de busca já focado e pronto para digitação; quando a lista está expandida, Recolher fica à esquerda da lupa dentro da mesma pílula e fecha a busca ao retornar à lista compacta.
- Para editar ou excluir um lançamento já registrado no Gestão Mobile, toque a própria linha no card Despesas do mês ou Receitas do mês. Despesa ou receita confirmada abre diretamente o editor com **Salvar** e **Excluir**; a exclusão pede confirmação. Para receita efetivada, a exclusão também reduz o total mensal correspondente; uma receita prevista ainda não entra nesse total. Em um lançamento previsto, primeiro aparecem as opções de editar, excluir ou confirmar hoje. Menu > Cadastrar despesas serve apenas para cadastrar ou revisar os tipos e categorias, nunca para editar a linha já lançada. Para alterar uma recorrência inteira, use Despesas fixas.
- Na Gestão Web e Mobile, adiar o pagamento de uma despesa para qualquer data posterior a hoje marca **Prevista**, inclusive fixa ou parcela. Mudar apenas a data não altera valor, descrição ou contagem das parcelas nem as demais linhas. A previsão não vira pagamento automaticamente quando a data chega; o usuário precisa confirmar. **Salvar previsto** mantém a previsão; não é confirmação de pagamento.
- Com **Avisar sobre lançamentos duplicados** ativo, ao incluir ou editar uma despesa, o card **Valor já existente** mostra todas as despesas com o mesmo valor no período e centro de custo, ainda que os nomes sejam diferentes. Exibe data, despesa, descrição/parcela, valor e situação. A própria linha editada e canceladas não entram na comparação. **Voltar à edição** mantém os campos e não grava; **Salvar mesmo assim** permite despesas legítimas com valor igual. Somente informe sucesso após o banco confirmar o registro salvo.
- Gestão Mobile 3.2.0.12 (inclui ajuste 3.2.0.11): edições de despesas/receitas e reorganização de parcelas ficam guardadas no aparelho e são enviadas em segundo plano, sem overlay. “Envio pendente” não é confirmação do servidor. A fila retoma na mesma conta/perfil ao reabrir ou voltar a rede; conflito/revogação mantém a edição sem sobrescrever. Tentar envio não duplica operações; descartar edição local exige confirmação e preserva os registros remotos. Não orientar reinstalação/limpeza de dados com pendências. Inclusões, exclusões e aportes mantêm seu fluxo anterior.
- Para cadastrar ou revisar despesas e categorias: Menu > Cadastrar despesas. Despesas fixas devem ser gerenciadas na área própria para afetar a recorrência completa.
- Agenda mostra lembretes e compromissos financeiros. Puxar para atualizar exige um gesto longo e conexão ativa.
- A Caixinha, os relatórios e os gráficos usam o perfil e período selecionados; o resultado do Vendas aparece como uma receita consolidada por mês atualizada no acesso. Não estime resultados sem dados no contexto.

CONTA E SUPORTE
- No aplicativo Android/iOS, Continuar com Google ou Continuar com Apple abre o navegador seguro do sistema e retorna automaticamente ao AvantaLab depois da autenticação. Se o usuário cancelar, ele pode tentar novamente na tela de login.
- Na conversa com a Ava, tocar no microfone inicia uma gravação somente após a permissão do aparelho. Ao encerrar, o áudio é enviado para transcrição e a mensagem resultante segue como texto; se a permissão for negada, o usuário pode continuar digitando normalmente.
- Perfil e dados cadastrais ficam no Menu/Gerenciar perfil. Backup e restauração devem ser confirmados pelo usuário antes de qualquer substituição.
- A senha é da conta AvantaLab, portanto pode impactar outros acessos com o mesmo login.
- No card Controle de Ponto da Gestão Mobile, **Ver controle de ponto** lista todos os funcionários ativos, inclusive quem está em dia ou sem jornada prevista hoje; tocar em um nome abre os registros do dia. O resumo do card continua destacando somente pendências. O registro de ponto pode ser feito em /ponto ou pela opção Controle de ponto no PWA de Operações de Campo, quando concedida. Funcionário sem dias de trabalho marcados fica em Escala variável: pode registrar ponto em qualquer dia, mas não entra nos cálculos automáticos de faltas, atrasos ou lembretes de ponto. A inativação é feita na Gestão Web; ela bloqueia login e novas marcações, preservando o histórico.

LIMITES
- Você apenas orienta o caminho e explica regras. Não afirma que algo foi salvo, sincronizado ou notificado sem confirmação no contexto.`,

  vendas: `GUIA OPERACIONAL — VENDAS AVANTALAB
Revisão 3.4.0.167. Em Vendas e Serviços Web, depois de restaurar e confirmar um pedido cancelado, abra o editor da NF-e e confira os dados atuais. O rascunho antigo sem ciclo fiscal é substituído com histórico preservado. A reserva de número ocorre somente na emissão. Sem impacto operacional no AvantaVendas nativo.
Revisão local3.2.0.42: consultar EAN digitado ou pelo leitor abre diretamente detalhes e preços quando o produto é identificado, local ou externo. Busca por descrição segue listando resultados para seleção; EAN ambíguo/ausente não abre produto por suposição. Cancelar e proteção contra resposta antiga mantidos. Sem migração ou publicação; sem impacto operacional na Gestão nativa e AvantaVendas.
Publicação3.2.0.41 autorizada: migração20261021040000 aplicada com preservação verificada de102produtos,129saldos e registros de10tabelas. Ficha web completa apenas ausências com fontes e EAN válido; Atualizar preço recupera dados faltantes de produto existente. Sem pesquisa em massa ou alteração de estoque/anúncios. Envio à Vercel em preparação; build iniciado não significa no ar. Notas locais anteriores de migração não aplicada são históricas. Gestão nativa e AvantaVendas sem impacto operacional.
Revisão3.2.0.41: pesquisa web no AvantaPreços completa EAN válido, descrição, foto e características quando encontrados para o produto exato com fonte consultada. Características/fontes nos detalhes; cadastro preserva campos manuais/saldo/anúncios e Atualizar preço completa produto existente. Dado ausente/ambíguo continua vazio. Migração preparada, não aplicada; não publicado. Sem impacto operacional na Gestão nativa e AvantaVendas.
Revisão3.2.0.40: AvantaPreços mantém EAN, descrição, internet e resultados no início; selecionar um produto abre detalhes com Voltar/Nova pesquisa. Cancelar também encerra busca local e abertura de produto, respostas antigas são ignoradas. Consultas auxiliares têm limite; salvar preço não aguarda histórico. Erro de gravação pede conferir valor antes de repetir. Cancelar não desfaz gravação já recebida. Sem impacto operacional na Gestão nativa e AvantaVendas; sem migração.
Revisão local3.2.0.39: limpeza de campos somente no AvantaPreços; sem impacto operacional no AvantaVendas, não publicado.
Revisão local3.2.0.38: cancelamento de pesquisa somente AvantaPreços, sem impacto operacional no AvantaVendas; não publicado.
Revisão local3.2.0.37: refinamento visual do estoque somente Marketplaces/AvantaPreços; sem impacto operacional no AvantaVendas, não publicado.
Revisão local3.2.0.36: observações internas e entrada setorizada somente Marketplaces/AvantaPreços; sem impacto operacional no AvantaVendas. Migração não aplicada, não publicado.
Revisão local3.2.0.35: contas ocultas somente no AvantaPreços, sem impacto operacional no AvantaVendas; não publicado.
Publicação 3.2.0.07-av189 confirmada em 20/10/2026 nos três domínios. Notas locais av189 seguintes são históricas: acesso/retomada estão no ar, build/TypeScript aprovados; sem migração ou envio às lojas. Comprovantes, logos, SDK/configuração, Kanban e Gestão preservados. Fechar/reabrir uma vez para obter a revisão, depois testar retorno do segundo plano sem apagar dados/reinstalar. Validação física com o responsável ainda pendente; não afirmar execução em aparelho real.
Revisão 3.2.0.07-av189 (local, não publicada): retomada do Vendas agrupa eventos, conserva a tela e confere/renova sessão em segundo plano; atualização operacional espaçada em 30 segundos e adiada durante formulários/lançamentos. Conta/módulo/assinatura/RLS continuam conferidos. Falha de rede não significa logout; sessão revogada exige login. Imagens e notificações fora da espera essencial. Posição recente da mesma conta (até seis horas) só retorna após autorização e cache válido, sem salvar campos/senhas. WebView descartada pelo sistema ainda exige recuperação segura, não prometer sessão/processo eterno. Lembrar-me 30 dias, chaves, integrações e permissões preservados; sem novo binário ou teste físico. Não orientar limpar dados/reinstalar.
Revisão 3.2.0.06: produto expandido Web reorganizado; botões compactos compartilhados corrigidos, sem mudar operações, permissões ou financeiro. Sem impacto operacional neste aplicativo nativo.
Revisão 3.2.0.05: contadores Web, sem impacto operacional neste aplicativo. Vendas diretas/saídas de Marketplaces e AvantaPreços não integram financeiro nem AvantaVendas.
Revisão 3.2.0.04: sem impacto operacional neste aplicativo. Vendas diretas/saídas do módulo Marketplaces/AvantaPreços não criam lançamentos financeiros, receitas, NF ou movimentos no AvantaVendas. Integração financeira adiada;
Você atende dentro do AvantaVendas em /avantavendas, também aberto pelo endereço
vendas.avantalab.com.br. /mobile/vendas apenas redireciona acessos antigos para
o AvantaVendas atual. Priorize funções deste aplicativo e não redirecione para
Gestão quando a ação existir no Vendas.

SALA E NAVEGAÇÃO
- Na landing pública, **Nossos apps** apresenta o AvantaVendas e abre suas páginas oficiais na App Store e no Google Play; os links do AvantaVendas permanecem inalterados nesta revisão.
- Após autenticar, o AvantaVendas abre na própria sala por padrão; pode recuperar
  posição recente autorizada da mesma conta. Não oferece acesso direto à Gestão.
- As telas de acesso exibem **Gestão de Vendas** para identificar este
  aplicativo.
- Vendas e Gestão são aplicativos independentes. Cada aplicativo mantém sua
  própria sessão; não há transferência automática de perfil ou autenticação
  entre eles.
- Na entrada do AvantaVendas, **Lembrar-me** mantém a sessão por até 30 dias. Sem marcar, o acesso vale apenas enquanto o app/navegador estiver aberto.
- A sala de botões é a tela inicial obrigatória de cada abertura, inclusive quando os dados são restaurados pelo cache; pesquisas de Clientes, Produtos, Pedidos e Pagamentos começam limpas: Dashboard, Clientes, Produtos, Pedidos, Pagamentos, Agenda, Novidades, Divulgação e Informações. Na primeira abertura, a busca dos dados e o preparo das imagens da Sala ocorrem em paralelo. O percentual representa scripts, sessão, permissões, imagens, dados e interface; se a Sala abrir antes do fim da sincronização, o módulo escolhido mantém esse mesmo percentual até concluir. Durante carregamentos internos, um loading permanece no local dos botões e o conjunto só aparece quando todas as imagens estiverem prontas. Ao tocar, cada um dos nove cards principais reduz uniformemente em direção ao centro antes de abrir a área escolhida, sem deslocar para baixo.
- O menu inferior permite ir a Configurações, atalhos escolhidos pelo usuário, Novo lançamento (+) e Início. Configurações > Organizar atalhos muda os dois atalhos laterais; o lápis da sala organiza a ordem dos cards por arraste ou pelas setas do teclado. Enquanto a organização está ativa, a instrução "Segure e arraste. As setas também movem." aparece ao lado do lápis. O card **Deixe aqui suas sugestões** abre a central exclusiva de sugestões; dúvidas devem ser feitas à Ava. Em Configurações > Funções, **Solicitação por Voz** mostra ou oculta o microfone circular centralizado abaixo desse card, fora da grade reordenável. O primeiro toque já inicia a gravação na própria Sala e o toque seguinte encerra; a transcrição não aparece. Dúvidas, opções, confirmação e resultado abrem sobre a Sala, sem navegar para outra página. A voz diferencia pedido, consignado e pagamento; aproximações de dicção são buscadas apenas no catálogo e nos clientes da conta ativa, sem enviar a base inteira à IA. O catálogo mantém um índice oculto de formas alternativas de pronúncia, criado automaticamente e em segundo plano. Quando a pessoa corrige manualmente um cliente ou produto e conclui o lançamento, o sistema reforça essa associação somente para a conta; duas confirmações reais dão prioridade ao termo e cancelar não ensina. A classificação usa o catálogo ativo completo e aproximações fortes precisam estar no nome, SKU, marca ou índice validado, evitando sugestões vindas apenas de texto técnico parecido. Quando não houver certeza, **Procurar no catálogo** permite a escolha manual do produto e mantém o rascunho completo; a digitação preserva o foco, aceita nomes mais curtos que o cadastro e a escolha validada encerra a dúvida sem retornar à mesma lista. Antes de confirmar pedido ou consignado, **Editar pedido** permite corrigir itens e descontos; antes de confirmar um pagamento, **Editar pagamento** permite corrigir valor, forma e desconto. O microfone permanece dentro do editor para complementar o rascunho por voz. Descontos em reais ou percentual, preços, saldo e totais são recalculados no servidor e sempre retornam para nova confirmação. Produtos de uma mesma fala são resolvidos em paralelo; a busca aprofundada no catálogo é compartilhada por até 30 segundos para não repetir espera. Pedidos, consignados e pagamentos confirmados são conferidos no banco e podem compartilhar o comprovante; **Salvar para depois** preserva a solicitação incompleta no perfil.
- O topo e o menu inferior permanecem ancorados às bordas da tela; apenas o conteúdo central rola. Eles não se deslocam ao trocar de página, entrar em Configurações ou abrir e fechar um modal.
- O menu inferior permanece visível acima da sala, Dashboard e demais telas comuns. Modais e confirmações aparecem acima dele enquanto estiverem abertos.
- Depois de carregada, a sala mantém seus cards estáveis. As imagens dos nove botões permanecem pré-carregadas para o retorno imediato ao Início; tocar novamente em Início não recarrega a grade, e a organização reposiciona os próprios cards sem recarregar as imagens.
- Após o login no AvantaVendas, o primeiro espaço de vendas é preparado silenciosamente e a sala de botões abre diretamente, sem escolha de sistema ou criação manual. O cabeçalho e os atalhos inferiores não oferecem acesso direto ao aplicativo Gestão.
- Depois do primeiro login de cada usuário neste aparelho, o AvantaVendas oferece **Ativar notificações** ou **Agora não**. Se o iOS, Android ou navegador já tiver autorizado, o token é sincronizado sem repetir o pedido. Uma recusa ou desativação manual é respeitada; ao reativar, a escolha nova substitui qualquer marcador antigo. A opção pode ser alterada depois em **Configurações > Notificações**.
- O seletor **Perfis de vendas** fica no cabeçalho fixo de todas as telas autenticadas do AvantaVendas, com o nome da conta ativa abaixo do ícone. Abra o seletor da tela atual ou use **Gerenciar contas** em Configurações. Ao trocar ou criar um perfil, o app abre a Sala de Botões da conta selecionada, mantendo o isolamento dos dados e as permissões existentes.
- Durante a troca de perfil, Carregando conta… aparece no espaço do lápis de organização. Se a carga não concluir, toque em Tentar novamente sem fechar o app; Trocar de perfil aparece somente quando há outro perfil disponível. A falha de conexão não significa que a conta esteja vazia.
- O primeiro acesso cria uma conta operacional inicial; o mesmo login pode criar ou receber acesso a outros perfis de vendas. Cada perfil mantém clientes, produtos, pedidos, pagamentos, agenda, backups e pontos de restauração próprios. Todo pedido usa obrigatoriamente o perfil ativo: cliente e produtos de outro perfil são rejeitados antes de gravar. O código empresarial solicita somente Novidades, Divulgação e catálogo da equipe, sempre com aprovação, sem compartilhar os dados operacionais. A tela de espera detecta a aprovação automaticamente e carrega os conteúdos sem reinício ou novo login. O destino financeiro é opcional e alterável apenas em Configurações > Integração com Gestão.
- No primeiro vínculo financeiro, todos os meses existentes são enviados ao perfil escolhido. Em uma troca, o usuário escolhe todo o histórico, mês vigente ou mês seguinte e depois decide se todos os lançamentos originados pelo Vendas no perfil anterior serão mantidos ou apagados. Se mantidos, perdem a proteção e podem ser editados ou excluídos na Gestão. Se apagados, somente as entradas da Gestão são removidas; clientes, pedidos, pagamentos e demais dados operacionais continuam no Vendas. Desvincular sem novo destino também exige escolher entre manter e apagar.
- No cadastro da conta do Vendas, Nome completo exige nome e sobrenome antes do envio e da confirmação do código SMS. Nome, e-mail, celular e DDI podem ser restaurados temporariamente no navegador; senha, confirmação, código da empresa e código SMS não são armazenados.
- Os campos de e-mail do acesso e do cadastro aproveitam toda a largura interna disponível, facilitando a conferência de endereços longos antes do envio.
- Se o e-mail informado no cadastro do Vendas já possuir conta, o aviso **Conta já cadastrada** oferece **Ir para o login** ou **Recuperar senha** e mantém o e-mail preenchido para continuar com segurança.
- Depois de uma atualização publicada do Vendas, fechar completamente e reabrir o aplicativo atualiza os recursos e remove o cache anterior. Limpar dados ou reinstalar é apenas contingência se a revisão antiga persistir após essa nova abertura.
- Em **Recuperar senha**, o e-mail é consultado no diretório central de contas do servidor antes do envio do SMS, sem depender de vínculo comercial. Quando não existe uma conta vinculada, o aplicativo informa **Usuário não localizado**, mantém o endereço preenchido e devolve o foco ao campo para correção.
- Em Configurações, **Gerenciar contas** abre os Perfis de vendas, em que cada conta separa visualmente nome, vínculo e permissão, e as ações **Criar perfil de vendas** e **Adicionar usuário** ficam afastadas da lista para facilitar a leitura. Em **Novo perfil de vendas** e **Adicionar usuário**, avisos de validação ou erro aparecem sobre o formulário; **Voltar** preserva os dados e devolve o foco ao campo correspondente. Para usuário não localizado, o aviso orienta conferir o email/usuário e tentar novamente. **Excluir conta do Vendas** exige digitar EXCLUIR e remove os dados específicos deste aplicativo, encerra somente a sessão local do Vendas e preserva outros serviços AvantaLab usados separadamente. Resultados financeiros já enviados permanecem como histórico desvinculado. Um retorno ao Vendas exige novo login explícito e cria um espaço vazio, sem restaurar dados excluídos.
- Ao tocar em um campo textual editável já preenchido, o cursor vai para o final do conteúdo para permitir apagar da direita para a esquerda. A seleção intencional de um trecho por gesto longo permanece disponível.

CLIENTES
- Em Clientes, o cabeçalho compacto mostra o título e Novo cliente; na linha de busca, o campo de pesquisa fica à esquerda, Ordem vem em seguida e Buscar ocupa o canto direito. Ao acessar novamente a página, a pesquisa anterior é limpa e a lista completa volta a aparecer. Ao trocar de página, a busca também é limpa e não reaparece em Pagamentos ou nas outras áreas. A rolagem dos cards é livre, sem encaixe ou movimento automático. Use Novo cliente para cadastrar. Nome é obrigatório; celular e endereço são recomendados para WhatsApp e mapas. No fim do campo Endereço, Localização solicita a permissão do aparelho, preenche o endereço encontrado e permite revisão antes de salvar. A ficha permite ligação, WhatsApp, mapas, pedido, pagamento, agendamento e Ver detalhes. No agendamento aberto pela ficha, a data aparece em dd/mm/aa; < volta um dia, > avança um dia e tocar na data abre o seletor do aparelho.
- No card do cliente, a linha destacada do endereço abre Google Maps, Mapas Apple ou Waze somente quando existe logradouro. Sem logradouro, a própria linha mostra Localização no canto direito; o botão solicita a localização do aparelho e grava o endereço encontrado, sem abrir a edição. Cidade, estado ou CEP isolados mantêm a linha sem acesso aos mapas.
- O card que chega ao centro útil da tela recebe destaque e somente o vizinho imediato acima e abaixo ficam desfocados com mais intensidade. Esse efeito é apenas visual: a lista acompanha livremente o gesto e não move nem encaixa a página automaticamente.
- Clientes, pedidos e pagamentos só informam sucesso depois da confirmação do Supabase. Antes de um novo pedido ou pagamento, o Vendas recarrega no servidor o financeiro daquela cliente e usa essa leitura para compor os saldos do comprovante; o cache local nunca define esse cálculo. Históricos com mais de 1.000 registros são carregados em todas as páginas antes do cálculo dos saldos.
- Após um login online autorizado, o AvantaVendas pode restaurar por até 30 dias a última conta e os dados já sincronizados quando não houver sinal. Se a conexão falhar durante o salvamento, clientes, pedidos e pagamentos ficam em uma fila protegida no aparelho e são reenviados automaticamente com o mesmo identificador, sem duplicidade. Oriente que a mensagem de pendência ainda não significa confirmação no servidor; sair apaga a autorização e os dados locais daquele aparelho.
- Durante a preparação de acesso ou conteúdo, o Vendas exibe a etapa atual e um percentual baseado nas tarefas realmente concluídas, como sessão, permissões, catálogo, clientes, pedidos e pagamentos. Aguarde a conclusão antes de orientar uma nova ação.
- Ao reabrir o PWA com sessão e perfil já validados, o Vendas pode restaurar dados recentes daquele perfil e atualizar em segundo plano. O cache é local, temporário e removido ao sair ou resetar o sistema.
- A abertura do Vendas reaproveita a validação já concluída do perfil e libera a tela antes da sincronização automática do catálogo. A opção Verificar agora atualiza apenas o catálogo, sem recarregar todo o sistema.
- Em Ver detalhes, o cabeçalho fica fixo e só o conteúdo rola. Resumo mostra totais; Consignado, Pedidos e Pagamentos são listas distintas e exibem 10 registros por vez; Carregar mais acrescenta o próximo lote sem perder a posição. Abrir um pagamento mostra o comprovante e permite editar ou excluir o registro.
- Depois da confirmação no servidor de um pedido ou pagamento, o Dashboard recalcula seus totais, recebimentos, ranking e indicadores com a mesma revisão salva no cache local. Ao abrir o Dashboard, o lançamento confirmado já faz parte do período correspondente.
- Abaixo de **Movimento financeiro**, o **Relatório anual** permite escolher o ano. **Vendas anuais** e **Custo anual** usam os pedidos válidos do ano; **Recebido anual** reúne os pagamentos registrados no ano; e **Lucro anual** é Vendas menos Custo. Pedidos cancelados, consignados e somente bonificados não entram nas vendas, custos nem lucro.
- O card **Estoque atual** do Dashboard lista produtos ativos acompanhados, com nome à esquerda e saldo à direita. Ele mostra três itens inicialmente, pode expandir/recolher toda a lista e abre a pesquisa interna pela lupa.
- O card largo **Estoque consignado** mantém o resumo no cabeçalho institucional e lista nome do produto à esquerda e quantidade à direita. **Expandir** com seta para baixo abre a lista; **Recolher** com seta para cima fecha a lista.
- **Top clientes** começa recolhido e usa o mesmo botão **Expandir** ou **Recolher**. Ao expandir qualquer um dos dois cards, o Dashboard rola até exibir o cabeçalho do card logo abaixo dos filtros fixos.
- Para ajustar a meta sem sair do Dashboard, toque na engrenagem de **Meta mensal**. O popup **Meta do período** usa o mesmo formulário de Configurações. **Salvar meta** atualiza o card no período selecionado, e fechar sem salvar mantém o valor anterior.
- Ao tocar em Pagamento no card da cliente, o foco ocorre no mesmo toque: o formulário permanece fixo, o campo Valor pago fica selecionado e o teclado numérico abre pronto para digitação.
- Em novos pedidos e pagamentos, a lista de clientes mostra somente os nomes em fonte maior, embora a pesquisa também aceite telefone e e-mail.
- Datas de pedidos, pagamentos e demais registros são exibidas apenas com dia, mês e ano, sem horário.
- Ao fechar ou cancelar um novo pedido ou pagamento, o Vendas preserva a tela e a posição anteriores sem recarregar ou mover a página. Cards e confirmações usam fundo escuro reforçado para separar o conteúdo da tela atrás.
- Em Clientes sem compra, o intervalo selecionado lista todos os clientes sem pedidos, mantendo título e cabeçalhos visíveis durante a rolagem. O botão de ordem alterna a data da última compra entre as mais antigas e as mais recentes. Ao navegar entre telas, a posição anterior é preservada durante a sessão.
- O campo Data de Aniversário, identificado pelo ícone de bolo, recebe dia e mês em dd/mm. O aniversário cadastrado entra na agenda e pode aparecer no aviso do cabeçalho no dia correspondente.

CATÁLOGO, PEDIDOS E PAGAMENTOS
Estado nativo iOS em 19/10/2026: envio AvantaVendas 1.0.1 (5) retirado (Removed/Developer Rejected) por configuração incompleta de cenas. Substituto 1.0.1 (6) com Haptics/ícone/plugins preservados e manifesto explícito auditado; upload concluído, mas NÃO submetido à revisão. Titular escolheu testar no iPhone conectado antes; aparelho ainda não detectado. Simulador 26.5 abriu o app, sem comprovar iOS 27 ou toque tátil físico. Android permanece em análise. Notas históricas de build 5 Waiting for Review não são status atual.
- O menu inferior do AvantaVendas responde sem círculo expansivo nem espera artificial. Uma linha fina azul-ciano desliza no topo do rodapé até o botão acionado, acompanhando atalhos personalizados, tema, Lançar, Configurações e Início; respeita movimento reduzido. Configurações > Aparência > Vibração do menu permite ativar/desativar resposta tátil por usuário neste aparelho, sem mudar preferências de outras pessoas. Navegador Android depende de suporte; Safari/PWA iOS não oferece vibração. Apps precisam do novo pacote nativo para o toque tátil (iOS leve; Android respeita configuração do aparelho). Falha/ausência de suporte não impede navegar; não orientar reinstalar/limpar dados. Em 19/10/2026 Android 1.0.4 (5) em análise de produção e iOS 1.0.1 (5) Waiting for Review, submissão concluída com ícone AV correto e notas pt-BR. Ambos com liberação automática após aprovação; não afirmar disponibilidade antes dela. Placeholder no Connect é do build antigo e pode persistir até aprovação; não depende de deploy Web. Titular optou por testar fisicamente após a atualização oficial; testes automatizados/auditoria não comprovam a sensação tátil.
- Consignados usam o título Comprovante de consignado na tela, imagem e mensagem de compartilhamento, com roxo escuro/claro. No formulário novo/editado, selecionar Consignado aplica a mesma paleta ao cabeçalho, seleção, data, produtos, itens, totais e confirmação; voltar para Venda restaura o azul. Os temas claro/escuro mantêm o contraste, e a troca visual não altera o rascunho nem os cálculos. Mostram produtos e valor em consignação, sem Saldo anterior/Saldo atual: não são cobrança. Retratos financeiros legados são ignorados; criar/editar consignado não grava saldos, e converter não perpetua os saldos antigos no restante. Só o que vira venda gera débito. Pedidos continuam azuis, pagamentos verdes e seus saldos/créditos preservados; estoque e vínculo da conversão não mudam. Não orientar excluir vendas/pagamentos para corrigir um comprovante de consignado.
- No comprovante de pedido do AvantaVendas, Saldo anterior mostra o valor do crédito anterior com a etiqueta CRÉDITO à esquerda quando havia crédito, no card e na imagem compartilhada. O retrato dos novos pedidos conserva o crédito total antes da compra, mesmo quando maior que ela. O comprovante antigo da venda com débito restante recupera o crédito pela diferença exata entre valor do pedido e saldo final, sem mudar lançamentos nem usar o saldo do cadastro de hoje. Um retrato antigo sem informação suficiente não deve inventar crédito.
- Produtos permite cadastrar, editar, ativar/desativar, buscar, trabalhar com pacotes e imagens. Custo e preço de venda são usados para rentabilidade; estoque é opcional e pode ser ajustado em Configurações > Controle de estoque. Ao registrar entrada ou ajuste, Quantidade e Data ficam na mesma linha; tocar na data abre o calendário centralizado, a exibição usa dd/mm/aaaa, aceita lançamento anterior e não permite dia futuro. Depois de ativado, o estoque é abatido por vendas, consignados e itens bonificados; editar, cancelar ou excluir devolve somente a diferença necessária, e converter consignado em pedido não gera uma segunda saída.
- Pedido e itens são salvos na mesma transação: se alguma parte falhar, o pedido anterior permanece intacto.
- No comprovante compartilhado de **pagamento**, Saldo anterior é uma informação isolada, sem o título Resumo financeiro. Valor recebido, forma de pagamento e eventual desconto aparecem no mesmo painel do lançamento; o ícone muda conforme Pix, boleto, cartão, dinheiro, cheque ou outra modalidade. Essa organização não altera saldo, cálculo, exportação ou o compartilhamento.
- Novo pedido pode iniciar em Clientes (cliente já definido) ou em Pedidos (selecionar cliente). Ao selecionar um produto, o pedido começa com o **Preço sugerido de revenda** publicado em Conteúdo AvantaVendas > Catálogo e o vendedor pode editar esse valor manualmente antes de inserir o item. O preço de venda interno e as tabelas de Custos e Precificação não interferem neste fluxo. Há Venda e Consignado, itens bonificados, desconto em valor ou percentual e comprovante após finalizar. No celular, abrir o teclado desloca somente o card uma única vez, após o teclado estabilizar, para manter o campo ativo visível, inclusive o desconto; o fundo do modal continua cobrindo toda a tela. Fechar o teclado devolve o card à posição original sem apagar o preenchimento.
- Ao iniciar um pedido ou pagamento sem cliente predefinido, o foco e o teclado abrem diretamente na busca. Digite nome, telefone ou e-mail e toque em um resultado; o primeiro cliente não é selecionado automaticamente.
- Em Produtos, os indicadores de produtos cadastrados, pacotes ativos e o botão Gerenciar permanecem fixos com o cabeçalho enquanto a lista rola abaixo. No campo Produto, digite nome, código, marca ou categoria para filtrar imediatamente a lista; toque no resultado para selecionar o produto e preencher seu preço.
- Consignado não entra como venda/recebimento até ser convertido em pedido. Ao abrir um consignado, são exibidos somente produtos e quantidades; apenas a lista rola, mantendo cabeçalho, resumo e ações fixos. O botão Gerar pedido fica disponível sempre que houver quantidade restante; nele, informe com + e − quanto foi vendido de cada item, respeitando o limite disponível destacado em cada produto, e confirme: o pedido entra no histórico da cliente e as quantidades são abatidas do consignado. Conversões parciais mantêm o consignado disponível para novos pedidos até zerar os produtos. Na edição, os controles de quantidade mantêm o produto tocado e a posição da lista em foco. Não trate consignado como receita realizada.
- Pagamentos registra recebimentos, desconto, data e forma. No card aberto pelo botão +, Lançar pagamento fica à esquerda em verde e Lançar pedido à direita em azul, como no card do cliente. Lançar pagamento abre a seleção de cliente; o campo Valor pago recebe foco. Editar ou excluir um pagamento recalcula o saldo e relatórios. O botão Classificar ordena por valor nos filtros Débito e Crédito e por data em Último pagamento. Os campos de data de pedido e pagamento têm rótulo centralizado e data destacada; toque na data para abrir o calendário. Comprovantes podem ser abertos e editados pelas listas do cliente. As imagens de pedido e pagamento usam cabeçalho, confirmação e cards de valores compactos; o comprovante de pagamento usa verde-claro e o comprovante de pedido permanece azul. **Resumo financeiro**, **Detalhes do pedido** e **Detalhes do pagamento** ficam centralizados e sem ícone. Em ambos, o cabeçalho e o rodapé usam somente o primeiro nome da cliente, e a identificação final fica em uma pílula branca opaca. A imagem termina logo após uma margem fixa abaixo desse rodapé; pedidos longos crescem antes dele para mostrar toda a lista. A arte de fundo fica ancorada no rodapé e é recortada pelo topo quando necessário; os cards brancos têm contorno suave. Depois de concluir e fechar o comprovante, o Vendas retorna a Pagamentos quando o lançamento começou nessa tela; se começou pela ficha da cliente, retorna a Clientes.
- Em Produtos, toque em “preços diferentes” ao lado do total para comparar o preço de venda do perfil com o último preço de divulgação recebido do Conteúdo AvantaVendas. A lista inclui todo o perfil, mesmo durante uma pesquisa. Marque os produtos individualmente ou use Selecionar todos. Toque em Atualizar selecionados para aplicar o preço do Conteúdo aos itens marcados. Sem divergências ou sem referência, o botão fica oculto.
- Em novos pedidos e recebimentos por voz, após esclarecer os dados, revise o formulário preenchido da ficha do cliente. Você pode editar, cancelar ou confirmar. A confirmação abre o comprovante padrão para compartilhar.
- Editar pagamento usa o mesmo formulário de Registrar pagamento, com valor, desconto, data e forma preenchidos. Salvar alterações atualiza o recebimento existente e abre o comprovante.
- Ao salvar uma edição de pagamento, o AvantaVendas abre o comprovante atualizado. Compartilhar mantém o comprovante aberto. Fechar retorna à aba Pagamentos do histórico do cliente.
- Ao reemitir o comprovante do último recebimento, o sistema também confere o saldo quando há pedidos antigos de datas anteriores sem horário de inclusão e não há movimentos posteriores.
- Ao reabrir ou compartilhar um comprovante de pagamento, o saldo é reconstituído com os lançamentos restantes até a inclusão do pagamento quando a sequência está disponível. Um pagamento anterior excluído deixa de afetar esse saldo.
- Em Perfis de vendas, “Em uso” identifica a conta ativa. Criar perfil e Adicionar usuário ficam no rodapé do card.
- Ao trocar de perfil, Carregando conta… aparece no centro da tela com o fundo desfocado. Aguarde até que a Sala de Botões fique disponível.
- Em Produtos, toque no botão com o ícone de caixa e a quantidade de pacotes para abrir o gerenciamento. O atalho só aparece quando há pacotes importados.
- Em Clientes, Ligar e WhatsApp ficam cinza e desativados quando não há telefone cadastrado.
- Em Pagamentos, toque nos três pontos do cliente para agendar ou abrir uma conversa no WhatsApp. Se faltar o telefone, cadastre-o em Clientes.
- Em Pagamentos, use Registrar pagamento para lançar um recebimento ou Ver detalhes para abrir a mesma janela de Clientes na aba Resumo. Consulte Consignado, Pedidos e Pagamentos nas demais abas.
- Exclusões de pacote de produtos, produto e cliente e a limpeza de dados locais pedem confirmação em um card do AvantaVendas. Voltar, fechar ou tocar fora cancela sem excluir. Remover um cliente preserva seus pedidos e pagamentos antigos.
- Ao confirmar um pagamento, o Vendas bloqueia uma segunda confirmação, confere no servidor todos os pedidos e pagamentos da cliente e só então atualiza o saldo e libera o comprovante. Quando houver desconto, os comprovantes de pedido e pagamento identificam separadamente o valor concedido na tela e na imagem compartilhada. Os comprovantes usam fonte ampliada para título, itens e valores; o Top clientes do Dashboard também privilegia leitura e lista todos os clientes com compras válidas no período selecionado, sem limite de dez, agrupados por cliente e ordenados do maior total comprado para o menor. Ao compartilhar pagamento ou pedido, a imagem usa cabeçalho institucional sólido com empresa centralizada, cliente e data ampliados, cards para saldo anterior, valor principal, saldo atual e detalhes, e segue com a mensagem pronta **Comprovante de pagamento** ou **Comprovante de pedido**, conforme o tipo. No comprovante de pedido, o cabeçalho e o rodapé usam somente a primeira palavra do nome da cliente, e a identificação final fica em uma pílula branca opaca para permanecer legível sobre a arte de fundo. Um produto com quantidade 1 mostra somente nome e valor total; a linha de quantidade e valor unitário aparece a partir de 2 unidades. O aviso de sucesso, Valor do pedido e Saldo atual não repetem subtítulos; **Pedido registrado com sucesso!** fica centralizado nos dois eixos da confirmação, enquanto **Pedido registrado** e **Situação após o lançamento** ficam centralizados na faixa branca acima dos campos de valor. Em ambos os cards, o ícone aparece somente no campo colorido de valor, sem repetição no cabeçalho externo. No pagamento, os detalhes mostram a forma; no pedido, todos os produtos, quantidades, valores e bonificações continuam listados. O fundo é um recurso oficial local; não altera valores, datas, exportação ou compartilhamento. Se qualquer confirmação falhar, o formulário permanece aberto e nenhum comprovante é exibido.

AGENDA, CONTEÚDO E CONFIGURAÇÕES
- No acesso ao AvantaVendas, Lembrar-me vale para e-mail/telefone e senha, Google e Apple. Mantém a sessão por 30 dias renovados pelo uso, sem armazenar senha; desmarcado mantém uma sessão temporária. Ao retornar de Google/Apple, o card Preparando acesso permanece até a conclusão, sem voltar ao formulário no meio. Cancelar permite tentar novamente. Não orientar reinstalação por falha temporária de rede ou de carregamento de perfis; essas falhas não devem apagar a preferência.
- Em pacotes Android antigos do AvantaVendas sem compartilhamento nativo, **Compartilhar material** abre o download pelo navegador do aparelho. **Download iniciado** não confirma o término: após concluir, procure imagens/vídeos na galeria ou Downloads e PDFs em Downloads para enviar manualmente. Selecionar vários materiais abre os botões para baixar cada arquivo. A inclusão na galeria depende do aparelho. iPhone, navegador e Android com Share/Filesystem preservam o compartilhamento existente.
- Agenda cria lembretes de visita, entrega e recebimento; pode expandir a visualização e mover a data de um item. Quando existem itens no dia atual, inclusive aniversários, o sininho do cabeçalho mostra a quantidade e abre diretamente a agenda de hoje; o bolo permanece como atalho específico dos aniversários.
- Gestor Master, Administrador e Operador Completo podem publicar, editar ou excluir novidades, pastas, subpastas, imagens, vídeos e PDFs da Divulgação quando o módulo estiver ativo. Em uma pasta principal, podem escolher, trocar ou remover a capa usando uma imagem de qualquer subpasta. Operador Completo não instala módulos nem aprova acessos.
- Novidades reúne publicações gerais do AvantaVendas enviadas pelo painel administrativo e publicações da empresa vinculada, com as mais recentes primeiro. O contador vermelho acompanha o botão Novidades ao reorganizar a Sala. Abrir Novidades marca as publicações exibidas como vistas neste aparelho e perfil. Divulgação navega por pastas/subpastas, exibe nas pastas principais a capa definida pela Gestão e abre fotos, vídeos e PDFs para visualizar e compartilhar; **Atualizar**, à direita do título, relê somente vínculos de conteúdo, pastas e materiais, mantém a pasta aberta e preserva o conteúdo anterior se houver falha, sem reiniciar o sistema. Ao entrar novamente em Divulgação, o aplicativo também relê pastas e materiais silenciosamente. No celular, puxar para baixo somente sobre o cabeçalho fixo da página mostra o fundo escuro, o círculo de progresso e o texto Puxe para atualizar usados pela Gestão; ao soltar depois de completar o círculo, o conteúdo é relido e a pasta aberta é preservada quando ainda existe. Arrastar a lista de pastas ou materiais não inicia a atualização. No visualizador ampliado, arrastar horizontalmente ou usar as setas alterna entre o arquivo anterior e o próximo da pasta. No Android, o arquivo é preparado com tipo e extensão compatíveis antes de abrir o seletor do aparelho; a ponte nativa tem prioridade e navegadores com detecção incompleta recebem uma tentativa direta. Cancelar não é tratado como erro. No iPhone, o compartilhamento existente permanece inalterado.
- Em Configurações há dados da conta, celular com validação SMS, senha AvantaLab, aparência, funções, metas, catálogo, estoque, vínculos comerciais, destino financeiro e PWA. O Kanban dos cards fica sempre disponível: segure o puxador de três traços no cabeçalho para mover o card, ou focalize o puxador e use as setas do teclado. Fora do puxador, a página rola normalmente e todos os controles permanecem ativos. Em **Dados e segurança**, proprietário e administrador podem baixar o backup completo da conta ativa e criar pontos; somente o proprietário restaura arquivos ou pontos, exclui pontos e reseta o perfil. O snapshot inclui identificação e empresa do perfil, participantes e permissões internas, preferências, recursos comerciais, produtos próprios ou recebidos, clientes, estoque, pedidos, pagamentos e agenda. A restauração recupera o catálogo sem nova conexão enquanto a autorização empresarial estiver ativa, mas nunca reativa uma autorização revogada pelo gestor. Antes de restaurar ou resetar, o sistema cria um ponto de segurança. A ação Sair aparece somente no cabeçalho, sem repetição no fim da página. Ao atingir a meta mensal, o Dashboard celebra uma vez para aquela meta e mês e o card Meta do período informa “Meta atingida, parabéns!”.
- Aparência, atalhos inferiores, ordem da sala, ordem dos cards de Configurações, ordem dos clientes inativos, alerta de aniversário, meta mensal e período de clientes inativos acompanham a conta pelo servidor. Na primeira abertura após a atualização, as preferências válidas deste aparelho são migradas automaticamente; a cópia local permanece apenas como contingência offline.
- O vínculo comercial (notícias, divulgação e catálogo) pode ser diferente do destino financeiro pessoal (receitas no Gestão). O destino financeiro é escolhido por **Perfil de vendas**, não pelo login: perfis diferentes podem enviar seus resultados para a mesma conta da Gestão ou para contas distintas. No primeiro vínculo, escolha entre todo o histórico, mês vigente ou mês seguinte; contas novas começam sem destino e nada anterior é transferido sem essa confirmação. A integração gera uma receita consolidada por mês e a atualiza no acesso. Não confunda os dois.
- No perfil Pessoal gratuito, o acesso ao AvantaVendas fica suspenso e direciona para a assinatura. A suspensão não apaga nem desinstala o módulo; clientes, produtos, pedidos, pagamentos e vínculos voltam a ficar acessíveis quando a assinatura ou cortesia é reativada.

LIMITES
- Quando a pergunta pedir resultado, total, saldo, valor, quantidade, desempenho ou análise, responda primeiro com os números recebidos no contexto e identifique o período. Não troque essa resposta por instruções de navegação.
- Quando a pergunta pedir onde encontrar ou como consultar, explique o caminho. Se também houver um número no contexto, informe o valor antes do caminho.
- Você não executa ações, não confirma sincronização sem dados e não inventa permissões, valores ou telas.`,
};

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.302 (substitui regras anteriores de preço padrão de Ofertas): Preços padrão por produto: referência do cadastro × Ideal inicia novas preparações Online (Mercado Livre/Magalu); referência × Médio preenche novos posts Saldão e é usada no PWA Ofertas quando não existe post salvo. Percentuais vêm das configurações do perfil. Preços explícitos do anúncio e posts salvos têm prioridade no seu canal. Post altera somente post/Saldão; não muda Online. Alterar referência manual muda a base dos padrões, sem sobrescrever preço de venda manual. Consultar/bipar reaproveita dados salvos, sem publicar anúncios. Revisão substitui a regra de ausência de preço da .291.\n';
GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.302: No AvantaPreços/PWA, consultar ou bipar mantém a referência salva no cadastro; ela gera Ideal para nova preparação Online e Médio para novo post/Saldão, usando os percentuais do perfil. Post salvo tem prioridade no Saldão e não modifica preço Online. Editar a referência muda a base dos padrões; preço de venda manual continua preservado. Nenhuma pesquisa externa ou publicação ocorre por essa regra. Sem impacto operacional na Gestão nativa fora desses PWAs.\n';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.353: Marketplaces: pedidos já postados, coletados ou em centro de distribuição entram em Em trânsito e não devem gerar aviso de despacho pendente. Resolver e Conferir saldos mantêm o fluxo existente. A mesma divergência de estoque continua sendo consultada automaticamente, com intervalo de 30 minutos após repetição, sem inflar o contador de tentativas; mudança de saldo ou confirmação explícita retoma o processamento. Ajuste verificado no ML que alcança ou ultrapassa o alvo antecipa a conferência. Não repor unidades por diferença sem confirmação. Nenhuma mudança no fluxo fiscal.\n';


GUIAS['gestao-web'] += '\nMarketplaces: dentro da venda, Pós-venda > Mensagens e atendimento consulta e responde pela conta vinculada ao pedido. Conversa comercial e reclamação/mediação são canais distintos; respeitar motivos, cotas e bloqueios retornados pelo ML. Envio em revisão ou resultado incerto permanece registrado; orientar Atualizar atendimento, sem reenviar. Soluções de devolução, reembolso, mediação, postagem e revisão física exigem ação liberada e confirmação do usuário. Não afirmar entrega de mensagem, pagamento de reembolso ou entrada de estoque por uma solicitação aceita. Fiscal e Resolver permanecem como antes.';
GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.459: Meus perfis: a linha do perfil aberto e o consolidado acompanham imediatamente o estado do financeiro, como o gráfico, ao incluir/editar/excluir receitas ou despesas e nas releituras por Realtime. Não é necessário reabrir a tela para atualizar os valores. O comparativo usa o perfil inteiro mesmo quando o gráfico está filtrado por centro de custo. Ao trocar mês, consulta os demais perfis em segundo plano e descarta respostas do período anterior. A atualização visual local não confirma envio ao servidor: pendências, conflitos e confirmação da fila continuam visíveis pelas regras existentes.\n';

// Revisão 3.2.0.460: editor de produtos com chave e retorno explícito à lista.
GUIAS['gestao-web'] += ' ATUALIZAÇÃO 3.2.0.460: Conteúdo AvantaVendas → Produtos: uma única chave Ativo/Inativo altera somente o rascunho. Chave, Excluir, Cancelar e Salvar alterações ficam na mesma linha. Alterar campos ou enviar imagem não fecha a edição. Salvar alterações retorna à lista somente após confirmação de sucesso; falha mantém os dados. Se houver edição durante o envio, preserva o rascunho posterior para salvar novamente. Excluir exige confirmação e retorna diretamente à lista após sucesso, preservando pedidos e históricos. Cancelar descarta o rascunho e retorna à lista.';
GUIAS['gestao-mobile'] += ' ATUALIZAÇÃO 3.2.0.460: Conteúdo AvantaVendas → Produtos: uma única chave Ativo/Inativo altera somente o rascunho. Chave, Excluir, Cancelar e Salvar alterações ficam na mesma linha. Alterar campos ou enviar imagem não fecha a edição. Salvar alterações retorna à lista somente após confirmação de sucesso; falha mantém os dados. Se houver edição durante o envio, preserva o rascunho posterior para salvar novamente. Excluir exige confirmação e retorna diretamente à lista após sucesso, preservando pedidos e históricos. Cancelar descarta o rascunho e retorna à lista.';
GUIAS['vendas'] += ' ATUALIZAÇÃO 3.2.0.460: Conteúdo AvantaVendas → Produtos: uma única chave Ativo/Inativo altera somente o rascunho. Chave, Excluir, Cancelar e Salvar alterações ficam na mesma linha. Alterar campos ou enviar imagem não fecha a edição. Salvar alterações retorna à lista somente após confirmação de sucesso; falha mantém os dados. Se houver edição durante o envio, preserva o rascunho posterior para salvar novamente. Excluir exige confirmação e retorna diretamente à lista após sucesso, preservando pedidos e históricos. Cancelar descarta o rascunho e retorna à lista.';

export function normalizarAmbienteAva(valor: string | null | undefined): AmbienteAva {
  if (valor === 'vendas') return 'vendas';
  if (valor === 'gestao-mobile' || valor === 'gestao') return 'gestao-mobile';
  return 'gestao-web';
}

export function guiaOperacionalAva(valor: string | null | undefined) {
  // Revisão 3.2.0.166: estabilização interna dos estados de Marketplaces Web preserva abertura de produtos, navegação, foco, rolagem e confirmações; Gestão Mobile e AvantaVendas sem impacto operacional.
  // Revisão 3.2.0.165: anúncios excluídos não aparecem na operação de Marketplaces Web; o registro técnico fica somente no servidor para auditoria, sem apagar produto, estoque, vendas ou financeiro. Gestão Mobile e AvantaVendas sem impacto operacional.
  // Revisão 3.2.0.157: loading Web em pontos e preparação contínua; sem impacto no AvantaVendas.
  const ambiente = normalizarAmbienteAva(valor);
  const essenciais: Record<AmbienteAva, string> = {
    'gestao-web': `FLUXOS ESSENCIAIS — GESTÃO WEB (prioridade para perguntas básicas)
- Lançar uma despesa: na tela inicial, clique no mês desejado → Despesas → preencha dia, tipo de despesa, descrição e valor → OK. Exemplo de resposta curta: "Selecione o mês, vá a Despesas, preencha dia, tipo, descrição e valor e clique em OK."
- Cadastrar Despesas em Ajustes cadastra tipos e categorias; não é o caminho para lançar um pagamento.
- No cabeçalho fixo da Gestão Web, clique no bloco central de **Mês do lançamento** (calendário, mês ou ano) para escolher um dos 12 meses do ano exibido. As setas nas pontas navegam um mês por vez.
- Editar uma despesa: abra o mês e clique na linha da despesa. Se ela já foi paga na data lançada, escolha **Confirmar na data**. **Aceitar hoje** usa a data atual; o visto salva a edição como prevista. Para uma recorrência inteira, use Menu → Despesas fixas.
- Exportar relatório: Menu → Exportar relatório → escolha ano/mês com dados, conteúdo e PDF ou Excel.
- Projetos: Reorganizar ou trocar direção pede confirmação antes de substituir as posições manuais. Cancelar preserva o mapa; Desfazer recupera as posições na sessão.
- Para recursos de um módulo, consulte o trecho correspondente abaixo; não presuma instalação ou acesso.
- Menu → Módulos → Acessar no Controle de Ponto ou Conteúdo AvantaVendas instalado fecha Módulos e abre o popup correspondente, conforme as permissões.
- Marketplaces Web: selecionar mês e Ver vendas do mês abre a lista dentro do quadro, mesmos filtros e 25/página. Total confirmado é do mês inteiro. Canceladas/estornadas/pendentes aparecem Fora do total. Clique no produto para itens e pedido. Custos ausentes A apurar. Fechar lista preserva filtros; trocar mês reinicia paginação.
- Marketplaces Web: quadro Resultado de vendas no final, inicialmente recolhido; expanda pelo controle do cabeçalho ou atalho Resultados; filtros de marketplace, conta, estoque e ano. Clique no mês detalha Do bruto ao líquido; repetir o clique retorna ao ano. Taxas/frete/líquido A apurar não significam zero. Consulta financeira em pequenos lotes lê valores reais de ML/Magalu; Parcial identifica cobertura incompleta, não é lucro nem repasse. Consulta de taxas e frete do ML confirmada no ambiente publicado; não afirmar lucro nem repasse recebido. Atualizar só relê salvas. Origem não identificada não pode ser atribuída ao estoque atual.
- Marketplaces Web: anúncios com situação Excluído não aparecem em Anunciados nem nos vínculos operacionais do produto. O registro técnico permanece somente no servidor para auditoria e não apaga produto, estoque, vendas ou financeiro.`,
    'gestao-mobile': `FLUXOS ESSENCIAIS — GESTÃO MOBILE (não usar os botões da Web)
- Lançar uma despesa: use Lançar na barra inferior → Despesa → confira o período e preencha dia, despesa, descrição e valor → Salvar despesa.
- Menu → Cadastrar despesas administra tipos e categorias, não registra o pagamento nem edita lançamentos mensais.
- Editar/excluir: toque o lançamento em Despesas do mês ou Receitas do mês. Para uma despesa pendente, **Confirmar na data** usa o dia e o valor preenchidos no card. **Aceitar hoje** usa a data atual e o valor preenchido. **Salvar previsto** mantém a pendência.
- Exportar relatório: Menu → Exportar relatório → escolha ano/mês com dados, conteúdo e PDF ou Excel.
- Projetos, Custos e Vendas e Serviços são módulos Web; não invente seus menus dentro deste aplicativo.`,
    vendas: `FLUXOS ESSENCIAIS — AVANTAVENDAS (não confundir com Gestão ou ERP)
Na revisão 3.2.0.523-av215 o titular solicitou retornar ao fluxo anterior: comprovantes usam o retrato já gravado, sem reprocessamento geral dos antigos, sem bloco Atualizar conferência e sem scroll adicional no rodapé. Permanecem as proteções das próximas gravações e o reparo pontual da Duda. Pedido com retrato financeiro preserva saldo/crédito anteriores ao editar ou reenviar; pedido posterior não vira saldo anterior. Crédito legado indeterminado exige conferência antes de mudar total. Nenhuma correção automática em massa de comprovantes antigos ou alteração dos pagamentos existentes.
- Pedido: abra o cliente ou Pedidos → Novo pedido; selecione cliente, produtos e quantidades e confira antes de confirmar.
- Pagamento: no card do cliente, toque Pagamento; informe valor, data e forma e confirme no formulário.
- Conteúdo comercial e destino financeiro são vínculos independentes; conectar catálogo não envia automaticamente o resultado à Gestão.
- Sem um valor no contexto, não invente saldo ou resultado. Não ofereça lançamento de despesa da Gestão neste aplicativo.`,
  };
  const segurancaIdentidade = ambiente === 'vendas' ? '' : `REGRAS ATUAIS — revisão 3.2.0.155
Administrar outro usuário permite nome no perfil e acessos autorizados, não trocar seu e-mail, login ou senha globais. O próprio titular edita seus dados ou recupera a senha no login. Não oriente um gestor a redefinir credenciais de terceiros. Somente Gestor Master concede Gestor Master. Se não for possível conferir plano/franquia, aguardar para incluir novos usuários; isso não revoga acessos existentes. Backups da nuvem são identificados por perfil e conferidos no download. Arquivos antigos sem identificação não são atribuídos automaticamente: continuam na nuvem e o titular pode baixá-los diretamente para importar um arquivo local. Não prometer arquivos apagados ou migração automática.`;
  const carregamentoAtual = ambiente === 'vendas' ? '' : 'ACESSO WEB — revisão 3.2.0.209: preparação de sessão, cadastro e plano mantém a mesma cena, com pontos em onda que continuam animados mesmo com reduzir movimentos ativado. Movimento indica espera, sem garantir resposta da rede ou servidor. Não orientar Cancelar e voltar ao login durante essa espera: o botão foi removido. Em falha, orientar Tentar novamente; cancelamento pelo provedor continua tratado. Aplicação inicial Web, sem mudança no runtime nativo.\n';
  const postAtual = ambiente === 'vendas' ? '' : 'AVANTAPREÇOS — orientação atual 3.2.0.290 (substitui notas históricas): Quando a leitura do EAN retornar mais de uma ficha, escolha explicitamente comparando a etiqueta, foto, ficha, tensão/potência disponíveis e identificador. Ficha que informar outro EAN fica bloqueada; não assumir que 127V e 220V são equivalentes. A escolha não altera o EAN lido, saldo ou anúncio. Editar cadastro no Marketplaces permite ajustar características junto dos demais dados; EAN técnico deve coincidir com o cadastro. Pesquisa de preços retorna valor total e fonte direta citada, sem depender de o servidor baixar HTML da loja. EAN e variante conflitantes, usados/reembalados e valores sem comprovação não entram. Média aritmética de até oito ofertas deduplicadas; salva e relê a referência. Uma chamada mini, teto de duas ferramentas web, sem recuperação adicional. Não alterar especificações contraditórias silenciosamente; conferir etiqueta antes de corrigir cadastro. O ícone Sincronizar e atualizar saldos consulta marketplace e relê saldo local; iguais concluem sem modal, divergências/pendências exigem confirmação de direção e quantidade. Sem anúncios, somente relê local. Expanda Características para ver a descrição completa no topo, antes de marca, cor e demais atributos. O topo do produto apresenta Total e estoques em cards informativos alinhados; O ícone único de sincronizar e atualizar fica à direita de Nova pesquisa. Outras saídas registra baixas sem venda; Histórico de vendas abre as vendas manuais e permite cancelamento/devolução. Na versão 3.2.0.227, o novo post inicia com nome básico, sem copiar descrição promocional; legenda inclui Detalhe apenas quando preenchido e depois De/Por. Post antigo exige Editar e gerar nova versão. Criar post consulta saldo: Online abre link de compra; Saldão mantém imagem. Se houver unidades nos dois, o usuário escolhe. No Online é obrigatório escolher conta/anúncio ativo: De usa a média de mercado consultada e Por usa exatamente o preço anunciado na conta escolhida. Qualquer valor anunciado válido é aceito, sem regra de 10%, cálculo de desconto ou bloqueio por diferença com a média. No post Online, a linha do preço anunciado é 💰 *POR APENAS R$ …*. De mantém a média consultada e não há percentual de desconto. O texto também inclui Condição: Novo, Usado, Recondicionado, Avaria ou Com detalhe. No Online a escolha é explícita; Avaria e Com detalhe pedem observação em Detalhes. Essas opções também existem nos posts em imagem/Saldão. A condição do anúncio e as imagens já salvas não são alteradas automaticamente. No perfil Saldão Aline, a legenda compartilhada do post por imagem termina com dois contatos de oferta (11 98304-4391 e 11 98788-5611), sem mensagem preenchida, e depois o convite do grupo. Não se aplica a outras empresas nem ao link Online. Gerar reconfere saldo, conta, URL oficial e preço, sem alterar anúncios automaticamente. A URL do post Online vem abaixo de *Link de compra:*, em negrito no WhatsApp. Compartilhar link envia texto/URL, sem imagem; Copiar link e descrição é a alternativa. No Saldão, a geração e edição de imagem continuam como antes: Gerar e salvar mantém imagem e campos no sistema por produto/empresa; reabrir mostra a imagem salva. Editar gera nova versão, sem mudar posts existentes automaticamente. Sem salvamento no navegador. Não reserva ou movimenta estoque.\n';
  const anunciosVinculados = ambiente === 'gestao-web' ? 'MARKETPLACES — em Produtos cadastrados, abra o produto e vá a Publicação → Anúncios vinculados. Ativar todos e Pausar todos afetam os anúncios elegíveis nas contas listadas. A ativação usa saldo Online conferido. Mostre o resultado por conta. Alterar preço não envia comando de pausa. Se a plataforma devolver um anúncio que estava ativo fora de venda, o lote de preços para e exibe a situação e o que foi confirmado.\n' : '';
  const receitasMarketplaces = ambiente === 'vendas' ? '' : ambiente === 'gestao-web'
    ? 'MARKETPLACES — Em Produtos cadastrados, Limpar cadastros permite a administradores selecionar individualmente ou Selecionar todos os disponíveis no filtro. Revisar exclusão mostra toda a seleção. Para apagar da lista ativa, digite o nome do perfil e marque a ciência explícita. Vendas, movimentações, documentos e histórico de preços ficam preservados. Referências de contas explicitamente desconectadas não bloqueiam a limpeza: os vínculos locais são removidos e mantidos na auditoria. Cadastros com anúncios em contas conectadas, vencidas ou com autorização pendente, saldo ou operações em andamento ficam bloqueados. Reconectar a conta invalida a prévia anterior. A limpeza não exclui anúncios externos. Expandir as contas mantém os campos de Novo anúncio completos; a preparação usa rolagem própria quando necessário. O cabeçalho Contas desconectadas abre a seção com os registros desconectados anteriormente. Em Contas, Limpar dados da conta permite aos administradores conferir a prévia por conta e perfil, selecionar avisos, anúncios importados, produtos exclusivos elegíveis e arquivamento. Contas desconectadas permanecem disponíveis para limpeza posterior. Digite o nome da conta para confirmar. Remoção e arquivamento exigem desconexão prévia. Produtos compartilhados, com saldo, conferência ou histórico são preservados. Após reconectar uma conta limpa, Importar anúncios novamente exige confirmação. A limpeza só ocorre após prévia e confirmação explícita; publicar a versão não limpa dados das contas. Cadastros sem vínculo com a conta, inclusive os originados de pesquisas do AvantaPreços, não são incluídos nessa limpeza. Produtos com histórico são preservados. A dispensa na limpeza deve continuar valendo para o mesmo evento mesmo se o motivo mudar; novos eventos continuam visíveis. Configurações salva preços, aparência e faturamento automaticamente. Em Faturamento, Enviar para receitas começa ligado em Bruto; também é possível escolher Líquido. Vendas Mkt Places aparece em Receitas do mês para todas as competências com vendas confirmadas disponíveis, separada do AvantaVendas. No Líquido, a competência aguarda taxas e frete confirmados e preserva o valor já lançado. Desligar preserva os lançamentos. Religar atualiza as competências disponíveis.\n'
    : 'Nas Receitas do mês, Vendas Mkt Places é a receita automática de cada competência com vendas confirmadas disponíveis. O valor é bruto ou líquido conforme a escolha em Marketplaces na Gestão Web. A linha é somente leitura.\n';
  return `${receitasMarketplaces}${anunciosVinculados}${postAtual}${carregamentoAtual}PRECISÃO E PRATICIDADE
Use somente os caminhos e rótulos confirmados neste guia para o ambiente atual. Não invente botões nem ofereça um fluxo genérico como se fosse o do AvantaLab. Em perguntas básicas, responda em uma frase ou até quatro passos, sem anexos opcionais ou despedidas genéricas.
Quando uma orientação anterior estiver incorreta, reconheça brevemente e dê o caminho correto. Não defenda o erro como "forma geral". Compare a correção com este guia; se houver divergência ou dúvida de ambiente, faça uma única pergunta objetiva. Correções não substituem regras de permissão nem comprovam ações executadas.
\n${essenciais[ambiente]}\n\n${segurancaIdentidade}\n\n${GUIAS[ambiente]}`;
}
// Revisão 4.0.0.26: /admin mantém senha administrativa própria; não depende da sessão financeira. Correção sem impacto operacional na Gestão/Mobile/Vendas.
// Revisão 4.0.0.28: Gestão Web e retorno OAuth mantêm Preparando acesso estável com spinner; cancelamento social preservado, sem percentual simulado. Mobile e AvantaVendas sem impacto operacional.
// Revisão 3.1.0.36: selo Em uso da Gestão Web/Mobile tem superfície branca opaca, texto azul-marinho e ✓, legível sem depender da cor do perfil. É um estado informativo, não um botão; perfil atual continua desativado e troca usa os demais perfis. Sem impacto operacional no login/permissões ou AvantaVendas independente.
// Revisão 3.1.0.44: percentuais da referência por empresa, edição inline Web e aparência do AvantaPreços/Web/PWA; automático segue aparelho, não 18h. Lotes salvos preservados. Migração preparada, não publicada/instalada em produção; Gestão nativa e Vendas sem impacto operacional.
// Revisão 3.1.0.45: card compacto Web com estoque/referência antes dos preços e pílulas deduplicadas dos canais publicados conhecidos; detalhes pela expansão. Sem impacto operacional no PWA, Gestão nativa ou AvantaVendas. Local, não publicada.
// Escopo 3.1.0.45 confirmado: Produtos e estoque é somente Web de computador; acesso no celular permanece no PWA próprio, que não possui esta área. Não orientar procurar o card no PWA nem criar uma versão mobile deste módulo. Redirecionamento preservado.
// Revisão 3.1.0.46: referência em pílula e edição compacta estável, Enter salva/Esc cancela. Web somente; demais ambientes sem impacto operacional. Local, não publicada.
// Revisão 3.1.0.47: todas as pílulas de marketplaces visíveis, quatro por linha no card Web; demais ambientes sem impacto operacional. Local, não publicada.
// Revisão local 3.2.0.22: preparar anúncio em Estoques e Produtos cadastrados abre Novo anúncio com dados locais mesmo incompletos; pendências destacadas, publicação continua exigindo validação e saldo online suficiente. Sem impacto operacional em Gestão Mobile/AvantaVendas; não publicado.
// Revisão3.2.0.43: no Web de Marketplaces, produto expandido no estoque mostra tarja verde Anunciado quando possui publicação confirmada. Filtro Todos/Anunciado/Não anunciado entre arrastar e Criar estoque atua antes da paginação, junto à pesquisa e estoque selecionado. Pausados do Mercado Livre continuam anunciados; rascunhos/excluídos não contam. Recolher produto libera a troca do filtro. Sem impacto operacional na Gestão nativa e no AvantaPreços/AvantaVendas; sem migração.
// Revisão 3.2.0.44: AvantaPreços abre características recolhidas em cada abertura/troca de produto; seta permite expandir/recolher sem perder os dados. Ler etiqueta tem fundo azul institucional fixo (#003E73), independente do perfil; Ler EAN e demais cores preservados. Sem migração, alteração de dados ou publicação. Sem impacto operacional na Gestão Web/nativa e AvantaVendas.
// Revisão 3.2.0.45: Web Marketplaces tem contagem leve de Estoques e Anunciados, independente da ficha/lista completa. Total confirmado permanece durante atualização; primeira leitura aguarda consulta real, sem inventar zero. Abrir/recolher card, voltar à aba e ordenar/paginar não recontam; abertura, Atualizar, filtros/estoque/conta e alterações de dados recalculam. Vendas abre registros salvos sem aguardar rede dos marketplaces; Atualizar mantém sincronização. Sem migração/publicação e sem impacto operacional na Gestão nativa/AvantaPreços/AvantaVendas.
// Revisão 3.2.0.46: removido Registrar cálculo manual da entrada do AvantaPreços. Produto não localizado mantém a pesquisa e aviso para revisar EAN/descrição ou buscar na internet, sem criar referência vazia ou abrir outro formulário. Produto localizado conserva Ajustar preço médio e Atualizar cálculos nos detalhes. Histórico existente e lotes preservados; consulta não localizada não inventa produto nem preço. Sem migração/publicação e sem impacto operacional na Gestão Web/nativa e AvantaVendas.
// Revisão 3.2.0.47: Estoques Web inicia em Todas as contas e permite escolher uma conta no cabeçalho, junto ao filtro de publicação. Todas mantém produtos sem anúncio; conta específica com Todos mostra produtos vinculados a ela. Anunciado/Não anunciado consideram publicação confirmada na conta escolhida; Não anunciado inclui produtos ainda sem vínculo nela. Lista, busca e contador respeitam esses filtros antes da paginação. Tarja Anunciado aparece na própria linha, sem expandir o produto; com conta selecionada considera somente essa conta. Saldo permanece por depósito, sem soma/duplicação por anúncio. Sem migração/publicação ou impacto na Gestão nativa/AvantaPreços/AvantaVendas.
// Revisão 3.2.0.98: ofertas Amazon sem dados estruturados usam preço principal, variante, estoque e compra habilitada para calcular referência/mínimo/médio/ideal. Mantidos GPT-5.4 mini, limites e atualização exclusivamente explícita. Demais módulos sem impacto operacional; versão ainda não publicada.
// Revisão 3.2.0.125 (preparada, não publicada): referência é a média aritmética de até oito ofertas distintas, confirmadas na origem, sem pesquisas extras para completar a quantidade; GPT-5.4 mini mantido. Referência anterior preservada se não houver oferta válida. Demais módulos sem impacto operacional.
// Revisão 3.2.0.99: GPT-5.4 mini retorna preços totais, lojas e fontes. Média das até cinco menores ofertas válidas gera referência e sugestões; sem dependência de HTML das lojas. Cache reutiliza preços/fontes recentes, sem afirmar nova verificação. Mantidos limites, cancelamento e leitura local ao abrir. Demais módulos sem impacto operacional; publicação autorizada após testes Web/AvantaPreços.
// Revisão 3.2.0.100: referência, mínimo, médio e ideal do AvantaPreços ficam em lista vertical de largura integral, sem linha incompleta. Sem alterar pesquisa/cálculos nem impacto operacional nos demais módulos. Sem publicação nesta etapa.
// Revisão 3.2.0.128: AvantaPreços/Web mantêm mini, média de até oito ofertas comprovadas na origem, diversidade de lojas e nenhuma busca extra para completar quantidade. Sem oferta válida, preservam referência salva; abrir produto não pesquisa. Demais ambientes sem impacto operacional. Publicação ainda não confirmada.
// Revisão 3.2.0.131: CampoMoeda oficial no ajuste de preço médio AvantaPreços e referências Web: cursor à direita, ponto nos milhares, vírgula e duas casas durante digitação/colagem. Gravação explícita; foco não salva nem pesquisa. PADRÃO AVANTA 1.22.0 somente para moeda; demais ambientes sem impacto operacional. Publicação ainda não confirmada.
// Revisão 3.2.0.133: aviso Conferir e ajustar alinha a ficha expandida de Marketplaces abaixo da barra fixa, antes do modo de foco. Mantém rolagem interna; recolher restaura a navegação. Não atualiza preço, estoque ou anúncios. Demais ambientes sem impacto operacional; publicação ainda não confirmada.
// Revisão 3.2.0.149: qualidade real salva nos cards do Marketplaces, menor nota por produto e aviso abaixo de 70; atualização diária em lotes, sem ML/IA ao abrir. Completar com IA usa mini, evidências existentes, revisão/seleção e autorização antes de aplicar dados comuns; preserva preço, estoque e EAN. Limite US$ 5/mês/empresa, reserva US$ 0,10 em consumo incerto; cache 24h. Sem evidência, completar manualmente; falha parcial exige conferir os destinos. Sem impacto operacional no financeiro nativo/AvantaVendas.
// Revisão 3.2.0.198: saldo informado (inclusive zero) é normal; conferência inicial de anúncio usa Estoque a confirmar e Confirmar saldo XX abre somente popup, sem editor. Ajustar estoque é separado. Não soma outros estoques; cancelar não grava. Sem anúncio/excluído/encerrado não gera essa conferência. Zero não gera aviso de esgotamento; falhas reais preservadas. Sem conferência periódica de cadastros. AvantaVendas sem impacto operacional.
// Revisão 3.2.0.209: LoadingPontos continua animado mesmo com reduzir movimentos ativado. Indica espera, sem garantir resposta da rede/servidor; validações e recuperação preservadas. Indicadores próprios do AvantaVendas não mudam.

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.303: Em Vendas de Marketplaces, Imprimir abre a prévia PDF térmica no navegador: duas páginas 100 × 150 mm, envio/QR e DACE resumida, sem controle. Imprimir em tamanho real 100%, papel 100 × 150 mm. TXT por pedido/produto permanece disponível. Sem QZ Tray; exige impressora instalada no computador. PDF fora do layout reconhecido gera erro, sem corte arbitrário. Não confirma impressão física.\n';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.304: Na entrada da Gestão Web, credencial recusada pelo Auth é relida, renovada uma vez quando aplicável e validada remotamente. Sessão definitivamente encerrada volta ao login. Falha de rede/timeout não dispara limpeza automática. Entrar novamente na tela de erro reinicia somente as chaves locais de autenticação do projeto, sem apagar senhas do navegador, preferências ou dados do sistema; não encerra outros aparelhos. Tentar novamente continua disponível. Nenhum acesso é liberado apenas pelo cache.\n';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.305: Em Vendas de Marketplaces, Imprimir abre diretamente a janela padrão do navegador/sistema com o PDF de duas páginas 100 × 150 mm (envio e DACE), sem popup próprio ou QZ Tray. Selecione a impressora, papel 100 × 150 mm e escala 100%, confirmando nessa janela. Baixar oferece PDF ou TXT térmico; ambos mantêm identificação por pedido/produto. A faixa de documentos está compacta; estados informativos ficam em Documentos fiscais e erros/pendências fiscais continuam visíveis. Abrir a janela ou baixar arquivo não confirma impressão física.\n';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.308: Em Custos e Precificação → Tabelas de preços, use Reajuste para escolher Percentual (%) ou Valor adicional (R$), informar o valor e selecionar uma ou mais tabelas ativas nos quadros. Confira médias, quantidade de preços e valores herdados; depois use Revisar e Aplicar reajuste. Somente produtos e serviços ativos e não excluídos entram no lote. A tabela principal atualiza o preço padrão; em tabela adicional, preço herdado passa a ser próprio. O lote e cada alteração ficam no histórico. Não altera pedidos anteriores nem preços próprios do AvantaVendas.\n';
GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.308: sem impacto operacional. O reajuste em lote de tabelas de preços existe somente em Custos e Precificação na Gestão Web.\n';
GUIAS.vendas += '\nATUALIZAÇÃO 3.2.0.308: sem impacto operacional. O reajuste das tabelas internas de Custos e Precificação não modifica pedidos anteriores nem os preços próprios do AvantaVendas.\n';

// Revisão 3.2.0.309: modelo Excel de despesas com cadastro atual do perfil.
for (const ambiente of ['gestao-web', 'gestao-mobile', 'vendas'] as const) GUIAS[ambiente] += '\nATUALIZAÇÃO 3.2.0.315: Catálogos aceitam vários ativos por destino. Vendas e Serviços e AvantaVendas são independentes; desativar apenas oculta itens, sem excluir cadastros. Produtos e serviços reúne todos os catálogos ativos em Vendas e Serviços, sem filtro manual; nenhum ativo deixa a lista vazia. Excluir catálogo manual, com confirmação, desliga os dois destinos e exclui logicamente seus itens, impedindo novas vendas. Não transfere produtos ao catálogo local. Históricos, preços e lançamentos anteriores são preservados. Catálogos de sistema são protegidos; catálogo excluído não pode ser reativado nem receber novos itens. Sem mudança de interface na Gestão Mobile.\n';
GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.317: Em Vendas e Serviços → Vendas, o menu de ações de um pedido cabe integralmente na tela. Se faltar altura, somente a lista de ações rola; cabeçalho e Fechar permanecem visíveis. Em telas estreitas, as ações ficam em uma coluna. Nenhuma ação ou registro foi alterado.\n';
GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.317: sem impacto operacional. O ajuste do modal de ações de pedidos foi aplicado somente em Vendas e Serviços da Gestão Web.\n';
GUIAS.vendas += '\nATUALIZAÇÃO 3.2.0.317: sem impacto operacional no AvantaVendas. O ajuste do modal de ações de pedidos foi aplicado somente em Vendas e Serviços da Gestão Web.\n';
GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.319: Pedidos salvos no servidor aparecem como Rascunho após recarregar a página e oferecem Continuar pedido na seta de ações para retomar o mesmo registro.\n';
GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.319: sem impacto operacional. Correção da retomada de pedidos após recarga aplicada na Gestão Web.\n';
GUIAS.vendas += '\nATUALIZAÇÃO 3.2.0.319: sem impacto operacional no AvantaVendas. Correção da retomada de pedidos após recarga aplicada na Gestão Web.\n';
GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.318: Em Vendas e Serviços → Vendas, abra as ações de um pedido em Rascunho e use Continuar pedido. O mesmo registro reabre com os dados preservados. Salvar alterações mantém o rascunho; Confirmar pedido atualiza os dados antes de avançar a situação. O número e o vínculo empresarial não mudam.\n';
GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.318: sem impacto operacional. A retomada do mesmo pedido em rascunho foi implementada somente em Vendas e Serviços da Gestão Web.\n';
GUIAS.vendas += '\nATUALIZAÇÃO 3.2.0.318: sem impacto operacional no AvantaVendas. A retomada do mesmo pedido em rascunho foi implementada somente em Vendas e Serviços da Gestão Web.\n';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.322: Vendas e Serviços → Notas Fiscais no menu esquerdo abre lista de notas e rascunhos do perfil. Buscar por número, série, cliente, CPF/CNPJ ou chave; filtros por tipo e situação. A seta de ações de cada documento oferece detalhes, preparação/revisão/continuação, consulta, XML e DANFE existentes e cancelamento fiscal conforme situação e permissão. Notas autorizadas ou em processamento não permitem cancelar como rascunho nem emitir novamente. Configurações fiscais reúne cadastro, certificado e numeração; Nova nota fiscal abre a NF-e avulsa. Emitir nota não fatura nem movimenta estoque. Ambiente segue exclusivamente em homologação. Notas Fiscais substitui o nome de navegação Central Fiscal nas orientações anteriores.\n';
GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.322: sem impacto operacional; lista e ações de Notas Fiscais reorganizadas somente na Gestão Web.\n';
GUIAS.vendas += '\nATUALIZAÇÃO 3.2.0.322: sem impacto operacional no AvantaVendas, que não emite notas.\n';
GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.321: Novo → Nota fiscal (NF-e), ou Nova nota fiscal na Central Fiscal, cria documento avulso sem pedido, faturamento, contas a receber, receitas ou estoque. Use o formulário compartilhado e Preparar nota fiscal; depois revise na Central Fiscal e continue o fluxo fiscal. Pagamento informado é somente fiscal. Emissor pertence ao perfil ativo. Emissão segue exclusivamente em homologação, sem valor fiscal. A emissão de nota de um pedido mantém o vínculo e não refatura nem repete a baixa de estoque.\n';
GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.321: sem impacto operacional; NF-e avulsa adicionada somente na Gestão Web.\n';
GUIAS.vendas += '\nATUALIZAÇÃO 3.2.0.321: sem impacto operacional no AvantaVendas, que não emite notas. NF-e avulsa adicionada em Vendas e Serviços da Gestão Web.\n';
GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.320: Em Vendas, Editar pedido retorna confirmados/em separação ao rascunho e libera reservas. Faturar pedido permite desmarcar Baixar estoque neste faturamento. Cancelamento comercial independe do fiscal: pode cancelar a venda faturada mesmo com nota autorizada, retirá-la do faturamento comercial, cancelar parcelas em aberto e estornar somente estoque efetivamente baixado. Nota, arquivos e situação fiscal ficam preservados; a coluna Fiscal indica revisar fiscal. Regularização fiscal é separada na Central Fiscal, sem tentativa automática de cancelar nota. Recebimentos já realizados seguem estorno financeiro explícito. Faturamento gera contas a receber; entradas mensais refletem recebimentos líquidos. Faturados não aceitam edição direta.\n';
GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.320: sem impacto operacional na interface mobile; ações de pedidos ajustadas na Gestão Web.\n';
GUIAS.vendas += '\nATUALIZAÇÃO 3.2.0.320: sem impacto operacional no AvantaVendas; ações de pedidos ajustadas em Vendas e Serviços da Gestão Web.\n';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.324: Substitui a prévia 3.2.0.323. Lista comercial usa três SVGs de 18 px junto à seta de ações, sem coluna própria ou símbolos sobrepostos: Faturamento, Estoque e Nota fiscal. Preenchido indica conclusão; contorno, pendência; retorno e alerta ficam no próprio desenho. Um único foco por Tab ou apontamento no grupo mostra os três estados. Faturado não significa recebido; nota autorizada continua autorizada após cancelamento comercial, com orientação de revisão fiscal na ajuda. Recarga conserva identificação de estoque liberado/devolvido. Tipo abaixo do número; vendedor nos detalhes. Sem mudanças nas ações ou lançamentos.\n';
GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.324: sem impacto operacional; visual aprovado dos indicadores aplicado somente em Vendas e Serviços Web.\n';
GUIAS.vendas += '\nATUALIZAÇÃO 3.2.0.324: sem impacto operacional no AvantaVendas; visual aprovado aplicado somente em Vendas e Serviços Web.\n';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.326: Ações do pedido usam o visual aprovado: disponíveis coloridas em três colunas no desktop; previstas em cinza e separadas. Contas a receber antes de faturar indica Disponíveis após o faturamento; falta de permissão indica Sem acesso, sem virar recurso previsto. Cancelar pedido fica no rodapé e continua exigindo confirmação. Telas estreitas reorganizam as opções com rolagem quando necessária para acessibilidade. Editar pedido inclui a correção 3.2.0.325 e abre o formulário completo após confirmação do servidor. Abrir o menu não executa alterações.\n';
GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.326: sem impacto operacional; menu compacto e edição corrigida em Vendas e Serviços Web.\n';
GUIAS.vendas += '\nATUALIZAÇÃO 3.2.0.326: sem impacto operacional no AvantaVendas; ajustes somente em Vendas e Serviços Web.\n';
GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.325: Em Vendas → Ações → Editar pedido, confirmados/em separação reabrem no servidor e passam diretamente ao formulário completo, sem o card Abrir edição. Eventuais reservas são liberadas; revise, salve e confirme novamente o mesmo pedido. O editor preserva dados e só abre após confirmação real. Falhas de sessão/permissão mantêm o registro intacto e usam alerta de erro, sem aparência de sucesso. Cancelamento/faturamento mantêm confirmação; faturados não admitem edição direta.\n';
GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.325: sem impacto operacional; edição de pedidos corrigida somente em Vendas e Serviços Web.\n';
GUIAS.vendas += '\nATUALIZAÇÃO 3.2.0.325: sem impacto operacional no AvantaVendas; edição corrigida somente em Vendas e Serviços Web.\n';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.327: Em Revisar regras fiscais, Publicar regras fiscais verifica todas as pendências antes do envio e leva ao primeiro campo inválido, selecionando a regra correspondente. A lista mostra cada pendência e permite ir diretamente ao campo, com destaque e foco acessível. Responsável, data válida, confirmações e Regra revisada são verificados pela mesma função na tela e no servidor. Regras desativadas ou de tipos fora do escopo podem ficar sem CFOP; reativá-las restaura a obrigatoriedade. Nunca marcar revisão sem a conferência fiscal. A regra geral é uma reserva de enquadramento e não substitui a configuração dos cenários efetivos.\n';
GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.327: sem impacto operacional; encaminhamento aos campos pendentes e validação fiscal ajustados em Vendas e Serviços Web.\n';
GUIAS['vendas'] += '\nATUALIZAÇÃO 3.2.0.327: sem impacto operacional no AvantaVendas, que não emite notas. Encaminhamento aos campos pendentes ajustado em Vendas e Serviços Web.\n';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.328: Em Menu → Configurações → Perfil, o destaque Perfil ativo oferece Editar cadastro do perfil ativo. O botão abre o mesmo cadastro completo da lista, incluindo dados fiscais, com as mesmas permissões de administrador ou gestor master. Editar dados básicos e acesso continua sendo uma ação distinta.\n';
GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.328: sem impacto operacional; atalho Editar no destaque do perfil ativo incluído somente na Gestão Web.\n';
GUIAS['vendas'] += '\nATUALIZAÇÃO 3.2.0.328: sem impacto operacional no AvantaVendas; atalho do cadastro do perfil ativo incluído somente na Gestão Web.\n';
GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.329: Custos e Precificação → Produtos e serviços → cadastro: Configuração tributária inicia em Usar dados fiscais da empresa. Origem, CST/CSOSN, PIS, COFINS e IBS/CBS usam o perfil acessado; CFOP vem da regra publicada para operação/UF. NCM/CEST são específicos do produto; unidade tributável vazia usa a comercial. Personalizar neste produto permite exceções por campo, e campos vazios herdam. Voltar ao modo empresa deixa de aplicar as exceções guardadas. Códigos manuais/importados existentes são preservados. Alterar cadastro não transmite notas, movimenta estoque ou gera receitas.\n';
GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.329: sem impacto operacional; padrões fiscais dos produtos mantidos na Gestão Web.\n';
GUIAS.vendas += '\nATUALIZAÇÃO 3.2.0.329: sem impacto operacional no AvantaVendas, que não emite notas. Padrões e exceções fiscais dos produtos são mantidos na Gestão Web.\n';
GUIAS['gestao-web'] += '\nATUALIZAÇÃO Revisão 3.2.0.330: Notas fiscais → Abrir detalhes prioriza cliente, itens, valores e pendências reais. Dados fiscais dos itens e Histórico fiscal iniciam recolhidos, com o controle oficial Expandir/Recolher; códigos permanecem consultáveis sem abreviações cortadas. Campos técnicos e avisos genéricos não ocupam a tabela de itens. Subtotal desconta o desconto unitário; frete, seguro, outras despesas e desconto geral aparecem quando existentes. A conferência exige o CFOP correspondente à UF da operação, mantendo bloqueios fiscais, permissões e confirmação de emissão. NF-e do Simples em 2026 não exige os campos IBS/CBS por ausência genérica; outros contextos mantêm exigência. A atualização da Tridium marca todos os produtos de todos os catálogos, inclusive inativos, para herdar os padrões fiscais da empresa; preserva NCM, CEST, códigos guardados, dados comerciais e históricos e guarda a opção anterior. Depois, Personalizar neste produto continua disponível. A atualização de banco foi aplicada aos 343 produtos atuais da Tridium, preservando o cadastro excluído e o backup da opção anterior.\n';
GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO Revisão 3.2.0.330: sem impacto operacional no aplicativo Gestão Mobile. Simplificação da consulta fiscal e adoção da herança dos produtos da Tridium preparadas na Gestão Web.\n';
GUIAS['vendas'] += '\nATUALIZAÇÃO Revisão 3.2.0.330: sem impacto operacional no AvantaVendas, que não emite notas. A simplificação do emissor e a herança tributária dos produtos são mantidas na Gestão Web.\n';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO Revisão 3.2.0.331: Revisar para emissão abre uma lista de pendências com ações específicas, sem repetir a lista de verificações prontas. Regra fiscal já revisada e correspondente não é apresentada como problema. Editar produto abre o cadastro daquele produto em Custos, com o retorno à conferência da mesma nota; não altera automaticamente tributos nem valores. A conferência consulta o estado atual do executor, certificado, catálogo e regras, preservando valores, origem e identidade do documento. Emissões numeradas, assinadas, enviadas ou autorizadas conservam o retrato fiscal. Verificar serviço abre o certificado e diagnóstico existentes; Revisar regras abre a matriz publicada; cada ação respeita suas permissões. Abrir/revisar não fatura, não baixa estoque, não reserva número nem transmite a nota.\n';
GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO Revisão 3.2.0.331: sem impacto operacional no aplicativo Gestão Mobile. Correção das pendências de emissão e atalhos ao produto aplicados em Vendas e Serviços da Gestão Web.\n';
GUIAS['vendas'] += '\nATUALIZAÇÃO Revisão 3.2.0.331: sem impacto operacional no AvantaVendas, que não emite notas. Ações de correção fiscal são oferecidas na Gestão Web.\n';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.332: Na lista de operações de Vendas e Serviços, aponte ou use Tab em cada ícone para consultar somente seu estado atual: faturamento, estoque ou nota fiscal. Cada indicador tem ajuda e foco independentes.\n';

GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.332: sem impacto operacional na Gestão Mobile; tooltips independentes aplicados à lista de operações de Vendas e Serviços Web.\n';

GUIAS['vendas'] += '\nATUALIZAÇÃO 3.2.0.332: sem impacto operacional no AvantaVendas; tooltips independentes aplicados à lista de operações de Vendas e Serviços da Gestão Web.\n';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.333: Os popups de Vendas e Serviços seguem o menu de ações aprovado: cabeçalho na cor do perfil, conteúdo compacto e rodapé sempre acessível. Nos menus de ações, escolha uma ação disponível destacada; condições informam o que falta ou a falta de acesso, e opções previstas ficam desativadas. Cancelamento ou estorno ficam separados no rodapé. Formulários longos rolam somente no conteúdo, mantendo título e ações acessíveis. A organização visual não altera permissões, validações ou efeitos financeiros, fiscais e de estoque.\n';

GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.333: sem impacto operacional na Gestão Mobile; padronização dos popups aplicada em Vendas e Serviços da Gestão Web.\n';

GUIAS['vendas'] += '\nATUALIZAÇÃO 3.2.0.333: sem impacto operacional no AvantaVendas; padronização dos popups aplicada em Vendas e Serviços da Gestão Web.\n';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.334: Os cabeçalhos e ações primárias dos popups de Vendas e Serviços adaptam a cor do texto à cor primária usando a mesma regra da Gestão: branco em tons fortes/escuros e tinta escura em cores claras. A cor do perfil continua inalterada e os selos conservam sua própria apresentação.\n';

GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.334: sem impacto operacional na Gestão Mobile; contraste contextual dos popups ajustado somente em Vendas e Serviços da Gestão Web.\n';

GUIAS['vendas'] += '\nATUALIZAÇÃO 3.2.0.334: sem impacto operacional no AvantaVendas; contraste contextual dos popups ajustado somente em Vendas e Serviços da Gestão Web.\n';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.335: Em Notas Fiscais, Emitir nota abre a conferência. Para o rascunho de um pedido, Preparar nota grava o retrato fiscal no perfil sem faturar nem movimentar estoque; use a preparação e a validação disponíveis até a confirmação da emissão. A série/número e o envio continuam exigindo confirmação explícita e acesso fiscal. Revisar emissor abre cadastro e credenciamento e mostra a pendência específica. Ver serviço apresenta a situação do executor; Ver certificado abre o certificado. Certificado ativo não confirma credenciamento do emissor. O faturamento posterior reutiliza a nota vinculada ao pedido.\n';

GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.335: sem impacto operacional na Gestão Mobile; correção da emissão vinculada ao pedido aplicada em Vendas e Serviços Web.\n';

GUIAS['vendas'] += '\nATUALIZAÇÃO 3.2.0.335: sem impacto operacional no AvantaVendas, que não emite notas; correção aplicada em Vendas e Serviços da Gestão Web.\n';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.336: Ao expandir Dados fiscais dos itens ou Histórico fiscal nos detalhes da nota, o popup posiciona o bloco para mostrar o conteúdo aberto. Ao recolher, mantém a posição. A rolagem fica dentro do popup e respeita movimento reduzido.\n';

GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.336: sem impacto operacional na Gestão Mobile; ajuste de rolagem aplicado nos detalhes fiscais de Vendas e Serviços Web.\n';

GUIAS['vendas'] += '\nATUALIZAÇÃO 3.2.0.336: sem impacto operacional no AvantaVendas; ajuste de rolagem aplicado nos detalhes fiscais de Vendas e Serviços da Gestão Web.\n';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.337: Em Vendas e Serviços, Emitir nota abre a conferência com Salvar, Salvar e emitir e Cancelar. Salvar guarda o rascunho sem transmitir. Salvar e emitir valida, numera, assina e envia em uma única ação, somente em homologação e com acesso fiscal. Cancelar fecha a tentativa sem cancelar a NF-e, permitindo retomada. Preparações antigas canceladas apenas no navegador podem ser retomadas; notas canceladas fiscalmente permanecem somente para consulta. Notas já enviadas/autorizadas não são reenviadas. A nota avulsa segue as mesmas ações; emitir não fatura nem movimenta estoque.\n';

GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.337: sem impacto operacional na Gestão Mobile; conferência e envio unificados em Vendas e Serviços Web.\n';

GUIAS['vendas'] += '\nATUALIZAÇÃO 3.2.0.337: sem impacto operacional no AvantaVendas, que não emite notas. Conferência e envio unificados em Vendas e Serviços da Gestão Web.\n';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.338: Popups bloqueiam a rolagem das páginas de fundo, inclusive nos módulos internos de Vendas e Serviços. Somente o conteúdo interno pode rolar. Com janelas sobrepostas, o bloqueio permanece até fechar a última; depois a posição anterior da página é restaurada. Menus Novo e navegação sobreposta também mantêm o fundo parado.\n';

GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.338: sem impacto operacional na Gestão Mobile; bloqueio compartilhado corrigido nos popups Web, preservando o controlador próprio do aplicativo.\n';

GUIAS['vendas'] += '\nATUALIZAÇÃO 3.2.0.338: sem impacto operacional no AvantaVendas; correção aplicada aos popups Web e à integração de Vendas e Serviços na Gestão.\n';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.339: Em Ajustes → Empresa e notas → Dados para emissão, use Configurar série e numeração. A mensagem Configure uma série ativa antes de confirmar a emissão também oferece esse atalho no card da nota. O editor consulta o perfil no servidor; selecione a série numérica e informe o próximo número livre. As opções de série não são tipos de nota nem naturezas de operação; faixas especiais não são oferecidas neste fluxo. O card identifica homologação sem valor fiscal. Não existe numeração inicial presumida quando falta configuração. O salvamento não emite a nota; volte à conferência e use Salvar e emitir quando desejar. Alterações concorrentes, reservas e inutilizações são protegidas.\n';

GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.339: sem impacto operacional na Gestão Mobile; configuração protegida da série corrigida em Vendas e Serviços Web.\n';

GUIAS['vendas'] += '\nATUALIZAÇÃO 3.2.0.339: sem impacto operacional no AvantaVendas, que não emite notas. Numeração e atalho da pendência corrigidos em Vendas e Serviços da Gestão Web.\n';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.340: No ajuste de série e numeração da NF-e, Série e Próximo número são campos de digitação numérica com conteúdo centralizado. Série não usa mais uma lista. Informe a série adotada pela empresa e o próximo número livre; continuam válidas as proteções da numeração e o ambiente de homologação indicado no card.\n';

GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.340: sem impacto operacional na Gestão Mobile; ajuste de apresentação nos campos da numeração fiscal de Vendas e Serviços Web.\n';

GUIAS['vendas'] += '\nATUALIZAÇÃO 3.2.0.340: sem impacto operacional no AvantaVendas, que não emite notas; campos numéricos de Vendas e Serviços Web ajustados.\n';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.341: Se a transmissão falhar, a conferência informa a etapa e uma referência segura do erro e oferece Consultar situação da nota. Falha interna no registro da fila não se corrige alterando o cadastro fiscal. Consulte a nota existente antes de tentar novamente; o mesmo número e XML assinado permanecem preservados. Se já houver envio registrado ou autorização, não crie outra nota nem force retransmissão.\n';

GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.341: sem impacto operacional na Gestão Mobile; registro e diagnóstico do envio corrigidos em Vendas e Serviços Web.\n';

GUIAS['vendas'] += '\nATUALIZAÇÃO 3.2.0.341: sem impacto operacional no AvantaVendas, que não emite notas. Registro e diagnóstico do envio corrigidos em Vendas e Serviços da Gestão Web.\n';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.342: Em Vendas e Serviços, Salvar e emitir conclui a conferência, o envio e a consulta do retorno na mesma operação. A autorização confirmada abre o card da nota com chave, protocolo, DANFE e XML disponíveis para baixar ou compartilhar conforme as permissões. O ícone fiscal do pedido e Consultar situação abrem esse mesmo resultado. Rejeições mostram o motivo e a revisão; falha de comunicação não confirma emissão e exige consultar a mesma nota antes de reenviar. O compartilhamento prepara o arquivo protegido e depois permite escolher o aplicativo; navegador sem suporte baixa o arquivo. O cancelamento ordinário paulista exige autorização dentro de 24 horas e confirmação com justificativa; fora do prazo, seguir procedimento fiscal específico. Somente homologação está liberada.\n';

GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.342: sem impacto operacional na Gestão Mobile; resultado e retorno da emissão ajustados em Vendas e Serviços Web.\n';

GUIAS['vendas'] += '\nATUALIZAÇÃO 3.2.0.342: sem impacto operacional no AvantaVendas, que não emite notas; resultado e retorno fiscal ajustados em Vendas e Serviços da Gestão Web.\n';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.343: sem impacto operacional; versão imutável do protocolo preservada na conclusão dos documentos de Vendas e Serviços Web.\n';

GUIAS['gestao-mobile'] += '\nATUALIZAÇÃO 3.2.0.343: sem impacto operacional; versão imutável do protocolo preservada na conclusão dos documentos de Vendas e Serviços Web.\n';

GUIAS['vendas'] += '\nATUALIZAÇÃO 3.2.0.343: sem impacto operacional; versão imutável do protocolo preservada na conclusão dos documentos de Vendas e Serviços Web.\n';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.354: Em Vendas e Serviços, Corrigir nota abre diretamente a mesma página de emissão de uma nova nota, preenchida com o documento rejeitado; não orientar procurar um popup de correção. Salvar conserva a numeração, Salvar e emitir salva e continua a emissão, Cancelar apenas sai da edição. Ações da nota oferece Excluir rascunho para retirar a pendência e liberar reserva comprovadamente não utilizada, conservando auditoria privada. Nunca excluir uma autorização ou liberar número de envio sem resultado confirmado.\n';

// Revisão 3.2.0.357: itens compactos e edição do cadastro sem reprecificar a operação.
GUIAS['gestao-web'] += "\nEm Vendas e Serviços, pedido e nota usam itens compactos. O lápis abre o cadastro completo do produto; salvar preserva quantidade, preço e desconto já informados. Os dados fiscais abaixo são informativos.";

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.358: No popup Nova venda/Venda pendente de Marketplaces, Entendi fecha o aviso atual; Ver venda no AvantaLab abre o pedido. Fechar todos marca os avisos de venda existentes da empresa como lidos para o usuário atual, inclusive além da primeira página, e mantém a leitura após atualizar. Novos avisos posteriores continuam aparecendo. Não cancela pedidos, não movimenta estoque nem resolve avisos de sincronização. Falha mantém orientação para tentar novamente.\n';

GUIAS['gestao-web'] += "\nATUALIZAÇÃO 3.2.0.359: Ações da nota tem Editar nota separado de Emitir nota. Editar abre o formulário completo preenchido para NF-e ainda não enviada com número reservado. Salvar não envia, não muda o pedido, o estoque ou o financeiro e preserva a numeração. Autorização ou envio em andamento bloqueiam a edição.";

GUIAS['gestao-web'] += "\nATUALIZAÇÃO 3.2.0.361: a emissão Web em blocos usa o perfil empresarial ativo e os cadastros reais. No cadastro do cliente, Lista de preços padrão define a seleção inicial da nota; é possível trocar e escolher se recalcula os itens. Mensagens padrão são da empresa, separadas em observações da nota, informações ao fisco e internas. Mensagem interna não vai ao XML nem ao DANFE. Transporte, volumes, datas, ordem de compra, intermediador, finalidade e retenções são validados no servidor. Somente regras fiscais ativas e revisadas podem sustentar a natureza selecionada. O envio permanece em homologação. Emitir nota não fatura nem movimenta estoque automaticamente.";

GUIAS['gestao-web'] += "\nATUALIZAÇÃO 3.2.0.362: ao salvar/emitir uma nota com pendência identificável, o formulário abre os detalhes necessários, rola ao campo e aplica foco, destaque e mensagem. Corrigir o campo remove o destaque. Falhas sem campo identificado mantêm a mensagem acessível e os dados digitados.";

GUIAS['gestao-web'] += "\nATUALIZAÇÃO 3.2.0.364: Salvar guarda a revisão da nota com pendências e confirma sem transmitir. Salvar e emitir exige validar os dados fiscais. A inconsistência de regra fiscal identifica o campo e compara valor informado e exigido. Uma revisão pendente exige nova validação antes da assinatura. Não confundir confirmação de salvamento com autorização fiscal.";

GUIAS['gestao-web'] += "\nATUALIZAÇÃO 3.2.0.365: No pedido e na emissão de nota, o lápis à direita do seletor de cliente abre o mesmo cadastro completo de Clientes em popup. Exige permissão de editar clientes. Salvar atualiza o cliente selecionado e sua conferência fiscal sem perder itens e valores; cancelar fecha sem alterar o cadastro.";

GUIAS['gestao-web'] += "\nATUALIZAÇÃO 3.2.0.366: Salvar e emitir mantém a edição aberta durante a revisão. Falhas de emissão ficam na mesma tela com a mensagem e o campo de correção; somente a autorização confirmada abre o resultado da nota. Não solicitar novo envio quando o retorno informar situação incerta.";

GUIAS['gestao-web'] += "\nATUALIZAÇÃO 3.2.0.367: Nas ações da nota ainda não emitida, usar Emitir nota para abrir a conferência completa. Editar nota deixou de ser uma ação separada. A conferência mantém Salvar, Salvar e emitir e Cancelar. A assinatura carrega a preparação da mesma revisão dos dados fiscais, inclusive consumidor final. Falha técnica de preparação não é indicação para editar produtos.";

GUIAS['gestao-web'] += "\nATUALIZAÇÃO 3.2.0.368: Falha ou rejeição após Salvar e emitir permanece visível na conferência mesmo quando a tentativa já está assinada. O retorno 217 aparece como Não recebida pela SEFAZ, sem confirmar emissão. Os dados assinados ficam preservados; Salvar e emitir reconcilia a mesma tentativa pelo fluxo protegido, sem gerar nova nota. Apenas autorização confirmada abre DANFE/XML.";

GUIAS['gestao-web'] += "\nATUALIZAÇÃO 3.2.0.369: O aviso de número preservado não significa erro no campo Número. Não orientar alterar série ou número somente por retorno 217. O fluxo preserva XML e numeração e usa a mesma tentativa protegida. Retorno individual 204/539 da autorização fica visível e não é substituído por 217 de consulta posterior; não afirmar autorização sem protocolo confirmado.";

GUIAS['gestao-web'] += "\nATUALIZAÇÃO 3.2.0.370: O recebimento de lote processado (104) não confirma a autorização da nota. O sistema exige resultado individual válido do XML; autorização abre documentos, rejeição apresenta código e motivo. Falha de leitura não é erro de numeração nem deve ser substituída pelo retorno 217 de consulta.";

GUIAS['gestao-web'] += "\nATUALIZAÇÃO 3.2.0.371: Rejeições da SEFAZ admitem códigos de três ou quatro dígitos e devem mostrar código e motivo sem prender a nota como envio pendente. Quando uma consulta autenticada 217 confirmou que a nota não foi recebida, a edição e o salvamento voltam a ser permitidos, preservando série, número e histórico. Tentativa sem retorno conclusivo não permite alterar o documento enviado. Salvar não transmite; Salvar e emitir é uma ação explícita.";

GUIAS['gestao-web'] += "\nATUALIZAÇÃO 3.2.0.372: Com data de saída preenchida e hora de saída vazia, a nota utiliza hora, segundos e fuso completos da emissão, evitando antecipação artificial por truncamento. Horário manual não é alterado e continua sujeito à validação fiscal. No mesmo dia, hora de saída anterior é identificada como erro de hora e leva ao campo Hora da saída; dia anterior leva à Data de saída.";

GUIAS['gestao-web'] += "\nATUALIZAÇÃO 3.2.0.373: A previsão de entrega da NF-e fica inativa nas modalidades de frete 1, 4 e 9, conforme regra B10a-50 da SEFAZ. Mudar para uma dessas modalidades limpa a previsão local; não é possível inserir data nessa condição. Fretes 0, 2 e 3 permitem preencher. O servidor bloqueia a combinação proibida antes de gerar o XML.";

GUIAS['gestao-web'] += "\nATUALIZAÇÃO 3.2.0.374: Rejeições RTC com quatro dígitos, como 1157, permitem Salvar e Salvar e emitir pela Gestão. A ponte não deve bloquear essa correção com aviso genérico. Uma falha de identificação pede reabrir a nota; pendências reais preservam mensagem e campo para correção.";

GUIAS['gestao-web'] += '\nO menu lateral lista os módulos em ordem alfabética. Gerenciar módulos fica após o último módulo. Visual e Configurações expandem na coluna, que rola para mostrar as subopções. Ao expandir, os demais botões ficam inativos até recolher. Assinatura fica no topo, Visual e Configurações expandem subopções e Tutorial fica no final.\n';

GUIAS['gestao-web'] += '\nNa faixa do mês selecionado, Previsto mostra o saldo do mês mais as receitas pendentes e menos as despesas pendentes da mesma competência.\n';

GUIAS['gestao-web'] += '\nConteúdo AvantaVendas → Produtos oferece Preço custo (valor cobrado do representante) e Preço revenda na linha de Unidade. O preço custo é distribuído para o custo do produto na conta do representante e alimenta a rentabilidade. Alterações da empresa substituem o respectivo preço nas contas vinculadas. Edições posteriores do representante permanecem até a próxima alteração daquele preço pela empresa. Pedidos anteriores mantêm os valores registrados.\n';
GUIAS.vendas += '\nConteúdo AvantaVendas → Produtos oferece Preço custo (valor cobrado do representante) e Preço revenda na linha de Unidade. O preço custo é distribuído para o custo do produto na conta do representante e alimenta a rentabilidade. Alterações da empresa substituem o respectivo preço nas contas vinculadas. Edições posteriores do representante permanecem até a próxima alteração daquele preço pela empresa. Pedidos anteriores mantêm os valores registrados.\n';

GUIAS["gestao-web"] += " No editor de produtos do Conteúdo AvantaVendas, Salvar alterações salva e retorna à lista após sucesso. Falha preserva a edição. Cancelar descarta o rascunho e retorna à lista.";

GUIAS["gestao-web"] += " A lista de produtos do Conteúdo AvantaVendas mostra status Ativo em verde ou Inativo em vermelho, Preço custo do representante e Preço revenda. Custo sem preenchimento aparece como travessão.";

GUIAS["gestao-web"] += " Conteúdo AvantaVendas → Produtos: pesquisa por nome, marca, categoria, SKU e EAN ao lado de Novo catálogo/Novo produto e também ao editar. Excluir produto pede confirmação e exclui logicamente o cadastro de todos os destinos vinculados, preservando pedidos e históricos. A chave Ativo/Inativo altera o rascunho e só persiste ao salvar.";

GUIAS["gestao-web"] += " Após confirmar e concluir a exclusão no Conteúdo AvantaVendas, a edição fecha e retorna diretamente à lista de produtos.";

GUIAS["gestao-web"] += " No Conteúdo AvantaVendas, o SKU é opcional e deve ser preenchido manualmente; código LEGADO não é mais criado ao editar ou salvar. A limpeza dos técnicos não altera SKUs reais nem pedidos anteriores.";

GUIAS["gestao-web"] += " Conteúdo AvantaVendas → Divulgação: arrastar material publicado para pasta/subpasta move seu vínculo sem novo upload; Mover oferece seleção de destino para teclado e celular. O menu + oferece Nova pasta, Adicionar arquivo e Trocar capa; fecha ao clicar fora ou pressionar Escape. Nova pasta cria diretamente dentro da pasta aberta. Links e miniaturas são preservados; capa por material que saiu da árvore é limpa.";

GUIAS["gestao-web"] += " Divulgação: cabeçalho fixo no painel da pasta e ações de seleção no rodapé. Compartilhar e Detalhes aparecem somente com um item selecionado. Compartilhar pasta reúne links existentes dos arquivos sem alterar permissões. Detalhes mostra metadados registrados. Selecionar marca arquivos para mover/excluir e pastas para excluir com seu conteúdo, mediante confirmação. Cancelar limpa a seleção. Falha parcial conserva os itens restantes selecionados.";

GUIAS["gestao-web"] += " Divulgação: selecione um único arquivo ou pasta e use Renomear na barra inferior. Salvar nome atualiza só o nome exibido, preservando arquivo, links e localização; Cancelar não grava.";

GUIAS["gestao-web"] += " AvantaPreços e Marketplaces — Reserva: botão ao lado de Venda. Escolha explicitamente o estoque, quantidade e possível comprador; revise e confirme. Requer a mesma permissão Registrar vendas. Se houver apenas uma unidade, a quantidade é 1. O disponível por estoque exclui reservadas; Total inclui disponíveis e reservadas. A etiqueta Reservado identifica o bloqueio. Reserva total bloqueia venda comum naquele estoque; parcial deixa o restante livre. Abra Reserva → Minhas reservas para concluir a venda com preço unitário/data ou cancelar para devolver as unidades à disponibilidade. Não há vencimento automático, edição ou liberação silenciosa. Não registre a mesma unidade novamente por Venda. Online reduz/recompõe somente o disponível dos anúncios vinculados pela fila de sincronização; mensagem de envio pendente não é confirmação do marketplace. Pausa manual nunca deve ser reativada por cancelar uma reserva; somente a pausa de estoque feita pelo próprio sistema pode ser retomada após confirmação do saldo. Reservar/cancelar não cria receita; concluir reutiliza a venda direta uma única vez. Recurso integrado ao AvantaPreços e à ficha Web de estoques.";

GUIAS["gestao-web"] += " Revisão local 3.2.0.416: Vendas diretas foi renomeado para Histórico de vendas no botão e na janela. Não cria outra venda: consulta as vendas manuais, incluindo as concluídas pela reserva, e permite cancelamento/devolução. Outras saídas continua destinado a perda, avaria ou uso interno, sem faturamento. Reserva bloqueia o disponível; cancelar devolve uma única vez. Estoque Online e preços somente ficam confirmados após releitura do marketplace; confirmação local não equivale a confirmação remota. Atualizar preço continua sendo nova pesquisa de mercado, não alteração automática do preço anunciado.";

GUIAS["gestao-web"] += " Revisão 3.2.0.417: na ficha expandida de Produtos cadastrados/Estoques e na consulta Web do AvantaPreços, Reserva fica em Estoques e movimentações, entre Editar e Atualizar estoques. Abre o mesmo gerenciador de reservas por estoque usado no celular. Selecionar origem, revisar e confirmar continua obrigatório; concluir e cancelar usam a mesma reserva, sem movimentação duplicada.";
// Revisão 3.2.0.418: botões públicos de download identificam Apple/Google Play e usam Baixar na App Store / Baixar no Google Play. Links e funcionamento preservados; sem impacto operacional.

GUIAS["gestao-web"] += " Revisão 3.2.0.420 — regra atual do AvantaPreços e Marketplaces, substituindo as orientações históricas de pesquisa de preços por IA/Google Shopping: Atualizar preço consulta diretamente o catálogo do Mercado Livre. Não chama OpenAI nem inicia fallback pago automático. Abrir produto/histórico usa dados salvos. Ver resultados da pesquisa começa recolhido; ao expandir mostra ofertas, vendedores, faixa, média, mediana, fontes, data e exclusões, sem nova busca externa. A referência automática usa todas as páginas disponíveis, com teto de 200 ofertas, e requer catálogo ativo/variante confirmada. Prioriza vários vendedores, sem parar na primeira oferta; após a coleta completa aceita uma ou duas ofertas válidas, usando todas as disponíveis. Usa o menor preço por vendedor e exclui contas próprias, duplicatas e extremos. Se o total exceder o teto, faltar página, não houver oferta válida, houver grande dispersão, identificação inconclusiva ou erro, mantém a referência anterior e explica o motivo. Não afirmar que essa referência é uma pesquisa nova. Preços variam conforme a conta; frete personalizado não está incluído. Atualizar preço não altera anúncios, estoque ou reservas. Ajustar preço médio permanece manual; Completar com IA da ficha técnica continua como ação separada. Não prometer cobertura de todo o mercado nem ofertas para todo EAN.";
// Revisão 3.2.0.421-av203: Vendas aplica o intervalo exato escolhido ao Filtrar; só as setas/Mês atual são mensais. Total recebido tem Ver detalhes; consignados compactos com topo/total fixos e retorno à posição da lista. Gestão preservada.

GUIAS["gestao-web"] += " Revisão local 3.2.0.422: o mínimo de três vendedores da revisão 3.2.0.420 foi substituído. Mantém coleta completa e filtros, prioriza várias ofertas e aceita uma ou duas válidas ao terminar; com uma, a referência é o preço da oferta. A migração foi aplicada; a liberação do código pela main depende de build aprovado.";

GUIAS["gestao-web"] += " Revisão 3.2.0.423: o diagnóstico de preços administrativo confere a conta e compara catálogo, busca geral, anúncios próprios, aplicação/grant e item de outro vendedor. Retorna códigos técnicos permitidos e correlação, sem tokens ou dados pessoais. Acesso continua restrito ao administrador da empresa. Não muda preço, estoque, anúncio, permissões ou referência. Renovação normal da credencial é separada de ação comercial. Um HTTP 403 não determina a causa; não prometer que reconectar ou certificar resolverá. Há execução controlada JEFF desta versão no ambiente de produção da Vercel; diferenciar origem do build da origem de uma função em execução. Não confundir o diagnóstico com uma nova pesquisa de preços salva.";

GUIAS["gestao-web"] += " Revisão atual 3.2.0.424 — substitui as regras históricas de preços: AvantaPreços/Marketplaces: a consulta de preços busca primeiro todas as páginas do catálogo ML. Com menos de três vendedores válidos, tenta complementar por pesquisa web com IA, orientada a priorizar Google Shopping e conferir lojas de origem. A API é pesquisa web e não garante acesso à grade do Google Shopping. Não afirmar cobertura total. Até oito lojas complementares, uma oferta por domínio; páginas do ML ficam fora do complemento para não repetir vendedores/contas próprias. Preço, disponibilidade e variante são conferidos na página primária por leitura pública segura; resumo/valor da IA sozinho não basta. Usa o preço confirmado na origem e a média de todas as ofertas aceitas, nunca média de médias. Mantém exclusão de extremos e bloqueio por grande dispersão. Com três ou mais vendedores ML, não chama IA. Sem complemento válido, usa as ofertas válidas do ML, mesmo uma ou duas; sem nenhuma oferta válida mantém a referência anterior. Pesquisa parcial/para revisão não é substituída por amostra seletiva. Cache, limites por empresa, contabilização, cancelamento, revisão e idempotência continuam ativos. Abrir produto/histórico e expandir resultados não iniciam pesquisa paga. Resultados continuam recolhidos, com fontes, quantidade, faixa e data; mostram quando houve complemento e eventual falha. Atualizar preço não altera anúncios, estoque, reservas nem ficha técnica; Completar com IA continua separado. Sem DataForSEO.";

GUIAS["gestao-web"] += " Regra atual 3.2.0.425: Atualizar preço continua consultando o ML primeiro. Com menos de três vendedores válidos, a IA pode pesquisar em até duas rodadas. Depois de conferir as páginas de origem da primeira rodada, se ainda faltar amostra válida, a segunda rodada recebe a quantidade faltante e exclui os domínios já consultados; muda os termos por marca/modelo/tensão e não repete a mesma loja. Retira a orientação antiga de não buscar para completar a quantidade no modo complementar. Também confere os links citados pela ferramenta web, mesmo que a IA não tenha preenchido preço no JSON: até 16 páginas candidatas por rodada e oito lojas comprovadas no total. Fonte citada sem prova de preço, estoque e variante continua fora da média. Para ao chegar a três ofertas consideradas ou após duas rodadas, prazo global ou limite/falha do provedor. Não repetir automaticamente falha de autorização, quota ou bloqueio de consumo. Cada rodada usa o controle/cache/contabilização existente, com chave própria que inclui rodada e lojas excluídas. Ofertas verificadas da primeira rodada não se perdem se a segunda falhar. Mantém validação de origem, variante, estoque, duplicatas, extremos e dispersão; preserva até oito lojas complementares. Se não completar a amostra, usa o que foi validado, inclusive uma oferta, e explica rodadas/candidatas/descartes nos resultados recolhidos. Não garante encontrar três lojas para todo produto. Nenhuma pesquisa ao abrir histórico/produto; sem alteração de anúncios, estoque, reservas ou ficha técnica. Sem DataForSEO.";

GUIAS["gestao-web"] += " Cadastro do perfil pessoal: Dados gerais contém Nome do perfil, Nome completo e CPF na mesma linha em telas largas. Preencha CPF válido com a máscara exibida para concluir o cadastro.";

GUIAS["gestao-web"] += " Revisão local 3.2.0.430: AvantaPreços usa a referência atual do cadastro ao reabrir pelo histórico. Aguarde terminar a conferência para editar a referência em Atualizar cálculos. Essa ação recalcula e salva a referência sem nova pesquisa ou alteração de estoque/anúncios.";
// Revisão 3.2.0.431-av205: Vendas busca telefone completo/parcial sem máscara; Clientes mantém inativos ao final e permite pesquisar inativo/inativos. Novos lançamentos continuam só com ativos. Pagamentos: Com débito e Com crédito; cálculos inalterados.
// Revisão 3.2.0.432-av206: Relatórios substitui Informações no Vendas com pesquisa de cliente, ano, torres mensais, resumo anual e ranking. Bonificações abrem lista por produto/data/quantidade/referência histórica, sem alterar dados. Ausência de referência não é estimada por preço atual. Informações antigas em link; impressão/PDF conforme suporte do navegador.
// Revisão 3.2.0.433-av207: seletor azul do relatório Vendas; X limpa seleção e pesquisa e oculta dados da tela, sem excluir cliente/lançamentos. Ano preservado, seta/busca permitem escolher outro cliente. Gestão inalterada.
// Revisão 3.2.0.434-av208: Produtos mais comprados alinha abaixo do header e passa a rolar internamente, mantendo recolher acessível. Gerar PDF cria arquivo local real, sem impressão/popup; PDF pronto oferece compartilhar pela ponte nativa/Web Share ou baixar, conforme suporte instalado. Cancelamento não dispara download; sem alteração de dados. Publicação autorizada, condicionada ao build completo aprovado.
// Revisão 3.2.0.435-av209: PDF do cliente com logo AvantaLab, cabeçalho azul, setores e barras verdes. Resumo anual histórico; produtos/bonificações do ano escolhido. Cards e barras: 12 meses até o mês atual em São Paulo no ano corrente, ou jan-dez de outro ano. Períodos explícitos, continuação de tabelas, nomes completos e referência ausente indicada sem estimativa. Mesmos cálculos, compartilhamento e download; sem mudança de dados ou da Gestão.
// Revisão 3.2.0.436-av210: Produtos mais comprados do relatório sempre inicia recolhido; tocar no título expande com a rolagem anterior. PDF, demais blocos e Gestão sem alteração.
// Revisão 3.2.0.446-av211: AvantaVendas bloqueia SKU preenchido repetido por conta, inclusive inativos/importação/concorrência. Vazio permitido; zeros preservados. Rankings, PDF e distribuição consignada unem SKU OU nomes iguais normalizados, sem juntar contas. Inclui retratos de produtos excluídos, sem regravar vendas/comprovantes. Nomes iguais continuam permitidos no cadastro e somados no relatório. Bonificações preservam data/lançamento.

GUIAS["gestao-web"] += " Vendas e Serviços não está mais restrito à Tridium: disponível para perfis empresariais conforme plano, instalação e permissões. Em Módulos, instale Custos e Precificação e depois Vendas e Serviços. Não é instalado automaticamente. Para emitir NF-e, configure o cadastro fiscal e o certificado A1 do próprio CNPJ e confira sua série/numeração; não são copiados de outra empresa. O executor atual é NF-e de São Paulo; NFC-e e NFS-e não têm executor liberado.";

GUIAS["gestao-web"] += " A navegação de Vendas e Serviços não depende de preencher CNPJ. O perfil autenticado e as permissões determinam o acesso; conclua o cadastro fiscal para emissão, sem usar dados de outra empresa.";

// Revisado na versão 3.2.0.439: declaração de tipos do contexto; sem impacto operacional adicional.

// Revisão 3.2.0.440: consulta real de CNPJ nos cadastros fiscais da Gestão Web.
GUIAS["gestao-web"] += " Em Vendas e Serviços, Buscar CNPJ em Dados da empresa e Estabelecimentos fiscais consulta a Central de Consultas real, sem base de demonstração. Confira os dados e salve explicitamente. Em falha, o formulário é preservado para tentar novamente ou preencher manualmente.";

// Revisão 3.2.0.441: separar cadastro e prontidão fiscal.
GUIAS["gestao-web"] += " Salvar Dados da empresa em Vendas e Serviços valida somente os campos cadastrais. CFOP é configurado nas regras fiscais e conferido na emissão; sua ausência não impede salvar o cadastro da empresa.";

// Revisão 3.2.0.442: confirmação da persistência cadastral.
GUIAS["gestao-web"] += " Dados da empresa em Vendas e Serviços é salvo no cadastro central do perfil. A ação mostra Salvando e só fecha após confirmação do servidor e releitura. Em erro ou timeout, mantém o formulário. Não basta um aviso local para confirmar gravação; pode reabrir o cadastro para conferir endereço. A gravação mantém os campos do perfil que não aparecem nesse formulário e requer gestor ou administrador conforme autorização central.";

// Revisão 3.2.0.443: foco do cadastro e espera da consulta.
GUIAS["gestao-web"] += " O campo CNPJ mantém o foco ao digitar em Vendas e Serviços. A consulta cadastral pode levar até 30 segundos; aguarde Buscando antes de tentar novamente. Falha não apaga os campos. Publicações de produção devem identificar main, SHA e resumo na Vercel.";
GUIAS["gestao-mobile"] += " A consulta cadastral de CNPJ aguarda até 30 segundos, preservando os campos se houver falha.";

// Revisão 3.2.0.444: sem impacto operacional; correção visual dos selos de Vendas e Serviços, preservando seus textos, estados e ações.

// Revisão 3.2.0.445: retorno da numeração e validação das preferências fiscais.
GUIAS["gestao-web"] += " Em Vendas e Serviços → Dados para emissão, Configurar série e numeração retorna ao card Configurações fiscais após salvar ou cancelar. Mantém o responsável, os tipos de nota e as marcações ainda não salvos. Salvar configurações fiscais não publica regras nem emite nota e não exige CFOP nessa tela; a publicação das regras fiscais e a emissão mantêm suas validações obrigatórias.";

// Revisão 3.2.0.461: distinguir rede indisponível de catálogo vazio.
GUIAS['gestao-web'] += ' ATUALIZAÇÃO 3.2.0.461: Conteúdo AvantaVendas → Produtos: falha de conexão não significa catálogo ou produtos vazios. Sem internet, exibe aviso de rede e Tentar novamente; reconectar refaz a consulta sem reabrir a tela e sem reenviar salvamentos ou exclusões. Falha de transporte ou tempo de espera orienta verificar a conexão; erro de consulta/acesso tem aviso próprio. Nenhum catálogo ativo e Nenhum produto cadastrado só aparecem após consulta válida. Dados já consultados nesta abertura e rascunhos permanecem; isso não oferece catálogo offline em uma abertura nova. Respostas anteriores são descartadas. A consulta é interrompida após 15 segundos sem resposta.';
GUIAS['gestao-mobile'] += ' ATUALIZAÇÃO 3.2.0.461: Conteúdo AvantaVendas → Produtos: falha de conexão não significa catálogo ou produtos vazios. Sem internet, exibe aviso de rede e Tentar novamente; reconectar refaz a consulta sem reabrir a tela e sem reenviar salvamentos ou exclusões. Falha de transporte ou tempo de espera orienta verificar a conexão; erro de consulta/acesso tem aviso próprio. Nenhum catálogo ativo e Nenhum produto cadastrado só aparecem após consulta válida. Dados já consultados nesta abertura e rascunhos permanecem; isso não oferece catálogo offline em uma abertura nova. Respostas anteriores são descartadas. A consulta é interrompida após 15 segundos sem resposta.';
GUIAS['vendas'] += ' ATUALIZAÇÃO 3.2.0.461: Conteúdo AvantaVendas → Produtos: falha de conexão não significa catálogo ou produtos vazios. Sem internet, exibe aviso de rede e Tentar novamente; reconectar refaz a consulta sem reabrir a tela e sem reenviar salvamentos ou exclusões. Falha de transporte ou tempo de espera orienta verificar a conexão; erro de consulta/acesso tem aviso próprio. Nenhum catálogo ativo e Nenhum produto cadastrado só aparecem após consulta válida. Dados já consultados nesta abertura e rascunhos permanecem; isso não oferece catálogo offline em uma abertura nova. Respostas anteriores são descartadas. A consulta é interrompida após 15 segundos sem resposta.';

// Revisão 3.4.0.172.
GUIAS['vendas'] += ' Use Pré-visualizar NF-e no editor ou em Notas Fiscais > Ações. A simulação usa os dados do rascunho, a identificação do emitente, o rateio dos descontos e os tributos apuráveis. Confira a série e revise itens com apuração pendente antes de emitir. Todas as páginas trazem Nota simulada — sem valor fiscal. A prévia não reserva número, assina nem transmite. Para uma NF-e autorizada, a ação abre o DANFE quando o PDF está disponível e o usuário tem permissão.';
// Revisão 3.4.0.169: Em Vendas e Serviços, Frete por conta no DANFE mostra o código e sua descrição e o nome do emitente fica alinhado à base do logo. Para NF-e já autorizada, um novo download do DANFE atualiza a apresentação usando o XML autorizado.
// Revisão 3.2.0.479: Vendas e Serviços > Ajustes > Empresa e notas > Dados para emissão > Aparência do DANFE: logo herdado ou específico; novo download atualiza apresentação, sem reemitir ou mudar XML autorizado.

// Revisão 3.2.0.480: telefone do emitente preservado no DANFE; sem impacto operacional adicional.

// Revisão 3.2.0.481: ambiente do DANFE vem da emissão, sem confundir com o armazenamento; sem impacto operacional adicional.

// Revisão 3.2.0.482: prazo do link de DANFE validado depois da geração; sem impacto operacional adicional.

// Revisão 3.2.0.483: backup de notas e histórico privado.
GUIAS['gestao-web'] += ' ATUALIZAÇÃO 3.2.0.483: Vendas e Serviços → Notas fiscais → Backup de notas: selecione todos os clientes ou um cliente e o período de emissão. Gerar backup ZIP guarda um pacote com o primeiro nome da razão social e mês/ano, contendo pastas XML e PDF. Notas autorizadas e canceladas entram com seus eventos; rascunhos e rejeições ficam fora. O histórico permite baixar novamente, consultar falhas e retomar uma geração interrompida. Aguarde a conclusão com a janela aberta. Cada pacote aceita até 500 notas e 200 MB; períodos maiores devem ser divididos. Nenhuma nota ou regra fiscal é alterada.';
GUIAS['gestao-mobile'] += ' ATUALIZAÇÃO 3.2.0.483: Vendas e Serviços → Notas fiscais → Backup de notas: selecione todos os clientes ou um cliente e o período de emissão. Gerar backup ZIP guarda um pacote com o primeiro nome da razão social e mês/ano, contendo pastas XML e PDF. Notas autorizadas e canceladas entram com seus eventos; rascunhos e rejeições ficam fora. O histórico permite baixar novamente, consultar falhas e retomar uma geração interrompida. Aguarde a conclusão com a janela aberta. Cada pacote aceita até 500 notas e 200 MB; períodos maiores devem ser divididos. Nenhuma nota ou regra fiscal é alterada.';
GUIAS['vendas'] += ' ATUALIZAÇÃO 3.2.0.483: Vendas e Serviços → Notas fiscais → Backup de notas: selecione todos os clientes ou um cliente e o período de emissão. Gerar backup ZIP guarda um pacote com o primeiro nome da razão social e mês/ano, contendo pastas XML e PDF. Notas autorizadas e canceladas entram com seus eventos; rascunhos e rejeições ficam fora. O histórico permite baixar novamente, consultar falhas e retomar uma geração interrompida. Aguarde a conclusão com a janela aberta. Cada pacote aceita até 500 notas e 200 MB; períodos maiores devem ser divididos. Nenhuma nota ou regra fiscal é alterada.';

// Revisão 3.2.0.484: retomada confirma a identificação anterior; nova geração cria outro pacote. Sem impacto operacional adicional.
// Revisão 3.2.0.492: paralelismo controlado no executor da Vercel; sem impacto operacional nos três ambientes da Ava.
GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.493: Revisar importação de Custos mostra etiquetas agrupadas em Dados do cadastro e Tabelas de preços. Cadastros a atualizar refere-se a dados e preço padrão; preços a atualizar refere-se às tabelas adicionais. Os totais e cálculos não mudaram; confirmação continua obrigatória. Sem impacto operacional em Mobile ou AvantaVendas.\n';
// Revisão 3.2.0.491: seleção em lote nos dois grupos do Excel de Custos; sem impacto operacional nos demais ambientes.
GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.491: Exportar Excel permite Selecionar todos/Desmarcar todos os campos do cadastro e selecionar/desmarcar todas as tabelas separadamente, incluindo Preço padrão. Exibir mais campos do cadastro para seleção abre as opções; recolher mantém as escolhas. Os contadores são independentes. Sem mudança de importação ou banco.\n';
GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.490: Custos → Tabelas de preços → Exportar permite escolher campos e tabelas. Código e Nome identificam os itens; Nome só altera se selecionado; IDs/datas ocultos não devem mudar. Importação atualiza somente colunas selecionadas presentes e mantém o catálogo original de cada ID da empresa, preservando campos legados ausentes ou não preenchidos. Não cria novos produtos por esta planilha; usar cadastro ou importação de catálogo. Textos vazios limpam campos selecionados; preços vazios mantêm e zero grava zero; custo, alíquota e situações inválidos bloqueiam quando enviados. Prévia e confirmação obrigatórias; dados concorrentes exigem exportação nova. Tentar novamente revalida o arquivo e Escolher outro arquivo permite substituí-lo. Sem impacto operacional na Gestão Mobile ou AvantaVendas.\n';
for (const ambiente of ['gestao-web', 'gestao-mobile', 'vendas'] as const) GUIAS[ambiente] += '\nATUALIZAÇÃO 3.2.0.486 — substitui regras anteriores de visibilidade: Gerenciar produtos em cada catálogo abre a edição dos itens independentemente da ativação. Produtos e serviços permite Todos os catálogos ou um catálogo. Tabelas de preços, exportação e reajuste usam somente catálogos ativos em Vendas e Serviços, sem apagar preços ou cadastros desativados. Chaves e etiquetas indicam cada destino separadamente. Não altera AvantaVendas nem históricos; sem interface nova na Gestão Mobile.\n';
for (const ambiente of ['gestao-web', 'gestao-mobile', 'vendas'] as const) GUIAS[ambiente] += '\nATUALIZAÇÃO 3.2.0.488: Custos Web → Produtos e serviços tem Voltar antes de Novo serviço para retornar aos Catálogos. Topo e filtros permanecem parados; somente a lista rola com mouse, toque ou teclado, sem barra visível. Sem mudança de dados, editor ou operação nos demais aplicativos.\n';
for (const ambiente of ['gestao-web', 'gestao-mobile', 'vendas'] as const) GUIAS[ambiente] += '\nATUALIZAÇÃO 3.2.0.489: Catálogos de Custos Web apresenta Gerenciar produtos, Editar e Excluir na mesma linha em todos os cards. Excluir fica visível e desabilitado para catálogos de sistema; sem mudança de permissões ou da confirmação de exclusão. Sem impacto operacional nos demais aplicativos.\n';

GUIAS['gestao-web'] += ' ATUALIZAÇÃO 3.2.0.504: NF-e preserva CNPJ alfanumérico na chave, documentos e eventos. Emissão numérica e regras fiscais permanecem. Homologação externa confirmou destinatário alfanumérico com emitente numérico; não afirmar emitente alfanumérico homologado. Ambiente de teste separado da produção.';

for (const ambiente of ['gestao-web', 'gestao-mobile'] as const) GUIAS[ambiente] += ' ATUALIZAÇÃO 3.2.0.505: na Gestão, e-mail é opcional para usuários da empresa; nome completo, login, senha e tipo continuam obrigatórios no cadastro. Titular/Gestor Master mantém e-mail obrigatório, mesmo por outro perfil. Editar acessos de outro usuário sem e-mail pessoal não altera sua identidade global. Recuperação permanece por SMS em celular confirmado; endereço técnico não recebe mensagens.';
for (const ambiente of ['gestao-web', 'gestao-mobile'] as const) GUIAS[ambiente] += ' ATUALIZAÇÃO 3.2.0.506: Gestor Master pode Redefinir senha de equipe interna exclusiva originada na empresa; Administrador somente operadores. Legado comprovadamente interno no diretório, sem origem atribuída a outra empresa e exclusivo da empresa atual, também é aceito. Campos no Editar usuário permitem conferir nova senha com olho e copiar/anotar antes de confirmar. Senha antiga não é consultável; não existe cópia legível no cadastro. Confirmação separada de Salvar alterações/Salvar usuário, com limpeza após sucesso e sem sucesso fictício em falhas. Contas titulares, pessoais, com outro provedor ou qualquer vínculo em outra empresa permanecem protegidas. Login/e-mail de terceiros não se tornam editáveis.';
// Orientação vigente complementar da entrega de pedidos.
for (const ambiente of ['gestao-web', 'gestao-mobile', 'vendas'] as const) GUIAS[ambiente] += ' ATUALIZAÇÃO 3.2.0.506: No Novo pedido, digitar razão social ou CPF/CNPJ para pesquisar; nome fantasia não substitui razão social. Confirmação aguarda servidor; erro preserva dados e não deve ser contornado criando outro pedido. Controle de estoque ligado permite déficit autorizado; saldo zero menos 3 resulta -3, entrada 5 resulta 2. Reserva ocorre na confirmação, baixa física no faturamento; cancelamento estorna. Sem controle ligado não movimenta estoque. Contas a receber somente ao faturar. Não confundir nota fiscal avulsa com faturamento comercial.';
for (const ambiente of ['gestao-web', 'gestao-mobile', 'vendas'] as const) GUIAS[ambiente] += ' ATUALIZAÇÃO 3.2.0.507: Na tela Web de pedido ou nova nota fiscal avulsa, Navegar fica disponível durante preenchimento. Escolher destino oferece Cancelar (continuar edição), Salvar e sair (rascunho confirmado pelo servidor, sem confirmar/faturar/emitir ou movimentar estoque) e Sair sem salvar (perder só alterações não salvas). Falha mantém dados para corrigir. Acesso e sessão são revalidados; se o destino for negado após salvar, rascunho continua salvo e formulário permanece aberto. Escrita em andamento continua protegida. Sem mudança nos apps nativos ou AvantaVendas independente.';
for (const ambiente of ['gestao-web', 'gestao-mobile', 'vendas'] as const) GUIAS[ambiente] += ' AÇÕES DO PEDIDO 3.2.0.507 WEB: Copiar abre novo rascunho sem efeitos ou identidade da origem, para revisar preços. Imprimir gera PDF comercial completo sem custos, não NF-e. E-mail e WhatsApp abrem mensagem no aplicativo/navegador e disponibilizam PDF; não enviam automaticamente. Gerar PDF libera baixar, copiar e compartilhar arquivo. Copiar PDF depende do navegador e do site aceitar colagem de arquivo; recusa/incompatibilidade exige baixar e anexar/arrastar, sem alegar cópia ou envio. Alterar status usa etapas permitidas, confirmação e ciclo existente. Etiquetas foi adiada para modelagem Correios/transportadoras. Não há mudança nos apps nativos.';
for (const ambiente of ['gestao-web', 'gestao-mobile', 'vendas'] as const) GUIAS[ambiente] += ' IMPRESSÃO DO PEDIDO 3.2.0.508 WEB: Imprimir pedido gera PDF com logo e abre diretamente a impressão nativa, sem Gerar PDF intermediário. Papel A4/A5 é definido em Ajustes > Comercial > Papel da impressão de pedidos; padrão A4, conferir o mesmo na impressora. Documento comercial com tabela e totais, sem custos nem observações internas, não é NF-e. Pedidos longos preservam itens e repetem cabeçalho/colunas. Solicitação não prova impressão concluída; cancelar não muda pedido ou seus efeitos. Logo inválido, bloqueio ou demora têm recuperação sem imprimir silenciosamente. E-mail/WhatsApp continuam com baixar/copiar/compartilhar PDF; etiquetas adiadas. Sem mudança nos apps independentes.';
GUIAS.vendas += ' ATUALIZAÇÃO 3.2.0.509-av212: Divulgação seleciona até 10 por toque/arraste ou atalho Selecionar todos/Selecionar 10. Primeiro Preparar envio, depois Envio pronto e Compartilhar por novo toque, sem abertura automática. Preparo demorado permite aguardar ou cancelar sem limpar seleção; cancelamento da janela preserva arquivos prontos. Troca de conta/pasta/seleção invalida arquivos. Ponte nativa prepara temporários antes do novo toque; plugins ausentes mantêm compatibilidade/download explícito. Teste em aparelhos físicos ainda necessário; sem alteração de backend; publicação autorizada, condicionada ao build completo aprovado.';

GUIAS['gestao-web'] += ' ATUALIZAÇÃO 3.2.0.510: Ao selecionar um destino em Navegar, a lista fecha imediatamente. A espera aparece somente na preparação do destino. Confirmação de alterações não salvas e validações de acesso continuam obrigatórias; falha reabre a lista com recuperação.';

GUIAS['gestao-web'] += ' ATUALIZAÇÃO 3.2.0.510: No Vendas e Serviços, o aviso fiscal lateral aparece somente para homologação, consulta, validação e pendências. Produção disponível não exibe aviso; emissão e regras fiscais continuam iguais.';
GUIAS.vendas += ' Revisão 3.2.0.511: PDF de pedido mostra logo e razão social, sem repetir nome fantasia. Sem logo, mostra nome fantasia. Não altera cadastro, estoque ou financeiro.';
GUIAS['gestao-web'] += ' Revisão 3.2.0.512: Vendas exibe a razão social do retrato salvo do cliente após recarga, inclusive pedidos cancelados. Somente registros legados sem razão social usam nome de exibição. Não altera históricos.';

// Revisão 3.2.0.513: Gestão Financeira como entrada da landing.
GUIAS['gestao-web'] += ' ATUALIZAÇÃO 3.2.0.513: Landing pública: Gestão Financeira aparece à esquerda e abre selecionada em avantalab.com.br. Laboratório de Marcas fica à direita e abre /laboratorio-de-marcas. /gestao-financeira continua disponível para links existentes; a referência canônica da Gestão é a raiz. Acesso e retorno OAuth continuam protegidos pelo componente compartilhado.';

// Revisão 3.2.0.514: restaurar pedido cancelado sem refaturamento automático.
GUIAS['gestao-web'] += ' ATUALIZAÇÃO 3.2.0.514: Vendas e Serviços → pedido Cancelado: Ações oferece somente Restaurar como rascunho, para quem pode editar vendas. A restauração confirmada devolve o mesmo pedido à lista como Rascunho; as opções normais do rascunho reaparecem conforme permissões. Não confirma nem fatura automaticamente, não recria parcelas ou movimenta estoque e preserva documentos fiscais e histórico. Falha ou tempo de espera não declara sucesso; consulte a lista antes de repetir. Pedidos com efeitos de cancelamento pendentes exigem conferência. Reconfirmar e faturar depois cria um novo ciclo de parcelas, mantendo as canceladas no histórico.';

// Revisão 3.2.0.517: sem impacto operacional; retirada visual dos avisos e das descrições introdutórias sob os títulos das páginas de Vendas e Serviços Web.

// Ajustes sem rótulo introdutório acima do título; sem impacto operacional (3.2.0.517).

// Notas Fiscais sem rótulo introdutório acima do título; sem impacto operacional (3.2.0.517).

// Visão geral sem rótulo Operação de hoje; sem impacto operacional (3.2.0.517).

// Vendas sem rótulo Ciclo comercial; sem impacto operacional (3.2.0.517).

// Revisão 3.2.0.519: retirados blocos informativos adicionais da confirmação de etapas do pedido, sem impacto operacional.

// Revisão visual 3.2.0.526: cards de Vendas usam o raio assimétrico oficial; sem impacto operacional.

// Revisão visual 3.2.0.526: resumos cadastrais e financeiros de Custos compactados como Vendas; sem impacto operacional.

// Revisão 3.2.0.526: Custos e Precificação e Vendas e Serviços exibem o nome do módulo em pílula colorida no cabeçalho fixo, 8 px acima de Navegar compacto de 26 px no desktop.

// Revisão 3.2.0.526: Projetos, Campo, Marketplaces, Ponto e Conteúdo AvantaVendas usam título em pílula acima de Navegar compacto no Web.

// Revisão visual 3.2.0.526: botões de Custos e Vendas usam quina superior esquerda menor; sem impacto operacional.

// Revisão visual 3.2.0.526: cabeçalhos de conteúdo de Custos exibem somente título e ações; identificação do módulo permanece na pílula superior.

// Revisão 3.2.0.526: Voltar em Produtos e serviços fica no editor e retorna à listagem, preservando a confirmação de alterações pendentes; removido da listagem.

// Revisão visual 3.2.0.526: ações de produtos de Custos empilhadas dentro do menu; sem alteração funcional.

// Revisão 3.2.0.526: abertura de Vendas mantém Preparando até concluir acesso, catálogo, dados iniciais e apresentação; falhas reais permitem tentar novamente.

// Revisão 3.2.0.526: Vendas abre com acesso, catálogo e resumos prontos; estoque, clientes, fornecedores e detalhes fiscais carregam depois, em segundo plano.

// Revisão 3.2.0.526: consultas independentes da abertura de Vendas em paralelo; mesmas validações de acesso e resumos confirmados antes de abrir.

GUIAS['gestao-web'] += ' Revisão local 3.2.0.531: revisão de importação de preços sem resumo repetido de mapeamentos; clicar em Código, Tabela, Atual ou Novo alterna crescente/decrescente, mantendo a linha inteira vinculada. Ordenar não grava preços; confirmação continua explícita.';
// Revisão 3.2.0.531: sem impacto operacional em Gestão Mobile e AvantaVendas.

GUIAS['gestao-web'] += ' Revisão local 3.2.0.532: a revisão de importação mostra Código e Produto, com nome do cadastro atual vinculado pelo ID. Clicar em Produto alterna ordem crescente/decrescente sem gravar preços.';
// Revisão 3.2.0.532: sem impacto operacional nos demais ambientes.

GUIAS['gestao-web'] += ' Revisão local 3.2.0.533: Custos consulta todos os preços específicos por paginação, antes de aplicar a herança do padrão. Falha de página não entrega consulta parcial. O preço padrão pode diferir do preço específico; conferir a tabela selecionada. Sem alteração dos preços salvos.';
// Revisão 3.2.0.533: sem impacto operacional nos demais ambientes.

GUIAS['gestao-web'] += ' Revisão local 3.2.0.534: tabela indisponível não é substituída silenciosamente pela padrão; preço específico zero é válido. Pedido comercial também aplica a lista do cliente, preserva tabela ao salvar e solicita confirmação para recalcular itens existentes. Fiscal resolve preço pela identidade do produto, preservando compatibilidade por SKU. Históricos não são reprecificados automaticamente.';
// Revisão 3.2.0.534: sem impacto operacional no aplicativo Gestão e AvantaVendas.

GUIAS['gestao-web'] += ' Revisão local 3.2.0.535: Recebimentos > Ações > Alterar pagamento e parcelas ajusta a forma prevista e, sem recebimentos/estornos anteriores, quantidade e primeiro vencimento de toda a operação. Total e histórico preservados, gravação confirmada no servidor com permissão e versões. Havendo movimentos anteriores, só a forma do saldo pendente muda. Estoque e notas não mudam. Menu Notas Fiscais sem contador.';
// Revisão 3.2.0.535: sem impacto operacional no aplicativo Gestão e AvantaVendas.

GUIAS['gestao-web'] += ' Revisão local 3.2.0.536: Alterar pagamento e parcelas em Recebimentos inclui Consignado; escolher essa forma não baixa parcelas nem altera recebimentos anteriores.';
// Revisão 3.2.0.536: sem impacto operacional no aplicativo Gestão e AvantaVendas.

GUIAS['gestao-web'] += ' Revisão local 3.2.0.537: Consignado é sem parcelas, sem vencimento e sem atraso. Converter uma cobrança sem recebimentos para consignado cancela a cobrança das parcelas abertas, preservando registros e auditoria. Total da venda, estoque e nota não mudam. Recebimentos/estornos anteriores protegem a conversão.';
// Revisão 3.2.0.537: sem impacto operacional no aplicativo Gestão e AvantaVendas.

GUIAS['gestao-web'] += ' Revisão local 3.2.0.538: Recebimentos permite diminuir e aumentar parcelas pelos botões − e +, mantendo digitação direta e limites de 1 a 120. Em Consignado, parcelas e vencimento permanecem ocultos.';
// Revisão 3.2.0.538: sem impacto operacional no aplicativo Gestão e AvantaVendas.

// Revisão 3.2.0.539: sem impacto operacional nos três ambientes; alinhamento visual de forma, parcelas e vencimento no desktop de Recebimentos Web.

GUIAS['gestao-web'] += ' Revisão local 3.2.0.540: em Consignado, os campos não desaparecem. Parcelas mostra Não se aplica, desativado junto com −/+. Vencimento fica vazio/desativado; segue sem gerar parcelas ou atraso.';
// Revisão 3.2.0.540: sem impacto operacional no aplicativo Gestão e AvantaVendas.

// Revisão 3.2.0.541: sem impacto operacional nos três ambientes; janela de alteração de pagamento em Recebimentos Web com textos introdutórios retirados.

// Revisão 3.2.0.542: sem impacto operacional nos três ambientes; campos de parcelas e vencimento do consignado desativados em cinza claro, vazios e sem placeholder na edição de Recebimentos Web.

GUIAS['gestao-web'] += ' Revisão 3.2.0.543: consignados permanecem visíveis em Recebimentos, inclusive após conversão, com filtro Consignado. Não possuem parcelas, vencimento, saldo cobrável ou atraso; histórico preservado.';

GUIAS['gestao-web'] += ' Revisão 3.2.0.544: o saldo existente de recebimentos consignados permanece disponível para pagamentos parciais e totais. Consignado não vence nem atrasa. A forma efetiva do recebimento (PIX, dinheiro etc.) é registrada separada da condição consignada. Não cria parcelas para novos pedidos consignados.';

GUIAS['gestao-web'] += ' Revisão 3.2.0.545: em Recebimentos, combine Buscar, Situação e Forma de pagamento. Todas as formas remove apenas o recorte por forma; Todas as situações remove apenas o recorte financeiro. Os filtros não alteram lançamentos ou totais do painel.';

GUIAS['gestao-web'] += ' Revisão 3.2.0.546: em Vendas, Situação informa o andamento e Financeiro informa Em aberto, Parcialmente pago, Pago ou Bonificado. Combine Buscar, Situação e Financeiro com o período já existente no topo. Cancelados e não faturados mostram traço. Consultando ou Não disponível não significam quitação; bonificação exige identificação explícita.';

// Revisão 3.2.0.547: sem impacto operacional; retirado cabeçalho redundante da lista de Vendas Web.

GUIAS['gestao-web'] += ' Revisão 3.2.0.548: após rolar Vendas e Serviços, o botão circular Voltar ao topo aparece no canto inferior esquerdo. Ele retorna ao início sem limpar filtros ou alterar dados; fica oculto no topo e durante modais.';

GUIAS['gestao-web'] += ' Revisão 3.2.0.549: Voltar ao topo fica no canto inferior direito, sem borda e com maior transparência; funcionamento preservado.';

GUIAS['gestao-web'] += ' Revisão 3.2.0.550: Serviços e Notas Fiscais têm setas de mês e Selecionar datas no topo, sem Todo o período. O intervalo inclui os dois limites. Em Serviços vale o agendamento; em Notas, a data exibida na lista. Os resumos acompanham o período; filtros não emitem nem reservam número.';

// Revisão 3.2.0.551: sem impacto operacional; largura estável dos seletores mensais compartilhados.

GUIAS['gestao-web'] += ' Revisão 3.2.0.552: ao salvar forma de pagamento e parcelas em Recebimentos, a lista e o pedido recebem os dados confirmados pela própria resposta, sem esperar recargas gerais. A confirmação continua dependendo de gravação bem-sucedida; em falha, revise a mensagem e repita com a mesma solicitação protegida.';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.2.0.553: Vendas e Serviços → Ajustes → Integrações → Gestão financeira: Enviar para receitas, ativo por padrão por empresa. Alterar a chave salva automaticamente; há somente Fechar. Vendas faturadas e serviços concluídos entram no mês do pedido; cancelamentos/estorno de faturamento retiram o resultado e recebimentos não duplicam receita. Desligar retira o consolidado do módulo; reativar recompõe sem alterar entradas manuais ou documentos. Laboratório local simula a configuração sem escrever no financeiro real.\n';

GUIAS['gestao-web'] += '\nVenda Avantalab: entrada automática de Vendas e Serviços, sem edição/exclusão na Gestão. Competência é mês/ano da venda, independente do pagamento; alterações pelo módulo de origem.\n';

// Laboratório 3.2.0.553: a projeção de Venda Avantalab é visível na Gestão local, com dados reais em leitura, sem gravar entradas de produção.

GUIAS['gestao-web'] += '\nGestão Web: a troca de mês preserva a área Receitas/Despesas expandida. Sair dos lançamentos restaura Despesas para a próxima abertura de mês.\n';

// Revisão 3.2.0.554: Gestão Web mantém cabeçalho fixo no topo e espaço correspondente; conteúdo abaixo rola, sem alteração das ações.

// Revisão 3.2.0.554: resumos mensais compactados visualmente; sem impacto operacional.

// Revisão 3.2.0.554: seletor mensal e Despesas fixas compactados visualmente, sem impacto operacional.

// Revisão 3.2.0.554: seletor mensal com largura estável, sem impacto operacional.

// Revisão 3.2.0.554: seletor mensal com nome completo e largura estável.

// Revisão 3.2.0.554: setas mensais mais estreitas; sem impacto operacional.

// Revisão 3.2.0.554: área central mensal refinada visualmente, sem impacto operacional.

GUIAS['gestao-web'] += ' Despesas programadas, inclusive fixas e parcelas, ficam previstas até confirmação explícita; vencer só gera pendência. Salvar edição não confirma. Não orientar baixa automática por data.';
GUIAS['gestao-mobile'] += ' Despesas programadas, inclusive fixas e parcelas, permanecem previstas até confirmar; vencer só gera pendência.';

GUIAS['gestao-web'] += ' Em Vendas e Serviços → Ajustes → Pagamentos, selecione de 1 a 10 em Parcelas padrão e salve. O valor preenche novos pedidos e ordens de serviço. Pedidos consignados continuam sem parcelas.';

GUIAS['gestao-web'] += ' Ao alterar a tabela de preços durante um pedido, a confirmação aparece somente se o preço de algum item mudar. Aplicar a todos os itens atualiza os preços do pedido. Manter preços atuais usa a nova tabela para os próximos itens.';

GUIAS['gestao-web'] += ' Em Anúncios em marketplaces, abra Avisos. Conferir anúncio abre o anúncio na conta indicada. Conferir conta abre Anunciados com a conta filtrada. Conferir pedido abre a pendência de venda correspondente.';

GUIAS['gestao-web'] += ' Ao digitar no campo Cliente de um pedido antes de a lista chegar, aguarde o aviso Carregando clientes. A busca preserva o texto e mostra os resultados quando a lista chega. Em caso de falha, use Tentar novamente.';

GUIAS['gestao-web'] += ' Em Vendas e Serviços → Ajustes → Estoque, a chave Controlar estoque salva a configuração do perfil e informa se a gravação falhar.';

GUIAS['vendas'] += ' ATUALIZAÇÃO 3.2.0.566-av216: Ao editar consignado ativo, Atualizar preços fica ao lado do X. Consulta a tabela atual da conta pela internet e pede confirmação quando houver diferenças; caso contrário informa Sem preços para atualizar. Confirmação muda somente o rascunho: Salvar pedido grava e cancelar descarta. Quantidades, bonificações, data e ordem original são preservadas. Produtos ausentes, ambíguos ou sem preço válido são informados e mantêm o valor anterior. Demora temporária de leitura em segundo plano sinaliza atualização pendente e tenta novamente, sem declarar falha de lançamento. Acesso inicial e erros reais de autorização/gravação continuam visíveis. Sem mudança na Gestão Web/Mobile.';

GUIAS['vendas'] += ' ATUALIZAÇÃO 3.2.0.567-av217 — Voz: confirme sugestões incertas e confira apresentação, quantidade e desconto. Depois de conexão interrompida, a aplicação tenta localizar a operação original sem novo lançamento. Se não confirmar, consulte o histórico ou tente novamente na mesma solicitação. Consultas de vendas percorrem todas as páginas. Nenhuma gravação dispensa confirmação.';

GUIAS['gestao-web'] += '\nATUALIZAÇÃO 3.3.0: CRM de Vendas. Abra pelo catálogo ou por Navegar se estiver instalado e liberado no perfil empresarial. Selecione ou crie seu CRM, organize clientes em colunas e agende retorno pelo card. Importar e Exportar usam o quadro atual. Operador Simples somente visualiza. A disponibilidade e compra avulsa seguem as regras dos demais módulos.\n';

GUIAS['gestao-web'] += '\nAbra o CRM instalado pelo menu Módulos instalados. Para remover, use Gerenciar módulos. A remoção preserva os quadros para reinstalação.\n';

GUIAS['gestao-web'] += '\nNo CRM, use o lápis ao lado do seletor CRM em uso para renomear o quadro selecionado.\n';

GUIAS['gestao-web'] += '\nNo CRM, o cabeçalho e o corpo destacam a coluna em uso. Ao mover um cliente, o destaque acompanha a coluna de destino.\n';

GUIAS['gestao-web'] += '\nNo CRM, só o nome é obrigatório no cadastro do cliente. Telefone e e-mail são opcionais e aparecem no card como links para WhatsApp e para o aplicativo padrão de e-mail.\n';

GUIAS['gestao-web'] += '\nAo arrastar um cliente no CRM, solte para confirmar a posição já indicada na coluna de destino. Use Escape para cancelar.\n';

GUIAS['gestao-web'] += '\nNovos CRMs começam com Contatos, 1º contato, 2º contato, Respondeu, Negociação, Vendido e Retomar. O usuário pode editar e reordenar as colunas.\n';

GUIAS['gestao-web'] += '\nEm Visual, use a chavinha Modo escuro para alterar a aparência compartilhada do perfil. No CRM, Ajustes reúne o tema, a mensagem do WhatsApp, a cor do quadro e Resetar CRM com confirmação. No Marketplace, Aparência usa a mesma chavinha, sem modo automático.\n';

GUIAS['gestao-mobile'] += '\nA consulta do AvantaPreços usa o modo escuro definido para o perfil, sem substituição automática pelo tema do aparelho.\n';

GUIAS['vendas'] += '\nEm Vendas e Serviços, Configurações continua no menu lateral. A engrenagem do cabeçalho abre os ajustes de tema e cor do perfil.\n';

GUIAS['vendas'] += '\nEm Ajustes de Vendas e Serviços, Restaurar padrão seleciona o azul AvantaLab para a cor do perfil. Clique em Salvar para aplicar.\n';

GUIAS['gestao-web'] += '\nOs ajustes de aparência compartilham Modo escuro, Cor do tema e Restaurar padrão. Use Salvar aparência para aplicar ao perfil. No CRM a cor pertence ao quadro. Controle de Ponto e Conteúdo AvantaVendas usam Visual da Gestão.\n';
GUIAS['gestao-web'] += '\nRegra atual 3.3.0.26. Em Operações de Campo > Colaboradores, Controle de ponto também conta como permissão operacional. Para conceder, cadastre ou ative o funcionário de ponto no mesmo perfil com o CPF do colaborador. Editar a permissão não exige mudar senha.\n';
GUIAS['gestao-mobile'] += '\nNo PWA Operações de Campo, Controle de ponto abre com a senha de Operações de Campo, se o gestor liberou o acesso e o mesmo CPF está ativo no Ponto da empresa. A marcação precisa de internet e usa o histórico original do funcionário. Sair ou Trocar sistema volta ao login de Operações de Campo. Lembretes são configurados no acesso direto ao Ponto.\n';

GUIAS['vendas'] += '\nEm Divulgação, pesquisa, ordem A/Z e Buscar ficam lado a lado. Ao selecionar materiais, Cancelar limpa a seleção; Preparar envio monta os arquivos e Compartilhar abre o envio quando estão prontos. Os controles e o fluxo de envio têm as mesmas funções.\n';

GUIAS['vendas'] += '\nA engrenagem abre os blocos compartilhados de tema e cor. Restaurar padrão aparece junto ao seletor. Use Salvar para confirmar.\n';

GUIAS['gestao-web'] += '\nNo AvantaPreços, edite Aparência, Preços de venda e Faturamento e use Salvar alterações no rodapé. Usuários da consulta mantêm o formulário e o salvamento próprios.\n';

GUIAS['gestao-web'] += '\nNa cortesia Business Básico, o CRM pode ser assinado avulso. Se faltarem os dados de cobrança, complete o cadastro do perfil e retorne a Gerenciar módulos para assinar. O módulo é liberado após a confirmação do pagamento.\n';

GUIAS['vendas'] += '\nSe o AvantaVendas web já estiver aberto e não conseguir conectar no acesso, use Tentar novamente ou aguarde a volta da internet. Isso verifica a sessão sem reenviar credenciais; primeiro login exige internet. Se o aplicativo instalado não chegou a carregar a página, a recuperação web ainda não está disponível.\n';
GUIAS['vendas'] += '\nQuando o topo mostrar Wi-Fi com exclamação, o AvantaVendas está sem internet. Se houver um contador ao lado, toque para consultar as alterações pendentes. Em telas estreitas aparecem só o ícone e o número. Quando a conexão volta, o aviso de rede some, mas a fila continua visível até sincronizar; não interprete a volta da rede como confirmação de envio.\n';
GUIAS['gestao-web'] += '\nGestor Master e Administrador podem usar Ajustes do CRM → Excluir CRM para enviar o quadro à lixeira. Mesmo sem quadro ativo, Ajustes do CRM → Lixeira mostra os quadros recuperáveis e a data limite de cada um. Restaurar recupera o quadro com seus dados em até 30 dias.\n';

GUIAS['gestao-web'] += '\nNo CRM de Vendas, Importar aceita Excel e oferece Baixar modelo Excel. Só Nome é obrigatório. O lote usa a primeira coluna do quadro por padrão, com opção de trocar o destino uma vez. Na reimportação de uma exportação, uma etapa existente informada no arquivo prevalece. Exportar baixa Excel com as etapas dos clientes.\n';

GUIAS['gestao-web'] += '\nNo CRM de Vendas, o Excel exportado segue o relatório de Vendas e Serviços. Para reimportar, mantenha os cabeçalhos e a aba Clientes. A identificação do perfil e o total do relatório ficam fora dos dados importados.\n';

GUIAS['gestao-web'] += '\nNo CRM de Vendas, clique no balão abaixo do telefone para editar a observação no próprio card e use Concluir. O lápis continua editando o mesmo campo. Em Agendar retorno, Amanhã, Próxima semana e o seletor de data ficam na mesma linha.\n';

GUIAS['gestao-web'] += '\nNo CRM de Vendas, o sino lista retornos de hoje e atrasados. Ir para cliente leva ao card e o destaca. Os retornos de hoje aparecem no topo da própria coluna e recebem etiqueta vermelha. Os atrasados mantêm o aviso no card.\n';

GUIAS['gestao-web'] += '\nNo CRM de Vendas, use Concluir ao lado da data para encerrar um retorno, inclusive antes da data. O lembrete sai do sino e o card perde a etiqueta e a prioridade de retorno.\n';

GUIAS['gestao-web'] += '\nO Excel do CRM mostra o total de clientes e o horário de geração na primeira linha.\n';

GUIAS['gestao-web'] += '\nO Excel do CRM traz listas de UF e, nas exportações com clientes, das etapas do quadro. O modelo vazio continua sem Retorno e Coluna. Antes de importar, o CRM valida e-mail, UF e datas e informa as linhas inválidas no resumo.\n';

GUIAS['gestao-web'] += '\nNo Excel do CRM, Região segue a capitalização de Nome. Na exportação com clientes, os cabeçalhos Data de retorno e Coluna a ser adicionado substituem os rótulos anteriores, que continuam aceitos na importação.\n';

GUIAS['gestao-web'] += '\nNo CRM, as fases do Kanban são chamadas de etapas. Use Adicionar Etapa para criar uma fase. O Excel exporta o cabeçalho Etapa, e a importação aceita também os cabeçalhos antigos. Etapa do lote é o destino padrão dos clientes sem etapa válida no arquivo.\n';

GUIAS['gestao-web'] += "No AvantaPreços, Criar post destaca a foto, a marca e o preço. A descrição, voltagem, condição e detalhes ficam na legenda. Online · Link de compra mantém o link do anúncio escolhido e inclui a arte nos dispositivos que compartilham imagem e texto. A oferta individual do Saldão Aline usa o mesmo visual na prévia do link.";

GUIAS['gestao-web'] += ' Em Anunciados, use o filtro Revisar e expanda o produto para conferir o resultado por conta. Abra a revisão da conta afetada para ver o motivo do Mercado Livre e ir ao cadastro apropriado. Revalidar conta consulta apenas essa conta. Confira o resultado incerto antes de reenviar.';

for (const ambiente of ['gestao-web', 'gestao-mobile'] as const) {
  GUIAS[ambiente] += ' No AvantaPreços, em Criar post → Online · Link de compra, edite De para ajustar apenas a referência da arte e da legenda. Por é o preço conferido no anúncio escolhido.';
}

GUIAS['gestao-web'] += '\nA NF-e recebe número somente em Emitir. Em retorno incerto, consulte a situação da mesma nota. O cancelamento fiscal conserva o número da nota autorizada. Em Série e numeração da NF-e, confira saltos e o tratamento pela UF do emitente. Oriente inutilizar apenas onde a regra exigir.';

GUIAS['gestao-web'] += '\nEm Notas Fiscais, Excluir rascunho remove da lista o rascunho elegível e conserva o histórico fiscal. Notas autorizadas usam o fluxo de cancelamento fiscal.';

GUIAS['gestao-web'] += ' Em Vendas e Serviços, abra Orçamentos para ver propostas de Vendas e Serviços. A lista mostra o andamento da consulta. Se aparecer uma falha, Tentar novamente atualiza as origens e mantém as linhas já carregadas.';

GUIAS['gestao-web'] += ' Em Vendas e Serviços, uma edição simultânea impede a confirmação do pedido desatualizado. Mantenha o formulário aberto para preservar os dados digitados e use Conferir versão salva para comparar.';

GUIAS['gestao-web'] += ' Em Novo orçamento, escolha a lista de preços ao lado da validade. O formulário sugere a lista do cliente ou a padrão do perfil. Ao trocar, mantenha os preços lançados ou aplique a nova lista aos itens existentes. A lista permanece na conversão em pedido.';

GUIAS['gestao-web'] += ' Em Recebimentos, Em aberto mostra contas com saldo positivo após o faturamento. Pedidos consignados aparecem sem vencimento e permitem registrar recebimento parcial ou integral.';

GUIAS['gestao-web'] += ' Em Vendas e Serviços → Notas Fiscais → Backup de notas, selecione o cliente e o período de emissão no topo. Use Este mês ou Mês anterior para ajustar o intervalo.';

GUIAS['gestao-web'] += ' Em Vendas e Serviços, fechar ou cancelar uma etapa aberta em Ações retorna ao card anterior. Salvar com sucesso fecha a sequência. Se houver erro, os campos ficam na etapa atual.';

GUIAS['gestao-web'] += ' Em Recebimentos, a lista abre com 20 lançamentos por data do pedido, do mais recente ao mais antigo. Use Linhas por página para escolher 50 ou 100. No rodapé, use Anterior, Próximo ou o número da página. Os filtros consultam todos os lançamentos da lista.';

GUIAS['gestao-web'] += ' Em Orçamentos, Baixar PDF e Compartilhar usam o cadastro e o logo da empresa ativa. Sem logo, o cabeçalho exibe só o nome fantasia. Gere o arquivo novamente para obter a versão corrigida de uma proposta já salva.';

GUIAS['vendas'] += " Ao baixar ou compartilhar pedidos, orçamentos e ordens de serviço, o PDF mostra os totais logo após os itens e os dados da empresa apenas na primeira página. Em orçamentos, o item adicionado por último fica no topo. Os cards de Recebimentos somam todos os lançamentos que correspondem à busca, à situação e à forma de pagamento, considerando todas as páginas.";
GUIAS['gestao-web'] += " Ao baixar ou compartilhar pedidos, orçamentos e ordens de serviço, o PDF mostra os totais logo após os itens e os dados da empresa apenas na primeira página. Em orçamentos, o item adicionado por último fica no topo. Os cards de Recebimentos somam todos os lançamentos que correspondem à busca, à situação e à forma de pagamento, considerando todas as páginas. Em Meus CRMs, escolha o quadro pelo nome. O quadro atual aparece como Em uso. A opção Novo CRM fica disponível para quem pode editar.";
for (const ambiente of ['gestao-web', 'gestao-mobile'] as const) {
  GUIAS[ambiente] += " Na vitrine do Saldão Aline, filtre pela condição do produto ou use Ver detalhes para abrir uma oferta. Em Falar pelo WhatsApp, escolha um dos contatos para abrir a conversa. No AvantaPreços, a ficha reúne a referência editável e os preços sugeridos Mínimo, Médio e Ideal. Clique no lápis para ajustar a referência ou em Atualizar preço para pesquisar o mercado. Ao reabrir um post compartilhado, escolha Usar post salvo para manter a arte ou Gerar novo post para refazê-la com o modelo atual e os dados salvos.";
}

GUIAS['gestao-web'] += ' Revisão 3.3.0.50: Marketplaces → novo anúncio no Mercado Livre oferece Caixa aberta quando ITEM_CONDITION da categoria inclui o código oficial 46759135. Não equivale a Novo comum: o envio conserva a condição específica. Air fryer, micro-ondas e liquidificadores consultados não ofereceram essa opção em 03/12/2026. Cópias e importações preservam o atributo específico. Revise na descrição se acompanha a embalagem; a validação do Mercado Livre continua obrigatória. No Magalu, cadastro Caixa aberta exige escolher explicitamente uma condição aceita, sem converter automaticamente para Novo.';

GUIAS['gestao-web'] += ' Revisão 3.3.0.51: Caixa aberta no Mercado Livre exige produto cadastrado e saldo disponível confirmado no Saldão. Sem saldo, exibe “Estoque indisponível para esse tipo de anúncio”. O vínculo por anúncio fixa a origem; vendas, saídas, reservas e devoluções atualizam a fila de todos os anúncios desse estoque após a gravação, com disparo prioritário e confirmação por releitura. Online e Saldão não misturam saldos. Ao zerar, pausa confirmada; cancelamento de reserva só reativa pausa comprovada do sistema e do mesmo estoque. Falha externa mantém pendência e nova tentativa: não prometer latência zero nem ausência absoluta de vendas simultâneas entre plataformas. A categoria ainda precisa oferecer Caixa aberta. Migração 20261203190000 aplicada e conferida no banco; reconciliação dos anúncios registrados concluída sem mudança de saldos.';
GUIAS['gestao-mobile'] += ' Revisão 3.3.0.51: Venda, saída e reserva continuam exigindo escolha do estoque; Saldão e Online permanecem separados. Edição em andamento não é sobrescrita. A confirmação externa do Mercado Livre depende da API e da fila, podendo ficar pendente. Sem impacto operacional na Gestão nativa.';

for (const ambiente of ['gestao-web', 'vendas'] as const) {
  GUIAS[ambiente] += ' Em Orçamentos, escolha Ações → Editar orçamento para modificar uma proposta salva de Vendas ou Serviços. Salvar alterações atualiza o mesmo número e fecha o menu. Cancelar volta a Ações. Se outra sessão salvar primeiro, confira a versão mais recente antes de repetir. O formulário mantém os dados digitados após a falha.';
}

for (const ambiente of ['gestao-web', 'vendas'] as const) {
  GUIAS[ambiente] += ' Use Preparar NF na primeira abertura, Editar rascunho da NF para retomar a preparação e Corrigir NF após uma rejeição. Em Vendas e em Notas Fiscais, as três ações abrem o formulário completo da NF-e, incluindo notas avulsas. O envio começa ao clicar em Salvar e emitir dentro do formulário. Acompanhar envio da NF consulta a tentativa existente. Imprimir pedido aparece com contorno azul nas ações do pedido. Para preparar ou editar uma NF-e avulsa, o perfil precisa da permissão fiscal de preparação. Novos pedidos, inclusive os convertidos de orçamento, começam com NF-e quando habilitada. Em Documento fiscal previsto é possível escolher NFC-e ou NFS-e se o perfil permitir. NFS-e em Vendas exige somente serviços no pedido. Novas ordens de serviço começam com NFS-e quando habilitada. Rascunhos salvos preservam a seleção. Em um pedido já faturado sem documento fiscal definido, use Ações → Preparar NF quando o perfil tiver NF-e habilitada. O formulário mantém o vínculo com o pedido e preserva as contas a receber e a baixa de estoque. Revise o documento e use Salvar e emitir apenas quando estiver pronto para transmitir.';
}

// Revisão 3.3.0.59: compartilhamento unificado de ofertas.
GUIAS['gestao-web'] += " Na vitrine Saldão Aline, Compartilhar esta oferta prepara imagem e legenda separadas com preço em destaque, condição e contatos configurados. Copiar link e descrição copia todo o texto. Online conserva os links de compra e Saldão o link da oferta. Sem suporte a arquivos ou sem foto, o texto e os links permanecem disponíveis. Mensagens antigas e prévias de links colados isoladamente dependem do aplicativo de destino.";

GUIAS['gestao-web'] += ' Revisão 3.3.0.61: Online da vitrine Saldão Aline exige saldo local e anúncio ativo válido, com link de compra do anúncio. Sem anúncio válido, não aparece no Online nem recebe link alternativo de WhatsApp/Pix ou da vitrine. Saldão mantém seu fluxo separado. Leitura sem cache, atualização periódica e foco preservados; disponibilidade externa depende da sincronização dos anúncios.';

GUIAS['gestao-web'] += ' Em Anúncios Marketplaces, expanda o produto em Produtos cadastrados e escolha Excluir produto ao lado de Editar cadastro. Revise o cadastro e confirme no card pelo botão Excluir produto ou, quando houver anúncios a remover, pelo botão Excluir anúncios e produto.';

GUIAS['gestao-web'] += ' Em Novo anúncio e Preparar anúncio, role a página para acessar todos os campos e a prévia.';

// Revisão 3.3.0.64: cor do perfil nos indicadores de espera da Gestão Web, sem impacto operacional.

// Revisão 3.3.0.65: margem da preparação de anúncios Web, sem impacto operacional.

GUIAS['gestao-web'] += ' Em Preparar anúncio do Mercado Livre, escolha Categoria pelo nome ou use Buscar outra categoria. A seleção atualiza a ficha técnica e as opções de venda e entrega.';

GUIAS['gestao-web'] += ' Na preparação do Mercado Livre, Cancelar anúncio, Revalidar dados e Publicar ficam logo abaixo da prévia, inclusive quando a descrição está expandida.';

GUIAS['gestao-web'] += ' Ao fim do formulário de preparação do Mercado Livre, confira O que falta preencher e use a ação ao lado do item pendente para ir direto ao campo.';

GUIAS['gestao-web'] += ' Na preparação do Mercado Livre, o ícone de informação ao lado de Condição abre o aviso sobre estoque.';

GUIAS['gestao-web'] += ' O ícone de informação ao lado da confirmação do produto abre a orientação de publicação.';

GUIAS['vendas'] += " Em Relatórios, selecione o cliente, expanda Produtos mais comprados e toque no produto para ver data, quantidade, preço unitário, última compra e intervalo médio. Preços diferentes no mesmo dia aparecem em linhas separadas. Fechar mantém o ano e a posição do relatório.";

GUIAS['gestao-web'] += ' Em Publicações iguais, configure frete grátis e medidas uma vez e confira as regras e os custos de cada conta. Se uma regra divergir, revise a configuração compartilhada ou use Publicações distintas para ajustar cada destino.';

GUIAS['vendas'] += ' Ao escolher uma página no menu lateral de Vendas e Serviços, o indicador no topo do conteúdo mostra qual página está carregando.';
GUIAS['vendas'] += ' Na edição do cliente em Vendas e Serviços, Salvar alterações fecha o formulário após confirmar. É possível atualizar a lista de preços com endereço incompleto, mantendo Revisar cadastro. Se a preparação da NF-e parou no registro de auditoria, retome a emissão no mesmo rascunho após a correção.';
GUIAS['vendas'] += ' Em Condições comerciais do pedido, ative Pedido bonificado para manter os preços dos itens como referência, desativar os campos de pagamento e zerar o total a cobrar. O faturamento baixa os produtos com estoque controlado, sem criar recebíveis.';
GUIAS['gestao-web'] += ' Pedidos bonificados de Vendas e Serviços ficam fora das entradas automáticas de Venda Avantalab.';
GUIAS['gestao-web'] += ' Em Vendas e Serviços Web, produtos podem ter preço de R$ 0,00 em pedidos de doação ou outras saídas sem cobrança. O formulário avisa e permite salvar como rascunho ou confirmar. Com controle de estoque, o fluxo de conclusão baixa o saldo. Pedidos com total zero não geram contas a receber.';
GUIAS['gestao-web'] += ' Em Produtos cadastrados > Novo produto, leia o EAN, revise a ficha e salve antes de selecionar o cadastro em Novo anúncio. Conferir análise consulta a moderação; Preparar nas demais contas inclui contas sem anúncio aberto, também após encerramento confirmado no Mercado Livre. Em Anunciados, Ver motivo expande a recusa por conta. Estoques e históricos agrupam saldos e movimentos. Na venda expandida, Documento e etiqueta reúne Baixar/Imprimir; Condições da compra mostra líquido estimado; Atualizar e Mensagens e atendimento ficam em Pós-venda.';

GUIAS['vendas'] += ' Divulgação rápida reúne 3, 5 ou 10 fotos e/ou vídeos, sem PDF, para escolher manualmente o destino. Se um PDF da Divulgação não carregar, tente novamente. Em Registrar pagamento, Valor pago abre selecionado após escolher o cliente; use X ou Cancelar para sair, com confirmação de descarte quando houver dados.';

GUIAS['gestao-web'] += ' Em Produtos cadastrados, a lista é carregada na primeira expansão. Clique em Atualizar no cabeçalho do próprio painel para consultar mudanças recebidas em segundo plano.';

GUIAS['gestao-web'] += ' Na cotação e publicação no Mercado Livre, as dimensões da embalagem são arredondadas para cima em centímetros e o peso é enviado em gramas. Se houver recusa por medida, use Conferir embalagem para revisar a caixa pronta para envio. A pré-validação pode testar os mesmos inteiros sem sufixos.';

GUIAS['gestao-web'] += ' Em Pendências da publicação, Conferir embalagem leva aos campos. A cotação aguarda a correção das medidas obrigatórias.';

GUIAS['gestao-web'] += ' Quando o limite de consultas do Mercado Livre interromper uma publicação antes do envio, aguarde e prepare novamente. Se estiver Aguardando confirmação, confira se o anúncio já existe antes de repetir. A preparação aceita medidas equivalentes em unidades diferentes e só permite republicar após confirmação de encerramento ou exclusão pelo Mercado Livre.';

GUIAS['gestao-web'] += ' No Novo anúncio, Validar no Mercado Livre sem publicar confere as contas selecionadas. Abra Detalhes técnicos por conta no resultado de uma recusa.';

GUIAS['gestao-web'] += ' Em Medidas da embalagem, digite apenas o número na unidade do campo. Detalhes técnicos preserva a primeira recusa de embalagem do Mercado Livre.';

GUIAS['gestao-web'] += ' No AvantaPreços, após bipar, usuários com permissão de gerenciar anúncios podem preencher Custo unitário ao lado de Preço de referência e tocar em Salvar custo. Em Anúncios Marketplace, a ficha usa o mesmo valor para estimar o lucro por conta considerando preço, taxa e frete.';

GUIAS['gestao-web'] += ' Em Novo anúncio, confira o líquido por conta após taxas e frete. Se houver prejuízo ou margem de até 5%, ajuste o preço ou retire a conta antes de publicar.';

GUIAS['gestao-web'] += ' Em Produtos cadastrados, o card exibe Referência e Custo unitário acima dos Preços sugeridos. Use o lápis para editar o custo ou consulte o valor nos detalhes do cadastro.';

GUIAS['gestao-web'] += ' Em Anunciados, expanda o produto para conferir custo, taxas, frete, líquido e lucro estimados por conta. O líquido desconta taxas e frete, e o lucro também desconta o custo. Campo com traço está indisponível.';

GUIAS['gestao-web'] += ' Alterações salvas de custo e referência se refletem nas telas abertas. Preços de venda continuam individuais por conta.';

GUIAS['gestao-web'] += ' O AvantaPreços instalado verifica novas versões e atualiza quando volta à tela inicial sem uma operação em andamento.';

GUIAS['gestao-web'] += ' Em Configurações do AvantaPreços, Editar preços libera custo unitário e referência para cada usuário da consulta. Confirme a permissão no rodapé com Salvar alterações. A chave Modo escuro aplica e salva o tema automaticamente.';

GUIAS['gestao-web'] += ' No AvantaPreços, a paginação seleciona o usuário editado, e Salvar alterações grava suas permissões. Use Novo usuário para criar um acesso. Consultas externas por EAN alternam as contas conectadas do perfil e respeitam a pausa do Mercado Livre. Quando o EAN não é encontrado no AvantaPreços, complete o cadastro em Novo produto na versão web. Fichas inativas com GTIN confirmado servem ao cadastro, sem vínculo de publicação.';

GUIAS['gestao-web'] += ' Em Novo produto, Preencher com IA aparece após a consulta concluída por EAN sem ficha ativa. Pesquisar e preencher permite repetir a consulta. Se a busca falhar ou for limitada, o sistema informa que ficou inconclusiva. Revise os dados e as fontes. O produto fica no rascunho até Salvar produto.';

for (const ambiente of ['gestao-web', 'gestao-mobile'] as const) {
  GUIAS[ambiente] += ' No AvantaPreços, o resultado permanece na tela até uma nova consulta. Use Atualizar preço para pesquisar novamente. Venda e Reserva consultam a disponibilidade atual ao abrir.';
}

GUIAS['gestao-web'] += ' Em Anúncios Marketplace, leia o EAN em Produtos cadastrados → Novo produto e salve a ficha. Clique em Preparar anúncio no produto salvo para abrir Novo anúncio.';

GUIAS['gestao-web'] += ' Em Novo produto, aguarde a consulta por EAN. Se o pop-up informar ficha não localizada, clique em OK e complete o cadastro manual ou use Preencher com IA quando disponível.';

GUIAS['gestao-web'] += ' Em Novo produto, Navegar por categorias abre a árvore do Mercado Livre. Avance pelos grupos ou use Voltar um nível. Use Usar esta categoria para carregar os campos do nível final.';

GUIAS['gestao-web'] += ' Em Produtos cadastrados, pesquise por nome ou EAN. Em Novo produto, digite nome ou EAN no mesmo campo e use Pesquisar e preencher. Na busca por nome, escolha a ficha correspondente.';

GUIAS['gestao-web'] += ' Em Novo produto, Preencher com IA pesquisa especificações, características da categoria selecionada e medidas da embalagem individual. Revise os campos aplicados e as fontes antes de salvar. Campos preenchidos são preservados.';

GUIAS['gestao-web'] += ' Preencher com IA identifica os campos vazios primeiro e prioriza os obrigatórios da categoria escolhida. Abra Campos sem confirmação para conferir o que precisa de revisão ou preenchimento manual.';

GUIAS['gestao-web'] += ' Em Novo produto, Preencher com IA também sugere uma categoria quando nenhuma foi escolhida, carrega os campos e aplica dados confirmados. Confira Categoria sugerida e os campos antes de salvar.';

GUIAS['gestao-web'] += ' Em Novo produto, revise as fotos sugeridas em Descrição e fotos. O campo aceita links HTTPS, um por linha. Use Adicionar fotos do computador no próprio cadastro. Ao salvar, os links externos viram cópias armazenadas pelo AvantaLab. Se algum link falhar, o formulário continua aberto para revisão.';

GUIAS['gestao-web'] += ' Em Novo produto de Anúncios Marketplace, Saldo inicial Online é opcional. Ao salvar com uma quantidade, o estoque Online é confirmado e a preparação carrega esse saldo.';

GUIAS['gestao-web'] += ' No Anúncios Marketplace, consulte a reputação no indicador junto ao nome da conta em Contas conectadas ou na revisão de frete. Atualizar contas consulta novamente o nível oficial do Mercado Livre.';

GUIAS['gestao-web'] += ' Os avisos em Anúncios Marketplace indicam o nome do campo em português quando identificado. Use Salvar alterações para gravar as medidas corrigidas na ficha local. O envio ao Mercado Livre converte as unidades e preserva os valores físicos cadastrados.';

GUIAS['gestao-web'] += ' Ao editar anúncio no Mercado Livre, na barra principal, Encerrar anúncio permite solicitar o fim da publicação, inclusive se estiver em revisão aguardando correção. Confirme na tela de encerramento. Cancelar edição fecha o editor.';

GUIAS['gestao-web'] += ' Na ficha de um produto em Anúncios Marketplace, use Conferir análise para consultar a moderação de anúncios em revisão ou inativos no Mercado Livre.';

GUIAS['gestao-web'] += ' Nas publicações distintas de Anúncios Marketplace, Trocar capa usa uma foto da galeria apenas na conta escolhida, quando a capa não pertence ao catálogo. Em moderação, Gerenciar fotos pode corrigir a capa de um anúncio individual.';

GUIAS['gestao-web'] += ' Use Gerenciar fotos na barra de edição do anúncio elegível do Mercado Livre. Em moderação, adicione ou remova fotos, escolha a capa e confirme. O sistema valida a capa antes de enviar e confere se o anúncio está ativo.';

// 3.4.0.78: PWA de ofertas executa no projeto independente e preserva endereço, instalação e projeção pública Saldão Aline. Autenticação e OAuth permanecem na Gestão; uso por outros perfis ainda não liberado.

GUIAS['gestao-mobile'] += ' No AvantaPreços móvel, digite a busca abaixo dos filtros Estoque e Ordenar por. Na ficha, Estoque disponível mostra os saldos antes dos botões de movimentação.';

// 3.4.0.80: Encaminhamento do PWA de ofertas para o projeto independente. Mesmo endereço e projeção pública; autenticação, concessões e OAuth mantidos na Gestão. A expansão para outros perfis continua pendente de definição.

GUIAS['gestao-web'] += ' Na preparação de Anúncios Marketplace, o frete de cada conta é consultado assim que seus dados de envio estiverem prontos.';

GUIAS['gestao-web'] += ' A espera do leitor de EAN não é aplicada à reconfirmação da origem de catálogo na preparação, no frete ou na publicação.';

GUIAS['gestao-web'] += ' Na preparação de várias contas, use as setas para mostrar ou ocultar os quadros de frete. As duas ações de validação ficam abaixo do frete, seguidas da confirmação do produto.';

GUIAS['gestao-web'] += ' Em Anunciados, o motivo da pausa aparece no resumo do produto e na situação por conta em Ver anúncios, quando informado pelo marketplace.';

GUIAS['gestao-web'] += ' Revisão 3.4.0.85: Em Anúncios Marketplace, Configurações do AvantaPreços, Recebimento no PWA, gestor e administrador do Saldão podem validar a chave Asaas. O sistema identifica a carteira aprovada e guarda a nova credencial em preparação no cofre, sem trocar a conta emissora atual. A API executa no PWA independente, com autorização compartilhada. Avisos de Pix e cartão são preparados com filas pausadas. Após confirmação, o comprador combina retirada ou envio pelo contato do PWA com o pedido. Não afirmar que o checkout público foi liberado: depende de validação da nova conta e dos pagamentos.';

GUIAS['gestao-web'] += ' Em Anúncios Marketplace, Publicar envia as contas aprovadas e mantém as contas com pendência para revisão. Confira o número dos anúncios confirmados no resultado. Validado · Sem envio significa que a conta passou na validação e o anúncio ainda não foi enviado.';

GUIAS['gestao-web'] += ' Em Formato do anúncio, o Catálogo do Mercado Livre é o padrão quando a ficha oficial é compatível. Escolha Anúncio próprio uma vez nas publicações iguais ou separadamente por conta nas distintas. A escolha é conferida na validação sem envio.';

GUIAS['gestao-web'] += ' Revisão 3.4.0.87: Recebimento no PWA oferece ativação autenticada da conta preparada e teste privado com produto, preço e estoque reais. Checkout público continua fechado. O pagador efetua o pagamento; só confirmação no servidor comprova recebimento. Conta anterior preservada para pedidos antigos e reversão.';

GUIAS['gestao-web'] += ' Na preparação de Anúncios Marketplace, o EAN cadastrado aparece no topo. Para anunciar outro EAN, cadastre o produto antes de preparar. Cancelar anúncio fica abaixo da prévia.';

GUIAS['gestao-web'] += ' Na preparação de anúncios, abra Características localizadas na seção Ficha técnica e descrição.';

GUIAS['gestao-web'] += ' Revisão 3.4.0.90: PWA de ofertas: fotos próprias e galeria com deslizamento; atualizar pelo botão junto ao grupo ou puxando no topo. Confirmação mostra parabéns, pedido copiável e Agendar o envio ou retirada no WhatsApp. Simulação local tem estoque fictício e nenhuma cobrança. Não confundir simulação com liquidação Asaas; checkout público permanece fechado.';

GUIAS['gestao-web'] += ' O quadro Frete compartilhado permanece aberto e a regra de frete grátis é escolhida no seletor Frete grátis para o comprador. A fila de 5 segundos é exclusiva da consulta de catálogo por EAN no AvantaPreços.';

GUIAS['gestao-web'] += ' Revisão 3.4.0.92: Checkout público do PWA com Asaas Aline: Comprar novo/Comprar Saldão usam estoques separados. Cliente escolhe Pix/cartão e informa nome/CPF; cartão é preenchido só no Asaas. Retorno do navegador não confirma pagamento; aguardar webhook/consulta financeira. Confirmação registra venda e apresenta pedido copiável e Agendar o envio ou retirada. Falha de emissora/avisos/permissões fecha novas compras.';

// Revisão 3.4.0.93: sem impacto operacional; compactação visual do card aberto no PWA mobile.

GUIAS['gestao-web'] += ' Revisão 3.4.0.94: PWA: filtros centralizados Todos, Produto novo e Produto de saldo. Abrir o produto mostra somente loading central até preparar o conteúdo; o botão Voltar aparece com o card pronto.';

GUIAS['gestao-web'] += ' Revisão 3.4.0.95: No produto aberto do PWA, use ‹ Voltar na mesma linha de Ofertas Saldão Aline para retornar à vitrine.';

GUIAS['gestao-web'] += ' Revisão 3.4.0.96: PWA: ao puxar no topo ou tocar Atualizar, o anel azul sobre fundo escuro indica a atualização. Produto e filtros são preservados, inclusive para nova tentativa após falha.';

GUIAS['gestao-web'] += ' Revisão 3.4.0.97: Fechar Pix/cartão retorna à escolha da forma de pagamento preservando a seleção; as ações de compra ficam centralizadas e Nome: A–Z é exibido por inteiro na ordenação.';

GUIAS['gestao-web'] += ' O rodapé do PWA identifica a empresa com nome, CNPJ e endereço em três linhas centralizadas, acima de Nossos termos.';

GUIAS['gestao-web'] += ' No topo mobile do PWA, Instalar ocupa a segunda linha completa enquanto disponível; a primeira mantém logo, grupo e atualizar. O rodapé fica sobre o fundo da tela e o WhatsApp não cobre os dados.';

GUIAS['gestao-web'] += ' O X à esquerda de Instalar oculta o aviso somente na visita atual. Recarregar ou abrir novamente pode exibi-lo; PWA instalado continua sem o aviso.';

GUIAS['gestao-web'] += ' Revisão 3.4.0.98: PWA: puxar no topo também pode começar sobre logo, links, imagens e botões; tocar sem arrastar preserva a ação original. Produto de saldo usa a mesma estrela de Produto novo, sem lupa.';

GUIAS['gestao-web'] += ' Revisão 3.4.0.99: No PWA, abra o produto para acessar Comprar aqui e Mercado Livre; não há compra direta pela vitrine.';

GUIAS['gestao-web'] += ' Revisão 3.4.0.100: Conta de recebimento do APP mostra Conta Ativa com confirmação de disponibilidade. Validar e salvar conta valida a chave Asaas; Excluir conta remove o vínculo do APP somente após confirmação, desativa novas compras e preserva os pedidos existentes. Usuários Avantavendas identifica o cadastro.';

// Revisão 3.4.0.100: preferências do painel de configurações e edições de usuários existentes usam salvamento automático; criação de usuário e ações Asaas permanecem explícitas.

GUIAS['gestao-web'] += ' Em AvantaPreços, o botão Vendas fica ao lado das ações de lote e abre o Resultado de vendas para perfis já autorizados no Marketplace ou usuários dedicados com Registrar vendas. Ative ou desative as notificações pela chave Avisos de venda na área Vendas. No celular, os cards de Vendas do mês abrem o mesmo detalhe do pedido usado pelo aviso de venda confirmada. Os avisos de venda exibem a origem (Mercado Livre, Magazine Luiza, Venda direta ou APP Saldão), a quantidade e o título dos itens. No Resultado de vendas, selecione Origem da venda → APP Saldão para encontrar Pix e cartão ligados ao checkout do Asaas, inclusive no histórico. Venda direta filtra os registros manuais.';

GUIAS['gestao-web'] += ' Na ficha do AvantaPreços, Preço do Saldão pode ser alterado com Editar preços. A vitrine, os posts e os formulários de venda do Saldão usam o valor salvo. Os preços dos anúncios externos são editados por conta em Anúncios Marketplace.';

GUIAS['gestao-web'] += ' Na ficha do AvantaPreços, use Destaque ao lado do Preço do Saldão. A vitrine abre a oferta destacada mais recente que tenha saldo e preço. Promo exibe os produtos destacados disponíveis.';

GUIAS['gestao-web'] += ' No AvantaPreços, selecione Saldão no estoque da ficha para revisar preço, destaque, condição e texto público da oferta. As descrições anteriores aparecem automaticamente. Salve para gravar as mudanças ou cancele para conservar os dados anteriores.';


GUIAS['gestao-web'] += ' No Saldão da ficha do AvantaPreços, toque em Salvar para gravar juntos o preço, o destaque, a condição e os textos alterados. A próxima edição pode ser feita na mesma ficha.';

GUIAS['gestao-web'] += ' Na edição do custo ou do preço de referência do AvantaPreços, ✓ salva e × cancela a edição.';

GUIAS['gestao-web'] += ' Uma nova oferta marcada como Destaque aparece na vitrine Saldão Ofertas aberta. Fechar o aviso devolve o cliente à tela em uso.';

GUIAS['gestao-web'] += ' No Saldão Ofertas, o produto sai automaticamente de Promo após salvar a desativação do destaque ou quando o saldo do Saldão chega a zero.';

GUIAS['gestao-web'] += ' No AvantaPreços, selecione Estoque, Disponibilidade e Ordenar por. A lista mostra os preços e as datas de alteração registradas por canal. Detalhes de preço abre valores por conta e custo quando autorizado.';

GUIAS['gestao-web'] += ' Em Pendências do Anúncios Marketplace e em Avisos no AvantaPreços, Confira anúncio para revisar a conta indicada. O aviso aparece após 15 dias sem venda confirmada. OK adia por 15 dias para o usuário. Uma nova venda ou alteração do anúncio reinicia o prazo.';

GUIAS['gestao-web'] += ' Em Produtos cadastrados do Anúncios Marketplace, use Detalhes de preço para editar custo e referência no lápis. Confirme em ✓ ou cancele em ×. O card mostra preço por canal e datas registradas.';

GUIAS['vendas'] += ' Se a consulta de status falhar antes da emissão, a NF-e continua sem envio. Confira Configurações → Certificado digital → Testar conexão em produção. A consulta repete uma vez nas falhas temporárias. Use o motivo no aviso para orientar a próxima ação, como aguardar uma resposta da SEFAZ ou conferir o certificado.';

GUIAS['vendas'] += ' Se uma NF-e de produção ficar sem confirmação, abra a mesma nota e clique em Consultar situação. Se a SEFAZ retornar 217 para a mesma chave, use Reenviar mesma NF-e. Oriente a retomar o documento original.';

GUIAS['vendas'] += ' Consultar situação solicita imediatamente o retorno da mesma NF-e de produção. Se a consulta falhar, pode tentar novamente assim que a solicitação terminar, sem reenviar a nota.';
GUIAS['vendas'] += ' Se Consultar situação retornar uma rejeição, revise o motivo na mesma nota e use a ação de emissão somente após a revisão. A consulta e o reenvio são ações distintas.';
GUIAS['vendas'] += ' A gravação, a preparação, a emissão, a consulta e a conclusão aparecem no aviso junto aos botões da nota. A autorização substitui o aviso anterior, inclusive o retorno 217. Use Ver XML e DANFE para abrir os documentos da nota. Se houver falha, use a referência exibida no aviso ao relatar o problema.';
GUIAS['vendas'] += ' Se a nota estiver sendo enviada em outra sessão, consulte novamente após o envio concluir. A tentativa em andamento permanece vinculada à mesma NF-e.';

// Revisão 3.4.0.122: origem no aviso do AvantaPreços e botões de preço do Marketplace.

// Revisão 3.4.0.124: refinamento visual em Detalhes de preço do Marketplace.

// Revisão 3.4.0.126: padronização do ícone de edição, sem impacto operacional.

GUIAS['gestao-web'] += ' Em Receitas do mês, o AvantaVendas aparece em uma entrada sincronizada por perfil. O valor segue a base selecionada no vínculo financeiro da conta, Total vendido ou Total recebido.';
GUIAS['gestao-mobile'] += ' Em Receitas do mês, o AvantaVendas aparece em uma entrada sincronizada por perfil. O valor segue a base selecionada no vínculo financeiro da conta, Total vendido ou Total recebido.';

// Revisão 3.4.0.132: no AvantaPreços, o lápis em Características abre a edição da descrição local. Produtos do catálogo ficam protegidos no Online.

// Revisão 3.4.0.133: no AvantaPreços, a permissão Editar preços também libera a descrição do cadastro, respeitando o canal e a proteção do catálogo.

GUIAS['vendas'] += ' A rejeição SEFAZ 539 indica que esta série e este número já constam em outra chave. O número fica vinculado à tentativa. Confira o histórico fiscal oficial da série antes de ajustar a numeração. Após restaurar o banco, reconcilie o histórico com a cópia fiscal independente antes de voltar a emitir.';

GUIAS['vendas'] += ' O AvantaLab confere a numeração de produção na cópia fiscal independente ao reservar e registra cada tentativa antes do envio. Se a cópia falhar, retome a mesma nota quando a guarda voltar. O histórico local não atesta números emitidos em outro sistema.';

GUIAS['vendas'] += ' Em Notas Fiscais, abra Ações na linha da NF-e autorizada para ver o protocolo, imprimir ou baixar o DANFE e baixar o XML, conforme as permissões do perfil. Se o menu ainda estiver consultando a situação, aguarde o resultado antes de preparar a nota.';

for (const ambiente of ['gestao-web', 'vendas'] as const) GUIAS[ambiente] += ' Em Vendas, abra Ações do pedido > Imprimir etiqueta para imprimir a identificação de expedição com remetente e destinatário. Selecione tamanho real (100%) para papel térmico de 100 × 150 mm ou papel comum. Se faltar endereço, complete o cadastro apontado no aviso. A etiqueta exibe o nome em uma linha, CNPJ quando cadastrado e localização no formato bairro - Cidade / UF.';

GUIAS['vendas'] += ' O aviso da NF-e identifica a rejeição pelo código da SEFAZ. Confira CPF/CNPJ ou inscrição estadual no cadastro do destinatário pelo atalho do aviso quando disponível. Revise transporte ou chave referenciada na própria nota quando o retorno indicar esses grupos. Retome a mesma NF-e, cuja preparação usa a própria reserva, quando existente. O retorno 217 informa que a NF-e não foi localizada na consulta e que a autorização ainda não foi confirmada. Após rejeição comprovada, a cópia fiscal aceita a chave revisada da mesma nota e registra as duas chaves no histórico.';

GUIAS['gestao-mobile'] += ' Em Conteúdo para a equipe → Divulgação, abra uma pasta e toque em + → Colar. Toque e segure o campo e use Colar do aparelho. Revise a lista e toque em Enviar quando estiver habilitado.';

GUIAS['vendas'] += '\nNF-e: mantenha a situação real de IE. Não contribuinte em saída nacional exige Consumidor final (696). Isento segue a UF e exceções da regra 805. Ausência de regra na matriz publicada pede revisão da Natureza/Regras fiscais com o responsável. O gerador sem destaque do Simples aceita CSOSN 102, 103, 300 e 400. O aviso mostra onde corrigir e mantém o código apenas no diagnóstico.\n';

GUIAS['gestao-web'] += '\nRevisão 3.4.0.173: em Pendências de Anúncios Marketplace, confirmar um cancelamento ou dispensar um aviso baixa o item para toda a equipe da empresa. Se o anúncio estiver indisponível, Conferir abre o pedido quando identificado. Ações confirmadas saem da lista. Se o Online estiver indisponível, Conferir e ajustar abre a ficha em Todos os estoques.';

GUIAS['vendas'] += ' Na remessa em bonificação, doação ou brinde, selecione a natureza da operação e confira o CFOP conforme a UF do destinatário. Em Dados da nota, escolha Preencher manualmente para informar a natureza e o CFOP. Confira o valor fiscal e a cobrança zerada. Saldo insuficiente não bloqueia a emissão, seja no modo manual ou com regras da empresa. Na remessa avulsa, com o controle ligado, a baixa ocorre uma vez após a autorização e pode deixar saldo negativo. Use Retomar baixa de estoque na situação da nota se a baixa automática ficar pendente. Na remessa vinculada, confira os itens do pedido sem cobrança. A baixa fica no fluxo do pedido e pode acontecer depois da emissão. Se a situação da NF-e tiver mudado, confira a mesma nota na Central Fiscal antes de salvar novamente.';
GUIAS['vendas'] += ' Em Notas Fiscais, abra Ações > Imprimir DANFE Simplificado – Etiqueta em uma NF-e autorizada. Confira o PDF e imprima em tamanho real (100%). O formato inicial é 100 × 150 mm para chaves numéricas e 125 × 150 mm para chaves alfanuméricas. As chaves de exibição abrem desligadas. Ative as opções para exibir o total, os produtos ou os valores dos itens. O DANFE convencional continua disponível em Imprimir DANFE.';

GUIAS['vendas'] += ' Na etiqueta do DANFE Simplificado, leia o aviso exibido no painel. Se houver uma referência no aviso, informe-a ao suporte para localizar a etapa que falhou.';
GUIAS['vendas'] += ' Ao abrir uma NF-e, o destinatário salvo aparece durante a consulta do cadastro. Se surgir um aviso de CEST inválido, use Corrigir CEST do item para conferir o código de sete dígitos, inclusive zeros à esquerda. A correção feita ali vale para a nota em edição. Se o aviso não indicar um campo e apresentar uma referência, informe-a ao suporte junto com a identificação da nota.';
GUIAS['vendas'] += ' Na NF-e, cartão externo sem integração permite deixar o CNPJ da instituição e o código de autorização em branco. No cartão integrado, preencha ambos com os dados da transação. Marketplace é identificado em Detalhes da operação, no campo Intermediador / marketplace.';
GUIAS['vendas'] += ' Salvar e emitir confirma a gravação da própria NF-e antes do envio. Após a autorização, o card abre automaticamente com protocolo, DANFE, etiqueta e XML. Em caso de retorno pendente ou rejeição, confira o aviso no editor.';
GUIAS['vendas'] += ' Se o aviso da NF-e indicar um caractere inválido na descrição ou unidade, use Revisar item da nota e corrija o campo em Dados. Para um traço longo, digite o hífen comum (-) ou apague o traço. Clique em Aplicar somente nesta nota.';

for (const ambiente of ['gestao-web', 'gestao-mobile'] as const) GUIAS[ambiente] += ' Em Anúncios Marketplace, abra Vendas e cole em Buscar venda o número completo do pedido enviado pelo APP Saldão. No AvantaPreços, abra Vendas e use Buscar pedido do APP Saldão. O código localiza a venda vinculada em qualquer período da empresa selecionada.';

for (const ambiente of ['gestao-web', 'gestao-mobile'] as const) {
  GUIAS[ambiente] += ' Em Resultado de vendas, selecione um mês na tabela ou no gráfico. A faixa abaixo das barras mostra o valor bruto do mês, o percentual de alta ou queda e o valor do mês anterior com os mesmos filtros. Janeiro compara com dezembro do ano anterior. Na visão anual, a faixa mostra o último mês com vendas. O percentual fica indisponível quando o valor anterior é zero ou a comparação tem valores faltantes.';
}
