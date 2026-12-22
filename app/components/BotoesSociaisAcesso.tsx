'use client';

import Image from 'next/image';

export default function BotoesSociaisAcesso({
  modo, authLoading, handleAppleLogin, handleGoogleLogin, compacto = false,
}: {
  modo: 'login' | 'cadastro';
  authLoading: boolean;
  handleAppleLogin: () => void;
  handleGoogleLogin: () => void;
  compacto?: boolean;
}) {
  const acao = modo === 'cadastro' ? 'Cadastrar com' : 'Entrar com';

  return (
    <div className="avanta-cadastro-social" data-avanta-auth-social={compacto ? '' : undefined}>
      <button type="button" data-provedor="apple" aria-label={`${acao} Apple`} onClick={handleAppleLogin} disabled={authLoading}>
        <span className="avanta-cadastro-social__face">
          <Image src="/images/apple-logo-white.svg" alt="" width={16} height={16} />
          {compacto ? `${acao} Apple` : 'Apple'}
        </span>
      </button>
      <button type="button" data-provedor="google" aria-label={`${acao} Google`} onClick={handleGoogleLogin} disabled={authLoading}>
        <span className="avanta-cadastro-social__face">
          <Image src="/images/google-logo.svg" alt="" width={16} height={16} />
          {compacto ? `${acao} Google` : 'Google'}
        </span>
      </button>
    </div>
  );
}
