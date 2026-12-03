import { notasLiberadas, semNotaFase1, semNotas, soNotasDasFases } from "./sem-nota-fase1.js";

const insc = { id: "i1", fase1Nota: 72.5, fase2Nota: 80, notaFinal: 77, medalha: "OURO", status: "CONFIRMADA" };

describe("notas do participante", () => {
  it("ocultas: remove notas das fases, nota final e medalha", () => {
    expect(semNotas(insc)).toEqual({ id: "i1", status: "CONFIRMADA" });
    expect(semNotaFase1({ id: "i1", fase2Nota: 80 })).toEqual({ id: "i1" });
    expect(semNotas(null)).toBeNull();
  });

  it("liberadas: só as notas da Fase 1 e da Fase 2, nunca nota final nem medalha", () => {
    expect(soNotasDasFases(insc)).toEqual({ id: "i1", status: "CONFIRMADA", fase1Nota: 72.5, fase2Nota: 80 });
    expect(soNotasDasFases({ id: "i2", fase1Nota: 50 })).toEqual({ id: "i2", fase1Nota: 50, fase2Nota: null });
  });

  it("liberação depende de Edicao.notasLiberadasEm", async () => {
    const p = (v: Date | null) => ({ edicao: { findUnique: jest.fn().mockResolvedValue({ notasLiberadasEm: v }) } });
    expect(await notasLiberadas(p(null), "e")).toBe(false);
    expect(await notasLiberadas(p(new Date()), "e")).toBe(true);
  });
});
