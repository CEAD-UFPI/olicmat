/**
 * Notícias da OLICMAT — fonte única.
 *
 * Para publicar uma notícia, acrescente um item a NOTICIAS (a ordem não
 * importa: a exibição é sempre da mais recente para a mais antiga). Arquivos
 * anexos ficam em public/arquivos/ e são referenciados por caminho absoluto.
 * Datas de etapas do certame vêm de lib/cronograma.ts, nunca escritas aqui.
 */
import { dataDe } from "@/lib/cronograma";

export interface AnexoNoticia {
  rotulo: string;
  href: string;
  /** Texto curto exibido ao lado do botão, ex.: "PDF · 478 KB". */
  detalhe?: string;
}

export interface Noticia {
  slug: string;
  titulo: string;
  /** Data de publicação no formato AAAA-MM-DD. */
  data: string;
  resumo: string;
  /** Um parágrafo por item. */
  corpo: string[];
  anexos?: AnexoNoticia[];
}

export const NOTICIAS: Noticia[] = [
  {
    slug: "resultado-medalhistas-mencao-honrosa",
    titulo: "Divulgados os medalhistas e as menções honrosas da 1ª OLICMAT",
    data: "2026-12-03",
    resumo:
      "Conheça os 15 medalhistas do Ranking Geral Estadual e os 16 participantes contemplados com Menção Honrosa e bolsa de Iniciação Científica.",
    corpo: [
      "A Comissão Organizadora da 1ª Olimpíada de Licenciandos em Matemática (OLICMAT) torna público o resultado da olimpíada, após a avaliação das videoaulas e dos portfólios da Fase 2 pela banca examinadora.",
      "Os 15 primeiros colocados no Ranking Geral Estadual recebem medalha e prêmio em dinheiro: 5 medalhas de ouro (R$ 3.000,00 cada), 5 de prata (R$ 2.000,00 cada) e 5 de bronze (R$ 1.000,00 cada), além de bolsa de Iniciação Científica da FAPEPI. A classificação considera a Nota Final, calculada como 0,40 × Fase 1 + 0,60 × Fase 2, com os critérios de desempate do Edital nº 01/2026.",
      "Também foram contemplados com Menção Honrosa e bolsa de Iniciação Científica da FAPEPI 16 participantes: os quatro mais bem classificados de cada instituição participante (UFPI, IFPI, UESPI e UFDPar), excluídos os medalhistas.",
      "A relação completa, com os medalhistas em ordem de classificação e as menções honrosas por instituição, também em ordem de classificação, está disponível em PDF. Cada participante pode consultar as próprias notas da Fase 1 e da Fase 2 no painel da OLICMAT, no menu Resultado.",
      `A cerimônia de premiação e encerramento da 1ª OLICMAT será realizada em ${dataDe("premiacao")}. Parabéns a todos os licenciandos que participaram desta primeira edição!`,
    ],
    anexos: [
      {
        rotulo: "Baixar a relação de medalhistas e menções honrosas",
        href: "/arquivos/resultado-medalhistas-mencao-honrosa-2026.pdf",
        detalhe: "PDF · 2 páginas",
      },
    ],
  },
  {
    slug: "errata-02-edital-cronograma",
    titulo: "Errata nº 02 ao Edital nº 01/2026: novo cronograma da etapa final da 1ª OLICMAT",
    data: "2026-11-30",
    resumo: `A avaliação da Fase 2 vai até ${dataDe("avaliacao-fase2").split(" a ")[1]}. O resultado preliminar sai em ${dataDe("resultado")}, e a cerimônia de premiação passa para ${dataDe("premiacao")}.`,
    corpo: [
      "A Universidade Federal do Piauí (UFPI), por meio do Centro de Educação Aberta e a Distância (CEAD), torna pública a Errata nº 02 ao Edital nº 01/2026, que altera o item 12 (Cronograma) da 1ª Olimpíada de Licenciandos em Matemática (OLICMAT).",
      `Com a errata, a avaliação da Fase 2 pela banca examinadora passa a ocorrer de ${dataDe("avaliacao-fase2")}. O resultado preliminar e a divulgação dos medalhistas passam para ${dataDe("resultado")}, e a cerimônia de premiação e encerramento da 1ª OLICMAT, para ${dataDe("premiacao")}.`,
      "A errata também consolida no cronograma as datas das etapas já realizadas: divulgação das inscrições validadas em 06/10/2026, Fase 1 em 08/11/2026, resultado da Fase 1 em 11/11/2026, orientações da Fase 2 de 13/11/2026 a 16/11/2026 e envio dos vídeos e portfólios de 18/11/2026 a 20/11/2026. As demais etapas permanecem inalteradas.",
      "O cronograma completo e atualizado está disponível na página Cronograma e no Regulamento. Acompanhe os canais oficiais da OLICMAT.",
    ],
    anexos: [
      {
        rotulo: "Baixar a Errata nº 02 ao Edital nº 01/2026",
        href: "/arquivos/errata-02-edital-01-2026.pdf",
        detalhe: "PDF · 2 páginas · assinada em 30/11/2026",
      },
    ],
  },
  {
    slug: "errata-classificados-fase-2",
    titulo: "Errata: relação dos classificados para a Fase 2 da 1ª OLICMAT",
    data: "2026-11-12",
    resumo:
      "Inclusão de um participante por critério de desempate. A relação retificada passa a contar com 182 classificados.",
    corpo: [
      "A Comissão Organizadora da 1ª Olimpíada de Licenciandos em Matemática (OLICMAT) torna pública a errata da relação dos classificados para a Fase 2, divulgada em 11/11/2026, para incluir, em razão de critério de desempate, o participante LUCAS VINÍCIUS FERNANDES BEIRÃO (IFPI).",
      "Com a inclusão, a relação passa a contar com 182 classificados: IFPI (79), UFPI (53), UFDPar (36) e UESPI (14). A relação retificada, disponível em PDF, substitui a anterior.",
      `As orientações da Fase 2 serão divulgadas de ${dataDe("orientacoes-fase2")}, e o envio dos vídeos e portfólios ocorrerá de ${dataDe("envio-fase2")}. Acompanhe os canais oficiais da OLICMAT.`,
    ],
    anexos: [
      {
        rotulo: "Baixar a relação retificada dos classificados para a Fase 2",
        href: "/arquivos/classificados-fase2-2026-retificada.pdf",
        detalhe: "PDF · 7 páginas · retificada em 12/11/2026",
      },
    ],
  },
  {
    slug: "classificados-fase-2",
    titulo: "Divulgada a relação dos classificados para a Fase 2 da 1ª OLICMAT",
    data: "2026-11-11",
    resumo:
      "181 participantes foram classificados para a Fase 2. Consulte a relação completa, organizada por instituição.",
    corpo: [
      "A Comissão Organizadora da 1ª Olimpíada de Licenciandos em Matemática (OLICMAT) torna pública a relação dos participantes classificados para a Fase 2, totalizando 181 licenciandos: IFPI (78), UFPI (53), UFDPar (36) e UESPI (14).",
      "A relação está disponível em PDF, organizada por instituição e em ordem alfabética pelo nome do participante.",
      `As orientações da Fase 2 serão divulgadas de ${dataDe("orientacoes-fase2")}, e o envio dos vídeos e portfólios ocorrerá de ${dataDe("envio-fase2")}. Acompanhe os canais oficiais da OLICMAT.`,
      "Atualização em 12/11/2026: esta relação foi retificada para incluir um participante por critério de desempate, totalizando 182 classificados. Consulte a relação retificada abaixo.",
    ],
    anexos: [
      {
        rotulo: "Baixar a relação retificada dos classificados para a Fase 2",
        href: "/arquivos/classificados-fase2-2026-retificada.pdf",
        detalhe: "PDF · 7 páginas · retificada em 12/11/2026",
      },
      {
        rotulo: "Relação original divulgada em 11/11/2026",
        href: "/arquivos/classificados-fase2-2026.pdf",
        detalhe: "PDF · 7 páginas · substituída pela versão retificada",
      },
    ],
  },
  {
    slug: "resolucao-prova-fase-1",
    titulo: "Divulgada a resolução comentada da prova da Fase 1 da 1ª OLICMAT",
    data: "2026-11-09",
    resumo:
      "Consulte as 20 questões da prova da Fase 1 com o gabarito e o comentário pedagógico-matemático de cada uma.",
    corpo: [
      `A Comissão Organizadora da 1ª Olimpíada de Licenciandos em Matemática (OLICMAT) torna pública a resolução comentada da prova da Fase 1, aplicada em ${dataDe("fase1")}.`,
      "O documento, disponível em PDF, apresenta as 20 questões da prova, o gabarito e um comentário pedagógico-matemático sobre cada uma delas.",
      "Atenção ao conferir suas respostas: durante a prova, a ordem das alternativas foi embaralhada para cada participante. Por isso, as letras da resolução podem não coincidir com as que apareceram na sua tela. Compare o conteúdo da alternativa escolhida, e não apenas a letra. A ordem das questões foi a mesma para todos.",
      `O resultado da Fase 1 e a convocação para a Fase 2 serão divulgados em ${dataDe("resultado-fase1")}, conforme o cronograma oficial.`,
    ],
    anexos: [
      {
        rotulo: "Baixar a resolução comentada da Fase 1",
        href: "/arquivos/resolucao-fase1-2026.pdf",
        detalhe: "PDF · 18 páginas",
      },
    ],
  },
  {
    slug: "inscricoes-confirmadas",
    titulo: "Divulgada a relação das inscrições confirmadas da 1ª OLICMAT",
    data: "2026-10-06",
    resumo:
      "566 inscrições foram confirmadas. Consulte a relação completa, em ordem alfabética, com o número de inscrição de cada candidato.",
    corpo: [
      "A Comissão Organizadora da 1ª Olimpíada de Licenciandos em Matemática (OLICMAT) torna pública a relação das inscrições confirmadas, totalizando 566 candidatos habilitados a participar da competição.",
      "A relação está disponível em PDF, organizada em ordem alfabética pelo nome do candidato, e informa o número de inscrição, o curso e a situação de cada inscrição. Guarde o seu número de inscrição: ele identifica você em todas as etapas do certame.",
      `A Fase 1, prova on-line, será aplicada em ${dataDe("fase1")}. Todas as divulgações oficiais são realizadas nos canais institucionais da OLICMAT.`,
      "Caso não localize a sua inscrição ou identifique alguma incorreção nos dados, procure a coordenação do seu curso ou a Comissão Organizadora pelos canais oficiais da OLICMAT.",
    ],
    anexos: [
      {
        rotulo: "Baixar a relação de inscrições confirmadas",
        href: "/arquivos/inscricoes-confirmadas-2026.pdf",
        detalhe: "PDF · 20 páginas",
      },
    ],
  },
];

/** Notícias da mais recente para a mais antiga. */
export function noticiasOrdenadas(): Noticia[] {
  return [...NOTICIAS].sort((a, b) => b.data.localeCompare(a.data));
}

export function noticiaPorSlug(slug: string): Noticia | undefined {
  return NOTICIAS.find((n) => n.slug === slug);
}

/** "2026-10-06" → "06/10/2026", sem passar por Date (evita deslocar o dia por fuso). */
export function formatarDataNoticia(iso: string): string {
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}
