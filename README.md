# estudai-front

Interface do **EstudAI**. O aluno envia o material de estudo, a IA gera um simulado de múltipla escolha, e ele responde vendo a correção e a explicação de cada questão na hora. A API fica no repositório `estudai-back`.

Next.js 16.5 (App Router, Cache Components) · React 19 · Tailwind CSS 4

## Requisitos

- Node.js 20.9 ou mais recente. Se o back rodar na mesma máquina, use o 22+, que ele exige.
- A API (`estudai-back`) rodando. Local, o endereço padrão é http://localhost:3001. Em produção, ela fica no Railway.

## Configuração

```bash
npm install
cp -n .env.example .env   # opcional; -n não sobrescreve um .env que já existe
```

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:3001/api` | URL da API, com o prefixo `/api`. Em produção, o domínio do Railway em `https://`. Entra no bundle do navegador no build: nunca coloque segredos aqui |

Na API, `FRONTEND_URL` precisa incluir a origem do front (padrão `http://localhost:3000`; em produção, o domínio da Vercel). Sem isso, o navegador bloqueia as chamadas por CORS.

## Scripts

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Sobe o servidor de desenvolvimento em http://localhost:3000 |
| `npm run build` | Gera o build de produção |
| `npm run start` | Serve o build de produção |
| `npm run lint` | Roda o ESLint |

## Deploy na Vercel

Em produção, o front roda na Vercel e chama a API (Railway) direto do navegador.

1. Importe o repositório `estudai-front` na Vercel. O framework é detectado como Next.js, sem configuração extra.
2. Defina `NEXT_PUBLIC_API_URL=https://<dominio-da-api>/api` nas variáveis do projeto.
3. Faça o deploy e copie o domínio que a Vercel gerar.
4. No Railway, ponha esse domínio em `FRONTEND_URL`, sem barra final. Sem isso, o navegador bloqueia as chamadas por CORS.

Pontos de atenção:

- `NEXT_PUBLIC_API_URL` entra no bundle no build. Se mudar, faça um novo deploy.
- Cada URL de preview da Vercel é uma origem diferente. Ela só conversa com a API depois de entrar em `FRONTEND_URL`.
- Não ponha segredos em variáveis do front: tudo o que é `NEXT_PUBLIC_` vai para o navegador.

## Telas

- **`/`.** Envio do material (clique ou arraste), número de questões (5, 10, 15 ou 20) e dificuldade, sobre um vídeo de fundo em loop com botão de pausar.
- **`/simulado`.** O simulado gerado, em carrossel, uma questão por vez:
  - ao escolher a alternativa, o aluno vê se acertou e a explicação;
  - a cada 3 acertos seguidos, recebe parabéns;
  - troca de questão pelos botões, pelo mapa das questões, pelas setas do teclado ou deslizando no celular;
  - no final, vê a nota e a maior sequência de acertos e pode revisar as questões.

O simulado fica no `sessionStorage` da aba: sobrevive a um recarregamento e some quando a aba fecha. As respostas não: recarregar recomeça o simulado.

O header tem a chave de tema claro/escuro. Sem escolha, vale o tema do sistema; a escolha fica salva no navegador.

## Estrutura

```
app/            Rotas: layout, / (envio) e /simulado. icon.svg é o favicon
components/     brand/ (logo), home/ (vídeo de fundo), upload/, quiz/ (carrossel), theme/ (tema) e ui/
lib/            Cliente da API, sessionStorage, tema, regras de upload e formatação
types/quiz.ts   Contrato da API (espelho do back)
public/brand/   Robô do logo, em SVG
public/bg/      Vídeos de fundo da home (AV1 e H.264, e um para celular) e o poster
```

## Vídeo de fundo

A home toca um loop de 17,7 s, sem áudio, em dois arquivos: `hero-loop.av1.mp4` (315 KB), para quem decodifica AV1, e `hero-loop.mp4` (509 KB, H.264), para os demais. O navegador escolhe pelo `type` e baixa só um. Em telas de até 767 px, o vídeo é outro: `hero-loop-mobile.mp4` (H.264). O poster, `hero-poster.webp` (24 KB), é o primeiro quadro do loop. Quem pede menos movimento no sistema vê só o poster e não baixa o vídeo.

O original é um vídeo de 60 s e 7,8 MB, que não vai para o repositório. Para gerar os arquivos de novo com o [ffmpeg](https://ffmpeg.org/) (com `libx264`, `libsvtav1` e `libwebp`):

```bash
IN=original.mp4
# Trecho de 29,4 s a 48,08 s. O fim se funde em 1 s com o começo, e o loop não tem emenda.
FC="[0:v]split[a][b];[a]trim=30.4:48.08,setpts=PTS-STARTPTS[body];[b]trim=29.4:30.4,setpts=PTS-STARTPTS[head];[body][head]xfade=transition=fade:duration=1:offset=16.68,format=yuv420p[v]"
COLOR="-colorspace smpte170m -color_primaries smpte170m -color_trc smpte170m"
ffmpeg -i $IN -filter_complex "$FC" -map "[v]" -an -c:v libx264 -preset veryslow -crf 28 -g 442 -keyint_min 442 -sc_threshold 0 $COLOR -movflags +faststart public/bg/hero-loop.mp4
ffmpeg -i $IN -filter_complex "$FC" -map "[v]" -an -c:v libsvtav1 -preset 4 -crf 47 -g 442 $COLOR -movflags +faststart public/bg/hero-loop.av1.mp4
ffmpeg -ss 30.4 -i $IN -frames:v 1 -c:v libwebp -quality 60 public/bg/hero-poster.webp
```

- O trecho é o que tem o início e o fim mais parecidos, para a fusão quase não aparecer. Mudou o trecho? Mude os três tempos do filtro, o `-g` (duração × 25 quadros) e o `-ss` do poster, que precisa ser o primeiro quadro do loop.
- Com esses CRFs, os dois arquivos ficam com qualidade parecida (VMAF 93 no H.264 e 94 no AV1), escondida pela camada por cima do vídeo.
- Se o AV1 mudar de nível, atualize o `codecs` do `<source>` em `components/home/hero-video.tsx`.
