import 'server-only';
import type {SupabaseClient} from '@supabase/supabase-js';
import type {PublicationReview, PublicationReviewStatus} from '../publication-review';
import {MarketplaceError} from './management-access';
import {uuidIsValid, objectValue, listingIdIsValid} from './listing-model';
import {multiPublicationContext,publishMultiDestination,reserveMercadoLivreDestinationKey,reviewMultiDestination} from './multi-publication';
import {loadConnection,mlRequest,saveListing} from './mercadolivre-management';
import {publicationAttributeLabel} from './mercadolivre-validation-error';
import {validateMercadoLivrePublication} from './mercadolivre-publication';

const table = 'marketplace_publication_reviews';
const columns = 'connection_id,status,listing_id,message,details,field,destination';
const conflict = 'empresa_id,product_id,connection_id';

function toReview(row: Record<string, unknown>): PublicationReview {
  const message = String(row.message || '');
  const oldMismatch = /^A característica “([A-Z0-9_]+)” deve ser a mesma do cadastro\.$/.exec(message);
  const attribute = oldMismatch?.[1];
  const field = attribute?.startsWith('SELLER_PACKAGE_') ? 'packageDimensions' : attribute ? `attribute:${attribute}` : null;
  return {
    connectionId: String(row.connection_id), status: row.status as PublicationReviewStatus,
    listingId: typeof row.listing_id === 'string' ? row.listing_id : null,
    message: attribute ? `${publicationAttributeLabel(attribute)}: confira o valor salvo no cadastro e revalide a conta.` : message,
    details: String(row.details || ''),
    field: typeof row.field === 'string' ? row.field : field,
    destination: row.destination as PublicationReview['destination'],
  };
}

export async function readPublicationReviews(db: SupabaseClient, company: string, products: string[], signal: AbortSignal) {
  const result = new Map<string, PublicationReview[]>();
  if (!products.length) return result;
  const {data,error} = await db.from(table).select('product_id,'+columns).eq('empresa_id',company)
    .in('product_id',products).order('connection_id').abortSignal(signal);
  if (error) throw new MarketplaceError(503,'publication_review_unavailable','Não foi possível consultar os resultados de publicação.');
  for (const row of (data || []) as unknown as Record<string, unknown>[]) {
    const id = String(row.product_id);
    const entries = result.get(id) || [];
    entries.push(toReview(row));
    result.set(id, entries);
  }
  return result;
}

export async function beginPublicationReview(db: SupabaseClient, company: string, input: Record<string, unknown>) {
  const targets = Array.isArray(input.targets) ? input.targets.map(objectValue) : [];
  const ids = targets.map(target => target.connectionId);
  if (!uuidIsValid(input.batchKey) || !targets.length || targets.length > 50 ||
    ids.some(id => !uuidIsValid(id)) || new Set(ids).size !== ids.length) {
    throw new MarketplaceError(400,'invalid_targets','Selecione contas válidas para registrar o envio.');
  }
  const {product} = await multiPublicationContext(db,company,input.productId);
  const {data,error} = await db.from('marketplace_connections').select('id').eq('empresa_id',company)
    .eq('provider','mercado_livre').in('id',ids);
  if (error || data?.length !== ids.length) throw new MarketplaceError(409,'invalid_targets','Confira as contas de destino antes de publicar.');
  const rows = targets.map(target => ({empresa_id:company,product_id:product.id,connection_id:target.connectionId,
    batch_key:input.batchKey,form:{...objectValue(target.form),localProductId:product.id}}));
  const saved = await db.from(table).upsert(rows,{onConflict:conflict,ignoreDuplicates:true});
  if (saved.error) throw new MarketplaceError(503,'publication_review_unavailable','Não foi possível registrar os destinos. Nenhum anúncio foi enviado.');
  return {status:'registered'};
}

async function readTarget(db: SupabaseClient, company: string, product: unknown, account: unknown) {
  if (!uuidIsValid(product) || !uuidIsValid(account)) throw new MarketplaceError(400,'invalid_target','Selecione o produto e a conta.');
  const {data,error} = await db.from(table).select(columns+',form,batch_key,attempt_key,updated_at').eq('empresa_id',company)
    .eq('product_id',product).eq('connection_id',account).maybeSingle();
  if (error || !data) throw new MarketplaceError(409,'publication_review_missing','A tentativa desta conta não foi localizada.');
  return {product,account,row:data as unknown as Record<string,unknown>};
}

function stateAfterError(error: unknown, listing: string | null) {
  const failure = error instanceof MarketplaceError ? error : null;
  const details = failure?.details || '';
  const field = Object.keys(failure?.fields || {})[0] || null;
  const account = /moderations\.seller\.not_authorized/i.test(details) ||
    ['reconnect','provider_401','seller_publication_blocked'].includes(failure?.code || '') || (failure?.code==='provider_403'&&!field);
  const product = ['shipping_changed','catalog_changed','preparation_blocked','save_product_content','shared_identity',
    'physical_stock_pending','physical_stock_exceeded','physical_stock_changed','saldao_product_required','saldao_stock_unavailable','saldao_stock_changed','saldao_inventory_setup'].includes(failure?.code || '');
  const rejected = failure && (failure.status === 400 || failure.code==='provider_403' || account || product || failure.code==='inventory_disabled');
  const status = listing || !rejected ? 'uncertain' : 'rejected';
  return {status,listing_id:listing,message:failure?.message || 'O envio ficou sem confirmação. Confira antes de repetir.',
    details,field,destination:listing?'listing':account?'account':field||product?'product':'verify'};
}

export async function submitReviewedPublication(db: SupabaseClient, company: string, actor: string, input: Record<string,unknown>) {
  const target = await readTarget(db,company,objectValue(input.form).localProductId,input.connectionId);
  const {product,account,row} = target;
  const form = input.form;
  const batchKey = input.batchKey;
  const reviewedListingId = row.status === 'published' && listingIdIsValid(row.listing_id) ? String(row.listing_id) : undefined;
  const attemptKey = await reserveMercadoLivreDestinationKey(db,company,product,account,reviewedListingId);
  const allowedStatuses = reviewedListingId ? ['published'] : ['not_sent','rejected','ready'];
  const {data,error} = await db.from(table).update({status:'sending',form,batch_key:batchKey,attempt_key:attemptKey,listing_id:null,
      message:'Enviando para o Mercado Livre.',details:'',field:null,destination:'verify',updated_at:new Date().toISOString()})
    .eq('empresa_id',company).eq('product_id',product).eq('connection_id',account).eq('updated_at',row.updated_at)
    .in('status',allowedStatuses).select('connection_id').maybeSingle();
  if (error || !data) throw new MarketplaceError(409,'publication_uncertain','Confira o resultado desta conta antes de repetir a publicação.');

  const save = async (values: Record<string, unknown>) => db.from(table).update({...values,updated_at:new Date().toISOString()})
    .eq('empresa_id',company).eq('product_id',product).eq('connection_id',account).eq('attempt_key',attemptKey).eq('status','sending');
  try {
    const result = await publishMultiDestination(db,company,actor,{...input,connectionId:account,form,batchKey});
    const moderated = 'status' in result.listing && result.listing.status==='under_review';
    const saved = await save({status:moderated?'moderated':'published',listing_id:result.listing.id,
      message:moderated?'Anúncio criado e em revisão no Mercado Livre.':'Anúncio criado.',destination:'listing'});
    if (saved.error) throw new MarketplaceError(409,'publication_uncertain','O anúncio foi criado. Confira a situação antes de repetir.');
    return result;
  } catch (failure) {
    const {data:attempt,error:auditError} = await db.from('marketplace_publications').select('provider_listing_id').eq('empresa_id',company)
      .eq('connection_id',account).eq('idempotency_key',attemptKey).maybeSingle();
    const outcome = stateAfterError(failure,attempt?.provider_listing_id || null);
    if (!auditError && !attempt && failure instanceof MarketplaceError && failure.code === 'provider_429') {
      // O registro da tentativa é obrigatório antes de POST /items.
      await save({ ...outcome, status:'not_sent', destination:'product',
        message:'O Mercado Livre limitou as consultas antes do envio. Aguarde um pouco e prepare a publicação novamente.' });
    } else {
      if (auditError) outcome.status='uncertain';
      await save(outcome);
    }
    throw failure;
  }
}

export async function revalidatePublicationReview(db: SupabaseClient, company: string, input: Record<string,unknown>) {
  const {product,account,row} = await readTarget(db,company,input.productId,input.connectionId);
  if (row.status === 'published' || (row.status === 'sending' && Date.now()-Date.parse(String(row.updated_at)) < 120_000)) return toReview(row);
  const verifying = ['sending','uncertain','moderated'].includes(String(row.status));
  let next: Record<string, unknown>;
  try {
    if (verifying) {
      const {data,error} = row.attempt_key ? await db.from('marketplace_publications').select('provider_listing_id,status').eq('empresa_id',company)
        .eq('connection_id',account).eq('idempotency_key',row.attempt_key).maybeSingle() : {data:null,error:null};
      if (error) throw error;
      const listing = row.listing_id || data?.provider_listing_id;
      if (!listingIdIsValid(listing)) {
        next = {status:'uncertain',message:'O Mercado Livre não confirmou um código de anúncio. Confira a conta na plataforma antes de repetir.',destination:'verify'};
      } else {
        const connection = await loadConnection(db,company,account);
        const item = objectValue(await mlRequest(db,connection,`/items/${listing}`));
        if (item.id !== listing || String(item.seller_id) !== connection.seller_reference) {
          throw new MarketplaceError(409,'publication_identity','O Mercado Livre não confirmou este anúncio na conta selecionada.');
        }
        const snapshot = await saveListing(db,connection,item,false);
        const context = await multiPublicationContext(db,company,product);
        const linked = context.links.some(link => link.connectionId === account && link.listingId === listing);
        const moderated = snapshot.status==='under_review';
        const confirmed = linked && (data?.status === 'published' || row.status === 'moderated');
        next = {status:moderated?'moderated':confirmed?'published':'uncertain',listing_id:snapshot.id,
          message:moderated?'O anúncio permanece em revisão pelo Mercado Livre.':confirmed?'Anúncio confirmado no Mercado Livre.':linked?'O anúncio existe no Mercado Livre. A última etapa do envio ficou sem confirmação. Confira o anúncio.':'O anúncio existe no Mercado Livre. Confira o vínculo com o produto.',destination:'listing'};
      }
    } else {
      const connection = await loadConnection(db,company,account);
      if (row.destination==='account' && /^\d+$/.test(connection.seller_reference)) {
        const accountInfo = objectValue(await mlRequest(db,connection,`/users/${connection.seller_reference}?attributes=status`));
        const permission = objectValue(objectValue(accountInfo.status).list);
        if (permission.allow === false) {
          const regulatory = Array.isArray(permission.codes) && permission.codes.includes('rejected_by_regulations');
          throw new MarketplaceError(409,'seller_publication_blocked',regulatory
            ? 'O Mercado Livre informou dados regulatórios pendentes. Valide os dados do vendedor na conta indicada.'
            : 'O Mercado Livre informou que esta conta está bloqueada para publicar. Confira o cadastro do vendedor.');
        }
      }
      const review = await reviewMultiDestination(db,company,account,row.form);
      const first = Object.entries(review.errors)[0];
      if (first) throw new MarketplaceError(400,'invalid_fields',first[1],review.errors);
      await validateMercadoLivrePublication(db,connection,review.form);
      next = {status:'ready',form:review.form,message:'Dados aceitos na validação do Mercado Livre. Confira o frete antes de publicar.',field:null,details:'',destination:'product'};
    }
  } catch (error) {
    next = stateAfterError(error,typeof row.listing_id === 'string' ? row.listing_id : null);
    if (verifying) next.status = row.status==='moderated'?'moderated':'uncertain';
    else if(next.status==='uncertain')next.status='not_sent';
  }
  const {data,error} = await db.from(table).update({...next,updated_at:new Date().toISOString()})
    .eq('empresa_id',company).eq('product_id',product).eq('connection_id',account).eq('updated_at',row.updated_at).select(columns).maybeSingle();
  if (error || !data) throw new MarketplaceError(409,'publication_review_changed','O resultado mudou. Atualize Anunciados e confira a conta.');
  return toReview(data as unknown as Record<string,unknown>);
}
