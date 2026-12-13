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
  "actionLabel": "Baixar AvantaVendas"
};

export const metadata = metadataPublicSeoPage(data);

export default function Page() {
  return <PublicSeoPage data={data} />;
}
