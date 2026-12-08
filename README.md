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

- **`/`.** Envio do material (clique ou arraste), número de questões (5, 10, 15 ou 20) e dificuldade.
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
components/     brand/ (logo), upload/, quiz/ (carrossel), theme/ (tema) e ui/
lib/            Cliente da API, sessionStorage, tema, regras de upload e formatação
types/quiz.ts   Contrato da API (espelho do back)
public/brand/   Robô do logo, em SVG
```
