const CODES = new Set(['HTTP_STATUS','ETIMEDOUT','ECONNRESET','ECONNREFUSED','ENOTFOUND','EAI_AGAIN','EHOSTUNREACH','CERT_HAS_EXPIRED','CERT_NOT_YET_VALID','UNABLE_TO_VERIFY_LEAF_SIGNATURE','UNABLE_TO_GET_ISSUER_CERT_LOCALLY','DEPTH_ZERO_SELF_SIGNED_CERT','SELF_SIGNED_CERT_IN_CHAIN','ERR_TLS_CERT_ALTNAME_INVALID',
  'CLIENT_IDENTITY_UNAVAILABLE','CLIENT_IDENTITY_PREPARATION','EPROTO','ENETUNREACH',
  'ERR_SSL_SSLV3_ALERT_BAD_CERTIFICATE','ERR_SSL_TLSV1_ALERT_UNKNOWN_CA','ERR_SSL_TLSV13_ALERT_CERTIFICATE_REQUIRED',
  'ERR_SSL_TLSV1_ALERT_ACCESS_DENIED','ERR_SSL_TLSV1_ALERT_CERTIFICATE_EXPIRED','ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR','ERR_SSL_UNSAFE_LEGACY_RENEGOTIATION_DISABLED']);
const PHASES = new Set(['dns', 'tcp', 'tls', 'http', 'response']);

export function observeNfeHttpsRequest(request) {
  let phase = 'dns';
  request.on('socket', (socket) => {
    socket.once('lookup', (error) => { if (!error) phase = 'tcp'; });
    socket.once('connect', () => { phase = 'tls'; });
    socket.once('secureConnect', () => { phase = 'http'; });
  });
  request.once('response', () => { phase = 'response'; });
  return (cause) => Object.assign(new Error('A comunicação HTTPS fiscal foi interrompida.'), {
    code: cause?.code,
    httpStatus: cause?.httpStatus,
    transportPhase: cause?.httpStatus ? 'response' : phase,
  });
}

export function monitorNfeHttpsRequest(request, { timeoutMs, resolve, reject }) {
  const diagnosticError = observeNfeHttpsRequest(request);
  let settled = false;
  const settle = (callback, value) => {
    if (settled) return;
    settled = true;
    clearTimeout(deadline);
    callback(value);
  };
  const fail = (cause) => settle(reject, diagnosticError(cause));
  const deadline = setTimeout(() => {
    const error = Object.assign(new Error('O prazo para a comunicação fiscal terminou.'), { code: 'ETIMEDOUT' });
    fail(error);
    request.destroy(error);
  }, timeoutMs);
  request.on('error', fail);
  return { succeed: (response) => settle(resolve, response), fail };
}

/** Somente códigos de HTTP/Node; nunca mensagem, XML, URL privada ou credencial. */
export function nfeTransportDiagnostic(cause) {
  const code = CODES.has(cause?.code) ? cause.code : 'CONNECTION_FAILED';
  const httpStatus = Number.isInteger(cause?.httpStatus) && cause.httpStatus >= 100 && cause.httpStatus <= 599 ? cause.httpStatus : 0;
  return {transportErrorCode:code,httpStatus,...(PHASES.has(cause?.transportPhase) ? {transportPhase:cause.transportPhase} : {})};
}
