# estudai-front

Interface do **EstudAI**. O aluno envia o material de estudo, a IA gera um simulado de múltipla escolha, e ele responde e vê a correção com explicações. A API fica no repositório `estudai-back`.

Next.js 16.5 (App Router, Cache Components) · React 19 · Tailwind CSS 4

## Requisitos

- Node.js 20.9 ou mais recente. Se o back rodar na mesma máquina, use o 22+, que ele exige.
- A API (`estudai-back`) rodando. O endereço padrão é http://localhost:3001.

## Configuração

```bash
npm install
cp -n .env.example .env   # opcional; -n não sobrescreve um .env que já existe
```

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:3001/api` | URL da API, com o prefixo `/api`. Entra no bundle do navegador no build: nunca coloque segredos aqui |

Na API, `FRONTEND_URL` precisa incluir a origem do front (padrão `http://localhost:3000`). Sem isso, o navegador bloqueia as chamadas por CORS.

## Scripts

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Sobe o servidor de desenvolvimento em http://localhost:3000 |
| `npm run build` | Gera o build de produção |
| `npm run start` | Serve o build de produção |
| `npm run lint` | Roda o ESLint |

## Telas

- **`/`.** Envio do material (clique ou arraste), número de questões (5, 10, 15 ou 20) e dificuldade.
- **`/simulado`.** O simulado gerado, em modo prova: ao finalizar, o aluno vê a nota, o gabarito e as explicações.

O simulado fica no `sessionStorage` da aba: sobrevive a um recarregamento e some quando a aba fecha.

## Estrutura

```
app/            Rotas: layout, / (envio) e /simulado. icon.svg é o favicon
components/     brand/ (logo), upload/, quiz/ e ui/
lib/            Cliente da API, sessionStorage, regras de upload e formatação
types/quiz.ts   Contrato da API (espelho do back)
public/brand/   Robô do logo, em SVG
```
