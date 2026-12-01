import { classificar, notaFinal, type Candidato } from "./resultado-preliminar.logic.js";

const c = (numero: number, fase1: number, fase2: number, extra: Partial<Candidato> = {}): Candidato => ({
  numero,
  nome: `P${numero}`,
  instituicao: "UFPI",
  fase1,
  fase2,
  eixoPedagogico: 0,
  criterio2: 0,
  nascimento: new Date("2000-01-01"),
  ...extra,
});

describe("resultado preliminar", () => {
  it("NF = 0,4 × F1 + 0,6 × F2", () => {
    expect(notaFinal(95, 80)).toBe(86);
    expect(notaFinal(70, 73.5)).toBe(72.1);
  });

  it("NF maior vem antes", () => {
    expect(classificar([c(1, 50, 50), c(2, 90, 90)]).map((x) => x.numero)).toEqual([2, 1]);
  });

  it("empate na NF: 1º desempate é a nota da Fase 2", () => {
    const r = classificar([c(1, 100, 60), c(2, 70, 80)]); // ambos NF 76
    expect(r.map((x) => x.numero)).toEqual([2, 1]);
    expect(r[1].desempate).toBe("Nota da Fase 2");
  });

  it("depois: eixo pedagógico, critério 2 e maior idade", () => {
    expect(classificar([c(1, 80, 80), c(2, 80, 80, { eixoPedagogico: 10 })])[0].numero).toBe(2);
    expect(classificar([c(1, 80, 80, { criterio2: 12 }), c(2, 80, 80, { criterio2: 16 })])[0].numero).toBe(2);
    const r = classificar([c(1, 80, 80), c(2, 80, 80, { nascimento: new Date("1990-05-05") })]);
    expect(r[0].numero).toBe(2);
    expect(r[1].desempate).toBe("Maior idade");
  });

  it("medalhas: 5 ouro, 5 prata, 5 bronze; posição por instituição", () => {
    const lista = Array.from({ length: 20 }, (_, i) => c(i + 1, 100 - i, 100 - i, { instituicao: i % 2 ? "IFPI" : "UFPI" }));
    const r = classificar(lista);
    expect(r.filter((x) => x.medalha === "OURO")).toHaveLength(5);
    expect(r.filter((x) => x.medalha === "PRATA")).toHaveLength(5);
    expect(r.filter((x) => x.medalha === "BRONZE")).toHaveLength(5);
    expect(r[15].medalha).toBe("");
    expect(r[1]).toMatchObject({ instituicao: "IFPI", posicaoInstituicao: 1, posicaoGeral: 2 });
  });

  it("empate total fica sinalizado para a Comissão", () => {
    expect(classificar([c(1, 80, 80), c(2, 80, 80)])[1].desempate).toMatch(/EMPATE TOTAL/);
  });
});
