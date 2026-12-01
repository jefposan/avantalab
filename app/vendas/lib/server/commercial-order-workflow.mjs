import {sanitizarCnpj} from '../../../../lib/consultas/validators/cnpj.ts';
export const COMMERCIAL_ORDER_WORKFLOW_REFERENCE = '2026-09-04';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const KEY = /^[A-Za-z0-9:_-]{8,80}$/;
const TARGETS = new Set(['salvo', 'confirmado', 'em_separacao', 'faturado', 'cancelado', 'devolvido', 'estoque', 'restaurar', 'estornar_faturamento', 'estornar_estoque']);
const clean = (value, max = 1000) => String(value ?? '').trim().slice(0, max);
const digits = (value, max = 14) => clean(value).replace(/\D/g, '').slice(0, max);
const issue = (code, field, message) => ({ code, field, message });

function firstError(result, fallback) {
  return Array.isArray(result?.errors) && result.errors[0] ? result.errors[0] : fallback;
}

function snapshot(operation, extra = {}) {
  return {
    operationId: operation.id,
    year: operation.year,
    number: operation.number,
    version: operation.version,
    invoicedAt: operation.invoicedAt,
    status: operation.status,
    stockStatus: operation.stockStatus,
    fiscalStatus: operation.fiscalStatus,
    fiscalDraftId: clean(extra.fiscalDraftId, 36),
    fiscalDraftStatus: clean(extra.fiscalDraftStatus, 40),
    receivableCount: Number(extra.receivableCount) || 0,
    stockIntegrated: operation.stockStatus !== 'sem_movimentacao',
  };
}

export function createCommercialOrderWorkflow({ customerRepository, customerService, operationService, lifecycleService, billingService } = {}) {
  if (!customerRepository?.findByDocument || !customerService?.create || !operationService?.create || !operationService?.update || !operationService?.get
    || !lifecycleService?.confirm || !lifecycleService?.startSeparation || !lifecycleService?.cancel || !lifecycleService?.returnInvoiced || !billingService?.invoice) {
    throw new TypeError('Informe os serviços server-side do fluxo comercial.');
  }

  return Object.freeze({
    async advance({ context, target, operationId = '', persistenceKey, customer, order } = {}) {
      const normalizedTarget = clean(target, 30).toLowerCase();
      const key = clean(persistenceKey, 80);
      const stockLocationId = clean(order?.stockLocationId, 36);
      if (!TARGETS.has(normalizedTarget) || !KEY.test(key)) {
        return { ok: false, errors: [issue('AV-COMMERCIAL-WORKFLOW-INPUT', 'order', 'Atualize o pedido antes de continuar.')] };
      }
      if(['restaurar','estornar_faturamento','estornar_estoque'].includes(normalizedTarget)&&(!operationId||!Number.isInteger(order?.expectedVersion)||order.expectedVersion<1))return {ok:false,errors:[issue('AV-COMMERCIAL-WORKFLOW-INPUT','order','Atualize a lista e selecione um pedido cancelado já salvo.')]};
      if(normalizedTarget==='estoque'&&(!operationId||!Number.isInteger(order?.expectedVersion)||order.expectedVersion<1))return {ok:false,errors:[issue('AV-COMMERCIAL-WORKFLOW-INPUT','order','Atualize a lista e selecione um pedido já salvo para lançar o estoque.')]};

      let current;
      let customerRecord = null;
      if (operationId) {
        if (!UUID.test(clean(operationId, 36))) return { ok: false, errors: [issue('AV-COMMERCIAL-WORKFLOW-ID', 'order', 'O vínculo persistido do pedido é inválido.')] };
        const loaded = await operationService.get({ context, operationId: clean(operationId, 36), channel: 'vendas' });
        if (!loaded?.ok || !loaded.operation) return { ok: false, errors: [firstError(loaded, issue('AV-COMMERCIAL-WORKFLOW-NOT-FOUND', 'order', 'Pedido persistido não localizado.'))] };
        current = loaded.operation;
        const openedVersion = order?.expectedVersion;
        if (normalizedTarget === 'confirmado' && (!Number.isSafeInteger(openedVersion) || openedVersion < 1 || openedVersion !== current.version)) {
          return { ok: false, errors: [issue('AV-COMMERCIAL-WORKFLOW-CONFLICT', 'version', 'O pedido foi atualizado. Confira a versão salva antes de confirmar.')] };
        }
        if (current.status === 'salvo' && normalizedTarget === 'confirmado' && order && typeof order === 'object' && Array.isArray(order.items)) {
          const updated = await operationService.update({
            context,
            operationId: current.id,
            expectedVersion: openedVersion,
            input: {
              ...order,
              type: 'pedido',
              channel: 'vendas',
              customerId: clean(order.customerId, 36) || current.customerId,
              idempotencyKey: `order:${key}:edit`,
            },
          });
          if (!updated?.ok || !updated.operation) return { ok: false, errors: [firstError(updated, issue('AV-COMMERCIAL-WORKFLOW-UPDATE', 'order', 'Não foi possível atualizar o rascunho antes da confirmação.'))] };
          current = updated.operation;
        }
      } else {
        const document = sanitizarCnpj(String(customer?.document||''));
        if (![11, 14].includes(document.length)) return { ok: false, errors: [issue('AV-COMMERCIAL-WORKFLOW-CUSTOMER', 'customer', 'Selecione um cliente com CPF ou CNPJ válido.')] };
        customerRecord = await customerRepository.findByDocument({ companyId: context.companyId, document });
        if (customerRecord?.status === 'inativo') return { ok: false, errors: [issue('AV-COMMERCIAL-WORKFLOW-CUSTOMER', 'customer', 'O cliente está inativo nesta empresa.')] };
        if (!customerRecord) {
          const createdCustomer = await customerService.create({ context, input: customer });
          if (!createdCustomer?.ok) return { ok: false, errors: [firstError(createdCustomer, issue('AV-COMMERCIAL-WORKFLOW-CUSTOMER', 'customer', 'Não foi possível registrar o cliente.'))], warnings: createdCustomer?.warnings || [] };
          customerRecord = createdCustomer.customer;
        }
        const createdOrder = await operationService.create({
          context,
          input: { ...order, type: 'pedido', channel: 'vendas', customerId: customerRecord.id, idempotencyKey: `order:${key}` },
        });
        if (!createdOrder?.ok || !createdOrder.operation) return { ok: false, errors: [firstError(createdOrder, issue('AV-COMMERCIAL-WORKFLOW-CREATE', 'order', 'Não foi possível salvar o pedido.'))], warnings: createdOrder?.warnings || [] };
        current = createdOrder.operation;
      }

      const refresh = async () => {
        const loaded = await operationService.get({ context, operationId: current.id, channel: 'vendas' });
        if (!loaded?.ok || !loaded.operation) throw Object.assign(new Error('Pedido persistido indisponível.'), { publicIssue: firstError(loaded, issue('AV-COMMERCIAL-WORKFLOW-LOAD', 'order', 'Não foi possível atualizar o pedido persistido.')) });
        current = loaded.operation;
      };

      try {
        if(normalizedTarget==='estornar_estoque'){
          if(!lifecycleService.reverseStock)return {ok:false,errors:[issue('AV-COMMERCIAL-WORKFLOW-UNAVAILABLE','stock','Estorno de estoque indisponível.')]};
          const reversed=await lifecycleService.reverseStock({context,orderId:current.id,expectedVersion:order.expectedVersion,idempotencyKey:`stock-reverse:${current.id}:${order.expectedVersion}`});
          if(!reversed?.ok)return {ok:false,errors:[firstError(reversed,issue('AV-COMMERCIAL-WORKFLOW-STOCK','stock','Não foi possível estornar a baixa de estoque.'))]};
          await refresh();return {ok:true,customerId:current.customerId,order:snapshot(current),errors:[]};
        }
        if (normalizedTarget === 'estornar_faturamento') {
          if (!lifecycleService.reverseBilling) return {ok:false,errors:[issue('AV-COMMERCIAL-WORKFLOW-UNAVAILABLE','order','Estorno de faturamento indisponível.')]};
          const reversed=await lifecycleService.reverseBilling({context,orderId:current.id,expectedVersion:order.expectedVersion,idempotencyKey:`order:${key}:reverse-billing:${order.expectedVersion}`});
          if(!reversed?.ok)return {ok:false,errors:[firstError(reversed,issue('AV-COMMERCIAL-WORKFLOW-REVERSE','order','Não foi possível estornar o faturamento.'))]};
          await refresh();
          if(current.status!=='em_separacao')return {ok:false,errors:[issue('AV-COMMERCIAL-WORKFLOW-CONFLICT','status','O pedido já avançou. Atualize a lista.')]};
          return {ok:true,customerId:current.customerId,order:snapshot(current),errors:[]};
        }
        if (normalizedTarget === 'restaurar') {
          if (!lifecycleService.restoreCanceled) return { ok: false, errors: [issue('AV-COMMERCIAL-WORKFLOW-UNAVAILABLE', 'order', 'A restauração ainda não está disponível. Atualize a página.')] };
          const restored = await lifecycleService.restoreCanceled({ context, orderId: current.id, expectedVersion: order.expectedVersion, idempotencyKey: `order:${key}:restore:${order.expectedVersion}` });
          if (!restored?.ok) return { ok: false, errors: [firstError(restored, issue('AV-COMMERCIAL-WORKFLOW-RESTORE', 'order', 'Não foi possível restaurar o pedido.'))] };
          await refresh();
          if (current.status !== 'salvo') return { ok: false, errors: [issue('AV-COMMERCIAL-WORKFLOW-CONFLICT', 'status', 'O pedido já avançou após a restauração. Atualize a lista.')] };
          return { ok: true, customerId: current.customerId, order: snapshot(current), errors: [] };
        }
        if(normalizedTarget==='estoque'){
          if(!lifecycleService.postStock)return {ok:false,errors:[issue('AV-COMMERCIAL-WORKFLOW-UNAVAILABLE','stock','O lançamento posterior ainda não está disponível. Atualize a página.')]};
          const posted=await lifecycleService.postStock({context,orderId:current.id,localId:stockLocationId,expectedVersion:order.expectedVersion,idempotencyKey:`stock:${current.id}:${order.expectedVersion}`,allowNegativeStock:order?.allowNegativeStock===true});
          if(!posted?.ok)return {ok:false,errors:[firstError(posted,issue('AV-COMMERCIAL-WORKFLOW-STOCK','stock','Não foi possível lançar o estoque deste pedido.'))]};
          await refresh();
          return {ok:true,customerId:current.customerId,order:snapshot(current),errors:[]};
        }
        if (normalizedTarget === 'cancelado' && (current.status === 'faturado' || (current.status === 'em_separacao' && current.stockStatus === 'baixado'))) {
          const canceled = await lifecycleService.cancelInvoiced({ context, orderId: current.id, expectedVersion: current.version, idempotencyKey: `order:${key}:cancel-invoiced:${current.version}` });
          if (!canceled?.ok) return { ok: false, errors: [firstError(canceled, issue('AV-COMMERCIAL-WORKFLOW-CANCEL', 'order', 'Não foi possível cancelar o pedido faturado.'))] };
          await refresh();
        }
        if (normalizedTarget === 'salvo' && ['confirmado', 'em_separacao'].includes(current.status)) {
          const reopened = await lifecycleService.reopen({ context, orderId: current.id, expectedVersion: current.version, idempotencyKey: `order:${key}:reopen:${current.version}` });
          if (!reopened?.ok) return { ok: false, errors: [firstError(reopened, issue('AV-COMMERCIAL-WORKFLOW-REOPEN', 'order', 'Não foi possível reabrir o pedido.'))] };
          await refresh();
        }
        if (normalizedTarget === 'cancelado' && ['salvo', 'confirmado', 'em_separacao'].includes(current.status)) {
          const canceled = await lifecycleService.cancel({ context, orderId: current.id, expectedVersion: current.version, idempotencyKey: `order:${key}:cancel:${current.version}` });
          if (!canceled?.ok) return { ok: false, errors: [firstError(canceled, issue('AV-COMMERCIAL-WORKFLOW-CANCEL', 'order', 'Não foi possível cancelar o pedido.'))] };
          await refresh();
        }
        if (normalizedTarget === 'devolvido' && current.status === 'faturado') {
          const returned = await lifecycleService.returnInvoiced({ context, orderId: current.id, expectedVersion: current.version, idempotencyKey: `order:${key}:return:${current.version}` });
          if (!returned?.ok) return { ok: false, errors: [firstError(returned, issue('AV-COMMERCIAL-WORKFLOW-RETURN', 'order', 'Não foi possível registrar a devolução.'))] };
          await refresh();
        }
        if (current.status === 'salvo' && ['confirmado', 'em_separacao', 'faturado'].includes(normalizedTarget)) {
          const confirmed = await lifecycleService.confirm({ context, orderId: current.id, localId: stockLocationId, expectedVersion: current.version, idempotencyKey: `order:${key}:confirm:${current.version}`,allowNegativeStock:order?.allowNegativeStock===true });
          if (!confirmed?.ok) return { ok: false, errors: [firstError(confirmed, issue('AV-COMMERCIAL-WORKFLOW-CONFIRM', 'order', 'Não foi possível confirmar o pedido.'))] };
          await refresh();
        }
        if (current.status === 'confirmado' && ['em_separacao', 'faturado'].includes(normalizedTarget)) {
          const separated = await lifecycleService.startSeparation({ context, orderId: current.id, expectedVersion: current.version, idempotencyKey: `order:${key}:separate:${current.version}` });
          if (!separated?.ok) return { ok: false, errors: [firstError(separated, issue('AV-COMMERCIAL-WORKFLOW-SEPARATE', 'order', 'Não foi possível iniciar a separação.'))] };
          await refresh();
        }
        let billing = {};
        if (current.status === 'em_separacao' && normalizedTarget === 'faturado') {
          const invoiced = await billingService.invoice({ context, orderId: current.id, expectedVersion: current.version, idempotencyKey: `order:${key}:invoice:${current.version}`, moveStock: order?.moveStock !== false });
          if (!invoiced?.ok) return { ok: false, errors: [firstError(invoiced, issue('AV-COMMERCIAL-WORKFLOW-INVOICE', 'order', 'Não foi possível faturar o pedido.'))] };
          billing = invoiced.result || {};
          await refresh();
        }
        if (current.status !== normalizedTarget) {
          return { ok: false, errors: [issue('AV-COMMERCIAL-WORKFLOW-STATE', 'status', 'O pedido está em uma etapa incompatível com esta ação.')] };
        }
        return { ok: true, customerId: customerRecord?.id || current.customerId, order: snapshot(current, billing), errors: [] };
      } catch (cause) {
        return { ok: false, errors: [cause?.publicIssue || issue('AV-COMMERCIAL-WORKFLOW-STORAGE', 'storage', 'Não foi possível concluir o fluxo comercial. Tente novamente.')] };
      }
    },
  });
}
