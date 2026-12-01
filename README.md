# Versículos em Emojis

Aplicação web infantil para memorizar versículos bíblicos com emojis. O adulto cadastra um
versículo, divide o texto em trechos e associa um emoji, uma cor e um rótulo opcional a cada
trecho. A criança aprende escondendo/revelando trechos e revisa em dois jogos: **Organização**
e **Quiz**.

Interface 100% em português do Brasil, sem backend e sem login. Todos os dados ficam no
`localStorage` do navegador.

## Requisitos

- Node.js 18 ou superior
- npm

## Como executar

```bash
npm install
npm run dev
```

Abra o endereço exibido pelo Vite (por padrão `http://localhost:5173`).

### Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento com HMR |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Pré-visualiza o build de produção |
| `npm test` | Executa os testes unitários (Vitest) |
| `npm run emoji:pt` | Regenera o mapa de busca de emojis em português |

## Funcionalidades

- **Início** — card de boas-vindas com o mascote e atalhos para cadastrar ou escolher um jogo.
- **Cadastrar / Editar** — referência em cascata (livro → capítulo → versículo) via API pública
  [bolls.life](https://bolls.life), com **7 versões da Bíblia** (ARA, NAA, NTLH, VFL, NVT, ARC,
  ACF), seleção contígua de palavras, emoji (catálogo completo, com busca em português e inglês),
  cor e rótulo opcional por trecho.
  Exige pelo menos 3 trechos e bloqueia duplicatas da **mesma referência na mesma versão**. O lápis
  da galeria abre o mesmo formulário em modo de edição, preservando o progresso.
- **Versículos** — galeria com modos Aprendizado/Revisão, filtros por status, contadores,
  pill da versão, edição, exclusão com confirmação e faixa de até 3 emojis por card. O toggle
  fica ao lado do título no desktop e em linha própria no mobile.
- **Aprendizagem** — esconde/revela trechos com explosão de emojis e som; marca o versículo como
  aprendido ao esconder todos os trechos pela primeira vez. Inclui **modo tela cheia** para a aula,
  com texto e emojis ampliados e 3 níveis de tamanho (A−/A+).
- **Organização** — ordenação por clique ou arrastar-e-soltar (mouse, toque e teclado), com
  cards verticais de emoji grande e feedback de acerto/erro e modal de conclusão.
- **Quiz** — identifica o versículo pela sequência de emojis. Opções sempre embaralhadas
  (3 ou 4 alternativas, conforme o total cadastrado) e distratores de referências distintas.
  Erros não marcam como revisado.
- **Configurações** — exportar/importar JSON, apagar todos os dados (preservando as preferências),
  ligar/desligar sons e escolher a versão padrão da Bíblia.

## Persistência e backup

- Chave única no `localStorage`: `vee:data:v1`.
- O arquivo exportado contém `settings` e `verses`; a importação atua **somente** sobre os
  versículos. As preferências locais (som e versão padrão) nunca são alteradas.
- Sem versículos locais, a importação é aplicada direto. Com versículos locais, o app pergunta se
  deve **Substituir tudo** ou **Mesclar** (a mesma referência **na mesma versão** é substituída
  pela do arquivo; versões diferentes coexistem).
- Arquivo vazio ou sem nenhum versículo válido é recusado com um modal e nada é alterado.

## Stack

- React 18.3.1 + Vite 6
- React Router 7
- Tailwind CSS 4 (tokens em `@theme`)
- emoji-mart (seleção) + imagens Apple via CDN (renderização, com fallback nativo)
- emojibase-data (MIT) como fonte do mapa de busca em português, carregado sob demanda
- dnd-kit (arrastar-e-soltar)
- canvas-confetti (explosão de emojis)
- Vitest (testes unitários)

> O React foi fixado em 18.3.1 por compatibilidade de peer dependency com o emoji-mart. O
> restante da stack segue o `SPEC.md`.
>
> A busca em português usa um recorte de `emojibase-data@18` (licença MIT) em
> `src/data/emojiPt.json`, carregado só quando o picker abre. Para regenerar após atualizar o
> emoji-mart, rode `npm run emoji:pt`.

## Estrutura

```
src/
├─ components/   # layout, ui, emoji, cadastro, learn, review, gallery, settings
├─ config/       # tema, API e constantes
├─ context/      # AppDataContext (estado global) e ToastContext
├─ data/         # lista estática dos 66 livros
├─ hooks/        # som, confete, click outside etc.
├─ lib/          # tokenização, trechos, quiz, embaralhamento, schema
├─ pages/        # uma página por rota
├─ services/     # storage, API bíblica, backup e som
└─ routes.jsx    # mapa de rotas
```

## Acessibilidade e responsividade

- Header presente em todas as rotas, com item ativo apenas em Início/Cadastrar/Versículos.
- Modais com `role="dialog"`, foco preso, fechamento por Esc e retorno de foco.
- Botões com rótulos acessíveis, toasts com `aria-live` e suporte a teclado no drag-and-drop.
- Layout adaptado para celular (1 coluna), tablet (2 colunas) e desktop (3 colunas).
- Animações e confete respeitam `prefers-reduced-motion`.

## API bíblica

Os textos vêm da API pública `bolls.life`, com 7 versões selecionáveis (padrão **ARA**). As
requisições têm timeout, uma tentativa extra e cache em memória por capítulo **e versão**. Nenhum
HTML da API é renderizado como HTML.

## Documentação

A especificação completa (regras de negócio, decisões e critérios de aceitação) está em
[`SPEC.md`](./SPEC.md).
# versiculos-em-emojis
