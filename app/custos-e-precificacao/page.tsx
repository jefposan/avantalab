import PublicSeoPage, { metadataPublicSeoPage, type PublicSeoPageData } from '../components/PublicSeoPage';

const data: PublicSeoPageData = {
  "slug": "custos-e-precificacao",
  "eyebrow": "Custos e Precificação",
  "title": "Custos e precificação de produtos e serviços",
  "description": "Componha custos, consulte o histórico e simule preços e margens de venda.",
  "intro": "Entenda quanto custa cada item e compare preços de venda antes de definir sua margem.",
  "benefits": [
    [
      "Cadastro de produtos e serviços",
      "Organize os itens que você vende ou utiliza na sua operação."
    ],
    [
      "Composição de custos",
      "Reúna os componentes do custo e consulte o histórico."
    ],
    [
      "Simulação de preços",
      "Compare cenários de preço e margem antes de definir o valor de venda."
    ]
  ],
  "steps": [
    [
      "Registre os custos",
      "Escolha um item e informe os componentes do custo."
    ],
    [
      "Compare os preços",
      "Simule valores e avalie a margem antes de decidir."
    ]
  ],
  "faq": [
    [
      "Posso simular preços antes de decidir?",
      "Sim. Você pode comparar cenários a partir dos custos cadastrados."
    ]
  ],
  "cta": "Conheça Custos e Precificação no AvantaLab."
};

export const metadata = metadataPublicSeoPage(data);

export default function Page() {
  return <PublicSeoPage data={data} />;
}
