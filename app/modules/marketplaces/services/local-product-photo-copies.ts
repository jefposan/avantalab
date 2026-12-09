import 'server-only';
import { createHash } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { MarketplaceError } from './management-access';
import { productPhotoInput, publicProductPhoto } from './product-photo-source';

const bucket = 'marketplace-product-photos';
const digest = (value: string | Buffer) => createHash('sha256').update(value).digest('hex');

export async function uploadLocalProductPhoto(db: SupabaseClient, company: string, requestKey: string, input: { mime?: unknown; base64?: unknown }) {
  let photo;
  try {
    photo = await productPhotoInput(input);
  } catch (error) {
    throw new MarketplaceError(400, 'invalid_photo', error instanceof Error ? error.message : 'Escolha uma foto válida.');
  }
  const storage = db.storage.from(bucket);
  const path = `${company}/${requestKey}/${digest(photo.bytes)}`;
  await storePhoto(storage, path, photo);
  return { url: storage.getPublicUrl(path).data.publicUrl };
}

async function storePhoto(storage: ReturnType<SupabaseClient['storage']['from']>, path: string, photo: { bytes: Buffer; mime: string }) {
  const result = await storage.upload(path, photo.bytes, { contentType: photo.mime, cacheControl: '31536000', upsert: false });
  if (result.error && !(await storage.exists(path)).data) {
    throw new MarketplaceError(503, 'photo_storage', 'Não foi possível armazenar a foto. Tente novamente.');
  }
}

export async function persistLocalProductPhotos(db: SupabaseClient, company: string, requestKey: string, urls: string[]) {
  const storage = db.storage.from(bucket);
  const prefix = storage.getPublicUrl(`${company}/`).data.publicUrl;
  const deadline = AbortSignal.timeout(42_000);
  const saved: string[] = [];
  const failed: number[] = [];

  for (let offset = 0; offset < urls.length; offset += 4) {
    const batch = urls.slice(offset, offset + 4);
    const copies = await Promise.allSettled(batch.map(async url => {
      if (url.startsWith(prefix) && /^[a-f0-9-]{36}\/[a-f0-9]{64}$/.test(url.slice(prefix.length))) {
        if (!(await storage.exists(`${company}/${url.slice(prefix.length)}`)).data) throw Error('Foto armazenada indisponível.');
        return url;
      }
      const path = `${company}/${requestKey}/${digest(url)}`;
      if (!(await storage.exists(path)).data) {
        const photo = await publicProductPhoto(url, AbortSignal.any([deadline, AbortSignal.timeout(11_000)]));
        await storePhoto(storage, path, photo);
      }
      return storage.getPublicUrl(path).data.publicUrl;
    }));
    copies.forEach((copy, index) => {
      if (copy.status === 'fulfilled') saved.push(copy.value);
      else failed.push(offset + index + 1);
    });
  }

  if (failed.length) {
    throw new MarketplaceError(422, 'photo_copy_failed',
      `Não foi possível copiar ${failed.length === 1 ? 'a foto' : 'as fotos'} ${failed.join(', ')} de Descrição e fotos. A ficha permanece aberta. Substitua os links indicados ou tente novamente.`);
  }
  return saved;
}
