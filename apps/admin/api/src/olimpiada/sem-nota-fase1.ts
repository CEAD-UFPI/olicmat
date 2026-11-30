/**
 * Notas são reservadas para a DIVULGAÇÃO FINAL (ranking publicado pelo admin).
 * Até lá, nenhuma resposta de API voltada ao participante deve carregar nota de
 * nenhuma fase, nota final ou medalha — passe o registro por esta função antes
 * de devolvê-lo. Depois da publicação do resultado final, use `resultadoFinalPublicado`
 * para liberar.
 */
const CAMPOS_DE_NOTA = ["fase1Nota", "fase2Nota", "notaFinal", "medalha"] as const;
type CampoDeNota = (typeof CAMPOS_DE_NOTA)[number];

export function semNotas<T extends object>(inscricao: T | null): Omit<T, CampoDeNota> | null {
  if (!inscricao) return null;
  const resto = { ...inscricao } as Record<string, unknown>;
  for (const c of CAMPOS_DE_NOTA) delete resto[c];
  return resto as Omit<T, CampoDeNota>;
}

/** Nome antigo, mantido: agora também oculta Fase 2, nota final e medalha. */
export const semNotaFase1 = semNotas;

/** O resultado final está divulgado quando há ranking publicado para a edição. */
export async function resultadoFinalPublicado(
  prisma: { rankingSnapshot: { findFirst(args: unknown): Promise<unknown> } },
  edicaoId: string,
): Promise<boolean> {
  const snap = await prisma.rankingSnapshot.findFirst({
    where: { edicaoId, publicadoEm: { not: null } },
    select: { id: true },
  });
  return !!snap;
}
