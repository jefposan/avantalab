# Preferências

## Contrato recomendado

```ts
type AvantaPreferencias = {
  tema: 'claro' | 'escuro' | 'sistema';
  corPrimaria: string;
  valoresOcultos: boolean;
  densidade: 'confortavel' | 'compacta';
  ordemCards: string[];
  cardsOcultos: string[];
  filtrosPersistentes: boolean;
  versao: number;
};
```

## Aparência compartilhada do perfil

- Use a chavinha **Modo escuro** com rótulos OFF e ON em todos os módulos
  compatíveis. O estado pertence ao perfil e usa a configuração compartilhada
  `configuracoes.dark_mode`, sem opções de tema automáticas ou independentes.
- Reutilize `ChaveModoEscuro`, `SeletorCorPerfil` e os estilos de
  `public/avanta-aparencia.css`. Superfícies HTML incorporadas devem usar o
  mesmo estilo e a semântica `role="switch"` com `aria-checked`.
- Ao salvar, atualize as telas abertas do mesmo perfil. Ao abrir uma tela,
  consulte a preferência do perfil. A cor personalizada de um quadro do CRM
  pertence ao próprio quadro. Restaurar padrão volta a seguir a cor da Gestão.

## Regras

- Separar preferência pessoal, configuração da empresa e configuração do módulo.
- Uma única camada deve ler, validar, migrar e persistir preferências.
- Toda chave persistida possui namespace e versão; não criar nomes genéricos no
  `localStorage`.
- Preferência ausente ou inválida cai em padrão seguro e documentado.
- Mudança de esquema inclui migração e compatibilidade com dados anteriores.
- Preferência visual não pode contornar permissão, assinatura ou validação do
  servidor.
- Ordem e visibilidade de cards usam identificadores estáveis, não títulos.
- Tema e cor são recebidos pelo módulo; módulo plugado não cria tema paralelo.
- A ativação de ações por voz é configuração funcional do módulo, da empresa ou
  permissão individual, conforme o produto. Ela é validada no servidor; ao
  desativar, acionador, ajuda e espaço reservado desaparecem sem remover dados.
- Pendências de voz usam namespace versionado e isolado por sistema e empresa.
  Trocar o namespace exige migração compatível.

## Persistência

- Local: somente conveniência não sensível e específica do dispositivo.
- Servidor: preferências que acompanham o usuário ou afetam múltiplos dispositivos.
- Empresa: somente usuários autorizados alteram; demais usuários apenas consomem.
