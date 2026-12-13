import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createClient } from '@supabase/supabase-js';
import { connectionEnvironmentOption, openConnectionCredentials, sealConnectionCredentials } from './connection-credentials.mjs';


const bucket = 'marketplace-credential-transfer';
const projects = new Map([
  ['anuncios', 'prj_KqnLQ89YN1xLvQUxce38egTKwlNk'],
  ['avantaprecos', 'prj_jMbhQZ4EBNPHw6ijXhEDISIn1qFW'],
  ['ponto', 'prj_xM0KqQC9mlGTN7phBK3MhbNWZw8Q'],
]);

async function run() {
  const [mode, importId, keyFile, vercelCli, importTarget] = process.argv.slice(2);
  const config = process.env.MARKETPLACE_TRANSFER_REQUEST;
  if (mode === 'export' && (!config || process.env.VERCEL_ENV !== 'production')) return;
  if (mode !== 'export' && (mode !== 'import' || !keyFile)) {
    throw new Error('Use import com identificador, chave privada e CLI da Vercel.');
  }
  const request = mode === 'export' ? JSON.parse(config) : null;
  const target = request?.target ?? importTarget ?? 'anuncios';
  const project = projects.get(target);
  if (!project) throw new Error('Transferência com destino inválido.');
  const transferId = request?.id ?? importId;
  if (!/^[a-f0-9]{32}$/.test(transferId ?? '')) throw new Error('Transferência com identificador inválido.');
  if (request && (!Number.isFinite(request.expiresAt) || request.expiresAt <= Date.now())) return;
  if (target === 'ponto' && request && request.expiresAt > Date.now() + 30 * 60_000) throw new Error('Transferência do Ponto exige prazo de até trinta minutos.');
  const key = request?.publicKey ?? await readFile(keyFile, 'utf8');
  const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const object = `${transferId}.json`;

  if (mode === 'export') {
    const envelope = sealConnectionCredentials(process.env, key, transferId, target);
    const existing = await client.storage.getBucket(bucket);
    if (existing.error && String(existing.error.statusCode) !== '404') {
      throw new Error('Não foi possível conferir o armazenamento privado.');
    }
    if (existing.error) {
      const { error } = await client.storage.createBucket(bucket, { public: false });
      if (error) throw new Error('Não foi possível criar o armazenamento privado.');
    } else if (existing.data?.public !== false) {
      throw new Error('Transferência recusada: armazenamento sem proteção privada.');
    }
    const { error } = await client.storage.from(bucket).upload(object, JSON.stringify(envelope), {
      contentType: 'application/json', upsert: false,
    });
    if (error) throw new Error('Não foi possível guardar o envelope criptografado.');
    console.log('Envelope de conexões guardado no armazenamento privado.');
    return;
  }

  if (!vercelCli) throw new Error('Indique o arquivo executável da CLI Vercel.');
  const result = await client.storage.getBucket(bucket);
  if (result.error || result.data?.public !== false) {
    throw new Error('Armazenamento privado indisponível.');
  }
  const { data, error } = await client.storage.from(bucket).download(object);
  if (error || !data || data.size > 16_384) throw new Error('Envelope de transferência indisponível.');
  const values = openConnectionCredentials(JSON.parse(await data.text()), key, transferId, target);
  for (const [name, value] of Object.entries(values)) {
    const added = spawnSync(process.execPath, [
      vercelCli, 'env', 'add', name, '--project', project, '--environment', 'production',
      '--scope', 'jeff-projetos', connectionEnvironmentOption(name), '--yes',
    ], { input: value, stdio: ['pipe', 'ignore', 'ignore'], timeout: 30_000 });
    if (added.status !== 0) throw new Error(`Não foi possível configurar ${name} no projeto de destino.`);
    console.log(`Configuração adicionada: ${name}.`);
  }

  const removed = await client.storage.from(bucket).remove([object]);
  if (removed.error) throw new Error('Variáveis instaladas. O envelope criptografado ainda precisa ser removido.');
  console.log('Envelope removido depois da instalação.');
}

run().catch(error => {
  const message = error instanceof Error && /^(Use |Indique |Armazenamento |Envelope |Credencial |Configuração |Chave |Transferência |Não foi |Variáveis )/.test(error.message)
    ? error.message : 'A transferência não pôde ser concluída.';
  console.error(message);
  process.exitCode = 1;
});
