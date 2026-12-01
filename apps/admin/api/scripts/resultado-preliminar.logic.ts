// Regras puras do resultado preliminar (sem banco). Edital nº 01/2026:
//   NF = 0,40 × Fase 1 + 0,60 × Fase 2
//   Desempate, nesta ordem: (1) maior nota da Fase 2; (2) maior pontuação no eixo
//   Educação Matemática/Pedagógico da Fase 1 (eixo DIDATICA); (3) maior pontuação no
//   Critério 2 da Fase 2 ("Domínio do conteúdo e rigor matemático"); (4) maior idade.
//   Premiação: 15 primeiros do Ranking Geral Estadual — 5 ouro, 5 prata, 5 bronze.

export const PESO_FASE1 = 0.4;
export const PESO_FASE2 = 0.6;

export interface Candidato {
  numero: number;
  nome: string;
  instituicao: string;
  fase1: number;
  fase2: number;
  /** Pontos no eixo Educação Matemática/Pedagógico da Fase 1 (5 por acerto). */
  eixoPedagogico: number;
  /** Média dos pontos do Critério 2 (0–20) nas avaliações que compuseram a nota. */
  criterio2: number;
  nascimento: Date;
}

export interface Classificado extends Candidato {
  notaFinal: number;
  posicaoGeral: number;
  posicaoInstituicao: number;
  medalha: "OURO" | "PRATA" | "BRONZE" | "";
  /** Critério que separou este participante do anterior com a mesma Nota Final. */
  desempate: string;
}

export const arred2 = (n: number) => Math.round(n * 100) / 100;

export const notaFinal = (f1: number, f2: number) => arred2(PESO_FASE1 * f1 + PESO_FASE2 * f2);

type Criterio = { nome: string; valor: (c: Candidato) => number };
const CRITERIOS: Criterio[] = [
  { nome: "Nota da Fase 2", valor: (c) => c.fase2 },
  { nome: "Eixo Educação Matemática/Pedagógico (Fase 1)", valor: (c) => c.eixoPedagogico },
  { nome: "Critério 2 da Fase 2", valor: (c) => c.criterio2 },
  // Maior idade = data de nascimento menor → valor maior.
  { nome: "Maior idade", valor: (c) => -c.nascimento.getTime() },
];

/** Compara dois candidatos; devolve [ordem, critério que decidiu ("" se pela NF; "EMPATE" se nada decidiu)]. */
export function comparar(a: Candidato, b: Candidato): [number, string] {
  const nfA = notaFinal(a.fase1, a.fase2);
  const nfB = notaFinal(b.fase1, b.fase2);
  if (nfA !== nfB) return [nfB - nfA, ""];
  for (const c of CRITERIOS) {
    const va = arred2(c.valor(a));
    const vb = arred2(c.valor(b));
    if (va !== vb) return [vb - va, c.nome];
  }
  return [a.numero - b.numero, "EMPATE TOTAL (decidir pela Comissão)"];
}

const MEDALHAS: Array<[number, Classificado["medalha"]]> = [
  [5, "OURO"],
  [10, "PRATA"],
  [15, "BRONZE"],
];

export function classificar(candidatos: Candidato[]): Classificado[] {
  const ordenados = [...candidatos].sort((a, b) => comparar(a, b)[0]);
  const porInst = new Map<string, number>();
  return ordenados.map((c, i) => {
    const pos = i + 1;
    const posInst = (porInst.get(c.instituicao) ?? 0) + 1;
    porInst.set(c.instituicao, posInst);
    const anterior = ordenados[i - 1];
    const desempate = anterior ? comparar(anterior, c)[1] : "";
    return {
      ...c,
      notaFinal: notaFinal(c.fase1, c.fase2),
      posicaoGeral: pos,
      posicaoInstituicao: posInst,
      medalha: MEDALHAS.find(([ate]) => pos <= ate)?.[1] ?? "",
      desempate,
    };
  });
}
