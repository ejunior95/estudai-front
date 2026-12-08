<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## EstudAI: front-end

Esta é a interface do EstudAI. A visão do produto, o contrato da API e as convenções do workspace estão em `../AGENTS.md`, fora deste repositório.

### Estrutura

- **`app/layout.tsx`.** Define `lang="pt-BR"`, as fontes (Geist no texto e Poppins 600–800 em `font-display`), a metadata, o header com o logo e o rodapé.
- **`app/page.tsx`.** Apresentação e `UploadForm`.
- **`app/simulado/page.tsx`.** Renderiza o `QuizView`.
- **`components/upload/upload-form.tsx`.** Formulário de envio:
  - escolha do arquivo por clique ou arrastando;
  - validação, número de questões e dificuldade;
  - carregamento com cronômetro e botão cancelar.
- **`components/quiz/`.**
  - `quiz-view.tsx` lê o simulado salvo, mostra os estados de carregamento e vazio e aplica o modo prova.
  - `question-card.tsx` e `quiz-result.tsx` mostram uma questão e o resultado.
- **`components/brand/logo.tsx`.** O logo.
- **`components/ui/button.ts`.** `buttonClass(variant)`, para `<button>` e `<Link>`.
- **`lib/`.**
  - `api.ts`: `generateQuiz()` e `ApiError`.
  - `quiz-storage.ts`: `saveQuiz()` e `useStoredQuiz()`.
  - `upload-rules.ts`: formatos, limites e opções.
  - `format.ts`: tamanho de arquivo e plural.
- **`types/quiz.ts`.** Espelho do `QuizResponse` do back. Mude os dois juntos.

### Regras do projeto

- **Cache Components.**
  - Rotas já visitadas ficam num `<Activity>` oculto: mantêm o estado, e o DOM delas continua na página.
  - Por isso o `UploadForm` se limpa antes do `router.push('/simulado')`.
  - Em testes de navegador, selecione só elementos visíveis.
- **Estado.**
  - O simulado atual fica no `sessionStorage`, na chave `estudai:simulado-atual`, e é lido por `useStoredQuiz()` (com `useSyncExternalStore`).
  - O hook retorna `undefined` no servidor e durante a hidratação, e `null` quando não há simulado.
  - Não leia o `sessionStorage` no render nem copie o valor para o estado dentro de um effect.
- **API.**
  - A URL vem de `NEXT_PUBLIC_API_URL`. O padrão é `http://localhost:3001/api`, e valor vazio conta como não definido.
  - Essa variável vai para o bundle do navegador: nunca ponha segredo em variável `NEXT_PUBLIC_`.
  - Falhas viram `ApiError`, com mensagem em pt-BR pronta para a tela. A API já manda `message` em pt-BR.
- **Hidratação.**
  - O `suppressHydrationWarning` em `<html>` e `<body>` é proposital. Extensões do navegador mudam os atributos desses elementos antes da hidratação; o ColorZilla, por exemplo, injeta `cz-shortcut-listen`.
  - Ele vale só para os atributos desses dois elementos. Não use em outros lugares para esconder bugs.
- **Visual.**
  - Use os tokens do `@theme` em `app/globals.css`: `ink`, `primary`, `primary-strong`, `primary-soft`, `accent`, `energy` e `surface`.
  - Emerald e rose servem só para acerto e erro.
  - Prefira as classes canônicas do Tailwind (`w-25`, não `w-[100px]`).
- **Logo.**
  - Use `<Logo/>`. O robô é `public/brand/estudai-robo.svg`, e o favicon é `app/icon.svg`.
  - Não use o PNG original: ele tem fundo preto.
- **`next/image`.** `priority` está depreciado no Next 16: use `loading="eager"` ou `preload`. SVG é servido sem otimização.
- **Hooks.** O `eslint-plugin-react-hooks` 7 traz as regras do React Compiler:
  - não leia refs na limpeza de um effect;
  - não chame `setState` direto no corpo de um effect.
- **Acessibilidade.**
  - O input de arquivo e os radios ficam `sr-only` dentro de um `<label>`, com foco visível via `has-focus-visible:`.
  - Erros usam `role="alert"`, e o carregamento usa `role="status"`.
  - Cada questão é um `fieldset` com `legend`.
- **Idioma.** Textos da interface em pt-BR, código em inglês.

### Verificação

- Rode:

  ```bash
  npm run lint
  npx tsc --noEmit
  npm run build
  ```

  Os tipos de rota, como `LayoutProps` e `PageProps`, são gerados por `next dev`, `next build` ou `next typegen`.
- Em mudanças de tela, suba o back e o front e teste no navegador: envio, carregamento, simulado, resultado e recarregar `/simulado`.
