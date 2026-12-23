import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';
import { saleNotificationBody } from './sale-notification.ts';

const url = Deno.env.get('SUPABASE_URL')!;
const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const cronSecret = Deno.env.get('AVANTAPRECOS_SALE_PUSH_CRON_SECRET');
const roles = ['gestor_master', 'administrador', 'operador_completo', 'operador_simples'];
const subscriptions = 'marketplace_price_sale_push_subscriptions';
const jobs = 'marketplace_price_sale_push_jobs';

Deno.serve(async request => {
  if (request.method !== 'POST') return new Response(null, { status: 405 });
  const auth = request.headers.get('authorization');
  if (!(key && auth === `Bearer ${key}`) && !(cronSecret && request.headers.get('x-avanta-cron-secret') === cronSecret)) return new Response(null, { status: 403 });
  const publicKey = Deno.env.get('VAPID_PUBLIC_KEY');
  const privateKey = Deno.env.get('VAPID_PRIVATE_KEY');
  if (!publicKey || !privateKey) return new Response(null, { status: 503 });
  webpush.setVapidDetails(Deno.env.get('VAPID_SUBJECT') || 'mailto:contato@avantalab.com.br', publicKey, privateKey);
  const db = createClient(url, key, { auth: { persistSession: false } });
  const { data: batch, error } = await db.rpc('claim_marketplace_price_sale_push');
  if (error) return new Response(null, { status: 503 });
  const results = await Promise.allSettled((batch || []).map(async job => {
    const direct = Boolean(job.direct_sale_id);
    const saleKey = direct ? 'direct_sale_id' : 'sale_id';
    const [subscription, order] = await Promise.all([
      db.from(subscriptions).select('*').eq('id', job.subscription_id).maybeSingle(),
      direct
        ? db.from('marketplace_direct_sales').select('id,empresa_id,status,product_name,quantity').eq('id', job.direct_sale_id).maybeSingle()
        : db.from('marketplace_sales').select('id,empresa_id,provider,status,snapshot').eq('id', job.sale_id).maybeSingle(),
    ]);
    if (subscription.error || order.error) throw new Error('load');
    const sub = subscription.data, sale = order.data;
    if (!sub || !sale || sub.empresa_id !== sale.empresa_id) return;
    const match = { [saleKey]: sale.id, subscription_id: sub.id, attempts: job.attempts };
    const finish = async () => {
      const response = await db.from(jobs).update({ sent_at: new Date().toISOString() }).match(match);
      if (response.error) throw new Error('acknowledgement');
    };
    const [membership, dedicated, module] = await Promise.all([
      db.from('usuarios_empresa').select('id').eq('empresa_id', sale.empresa_id).eq('user_id', sub.user_id).eq('status','ativo').in('perfil', roles).limit(1),
      db.from('marketplace_price_users').select('id').eq('empresa_id', sale.empresa_id).eq('user_id', sub.user_id).eq('ativo', true).eq('can_register_sales', true).limit(1),
      db.from('empresa_modulos').select('ativo,expira_em').eq('empresa_id', sale.empresa_id).eq('modulo_id','marketplaces').maybeSingle(),
    ]);
    if (membership.error || dedicated.error || module.error) throw new Error('access');
    if ((!membership.data?.length && !dedicated.data?.length) || !module.data?.ativo || (module.data.expira_em && Date.parse(module.data.expira_em) <= Date.now()) ||
        !(sale.status === 'paid' || sale.status === 'confirmed')) return finish();
    const provider = 'provider' in sale ? sale.provider : null;
    let source = provider === 'mercado_livre' ? 'Mercado Livre' : provider === 'magalu' ? 'Magazine Luiza' : 'Marketplace';
    if (direct) {
      const checkout = await db.from('ofertas_pix_asaas').select('id')
        .eq('empresa_id', sale.empresa_id).eq('ambiente', 'producao').eq('venda_id', sale.id).limit(1);
      if (checkout.error) throw new Error('sale-origin');
      source = checkout.data.length ? 'APP Saldão' : 'Venda direta';
    }
    try {
      await webpush.sendNotification({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }, JSON.stringify({
        type: 'avantaprecos-sale', saleId: sale.id, companyId: sale.empresa_id,
        title: 'Nova venda confirmada', source,
        body: saleNotificationBody('snapshot' in sale ? sale.snapshot?.items : [{ title: sale.product_name, quantity: sale.quantity }]),
      }), { TTL: 3600, topic: sale.id.replaceAll('-', ''), timeout: 8000 });
    } catch (cause) {
      const status = (cause as { statusCode?: number }).statusCode;
      if (status === 404 || status === 410) {
        const response = await db.from(subscriptions).delete().eq('id', sub.id);
        if (response.error) throw new Error('expired');
        return;
      }
      throw cause;
    }
    await finish();
  }));
  return Response.json({ processed: results.filter(result => result.status === 'fulfilled').length });
});
