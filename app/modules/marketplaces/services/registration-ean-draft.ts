import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { safeHttpsImage, safeText, validEan } from './catalog-publication';
import { canonicalProductAttributes } from './web-product-facts';

export async function readPreviousRegistrationDraft(db: SupabaseClient, company: string, rawEan: unknown) {
  const ean = validEan(rawEan);
  if (!ean) return null;
  const variants = [...new Set([ean, ean.padStart(14, '0'), ean.replace(/^0+/, '')])];
  const { data: products, error } = await db.from('marketplace_products')
    .select('name,description,pictures,attributes').eq('empresa_id', company)
    .in('ean', variants).not('archived_at', 'is', null).order('archived_at', { ascending: false }).limit(1);
  if (error) return null;
  const previous = products?.[0];
  if (previous) return {
    name: safeText(previous.name, 220),
    description: safeText(previous.description, 50000),
    pictures: (Array.isArray(previous.pictures) ? previous.pictures : []).map(safeHttpsImage).filter(Boolean).slice(0, 12),
    attributes: canonicalProductAttributes(previous.attributes),
  };

  const { data: history } = await db.from('marketplace_price_consultations')
    .select('product_name,product_description,image_url').eq('empresa_id', company)
    .in('ean', variants).order('created_at', { ascending: false }).limit(1);
  const consultation = history?.[0];
  if (!consultation) return null;
  const picture = safeHttpsImage(consultation.image_url);
  return { name: safeText(consultation.product_name, 220), description: safeText(consultation.product_description, 50000), pictures: picture ? [picture] : [], attributes: [] };
}
