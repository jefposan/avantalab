'use client';

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { formatarCnpjParaExibicao, sanitizarCnpj, validarCnpj } from '../../lib/consultas/validators/cnpj';
import { normalizarEmail, validarEmail } from '@/app/lib/email';
import { Modal } from '@/app/projetos/components/Modal';
import AvisoFormulario from './AvisoFormulario';
import BotaoAcaoCompacto from './BotaoAcaoCompacto';
import styles from './ModalCadastroFornecedor.module.css';

export type DadosCadastroFornecedor = { name: string; document: string; contactName: string; email: string; phone: string };
type ResultadoCadastro = { ok: boolean; message?: string };
type Props = {
  aberto: boolean;
  fornecedores?: { document: string }[];
  onFechar: () => void;
  onOcupado?: (ocupado: boolean) => void;
  onSalvar: (fornecedor: DadosCadastroFornecedor) => Promise<ResultadoCadastro>;
};

const vazio: DadosCadastroFornecedor = { name: '', document: '', contactName: '', email: '', phone: '' };

export function formatarTelefoneFornecedor(valor: string) {
  const digitos = valor.replace(/\D/g, '').slice(0, 11);
  const mascara = digitos.length <= 10 ? /(\d{4})(\d)/ : /(\d{5})(\d)/;
  return digitos.replace(/^(\d{2})(\d)/, '($1) $2').replace(mascara, '$1-$2');
}

export default function ModalCadastroFornecedor({ aberto, fornecedores = [], onFechar, onOcupado, onSalvar }: Props) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const travado = useRef(false);
  const [form, setForm] = useState(vazio);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [campoErro, setCampoErro] = useState<keyof DadosCadastroFornecedor>();

  useEffect(() => {
    if (!aberto) return;
    setForm(vazio);
    setErro('');
    setCampoErro(undefined);
    const frame = requestAnimationFrame(() => formRef.current?.querySelector<HTMLInputElement>('input[name="name"]')?.focus());
    return () => cancelAnimationFrame(frame);
  }, [aberto]);

  const alterar = (campo: keyof DadosCadastroFornecedor, valor: string) => {
    setForm(atual => ({ ...atual, [campo]: valor }));
    setErro('');
    setCampoErro(undefined);
  };
  const avisarCampo = (campo: keyof DadosCadastroFornecedor, mensagem: string) => {
    setErro(mensagem);
    setCampoErro(campo);
    formRef.current?.querySelector<HTMLInputElement>('input[name="' + campo + '"]')?.focus();
  };

  const salvar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (travado.current) return;
    const documento = sanitizarCnpj(form.document);
    if (form.name.trim().length < 2) return avisarCampo('name', 'Informe a razão social ou o nome do fornecedor.');
    if (documento && !validarCnpj(documento).valido) return avisarCampo('document', 'Informe um CNPJ válido ou deixe o campo em branco.');
    if (documento && fornecedores.some(fornecedor => sanitizarCnpj(fornecedor.document) === documento)) {
      return avisarCampo('document', 'Já existe um fornecedor cadastrado com este CNPJ.');
    }
    if (form.email && !validarEmail(form.email)) return avisarCampo('email', 'Informe um e-mail válido ou deixe o campo em branco.');
    if (form.phone && ![10, 11].includes(form.phone.replace(/\D/g, '').length)) {
      return avisarCampo('phone', 'Informe um telefone com DDD válido ou deixe o campo em branco.');
    }

    travado.current = true;
    setSalvando(true);
    setErro('');
    setCampoErro(undefined);
    onOcupado?.(true);
    let resultado: ResultadoCadastro;
    try {
      resultado = await onSalvar({ ...form, name: form.name.trim(), document: formatarCnpjParaExibicao(documento), contactName: form.contactName.trim(), email: form.email.trim() });
    } catch (falha) {
      resultado = { ok: false, message: falha instanceof Error ? falha.message : undefined };
    } finally {
      travado.current = false;
      setSalvando(false);
      onOcupado?.(false);
    }
    if (resultado.ok) onFechar();
    else {
      setErro(resultado.message || 'Não foi possível cadastrar o fornecedor. Tente novamente.');
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[role="alert"]')?.focus());
    }
  };

  const campo = (chave: keyof DadosCadastroFornecedor) => ({
    id: id + '-' + chave, name: chave, value: form[chave], disabled: salvando,
    'aria-invalid': campoErro === chave, 'aria-describedby': campoErro === chave ? id + '-erro' : undefined,
  });

  return <Modal open={aberto} compact headerTone="accent" title="Novo fornecedor" onClose={() => {
    if (!travado.current) onFechar();
  }}>
    <form ref={formRef} className={styles.formulario} onSubmit={salvar} noValidate aria-busy={salvando}>
      <div className={styles.campos}>
        <label className={styles.nome} htmlFor={id + '-name'}>Razão social ou nome *
          <input {...campo('name')} required maxLength={180} onChange={event => alterar('name', event.target.value)} />
        </label>
        <label htmlFor={id + '-document'}>CNPJ
          <input {...campo('document')} inputMode="text" autoCapitalize="characters" maxLength={18}
            onChange={event => alterar('document', formatarCnpjParaExibicao(event.target.value))} />
        </label>
        <label htmlFor={id + '-contactName'}>Contato principal
          <input {...campo('contactName')} maxLength={120} onChange={event => alterar('contactName', event.target.value)} />
        </label>
        <label htmlFor={id + '-phone'}>Telefone
          <input {...campo('phone')} inputMode="tel" onChange={event => alterar('phone', formatarTelefoneFornecedor(event.target.value))} />
        </label>
        <label htmlFor={id + '-email'}>E-mail
          <input {...campo('email')} type="email" maxLength={254} onChange={event => alterar('email', normalizarEmail(event.target.value))} />
        </label>
      </div>
      {erro && <AvisoFormulario titulo="Fornecedor não cadastrado" mensagem={erro} idMensagem={id + '-erro'} />}
      <div className={styles.acoes}>
        <BotaoAcaoCompacto onClick={onFechar} disabled={salvando}>Cancelar</BotaoAcaoCompacto>
        <BotaoAcaoCompacto type="submit" variante="primario" disabled={salvando}>{salvando ? 'Salvando…' : 'Cadastrar fornecedor'}</BotaoAcaoCompacto>
      </div>
    </form>
  </Modal>;
}
