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

function credentials(values) {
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
  if (!['anuncios', 'avantaprecos'].includes(target)) throw new Error('Destino de transferência inválido.');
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
    const ciphertext = Buffer.concat([cipher.update(JSON.stringify(credentials(values)), 'utf8'), cipher.final()]);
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
      return credentials(JSON.parse(plaintext.toString('utf8')));
    } finally {
      plaintext.fill(0);
    }
  } finally {
    key.fill(0);
  }
}
