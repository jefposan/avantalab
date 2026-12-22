import { copyFile, mkdir } from 'node:fs/promises';
import { pwaAssets } from './management-routing.mjs';

const origem = new URL('../../public/ofertas/', import.meta.url);
const destino = new URL('./public/ofertas/', import.meta.url);
const ativos = pwaAssets;

await mkdir(destino, { recursive: true });
await Promise.all(ativos.map(nome => copyFile(new URL(nome, origem), new URL(nome, destino))));

const logos = new URL('./public/images/marketplaces/', import.meta.url);
await mkdir(logos, { recursive: true });
await copyFile(
  new URL('../../public/images/marketplaces/mercado-livre.png', import.meta.url),
  new URL('mercado-livre.png', logos),
);

const provedores = ['apple-logo-white.svg', 'google-logo.svg'];
await Promise.all(provedores.map(nome => copyFile(
  new URL('../../public/images/' + nome, import.meta.url),
  new URL('./public/images/' + nome, import.meta.url),
)));
