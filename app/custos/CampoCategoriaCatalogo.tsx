'use client';

import { useId, useRef, useState, type FormEvent } from 'react';
import AvisoFormulario from '@/app/components/AvisoFormulario';
import BotaoAcaoCompacto from '@/app/components/BotaoAcaoCompacto';
import { nomesCategoriasCatalogo, type SubcategoriaCatalogo } from '@/app/lib/categorias-catalogo';
import { normalizarTexto } from '@/app/lib/formatters';
import { Icon } from '@/app/projetos/components/Icon';
import { Modal } from '@/app/projetos/components/Modal';
import { salvarCategoriaCatalogo, salvarSubcategoriaCatalogo } from './repository';
import styles from './custos.module.css';

type Props = {
  empresaId: string;
  categorias: string[];
  subcategorias: SubcategoriaCatalogo[];
  valor: string;
  subcategoriasIds: string[];
  disabled: boolean;
  onChange: (nome: string) => void;
  onChangeSubcategorias: (ids: string[]) => void;
  onCriar: (nome: string) => void;
  onCriarSubcategoria: (subcategoria: SubcategoriaCatalogo) => void;
  onAtualizar: () => void;
};

type TipoCadastro = 'categoria' | 'subcategoria';

export default function CampoCategoriaCatalogo({
  empresaId, categorias, subcategorias, valor, subcategoriasIds, disabled,
  onChange, onChangeSubcategorias, onCriar, onCriarSubcategoria, onAtualizar,
}: Props) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const enviando = useRef(false);
  const [cadastro, setCadastro] = useState<TipoCadastro | null>(null);
  const [nome, setNome] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const opcoes = nomesCategoriasCatalogo([valor, ...categorias]);
  const categoriaChave = normalizarTexto(valor);
  const opcoesSubcategorias = subcategorias.filter(subcategoria => subcategoria.categoriaChave === categoriaChave)
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  const titulo = cadastro === 'subcategoria' ? 'Nova subcategoria' : 'Nova categoria';
  const entidade = cadastro ?? 'categoria';

  const abrir = (tipo: TipoCadastro) => {
    onAtualizar();
    setNome('');
    setErro('');
    setCadastro(tipo);
  };
  const fechar = () => {
    if (!enviando.current) setCadastro(null);
  };
  const salvar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (enviando.current || disabled || !cadastro) return;
    const nomeLimpo = nome.trim().replace(/\s+/g, ' ');
    const nomes = cadastro === 'subcategoria' ? opcoesSubcategorias.map(opcao => opcao.nome) : opcoes;
    if (!nomeLimpo || nomes.some(opcao => normalizarTexto(opcao) === normalizarTexto(nomeLimpo))) {
      setErro(!nomeLimpo ? 'Informe o nome da ' + entidade + '.' :
        'Já existe uma ' + entidade + ' com esse nome. Selecione-a na lista.');
      input.current?.focus();
      return;
    }
    enviando.current = true;
    setSalvando(true);
    setErro('');
    try {
      if (cadastro === 'subcategoria') {
        const subcategoria = await salvarSubcategoriaCatalogo(empresaId, valor, nomeLimpo);
        onCriarSubcategoria(subcategoria);
        onChangeSubcategorias([...subcategoriasIds, subcategoria.id]);
      } else {
        const categoria = await salvarCategoriaCatalogo(empresaId, nomeLimpo);
        onCriar(categoria);
        onChange(categoria);
      }
      setCadastro(null);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível concluir o cadastro.');
      onAtualizar();
    } finally {
      enviando.current = false;
      setSalvando(false);
    }
  };

  return <div className={styles.classificacaoCatalogo}>
    <div className={styles.field}>
      <label htmlFor={id}>Categoria</label>
      <div className={styles.categoriaControle}>
        <select id={id} value={valor.trim()} disabled={disabled || Boolean(cadastro)} onChange={(event) => onChange(event.target.value)}>
          <option value="">Sem categoria</option>
          {opcoes.map((nomeCategoria) => <option key={nomeCategoria} value={nomeCategoria}>{nomeCategoria}</option>)}
        </select>
        <BotaoAcaoCompacto somenteIcone aria-label="Nova categoria" aria-haspopup="dialog" disabled={disabled} onClick={() => abrir('categoria')}>
          <Icon name="plus" size={18} />
        </BotaoAcaoCompacto>
      </div>
    </div>
    <div className={styles.field}>
      <span id={id + '-subcategorias'}>Subcategorias</span>
      <div className={styles.categoriaControle}>
        <div className={styles.subcategoriasOpcoes} role="group" aria-labelledby={id + '-subcategorias'}>
          {!opcoesSubcategorias.length && <span>{categoriaChave ? 'Nenhuma subcategoria' : 'Selecione uma categoria'}</span>}
          {opcoesSubcategorias.map(subcategoria => {
            const marcada = subcategoriasIds.includes(subcategoria.id);
            return <label key={subcategoria.id}>
              <input type="checkbox" checked={marcada} disabled={disabled || Boolean(cadastro)} onChange={() => {
                onChangeSubcategorias(marcada ? subcategoriasIds.filter(item => item !== subcategoria.id) : [...subcategoriasIds, subcategoria.id]);
              }} />
              {subcategoria.nome}
            </label>;
          })}
        </div>
        <BotaoAcaoCompacto somenteIcone aria-label="Nova subcategoria" aria-haspopup="dialog"
          disabled={disabled || !categoriaChave} onClick={() => abrir('subcategoria')}>
          <Icon name="plus" size={18} />
        </BotaoAcaoCompacto>
      </div>
    </div>
    <Modal open={Boolean(cadastro)} compact headerTone="accent" title={titulo}
      description={cadastro === 'subcategoria' ? valor : undefined} onClose={fechar}>
      <form className={styles.categoriaFormulario} onSubmit={salvar} aria-busy={salvando} noValidate>
        <label className={styles.field} htmlFor={id + '-nome'}>Nome da {entidade}
          <input ref={input} id={id + '-nome'} required maxLength={100} disabled={salvando} value={nome}
            aria-invalid={Boolean(erro)} aria-describedby={erro ? id + '-erro' : undefined}
            onChange={(event) => { setNome(event.target.value); setErro(''); }} />
        </label>
        {erro && <AvisoFormulario titulo={cadastro === 'subcategoria' ? 'Subcategoria não cadastrada' : 'Categoria não cadastrada'} mensagem={erro} idMensagem={id + '-erro'} />}
        <div className={styles.formActions}>
          <BotaoAcaoCompacto disabled={salvando} onClick={fechar}>Cancelar</BotaoAcaoCompacto>
          <BotaoAcaoCompacto type="submit" variante="primario" disabled={salvando}>{salvando ? 'Salvando…' : 'Salvar ' + entidade}</BotaoAcaoCompacto>
        </div>
      </form>
    </Modal>
  </div>;
}
