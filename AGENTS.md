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

- **`app/layout.tsx`.** Define `lang="pt-BR"`, as fontes (Geist no texto e Poppins 600–800 em `font-display`), a metadata (com o autor, de `lib/site.ts`), o script do tema no `<head>`, o header com o logo e o `ThemeToggle`, e o `SiteFooter`.
- **`app/page.tsx`.** Apresentação e `UploadForm`, sobre o `HeroVideo`.
- **`components/home/hero-video.tsx`.** Vídeo de fundo da home, com a máscara de contraste e o botão de pausar. Os arquivos ficam em `public/bg/`, e a receita para gerá-los está no README.
- **`app/simulado/page.tsx`.** Renderiza o `QuizView`.
- **`app/privacidade/page.tsx`.** A Política de Privacidade, ligada no rodapé e abaixo do botão de gerar (veja "Privacidade").
- **`components/upload/`.** O formulário da home:
  - `upload-form.tsx`: o seletor "Arquivos | Assunto", o número de questões, a dificuldade, os erros e o envio. No sucesso, grava a origem (`saveQuizSource()`) e o simulado, limpa os campos e abre `/simulado`;
  - `file-picker.tsx`: até `MAX_FILES` (5) arquivos, de formatos diferentes, por clique ou arrastando, em várias vezes, com a lista, a remoção e o total usado de `MAX_UPLOAD_MB`;
  - `topic-field.tsx`: o assunto, de `MIN_TOPIC_CHARS` a `MAX_TOPIC_CHARS` (3 a 300) caracteres, com contador e o aviso de que a IA usa conhecimento geral. Enter envia e Shift+Enter quebra a linha.
- **`components/quiz/`.** O simulado, em carrossel:
  - `quiz-view.tsx`: lê o simulado salvo e a tentativa, mostra os estados de carregamento e vazio e conduz o carrossel (navegação, respostas, dicas, sequência de acertos e resultado). Depois de finalizar, mostra o resultado, o cartão de apoio, os vídeos e a revisão, nessa ordem;
  - `question-card.tsx`: uma questão. A alternativa escolhida trava a questão e mostra a correção com a explicação. Antes de responder, o aluno pode abrir a dica. Os termos-chave do enunciado são botões que abrem a explicação num painel acima das alternativas;
  - `quiz-progress.tsx`: placar (acertos, erros e acertos seguidos) e o mapa das questões;
  - `streak-celebration.tsx`: os parabéns a cada 3 acertos seguidos;
  - `quiz-result.tsx`: nota, maior sequência e dicas usadas. As ações entram como `children`;
  - `result-actions.tsx`: "Gerar outro simulado", "Refazer simulado" e o link para começar outro;
  - `video-suggestions.tsx`: "Vídeos para revisar", com até 4 vídeos e o link de busca no YouTube.
- **`components/layout/site-footer.tsx`.** O rodapé: o aviso de que a IA pode errar, "Feito por" com o GitHub, o LinkedIn e o portfólio do autor, "Apoiar o projeto" e o link da privacidade.
- **`components/support/`.** O apoio por Pix (veja "Apoio por Pix"):
  - `pix-support.tsx`: o botão e a janela com o QR Code, o Copia e Cola e o nome de quem recebe;
  - `support-card.tsx`: o cartão no fim do simulado.
- **`components/theme/theme-toggle.tsx`.** A chave de tema claro/escuro do header.
- **`components/brand/logo.tsx`.** O logo.
- **`components/ui/`.**
  - `button.ts`: `buttonClass(variant)`, para `<button>` e `<Link>`;
  - `icons.tsx`: ícones SVG de traço (o globo é o do portfólio e o livro marca a explicação de um termo-chave), e as marcas do GitHub e do LinkedIn, preenchidas;
  - `generation-status.tsx`: o carregamento da geração, com a mensagem pelo tempo decorrido, o cronômetro e Cancelar. O tom `inverted` é para o fundo `night`.
- **`lib/`.**
  - `api.ts`: `generateQuiz(source)`, que manda arquivos ou um assunto (`QuizSource`), e `ApiError`.
  - `use-quiz-generation.ts`: `useQuizGeneration()`, o estado de uma geração (carregando, cronômetro, erro e cancelar), usado pelo formulário e pelo "Gerar outro".
  - `quiz-storage.ts`: `saveQuiz()` e `useStoredQuiz()`.
  - `attempt-storage.ts`: a tentativa do simulado atual, com `useQuizAttempt()`, `updateQuizAttempt()` e `emptyAttempt()`.
  - `source-storage.ts`: a origem de cada simulado, no IndexedDB, com `saveQuizSource()`, `loadQuizSource()` e `deleteQuizSource()`.
  - `site.ts`: o autor (`AUTHOR`), com os links do GitHub, do LinkedIn e do portfólio, e o Pix de apoio (`PIX`).
  - `theme.ts`: o script do tema e as funções que leem, gravam e aplicam o tema.
  - `motion.ts`: `scrollBehavior()`, que respeita "reduzir movimento".
  - `upload-rules.ts`: formatos, os limites espelhados do back (veja "Deploy (Vercel)"), opções, `normalizeTopic()` e `addFiles()`, que junta a escolha nova aos arquivos já escolhidos.
  - `format.ts`: tamanho de arquivo e plural.
  - `key-terms.ts`: `splitStatement()`, que divide o enunciado em texto comum e termos-chave. Segue a regra de "palavra inteira" do back (`estudai-back/src/quizzes/key-terms.ts`): mude as duas juntas.
- **`types/quiz.ts`.** Espelho do `QuizResponse` do back. Mude os dois juntos.

### Regras do projeto

- **Cache Components.**
  - Rotas já visitadas ficam num `<Activity>` oculto: mantêm o estado, e o DOM delas continua na página.
  - Por isso o `UploadForm` se limpa antes do `router.push('/simulado')`.
  - Em testes de navegador, selecione só elementos visíveis.
- **Estado.**
  - O simulado atual fica no `sessionStorage`, na chave `estudai:simulado-atual`, e é lido por `useStoredQuiz()` (com `useSyncExternalStore`).
  - O hook retorna `undefined` no servidor e durante a hidratação, e `null` quando não há simulado.
  - A tentativa fica no `sessionStorage`, na chave `estudai:progresso`, com o id do simulado: respostas, dicas abertas, questão atual e se terminou. `useQuizAttempt()` a lê do mesmo jeito. Recarregar a página continua de onde o aluno parou.
    - Grave com `updateQuizAttempt(quizId, change)`, que parte do valor salvo.
    - A direção da animação e os parabéns ficam no estado local do `QuizRunner`: não precisam sobreviver ao recarregar.
  - A origem de cada simulado fica no IndexedDB (banco `estudai`, store `origens`), com uma cópia em memória: os `File` ou o assunto, a quantidade de questões, a dificuldade e os enunciados já usados. É ela que permite "Gerar outro".
    - Ficam as 3 mais recentes, por até 24 h. A limpeza roda a cada gravação.
    - O `sessionStorage` não comporta os arquivos (até 10 MB), e o IndexedDB guarda `File` direto.
    - `source-storage.ts` não toca no `indexedDB` ao importar, por causa do SSR. Sem IndexedDB, vale só a cópia em memória, até recarregar.
  - Não leia o `sessionStorage` no render nem copie o valor para o estado dentro de um effect.
- **Simulado.**
  - Uma questão por vez. A alternativa escolhida trava a questão e mostra na hora a correção e a explicação. Não dá para trocar a resposta.
  - A sequência de acertos segue a ordem em que o aluno respondeu, não a ordem das questões. Os parabéns saem a cada `STREAK_MILESTONE` (3) acertos seguidos.
  - Troca de questão por botões, pelo mapa, pelas setas do teclado e por deslize no toque.
  - As setas são um listener em `window`, ignorado em campos de texto. Ao navegar para outra rota, o `<Activity>` oculto destrói os effects, e o listener sai junto.
  - O deslize só vale para toque (`pointerType === "touch"`). O contêiner usa `touch-pan-y touch-pinch-zoom` para manter a rolagem vertical e o zoom.
  - **Dica.** "Ver dica" só aparece antes da resposta e se a questão tiver dica (os simulados antigos não têm). Aberta, a dica continua visível depois da resposta e na revisão, e conta em "Dicas usadas" no resultado.
  - **Termos-chave.** O back manda até 3 por questão (`keyTerms`), cada um com o `term`, que está no enunciado como palavra inteira, e a `definition`.
    - No enunciado, cada termo é um botão com fundo e sublinhado pontilhado em `primary`. Tocar abre a explicação num painel entre o enunciado e as alternativas, com o livro, o termo e o X. Tocar noutro termo troca o conteúdo, e tocar no mesmo, no X ou apertar Esc fecha.
    - O painel nunca cobre as alternativas, de propósito: uma alternativa tocada trava a resposta, e um balão que se fecha com um toque fora responderia a questão por engano. Por isso não há balão nem `popover`.
    - **Trava do duplo toque.** Fechar o painel sobe as alternativas para o lugar do X, e o segundo toque de um duplo toque cairia numa delas. Por isso `choose()` ignora toques nas alternativas por `PANEL_TAP_GUARD_MS` (500 ms) depois de o painel abrir ou fechar. A hora vem do `timeStamp` do evento: o React Compiler recusa `performance.now()` dentro do componente.
    - O painel vale antes e depois da resposta e na revisão. O estado (qual termo está aberto) é local do `QuestionCard`: não vai para o `sessionStorage`, não conta como dica e some ao trocar de questão, porque o cartão remonta.
    - `splitStatement()` confere de novo o que o back garante. O que não estiver no enunciado, ou se sobrepuser a outro termo, vira texto comum: um simulado salvo ou uma resposta fora do contrato nunca quebram a tela. Os simulados antigos, sem `keyTerms`, aparecem sem destaque.
  - **Gerar outro.** `ResultActions` reenvia a origem com `previousQuestions`: os enunciados deste simulado somados aos dos anteriores, os `MAX_PREVIOUS_QUESTIONS` (60) mais recentes, cada um com até `MAX_PREVIOUS_QUESTION_CHARS` (300) caracteres.
    - No sucesso, grava a origem do simulado novo, apaga a do anterior e salva o simulado. O `QuizRunner` remonta pela `key`, e o foco vai para o título.
    - Sem a origem (passou de 24 h, foi limpa ou o aluno está em outro navegador), aparece o aviso para enviar o material de novo. No simulado por assunto, a origem se refaz a partir de `quiz.topic`.
  - **Vídeos.** Até 4, vindos do back. Sem vídeos, fica só o link de busca no YouTube, com `videoSearchQuery`. Num simulado antigo, sem `videoSearchQuery`, a seção não aparece.
- **Tema.**
  - O tema vai em `data-theme` (`light` ou `dark`) no `<html>`, e a variante `dark:` do Tailwind segue esse atributo, não o sistema.
  - A escolha do aluno fica no `localStorage`, na chave `estudai:tema`. Sem escolha, vale o `prefers-color-scheme`, inclusive quando o sistema muda.
  - `THEME_SCRIPT` (`lib/theme.ts`), no `<head>` do layout, aplica o tema antes da primeira pintura, então a página não pisca. Ele e `resolveTheme()` seguem a mesma regra: mude os dois juntos.
  - Depois da hidratação, quem escreve o atributo é o `useLayoutEffect` do `ThemeToggle`. Em dev, o Strict Mode limpa os atributos do `<html>` ao remontar, e esse efeito os reaplica.
- **API.**
  - A URL vem de `NEXT_PUBLIC_API_URL`. O padrão é `http://localhost:3001/api`, e valor vazio conta como não definido. Em produção, o valor é o domínio do Railway, definido na Vercel (veja "Deploy (Vercel)").
  - Essa variável vai para o bundle do navegador: nunca ponha segredo em variável `NEXT_PUBLIC_`.
  - Falhas viram `ApiError`, com mensagem em pt-BR pronta para a tela. A API já manda `message` em pt-BR.
  - `generateQuiz(source)` escolhe a rota pelo tipo da origem:
    - arquivos: `POST /quizzes` em multipart, com um campo `file` por arquivo e `previousQuestions` em JSON num campo próprio, só quando houver;
    - assunto: `POST /quizzes/from-topic` em JSON, com o assunto já normalizado (`normalizeTopic()`).
  - As mensagens de 422 (assunto recusado) e 429 (limite de simulados) já vêm prontas da API. No 413, o front usa a mensagem dele, com o limite.
  - No 400 de validação, a API manda `message` em lista, com o caminho do campo na frente (`"topic: Escreva…"`), e `errorMessage()` tira esse prefixo.
  - O cronômetro da geração mede com `performance.now()`, não com `Date.now()`: o relógio do sistema pode voltar no meio da geração, e o tempo ficaria negativo.
  - Use `sourceFileNames`, não `sourceFileName` (depreciado). `parseQuiz()` completa os campos que faltam nos simulados salvos antes das mudanças do contrato: `sourceFileNames`, `topic`, `videoSearchQuery`, `videos`, `hint` e `keyTerms` (que também descarta os itens sem `term` ou `definition` em texto). Todo simulado passa por ele, até o que acabou de chegar da API, então um back ainda sem `keyTerms` também funciona.
- **Hidratação.**
  - O `suppressHydrationWarning` em `<html>` e `<body>` é proposital. O script do tema põe `data-theme` no `<html>` antes da hidratação, e extensões do navegador mudam os atributos dos dois; o ColorZilla, por exemplo, injeta `cz-shortcut-listen`.
  - Ele vale só para os atributos desses dois elementos. Não use em outros lugares para esconder bugs.
- **Visual.**
  - Use os tokens do `@theme` em `app/globals.css`: `ink`, `night`, `primary`, `primary-strong`, `primary-soft`, `accent`, `energy`, `surface` e `card`.
  - `ink`, `night`, `surface` e `card` mudam de valor no tema escuro. Prefira-os a `bg-white` ou `text-black`, que não mudam.
  - Use `dark:` só para cores que não são tokens, como emerald e rose, e para texto pequeno em `primary`, que vira `dark:text-primary-soft` por contraste.
  - `night` é para os blocos escuros da marca, que ficam escuros nos dois temas: resultado, parabéns e números. Sobre ele, o botão principal é `inverted`, e os outros, `outline-inverted`.
  - O bloco do resultado corta os enfeites com `overflow-clip`, não `overflow-hidden`. Com `overflow-hidden`, ele vira um contêiner rolável: um `scrollIntoView` rola o bloco por dentro e corta o conteúdo.
  - O Tailwind 4 tirou o `cursor: pointer` dos botões. `buttonClass()` o devolve; num botão fora dele, ponha `cursor-pointer`.
  - Emerald e rose servem só para acerto e erro, e nunca sozinhos: acompanham ícone e texto para leitor de tela.
  - Os termos-chave e o painel deles usam `primary`, e o `accent` fica com a dica. No escuro, o sublinhado e o ícone passam a `primary-soft` (o `primary` sobre o cartão escuro tem pouco contraste).
  - O termo-chave é um `<button>`, que não quebra linha no meio do texto, nem com `display: inline`: um termo comprido vai inteiro para a linha seguinte. Por isso o back limita o `term` a 40 caracteres. Ponha `text-left`, porque o botão centraliza o texto por padrão.
  - Prefira as classes canônicas do Tailwind (`w-25`, não `w-[100px]`).
- **Vídeo de fundo.**
  - Sem áudio, em loop, `muted` e `playsInline`, com `aria-hidden`: é enfeite.
  - O `media="(prefers-reduced-motion: no-preference)"` fica em cada `<source>`, e não num `motion-reduce:hidden`: sem fonte compatível, o navegador fica no poster e não baixa o vídeo. CSS só esconderia.
  - A home oculta pelo `<Activity>` continua tocando com `display: none`. O `useLayoutEffect` do `HeroVideo` pausa na limpeza e retoma no setup, se o aluno não tiver pausado.
  - O botão de pausar é exigência de acessibilidade (WCAG 2.2.2: movimento automático de mais de 5 s).
  - O contraste vem de uma máscara no próprio `<video>`, sobre o fundo `surface`: 10% de opacidade onde há texto, o mesmo que `surface` a 90% por cima, para valer sobre qualquer quadro nos dois temas. Não a afine sem medir o contraste.
  - Não volte a pôr camadas (`div`) por cima do vídeo: separadas dele, elas ficavam cortadas no topo ao redimensionar a tela.
  - Telas de até 767 px recebem `hero-loop-mobile.mp4`, pelo `media` do primeiro `<source>`. O navegador escolhe a fonte só ao carregar: redimensionar depois não troca o vídeo.
  - Faça commit só dos arquivos otimizados. O original de 7,8 MB ficaria no histórico do git para sempre.
- **Animações.**
  - Use `motion-safe:` nas animações e `motion-reduce:hidden` no que é só enfeite, como os confetes: quem pede menos movimento no sistema não as vê.
  - Para rolar a página via JS, use `behavior: scrollBehavior()`.
- **Logo.**
  - Use `<Logo/>`. O robô é `public/brand/estudai-robo.svg`, e o favicon é `app/icon.svg`.
  - Não use o PNG original: ele tem fundo preto.
- **`next/image`.**
  - `priority` está depreciado no Next 16: use `loading="eager"` ou `preload`. SVG é servido sem otimização.
  - As miniaturas do YouTube usam `unoptimized`: vão direto do YouTube, sem passar pelo otimizador da Vercel, e dispensam `remotePatterns`. Elas têm `loading="eager"` porque, no resultado, uma delas pode ser o LCP.
  - A miniatura `hqdefault` tem 4:3, com faixas pretas nos vídeos 16:9. O cartão a mostra em 16:9 com `object-cover`, que corta as faixas.
- **Hooks.** O `eslint-plugin-react-hooks` 7 traz as regras do React Compiler:
  - não leia refs na limpeza de um effect;
  - não chame `setState` direto no corpo de um effect.
- **Acessibilidade.**
  - O input de arquivo fica `sr-only` dentro de um `<label>`, com foco visível via `has-focus-visible:`.
  - A lista de arquivos fica fora do `<label>`, para os botões de remover não abrirem o seletor. Cada botão tem `aria-label` com o nome do arquivo. Ao remover, o foco vai para o arquivo seguinte (ou o anterior) e, sem arquivos, para o input. Uma região `role="status"` anuncia a seleção.
  - Erros usam `role="alert"`, e o carregamento usa `role="status"`.
  - Cada questão é um `<article>` rotulado pelo enunciado, um `<h2>`.
  - As alternativas são botões, não radios. Com radios, as setas do teclado marcariam uma alternativa, e marcar já é responder.
  - Depois da resposta, as alternativas viram texto e o foco vai para a correção. Ao trocar de questão, o foco vai para o enunciado novo (`data-question-title`). Ao finalizar, vai para o título do resultado.
  - Os parabéns ficam numa região `role="status"` que existe sempre na página, senão o leitor de tela não os anuncia.
  - No carregamento da geração, só a mensagem fica no `role="status"`. O cronômetro fica em `aria-hidden`, senão o leitor de tela o anunciaria a cada segundo.
  - O seletor "Arquivos | Assunto" é um grupo de radios num `<fieldset>`, com foco visível via `has-focus-visible:`.
  - O botão "Ver dica" some quando a dica abre, e o foco vai para a dica. Por isso ele não usa `aria-expanded`.
  - **Termos-chave.** Ao contrário da dica, o botão do termo continua na tela, então ele usa `aria-expanded` e `aria-controls`.
    - Os botões ficam dentro do `<h2>`, sem `aria-label`: o texto deles é o do enunciado, e o nome do `<article>` continua sendo o enunciado inteiro. O painel fica fora do `<h2>`, senão a explicação entraria nesse nome.
    - O foco fica no termo ao abrir. O contêiner do painel está sempre montado, para o `aria-controls` apontar para algo que existe, e tem um `role="status"`, que anuncia a explicação sem tirar o foco do termo (a mesma regra dos parabéns).
    - Esc fecha o painel, num `onKeyDown` do `<article>`: só chama `preventDefault()` quando fechou algo e nunca `stopPropagation()`. O X e o Esc devolvem o foco ao termo, mas só se o foco estava dentro do painel.
    - O X tem 32 px. Alguns navegadores, como o Safari, não dão foco a um botão clicado com o mouse (não testado aqui): neles, depois de um clique, o Esc pode não chegar ao `<article>`. O X e tocar no termo de novo continuam fechando.
    - As setas do teclado seguem trocando de questão com o foco num termo, como numa alternativa.
  - Depois de "Gerar outro", o foco vai para o título do simulado novo.
  - Links externos (vídeos, GitHub, LinkedIn e portfólio) abrem em nova aba, com `rel="noopener noreferrer"` e um aviso para o leitor de tela.
- **Apoio por Pix.**
  - `PIX.copyPaste` e `public/pix/qrcode.svg` codificam o mesmo texto. Ao trocar a chave, mude os dois, confira que o QR decodifica exatamente nesse texto e que o app de um banco mostra o nome certo. Use sempre uma chave aleatória: o QR leva a chave em texto puro.
  - O pedido aparece só no rodapé e no fim do simulado. Não o ponha no meio do simulado, no carregamento nem em popup.
  - A janela é um `<dialog>` aberto com `showModal()`. Um `useLayoutEffect` a fecha quando o `<Activity>` esconde a rota, senão ela ficaria invisível e bloqueando a página nova. Com uma janela modal aberta, as setas do teclado não trocam de questão.
  - O SVG tem fundo branco e margem de 4 módulos, também no tema escuro. Não o recorte nem troque as cores.
- **Privacidade.**
  - `/privacidade` diz o que vai para o back, para a DeepSeek e para o YouTube, e o que fica no navegador, e por quanto tempo.
  - Os termos da YouTube API exigem essa página sempre acessível, com menção aos YouTube API Services e links para os Termos do YouTube e para a Política de Privacidade do Google.
  - Se mudar o que é enviado ou guardado, atualize a página e a data dela (`UPDATED_AT`).
- **Idioma.** Textos da interface em pt-BR, código em inglês.

### Deploy (Vercel)

Em produção, o front roda na Vercel e fala direto com o back no Railway. A visão geral dos ambientes e a ordem do primeiro deploy estão em `../AGENTS.md`, na seção "Ambientes e deploy".

- **Só serve o front.** Não crie rota de API, Route Handler nem rewrite para repassar chamadas ao back. O navegador chama o Railway, e o upload não passa pelos limites de corpo das funções da Vercel.
- **Variável.** A única é `NEXT_PUBLIC_API_URL`, com o prefixo `/api` e em `https://`. Com `http://`, o navegador bloqueia a chamada como conteúdo misto.
- **Build.** O valor da variável entra no bundle no `next build`. Mudá-la no painel da Vercel exige um novo deploy; o deploy atual continua com o valor antigo. Configure a variável por ambiente (Production e Preview) e confira para qual back cada um aponta.
- **Segredos.** Nenhum. Não ponha a chave da DeepSeek nem outro segredo em variável da Vercel: ela iria para o navegador ou para o build.
- **CORS e previews.** O back só aceita as origens listadas em `FRONTEND_URL`. Um domínio novo, ou a URL de um preview, só funciona depois de entrar nessa lista, no Railway. Sem isso, o upload falha com a mensagem de erro de conexão.
- **Limites espelhados.** `lib/upload-rules.ts` repete limites do back como constantes. Mudar um deles exige mudar o back e publicar os dois:
  - `MAX_UPLOAD_MB` (total do envio): a variável `MAX_UPLOAD_MB` no Railway;
  - `MAX_FILES`, `MIN_QUESTIONS`/`MAX_QUESTIONS`, `MIN_TOPIC_CHARS`/`MAX_TOPIC_CHARS` e `MAX_PREVIOUS_QUESTIONS`/`MAX_PREVIOUS_QUESTION_CHARS`: as constantes de `quizzes.schemas.ts`.
- **Node.** A Vercel usa a versão configurada no projeto. O Next 16 exige Node 20.9 ou mais recente.
- **Requisição longa.** A geração do simulado pode levar minutos. O front mostra o cronômetro e deixa cancelar; não adicione timeout curto no `fetch` de `lib/api.ts`.

### Verificação

- Rode:

  ```bash
  npm run lint
  npx tsc --noEmit
  npm run build
  ```

  Os tipos de rota, como `LayoutProps` e `PageProps`, são gerados por `next dev`, `next build` ou `next typegen`.
- Em mudanças de tela, suba o back e o front e teste no navegador: envio de arquivos e de assunto, carregamento, simulado, resultado, "Gerar outro" e recarregar `/simulado` no meio e no resultado.
  - Teste os dois temas e uma tela de celular com toque.
  - No simulado, confira a correção na hora, a dica, os termos-chave, os parabéns com 3 acertos seguidos, as setas do teclado e o deslize.
  - Apoio: abra a janela pelo rodapé e pelo resultado, copie o código, feche no X, no fundo e com Esc, e use o voltar do navegador com ela aberta no resultado.
  - Termos-chave: grave um `QuizResponse` com `keyTerms` em algumas questões, e confira:
    - uma questão com 2 ou 3 termos, um deles de várias palavras e comprido (no celular, ele vai inteiro para a linha seguinte);
    - uma questão com `keyTerms: []` e outra sem o campo, como um simulado antigo: o enunciado sai sem destaque e sem espaço extra;
    - um termo que não está no enunciado e um item malformado (`{ term: 42 }`): ficam de fora, sem erro no console;
    - abrir, trocar de termo e fechar (mesmo termo, X e Esc), com o foco voltando ao termo;
    - um duplo clique no X fecha o painel sem responder a questão;
    - o painel depois de responder e na revisão, nos dois temas, e acima da barra fixa no celular.
  - Cada envio gera um simulado na DeepSeek e custa dinheiro. Para testar só o simulado, grave um `QuizResponse` no `sessionStorage` (chave `estudai:simulado-atual`) e abra `/simulado`.
  - Para abrir num ponto certo, grave também a tentativa em `estudai:progresso`: `{ quizId, log, hintsUsed, index, finished }`.
  - Um simulado por arquivos gravado assim não tem origem no IndexedDB, e "Gerar outro" mostra o aviso de arquivos ausentes. Para testar a geração, use um simulado por assunto (`topic` preenchido).
