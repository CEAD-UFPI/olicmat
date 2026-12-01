// Resultado PRELIMINAR da 1ª OLICMAT (somente leitura: não grava nada, não publica ranking,
// não atribui medalhas). Gera a relação geral e por instituição, com as notas das duas
// fases, a Nota Final, os critérios de desempate e as notas de cada avaliador, para a
// Comissão conferir os primeiros colocados antes da divulgação.
//
// Regras (Edital nº 01/2026): NF = 0,40 × Fase 1 + 0,60 × Fase 2. Desempate: Fase 2 →
// eixo Educação Matemática/Pedagógico da Fase 1 → Critério 2 da Fase 2 → maior idade.
// Entram no ranking os classificados para a Fase 2 com nota da Fase 2. Os demais saem
// numa lista à parte (não enviaram, ou enviaram e ficaram sem nota).
//
// Uso (dentro do container admin-api):
//   npx tsx scripts/resultado-preliminar.ts                         # resumo + CSVs em /tmp/resultado-preliminar
//   npx tsx scripts/resultado-preliminar.ts --saida /tmp/outra-pasta --top 30

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaClient } from "../generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";
import { arred2, classificar, PESO_FASE1, PESO_FASE2, type Candidato, type Classificado } from "./resultado-preliminar.logic.js";

function args(argv: string[]) {
  const o = { saida: "/tmp/resultado-preliminar", top: 20 };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--saida") o.saida = argv[++i];
    else if (argv[i] === "--top") o.top = Number(argv[++i]);
  }
  return o;
}

const num = (n: number | null | undefined) => (n == null ? "" : n.toLocaleString("pt-BR", { maximumFractionDigits: 2 }));
const esc = (v: unknown) => {
  const s = v == null ? "" : String(v);
  return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const csv = (linhas: unknown[][]) => "﻿" + linhas.map((l) => l.map(esc).join(";")).join("\n") + "\n";

async function main() {
  const o = args(process.argv.slice(2));
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

  const edicao = await prisma.edicao.findFirst({ orderBy: [{ ano: "desc" }, { semestre: "desc" }] });
  if (!edicao) throw new Error("Nenhuma edição cadastrada.");
  const prova = await prisma.prova.findFirst({
    where: { edicaoId: edicao.id, fase: 1, status: { in: ["PUBLICADA", "EM_ANDAMENTO", "ENCERRADA"] } },
    orderBy: { publicadaEm: { sort: "desc", nulls: "last" } },
    select: { id: true, titulo: true, questoes: { select: { questao: { select: { id: true, eixo: true } } } } },
  });
  if (!prova) throw new Error("Prova da Fase 1 não encontrada.");
  const questoesProva = new Set(prova.questoes.map((q) => q.questao.id));
  const questoesDidatica = new Set(prova.questoes.filter((q) => q.questao.eixo === "DIDATICA").map((q) => q.questao.id));

  const inscricoes = await prisma.inscricao.findMany({
    where: { edicaoId: edicao.id, fase2Classificado: true },
    select: {
      id: true,
      numero: true,
      fase1Nota: true,
      fase2Nota: true,
      user: { select: { nome: true, dataNascimento: true } },
      instituicao: { select: { sigla: true } },
      enviosFase2: { select: { id: true }, take: 1 },
      atribuicoesFase2: { select: { avaliadorId: true, ordem: true, status: true, avaliador: { select: { nome: true } } } },
      avaliacoes: { where: { concluida: true }, select: { avaliadorId: true, nota: true, criterio2: true } },
      respostas: { where: { correta: true }, select: { questaoId: true } },
    },
  });

  const avisos: string[] = [];
  const candidatos: Candidato[] = [];
  const detalhes = new Map<number, { avaliadores: Array<{ nome: string; nota: number | null; ordem: number }>; acertos: number }>();
  const semNota: unknown[][] = [];

  for (const i of inscricoes) {
    const ativas = i.atribuicoesFase2.filter((a) => a.status !== "REMANEJADA").sort((a, b) => a.ordem - b.ordem);
    const notaDe = new Map(i.avaliacoes.map((a) => [a.avaliadorId, a]));
    const avaliadores = ativas.map((a) => ({ nome: a.avaliador.nome, nota: notaDe.get(a.avaliadorId)?.nota ?? null, ordem: a.ordem }));
    const usadas = ativas.map((a) => notaDe.get(a.avaliadorId)).filter((x) => x != null);
    const acertos = i.respostas.filter((r) => questoesProva.has(r.questaoId)).length;
    const eixo = i.respostas.filter((r) => questoesDidatica.has(r.questaoId)).length * 5;
    detalhes.set(i.numero, { avaliadores, acertos });

    if (i.fase1Nota != null && acertos * 5 !== i.fase1Nota) {
      avisos.push(`nº ${i.numero} ${i.user.nome}: nota da Fase 1 gravada (${i.fase1Nota}) ≠ acertos gravados × 5 (${acertos * 5}).`);
    }
    if (i.fase2Nota == null) {
      const motivo = !i.enviosFase2.length
        ? "Não enviou os arquivos da Fase 2"
        : usadas.length
          ? "Enviou; avaliação incompleta (sem nota consolidada)"
          : "Enviou; nenhuma avaliação concluída";
      semNota.push([i.numero, i.user.nome, i.instituicao.sigla, num(i.fase1Nota), motivo, avaliadores.map((a) => `${a.nome} (${a.nota == null ? "pendente" : num(a.nota)})`).join(" | ")]);
      continue;
    }
    if (i.fase1Nota == null) avisos.push(`nº ${i.numero} ${i.user.nome}: classificado(a) sem nota da Fase 1 (considerada 0).`);
    const crit2 = usadas.filter((u) => u.criterio2 != null);
    candidatos.push({
      numero: i.numero,
      nome: i.user.nome,
      instituicao: i.instituicao.sigla,
      fase1: i.fase1Nota ?? 0,
      fase2: i.fase2Nota,
      eixoPedagogico: eixo,
      criterio2: crit2.length ? arred2(crit2.reduce((s, u) => s + u.criterio2! * 4, 0) / crit2.length) : 0,
      nascimento: i.user.dataNascimento,
    });
  }

  const ranking = classificar(candidatos);
  const cab = [
    "Posição geral", "Posição na instituição", "Medalha (prevista)", "Inscrição", "Nome", "Instituição",
    "Nota Fase 1", "Acertos Fase 1", "Eixo Ed. Matemática/Pedagógico (pts)", "Nota Fase 2", "Critério 2 – média (pts)",
    "Nota Final", "Desempate aplicado", "Avaliador 1", "Nota 1", "Avaliador 2", "Nota 2", "Avaliador 3", "Nota 3", "Diferença entre notas",
  ];
  const linha = (c: Classificado) => {
    const d = detalhes.get(c.numero)!;
    const av = (k: number) => d.avaliadores[k];
    const notas = d.avaliadores.map((a) => a.nota).filter((n): n is number => n != null);
    const dif = notas.length >= 2 ? Math.max(...notas) - Math.min(...notas) : null;
    return [
      c.posicaoGeral, c.posicaoInstituicao, c.medalha, c.numero, c.nome, c.instituicao,
      num(c.fase1), d.acertos, num(c.eixoPedagogico), num(c.fase2), num(c.criterio2), num(c.notaFinal), c.desempate,
      av(0)?.nome ?? "", num(av(0)?.nota), av(1)?.nome ?? "", num(av(1)?.nota), av(2)?.nome ?? "", num(av(2)?.nota), num(dif),
    ];
  };

  mkdirSync(o.saida, { recursive: true });
  writeFileSync(join(o.saida, "1-geral.csv"), csv([cab, ...ranking.map(linha)]));
  const insts = [...new Set(ranking.map((c) => c.instituicao))].sort();
  for (const sigla of insts) {
    const da = ranking.filter((c) => c.instituicao === sigla);
    writeFileSync(join(o.saida, `2-instituicao-${sigla}.csv`), csv([cab, ...da.map(linha)]));
  }
  writeFileSync(join(o.saida, "3-sem-nota-fase2.csv"), csv([["Inscrição", "Nome", "Instituição", "Nota Fase 1", "Situação", "Avaliadores"], ...semNota]));

  console.log(`\nRESULTADO PRELIMINAR (não publicado) — ${edicao.titulo}`);
  console.log(`Prova da Fase 1: ${prova.titulo} | ${questoesDidatica.size} questões no eixo DIDATICA`);
  console.log(`NF = ${PESO_FASE1} × Fase 1 + ${PESO_FASE2} × Fase 2 (pesos do edital; na edição constam ${edicao.pesoFase1} / ${edicao.pesoFase2})`);
  console.log(`Classificados para a Fase 2: ${inscricoes.length} | no ranking (com nota da Fase 2): ${ranking.length} | sem nota da Fase 2: ${semNota.length}`);
  for (const s of insts) console.log(`  ${s}: ${ranking.filter((c) => c.instituicao === s).length} no ranking`);
  if (!questoesDidatica.size) avisos.push("Nenhuma questão da prova está marcada no eixo DIDATICA: o 2º critério de desempate fica zerado para todos.");

  console.log(`\nTOP ${o.top} — Ranking Geral Estadual`);
  console.log("Pos | Med    | nº   | Inst   |   F1  |   F2  |   NF  | Desempate | Nome");
  for (const c of ranking.slice(0, o.top)) {
    console.log(
      `${String(c.posicaoGeral).padStart(3)} | ${c.medalha.padEnd(6)} | ${String(c.numero).padStart(4)} | ${c.instituicao.padEnd(6)} | ${num(c.fase1).padStart(5)} | ${num(c.fase2).padStart(5)} | ${num(c.notaFinal).padStart(5)} | ${c.desempate || "-"} | ${c.nome}`,
    );
  }
  for (const s of insts) {
    console.log(`\n${s} — 4 primeiros`);
    for (const c of ranking.filter((x) => x.instituicao === s).slice(0, 4)) {
      console.log(`  ${c.posicaoInstituicao}º (geral ${c.posicaoGeral}º) | nº ${c.numero} | NF ${num(c.notaFinal)} | ${c.nome}`);
    }
  }
  const empates = ranking.filter((c) => c.desempate);
  if (empates.length) {
    console.log(`\nEmpates na Nota Final resolvidos por desempate: ${empates.length}`);
    for (const c of empates.filter((c) => c.posicaoGeral <= Math.max(o.top, 20))) console.log(`  ${c.posicaoGeral}º nº ${c.numero} ${c.nome}: ${c.desempate}`);
  }
  if (avisos.length) {
    console.log("\nAVISOS:");
    for (const a of avisos) console.log("  - " + a);
  }
  console.log(`\nArquivos (CSV, abre no Excel): ${o.saida}`);
  console.log("Nada foi gravado no banco.");
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
