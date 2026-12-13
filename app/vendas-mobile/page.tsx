import PublicSeoPage, { metadataPublicSeoPage, type PublicSeoPageData } from '../components/PublicSeoPage';

const data: PublicSeoPageData = {
  "slug": "vendas-mobile",
  "eyebrow": "AvantaVendas",
  "title": "AvantaVendas para representantes comerciais",
  "description": "Organize carteira de clientes, catálogo, pedidos, consignados e pagamentos pelo celular.",
  "intro": "Acompanhe sua carteira e registre as operações comerciais durante as visitas aos clientes.",
  "benefits": [
    [
      "Clientes e catálogo",
      "Consulte sua carteira, apresente produtos e organize materiais de divulgação."
    ],
    [
      "Pedidos e consignados",
      "Registre pedidos, acompanhe produtos em consignação e converta quantidades vendidas em pedido."
    ],
    [
      "Pagamentos e agenda",
      "Registre pagamentos, compartilhe comprovantes e acompanhe seus compromissos."
    ]
  ],
  "steps": [
    [
      "Organize a carteira",
      "Cadastre seus clientes e prepare seu catálogo."
    ],
    [
      "Registre a visita",
      "Crie pedidos ou registre consignações e pagamentos."
    ]
  ],
  "faq": [
    [
      "Posso usar o AvantaVendas individualmente?",
      "Sim. Você pode criar sua conta diretamente no aplicativo e usar o acesso individual gratuito."
    ],
    [
      "O app pode receber o catálogo da empresa?",
      "Sim. Com o vínculo autorizado, a equipe pode acessar o catálogo e os materiais disponibilizados pela empresa."
    ]
  ],
  "cta": "Conheça AvantaVendas no AvantaLab.",
  "actionHref": "/baixar/avantavendas",
  "actionLabel": "Baixar AvantaVendas",
  gallery: [
  {
    "src": "/images/landing/modulos/web-av-0.jpg",
    "label": "Tela inicial",
    "alt": "Tela inicial",
    "description": "Acesse clientes, pedidos, pagamentos, relatórios e divulgação durante suas visitas.",
    "variant": "portrait"
  },
  {
    "src": "/images/landing/modulos/web-av-1.jpg",
    "label": "Dashboard e metas",
    "alt": "Dashboard e metas",
    "description": "Acompanhe metas, vendas, saldo a receber, ticket médio e consignados.",
    "variant": "portrait"
  },
  {
    "src": "/images/landing/modulos/web-av-2.jpg",
    "label": "Ava, assistente comercial",
    "alt": "Ava, assistente comercial",
    "description": "Consulte vendas, recebimentos, pendências, pedidos e margem em linguagem natural.",
    "variant": "portrait"
  },
  {
    "src": "/images/landing/modulos/web-av-3.jpg",
    "label": "Agenda comercial",
    "alt": "Agenda comercial",
    "description": "Organize compromissos e consulte alertas de aniversário.",
    "variant": "portrait"
  },
  {
    "src": "/images/landing/modulos/web-av-4.jpg",
    "label": "Pagamentos e comprovantes",
    "alt": "Pagamentos e comprovantes",
    "description": "Consulte a forma de pagamento e compartilhe o comprovante com o cliente.",
    "variant": "portrait"
  },
  {
    "src": "/images/landing/modulos/web-av-5.jpg",
    "label": "Carteira de clientes",
    "alt": "Carteira de clientes",
    "description": "Consulte contatos e saldos e registre pedidos ou pagamentos pelo perfil do cliente.",
    "variant": "portrait"
  }
]
};

export const metadata = metadataPublicSeoPage(data);

export default function Page() {
  return <PublicSeoPage data={data} />;
}
