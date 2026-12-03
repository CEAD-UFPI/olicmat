-- Liberação das notas (Fase 1 e Fase 2) aos participantes, controlada pelo Admin.
ALTER TABLE "Edicao" ADD COLUMN "notasLiberadasEm" TIMESTAMP(3);
