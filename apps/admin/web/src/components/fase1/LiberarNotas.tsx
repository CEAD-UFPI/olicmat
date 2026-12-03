"use client";

import { useCallback, useEffect, useState } from "react";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Award, Eye, EyeOff } from "lucide-react";

interface Situacao {
  notasLiberadasEm: string | null;
}

function mensagemErro(err: unknown, padrao: string) {
  const m = (err as { response?: { data?: { message?: unknown } } })?.response?.data?.message;
  if (typeof m === "string") return m;
  if (Array.isArray(m)) return m.join(" ");
  return padrao;
}

/** Admin: libera (ou oculta) as notas da Fase 1 e da Fase 2 para os participantes. */
export function LiberarNotas() {
  const [s, setS] = useState<Situacao | null>(null);
  const [confirmar, setConfirmar] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");

  const carregar = useCallback(() => {
    api.get<Situacao>("/revisao-fase1/situacao").then(({ data }) => setS(data)).catch(() => setS(null));
  }, []);
  useEffect(() => { carregar(); }, [carregar]);

  if (!s) return null;
  const liberadas = !!s.notasLiberadasEm;

  const alternar = async () => {
    setOcupado(true);
    setErro("");
    try {
      const { data } = await api.post<Situacao>("/revisao-fase1/liberar-notas", { liberar: !liberadas });
      setS(data);
      setConfirmar(false);
    } catch (e) {
      setErro(mensagemErro(e, "Não foi possível concluir a ação."));
    } finally {
      setOcupado(false);
    }
  };

  return (
    <div className="border border-[var(--border-color)] rounded-2xl p-5 bg-[var(--bg-secondary)] flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-[var(--color-gold)]/15 p-2.5"><Award className="text-[var(--color-gold-ink)]" size={22} /></div>
        <div>
          <p className="font-semibold text-[var(--text-primary)]">Notas dos participantes (Fase 1 e Fase 2)</p>
          <p className="text-sm text-[var(--text-secondary)]">
            {liberadas
              ? `Liberadas em ${new Date(s.notasLiberadasEm!).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}: cada participante vê, no menu "Resultado", somente as próprias notas da Fase 1 e da Fase 2.`
              : 'Ocultas. Libere somente depois de publicar o resultado no site: cada participante passa a ver, no menu "Resultado", apenas as próprias notas da Fase 1 e da Fase 2.'}
          </p>
          {erro && <p className="text-sm text-red-400 mt-1">{erro}</p>}
        </div>
      </div>
      <Button
        disabled={ocupado}
        onClick={() => setConfirmar(true)}
        variant={liberadas ? "outline" : "default"}
        style={liberadas ? undefined : { backgroundColor: "var(--color-gold)", color: "var(--on-accent)" }}
        className="gap-2"
      >
        {liberadas ? <><EyeOff size={16} /> Ocultar notas</> : <><Eye size={16} /> Liberar notas</>}
      </Button>
      <ConfirmDialog
        aberto={confirmar}
        onClose={() => setConfirmar(false)}
        onConfirm={alternar}
        confirmando={ocupado}
        variante="warning"
        titulo={liberadas ? "Ocultar as notas dos participantes?" : "Liberar as notas aos participantes?"}
        mensagem={
          liberadas
            ? "Os participantes deixam de ver as notas até que elas sejam liberadas de novo. A ação fica registrada na auditoria."
            : "Cada participante passa a ver, no painel, somente as próprias notas da Fase 1 e da Fase 2 (sem nota final, posição, medalha ou avaliadores). Faça isso só depois de publicar o resultado no site. A ação fica registrada na auditoria e pode ser desfeita."
        }
      />
    </div>
  );
}
