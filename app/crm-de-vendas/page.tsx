import PublicSeoPage, { metadataPublicSeoPage, type PublicSeoPageData } from '../components/PublicSeoPage';

const data: PublicSeoPageData = {
  "slug": "crm-de-vendas",
  "eyebrow": "CRM de Vendas",
  "title": "CRM de Vendas para organizar clientes e retornos",
  "description": "Organize clientes em quadros e acompanhe as negociações e os próximos retornos.",
  "intro": "Mantenha a carteira organizada e acompanhe o próximo passo de cada atendimento.",
  "benefits": [
    [
      "Carteira de clientes",
      "Reúna os contatos em quadros para facilitar a consulta."
    ],
    [
      "Quadros de vendas",
      "Organize os clientes conforme o andamento da negociação."
    ],
    [
      "Acompanhamento de retornos",
      "Identifique os contatos que precisam de acompanhamento."
    ]
  ],
  "steps": [
    [
      "Monte seu quadro",
      "Organize contatos conforme a etapa de negociação."
    ],
    [
      "Acompanhe os retornos",
      "Revise os contatos que precisam de uma próxima ação."
    ]
  ],
  "faq": [
    [
      "Como acompanho minhas negociações?",
      "Organize os contatos em quadros e acompanhe os retornos conforme o avanço de cada negociação."
    ]
  ],
  "cta": "Conheça CRM de Vendas no AvantaLab."
};

export const metadata = metadataPublicSeoPage(data);

export default function Page() {
  return <PublicSeoPage data={data} />;
}
