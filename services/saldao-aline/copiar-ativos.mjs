import { copyFile, mkdir } from 'node:fs/promises';

const origem = new URL('../../public/ofertas/', import.meta.url);
const destino = new URL('./public/ofertas/', import.meta.url);
const ativos = ['aline-192.png', 'aline-512.png', 'aline-logo.png', 'ofertas-saldao-aline-compartilhar-v1.jpg'];

await mkdir(destino, { recursive: true });
await Promise.all(ativos.map(nome => copyFile(new URL(nome, origem), new URL(nome, destino))));

const logos = new URL('./public/images/marketplaces/', import.meta.url);
await mkdir(logos, { recursive: true });
await copyFile(
  new URL('../../public/images/marketplaces/mercado-livre.png', import.meta.url),
  new URL('mercado-livre.png', logos),
);
