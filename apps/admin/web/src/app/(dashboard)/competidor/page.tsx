"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAuthStore } from "@/stores/authStore";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { useLiberacaoProva } from "@/lib/useLiberacaoProva";
import type { Inscricao } from "@/types";
import { tinta } from "@/lib/tema";

export default function CompetidorPage() {
  const { user } = useAuthStore();
  const [inscricao, setInscricao] = useState<Inscricao | null>(null);
  const [carregando, setCarregando] = useState(true);
  const { liberada, aviso } = useLiberacaoProva();

  useEffect(() => {
    api
      .get("/inscricoes/minha")
      .then(({ data }) => setInscricao(data))
      .catch(() => setInscricao(null))
      .finally(() => setCarregando(false));
  }, []);

  if (carregando) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-[var(--color-gold)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <motion.div
      className="space-y-8"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <div>
        <h1 className="text-3xl font-bold text-[var(--text-primary)] font-[family-name:var(--font-fraunces)]">
          Olá, {user?.nome?.split(" ")[0]}
        </h1>
        <p className="text-[var(--text-tertiary)] mt-1">Bem-vindo ao seu painel OLICMAT</p>
      </div>

      {!inscricao ? (
        <motion.div
          className="border border-[var(--border-color)] rounded-2xl p-8 bg-[var(--bg-secondary)] text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <div className="text-5xl mb-4 font-[family-name:var(--font-fraunces)]" style={{ color: "var(--color-gold-ink)" }}>
            π
          </div>
          <h2 className="text-xl font-bold text-[var(--text-primary)] mb-2 font-[family-name:var(--font-fraunces)]">
            Você ainda não está inscrito
          </h2>
          <p className="text-base text-[var(--text-secondary)] mb-6 max-w-md mx-auto">
            Inscreva-se na OLICMAT para iniciar sua jornada na competição: resolva a prova online da Fase 1 e produza sua videoaula com portfólio digital na Fase 2.
          </p>
          <Button
            size="lg"
            render={<Link href="/competidor/inscricao" />}
            style={{ backgroundColor: "var(--pi-laranja)", color: "var(--on-accent)" }}
          >
            Fazer inscrição
          </Button>
        </motion.div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatusCard
            titulo="Status"
            valor={inscricao.status === "CONFIRMADA" ? "Confirmada" : inscricao.status === "PENDENTE" ? "Pendente" : "Rejeitada"}
            cor={inscricao.status === "CONFIRMADA" ? "var(--integral-verde)" : inscricao.status === "PENDENTE" ? "var(--pi-laranja)" : "#e53e3e"}
            simbolo="∑"
            descricao={inscricao.status === "CONFIRMADA" ? "Sua inscrição foi aprovada" : "Aguardando validação da coordenação"}
          />
          <StatusCard
            titulo="Fase 1"
            valor={inscricao.fase1Fim ? "Concluída" : "Não iniciada"}
            cor={inscricao.fase1Fim ? "var(--integral-verde)" : "var(--sigma-azul)"}
            simbolo="π"
            descricao={
              inscricao.fase1Fim
                ? "Gabarito e pontuações serão publicados no site"
                : "Prova online de múltipla escolha"
            }
          />
          <StatusCard
            titulo="Fase 2"
            valor={inscricao.fase2Nota != null ? `Nota ${inscricao.fase2Nota.toLocaleString("pt-BR")}` : inscricao.fase2Tema ? "A divulgar" : "Não iniciada"}
            cor={inscricao.fase2Nota != null ? "var(--integral-verde)" : "var(--sigma-azul)"}
            simbolo="∫"
            descricao={inscricao.fase2Tema ? `Tema: ${inscricao.fase2Tema}` : "Videoaula e portfólio digital"}
          />
        </div>
      )}

      {inscricao?.status === "CONFIRMADA" && !inscricao.fase1Fim && (
        <motion.div
          className="border border-[var(--border-color)] rounded-2xl p-6 bg-[var(--bg-secondary)]"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] font-[family-name:var(--font-fraunces)]">
                {liberada ? "Prova disponível" : "Prova da Fase 1"}
              </h3>
              <p className="text-base text-[var(--text-secondary)]">20 questões · 3 horas · das 08:30 às 11:30 (horário de Brasília) · termina às 11:30 para todos (Ambiente Isolado)</p>
              <div className="mt-3 rounded-xl border border-[var(--color-gold)]/40 bg-[var(--color-gold)]/[0.08] p-3 text-sm text-[var(--text-primary)] space-y-1">
                <p className="font-semibold">Início até 09:00, sem exceção</p>
                <p>
                  Depois das 09:00 ninguém inicia a prova, qualquer que seja o motivo, inclusive problemas de internet, aparelho ou acesso. Entre no sistema a partir de 08:15: o botão só é liberado às 08:30 de 08/11/2026. Quem iniciou antes das 09:00 e caiu pode voltar depois das 09:00, enquanto a prova estiver aberta. O tempo não para.
                </p>
              </div>
            </div>
            <div className="flex flex-col items-center gap-2">
            <Button
              size="lg"
              disabled={!liberada}
              onClick={async () => {
                try {
                  const { data } = await api.post("/auth/transition-token");
                  if (data?.examAppUrl) {
                    window.location.href = data.examAppUrl;
                  }
                } catch (err: any) {
                  alert(err?.response?.data?.message || "Erro ao redirecionar para o portal da prova");
                }
              }}
              style={{ backgroundColor: "var(--pi-laranja)", color: "var(--on-accent)" }}
            >
              Acessar a aplicação de prova
            </Button>
            {!liberada && <p className="text-sm text-[var(--color-gold-ink)] text-center">{aviso}</p>}
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

function StatusCard({
  titulo,
  valor,
  cor,
  simbolo,
  descricao,
}: {
  titulo: string;
  valor: string;
  cor: string;
  simbolo: string;
  descricao: string;
}) {
  return (
    <div className="border border-[var(--border-color)] rounded-2xl p-6 bg-[var(--bg-secondary)] hover:border-[var(--border-strong)] transition-colors">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-[var(--text-secondary)] uppercase tracking-widest">{titulo}</span>
        <span className="text-xl font-[family-name:var(--font-fraunces)]" style={{ color: tinta(cor) }}>
          {simbolo}
        </span>
      </div>
      <p className="text-3xl font-bold text-[var(--text-primary)] font-[family-name:var(--font-fraunces)]">{valor}</p>
      <p className="text-base text-[var(--text-secondary)] mt-1">{descricao}</p>
    </div>
  );
}
