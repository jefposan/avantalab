import PublicSeoPage, { metadataPublicSeoPage, type PublicSeoPageData } from '../components/PublicSeoPage';

const data: PublicSeoPageData = {
  "slug": "vendas-e-emissao-de-notas",
  "eyebrow": "Vendas e Serviços",
  "title": "ERP para vendas e serviços com emissão de notas fiscais (NF-e)",
  "description": "Acompanhe vendas e serviços, estoque e recebimentos. Conheça a emissão de NF-e de produtos no AvantaLab.",
  "intro": "Gerencie pedidos e serviços, acompanhe a operação e prepare notas fiscais eletrônicas de produtos.",
  "benefits": [
    [
      "Pedidos e serviços",
      "Organize clientes, itens e operações comerciais em um só lugar."
    ],
    [
      "Estoque e recebimentos",
      "Acompanhe a movimentação dos produtos e os valores a receber."
    ],
    [
      "Emissão de NF-e",
      "Confira os dados fiscais, prepare a NF-e e acesse XML e DANFE de notas autorizadas."
    ]
  ],
  "steps": [
    [
      "Registre a operação",
      "Selecione o cliente e os itens da venda ou serviço."
    ],
    [
      "Confira os dados fiscais",
      "Revise os dados da NF-e antes de enviar, quando a emissão estiver habilitada."
    ]
  ],
  "faq": [
    [
      "Que tipo de nota a página apresenta?",
      "Atualmente, o AvantaLab emite NF-e de produtos. A emissão depende da habilitação e da configuração fiscal da empresa."
    ]
  ],
  "cta": "Conheça Vendas e Serviços no AvantaLab.",
  gallery: [
  {
    "src": "/images/landing/modulos/vendas-visao-geral.jpg",
    "label": "Visão geral de Vendas e Serviços",
    "alt": "Visão geral de Vendas e Serviços",
    "description": "Acompanhe a operação comercial, pedidos, recebimentos e serviços pelo computador.",
    "variant": "banner"
  },
  {
    "src": "/images/landing/modulos/vendas-pedidos.jpg",
    "label": "Pedidos e vendas",
    "alt": "Pedidos e vendas",
    "description": "Registre vendas com clientes, itens e valores e acompanhe o andamento dos pedidos.",
    "variant": "banner"
  },
  {
    "src": "/images/landing/modulos/vendas-produtos.jpg",
    "label": "Produtos e serviços",
    "alt": "Produtos e serviços",
    "description": "Organize o catálogo e consulte produtos e serviços cadastrados.",
    "variant": "banner"
  },
  {
    "src": "/images/landing/modulos/tela-nfe.png",
    "label": "Emissão de NF-e de produtos",
    "alt": "Emissão de NF-e de produtos",
    "description": "Revise o resumo da nota antes de emitir. Após a autorização, acesse e compartilhe XML e DANFE.",
    "variant": "banner"
  }
]
};

export const metadata = metadataPublicSeoPage(data);

export default function Page() {
  return <PublicSeoPage data={data} />;
}
