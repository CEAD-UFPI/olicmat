import { resultadoFinalPublicado, semNotaFase1, semNotas } from "./sem-nota-fase1.js";

describe("semNotas", () => {
  it("remove as notas das duas fases, a nota final e a medalha, preservando o resto", () => {
    const r = semNotas({ id: "i1", fase1Nota: 72.5, fase2Nota: 80, notaFinal: 77, medalha: "OURO", fase1Fim: "fim", status: "CONFIRMADA" });
    expect(r).toEqual({ id: "i1", fase1Fim: "fim", status: "CONFIRMADA" });
  });

  it("o nome antigo também oculta tudo", () => {
    expect(semNotaFase1({ id: "i1", fase2Nota: 80 })).toEqual({ id: "i1" });
  });

  it("devolve null quando não há inscrição", () => {
    expect(semNotas(null)).toBeNull();
  });
});

describe("resultadoFinalPublicado", () => {
  const prisma = (achou: boolean) => ({ rankingSnapshot: { findFirst: jest.fn().mockResolvedValue(achou ? { id: "s" } : null) } });
  it("só libera com ranking publicado", async () => {
    expect(await resultadoFinalPublicado(prisma(false), "e")).toBe(false);
    expect(await resultadoFinalPublicado(prisma(true), "e")).toBe(true);
    const p = prisma(true);
    await resultadoFinalPublicado(p, "e1");
    expect(p.rankingSnapshot.findFirst).toHaveBeenCalledWith({ where: { edicaoId: "e1", publicadoEm: { not: null } }, select: { id: true } });
  });
});
