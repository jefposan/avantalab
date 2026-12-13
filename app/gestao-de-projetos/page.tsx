import PublicSeoPage, { metadataPublicSeoPage, type PublicSeoPageData } from '../components/PublicSeoPage';

const data: PublicSeoPageData = {
  "slug": "gestao-de-projetos",
  "eyebrow": "Projetos",
  "title": "Gestão de projetos com mapa mental, etapas e tarefas",
  "description": "Planeje projetos, organize ideias em mapas mentais e acompanhe etapas, tarefas e responsáveis.",
  "intro": "Passe das ideias ao planejamento visual e acompanhe as entregas com sua equipe.",
  "benefits": [
    [
      "Mapa mental",
      "Organize ideias e visualize as conexões dentro do projeto."
    ],
    [
      "Etapas e tarefas",
      "Divida o trabalho em partes que a equipe consiga acompanhar."
    ],
    [
      "Responsáveis",
      "Identifique quem responde por cada tarefa e acompanhe seu andamento."
    ]
  ],
  "steps": [
    [
      "Estruture o projeto",
      "Organize as ideias e defina as etapas."
    ],
    [
      "Distribua o trabalho",
      "Crie tarefas e indique os responsáveis."
    ]
  ],
  "faq": [
    [
      "O mapa mental faz parte de Projetos?",
      "Sim. Ele é um recurso de Projetos para organizar ideias e conexões."
    ]
  ],
  "cta": "Conheça Projetos no AvantaLab."
};

export const metadata = metadataPublicSeoPage(data);

export default function Page() {
  return <PublicSeoPage data={data} />;
}
