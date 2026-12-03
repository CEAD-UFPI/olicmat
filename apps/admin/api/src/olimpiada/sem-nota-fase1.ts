/**
 * Notas ficam ocultas do participante até o Admin liberá-las (Edicao.notasLiberadasEm),
 * depois da divulgação do resultado. Mesmo liberadas, o participante vê SOMENTE as
 * notas da Fase 1 e da Fase 2 — nunca nota final, medalha ou detalhes.
 * Passe todo registro de inscrição voltado ao participante por estas funções.
 */
const CAMPOS_DE_NOTA = ["fase1Nota", "fase2Nota", "notaFinal", "medalha"] as const;
type CampoDeNota = (typeof CAMPOS_DE_NOTA)[number];

export function semNotas<T extends object>(inscricao: T | null): Omit<T, CampoDeNota> | null {
  if (!inscricao) return null;
  const resto = { ...inscricao } as Record<string, unknown>;
  for (const c of CAMPOS_DE_NOTA) delete resto[c];
  return resto as Omit<T, CampoDeNota>;
}

/** Nome antigo, mantido: oculta todas as notas e a medalha. */
export const semNotaFase1 = semNotas;

/** Com as notas liberadas: mantém só fase1Nota e fase2Nota. */
export function soNotasDasFases<T extends { fase1Nota?: unknown; fase2Nota?: unknown }>(inscricao: T | null) {
  if (!inscricao) return null;
  return { ...semNotas(inscricao), fase1Nota: inscricao.fase1Nota ?? null, fase2Nota: inscricao.fase2Nota ?? null };
}

/** As notas estão liberadas aos participantes desta edição? */
export async function notasLiberadas(
  prisma: { edicao: { findUnique(args: unknown): Promise<unknown> } },
  edicaoId: string,
): Promise<boolean> {
  const e = (await prisma.edicao.findUnique({ where: { id: edicaoId }, select: { notasLiberadasEm: true } })) as
    | { notasLiberadasEm: Date | null }
    | null;
  return !!e?.notasLiberadasEm;
}
