import type { KeyTerm } from "@/types/quiz";

/** Um trecho do enunciado: texto comum ou um termo-chave. */
export interface StatementPart {
  text: string;
  /** Presente quando o trecho é um termo que o aluno pode tocar. */
  keyTerm?: KeyTerm;
}

/**
 * Letras, marcas (acentos soltos), números, `_` e hífen: o que faz parte de uma
 * palavra. Mesma regra de `WORD_CHAR` em estudai-back/src/quizzes/key-terms.ts:
 * mude as duas juntas.
 *
 * São duas expressões, uma para cada lado do termo, testadas num trecho curto:
 * assim o último e o primeiro caractere são lidos por ponto de código, e um
 * par substituto (letra fora do plano básico) não é cortado ao meio.
 */
const WORD_CHAR_ENDING = /[\p{L}\p{M}\p{N}_-]$/u;
const WORD_CHAR_STARTING = /^[\p{L}\p{M}\p{N}_-]/u;

/**
 * Onde o termo começa no enunciado, como palavra inteira, ou -1. O back
 * devolve `term` como o trecho exato do enunciado (a primeira ocorrência, sem
 * diferenciar maiúsculas), então basta procurar o texto igual: não é preciso
 * regex nem lookbehind.
 */
function findTerm(statement: string, term: string): number {
  if (!term) return -1;
  for (let from = 0; ; ) {
    const index = statement.indexOf(term, from);
    if (index < 0) return -1;
    const end = index + term.length;
    const before = statement.slice(Math.max(0, index - 2), index);
    const after = statement.slice(end, end + 2);
    if (!WORD_CHAR_ENDING.test(before) && !WORD_CHAR_STARTING.test(after)) return index;
    from = index + 1;
  }
}

/**
 * Divide o enunciado em texto comum e termos-chave, na ordem em que aparecem.
 * O back já garante que cada termo está no enunciado, sem sobreposição; aqui
 * isso é conferido de novo, e o que não bate vira texto comum, para um simulado
 * salvo ou uma resposta fora do contrato nunca quebrar a tela.
 */
export function splitStatement(statement: string, keyTerms: readonly KeyTerm[]): StatementPart[] {
  const found: { start: number; end: number; keyTerm: KeyTerm }[] = [];
  for (const keyTerm of keyTerms) {
    const start = findTerm(statement, keyTerm.term);
    if (start < 0) continue;
    const end = start + keyTerm.term.length;
    if (found.some((other) => start < other.end && other.start < end)) continue;
    found.push({ start, end, keyTerm });
  }
  found.sort((a, b) => a.start - b.start);

  const parts: StatementPart[] = [];
  let cursor = 0;
  for (const { start, end, keyTerm } of found) {
    if (start > cursor) parts.push({ text: statement.slice(cursor, start) });
    parts.push({ text: statement.slice(start, end), keyTerm });
    cursor = end;
  }
  if (cursor < statement.length) parts.push({ text: statement.slice(cursor) });
  return parts;
}
