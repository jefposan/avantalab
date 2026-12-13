import {
  constants, createCipheriv, createDecipheriv, createPrivateKey, createPublicKey,
  privateDecrypt, publicEncrypt, randomBytes,
} from 'node:crypto';

const required = [
  'MARKETPLACE_SECRETS_KEY',
  'MERCADOLIVRE_CLIENT_ID',
  'MERCADOLIVRE_CLIENT_SECRET',
  'MERCADOLIVRE_OAUTH_REDIRECT_URI',
];
const magalu = ['MAGALU_CLIENT_ID', 'MAGALU_CLIENT_SECRET', 'MAGALU_OAUTH_REDIRECT_URI'];
const optional = [...magalu, 'MAGALU_OAUTH_ENABLED', 'MAGALU_CATALOG_OAUTH_ENABLED'];
const pontoRequired = ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY', 'REP_P_COFRE_CHAVE_BASE64'];
const pontoOptional = ['AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY', 'AWS_SESSION_TOKEN', 'AWS_REGION', 'AWS_FACIAL_EVIDENCE_BUCKET', 'NEXT_PUBLIC_AWS_COGNITO_IDENTITY_POOL_ID', 'ASAAS_API_KEY', 'ASAAS_BASE_URL', 'REP_P_ASSINATURA_MODO', 'REP_P_CERTIFICADO_A1_BASE64', 'REP_P_CERTIFICADO_A1_SENHA'];

export function connectionEnvironmentOption(name) {
 if (![...required, ...optional, ...pontoRequired, ...pontoOptional].includes(name)) throw new Error('Configuração de transferência desconhecida.');
 return name.startsWith('NEXT_PUBLIC_') ? '--no-sensitive' : '--sensitive';
}

function credentials(values, target) {
  if (target === 'ponto') {
    for (const name of pontoRequired) if (typeof values[name] !== 'string' || !values[name].trim()) throw new Error(`Credencial obrigatória ausente: ${name}`);
    if (Buffer.from(values.REP_P_COFRE_CHAVE_BASE64, 'base64').length !== 32) throw new Error('Chave do cofre com formato inválido.');
    const facial = ['AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY', 'AWS_REGION', 'AWS_FACIAL_EVIDENCE_BUCKET'];
    if (facial.some(name => values[name]) && !facial.every(name => values[name])) throw new Error('Configuração AWS facial incompleta.');
    return Object.fromEntries([...pontoRequired, ...pontoOptional].filter(name => typeof values[name] === 'string' && values[name].length).map(name => [name, values[name]]));
  }
  for (const name of required) {
    if (typeof values[name] !== 'string' || !values[name].trim()) {
      throw new Error(`Credencial obrigatória ausente: ${name}`);
    }
  }
  if (Buffer.from(values.MARKETPLACE_SECRETS_KEY, 'base64url').length !== 32) {
    throw new Error('Chave de conexões com formato inválido.');
  }
  if (magalu.some(name => values[name]) && !magalu.every(name => values[name])) {
    throw new Error('Configuração OAuth do Magalu incompleta.');
  }
  return Object.fromEntries([...required, ...optional].filter(name => values[name])
    .map(name => [name, values[name]]));
}

function envelopeScope(transferId, target) {
  if (!/^[a-f0-9]{32}$/.test(transferId)) throw new Error('Identificador de transferência inválido.');
  if (!['anuncios', 'avantaprecos', 'ponto'].includes(target)) throw new Error('Destino de transferência inválido.');
  const suffix = target === 'anuncios' ? '' : ':' + target;
  return Buffer.from(`avantalab:marketplace-credentials:v1:${transferId}${suffix}`);
}

export function sealConnectionCredentials(values, recipient, transferId, target = 'anuncios') {
  const scope = envelopeScope(transferId, target);
  const publicKey = createPublicKey(recipient);
  if (publicKey.asymmetricKeyType !== 'rsa' || publicKey.asymmetricKeyDetails.modulusLength < 3072) {
    throw new Error('Chave pública de transferência inválida.');
  }
  const key = randomBytes(32);
  try {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', key, iv);
    cipher.setAAD(scope);
    const selected = credentials(values, target);
    const payload = target === 'ponto' ? { credentials: selected, expiresAt: Date.now() + 30 * 60_000 } : selected;
    const ciphertext = Buffer.concat([cipher.update(JSON.stringify(payload), 'utf8'), cipher.final()]);
    const wrappedKey = publicEncrypt({
      key: publicKey, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256', oaepLabel: scope,
    }, key);
    return Object.fromEntries(Object.entries({ wrappedKey, iv, tag: cipher.getAuthTag(), ciphertext })
      .map(([name, value]) => [name, value.toString('base64url')]));
  } finally {
    key.fill(0);
  }
}

export function openConnectionCredentials(envelope, recipient, transferId, target = 'anuncios') {
  const scope = envelopeScope(transferId, target);
  const key = privateDecrypt({
    key: createPrivateKey(recipient), padding: constants.RSA_PKCS1_OAEP_PADDING,
    oaepHash: 'sha256', oaepLabel: scope,
  }, Buffer.from(envelope.wrappedKey, 'base64url'));
  try {
    const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(envelope.iv, 'base64url'));
    decipher.setAAD(scope);
    decipher.setAuthTag(Buffer.from(envelope.tag, 'base64url'));
    const plaintext = Buffer.concat([decipher.update(Buffer.from(envelope.ciphertext, 'base64url')), decipher.final()]);
    try {
      const payload = JSON.parse(plaintext.toString('utf8'));
      if (target === 'ponto') {
        if (!Number.isFinite(payload.expiresAt) || payload.expiresAt <= Date.now() || payload.expiresAt > Date.now() + 30 * 60_000) throw new Error('Transferência do Ponto expirada ou inválida.');
        return credentials(payload.credentials, target);
      }
      return credentials(payload, target);
    } finally {
      plaintext.fill(0);
    }
  } finally {
    key.fill(0);
  }
}
