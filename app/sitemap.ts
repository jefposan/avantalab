import type { MetadataRoute } from 'next';

const siteUrl = 'https://avantalab.com.br';
const landingAtualizadaEm = new Date('2026-12-13T12:00:00-03:00');
const paginasGestaoAtualizadasEm = new Date('2026-07-29T12:30:00-03:00');

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, lastModified: landingAtualizadaEm, changeFrequency: 'weekly', priority: 1 },
    { url: `${siteUrl}/laboratorio-de-marcas`, lastModified: landingAtualizadaEm, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${siteUrl}/gestao-financeira`, lastModified: paginasGestaoAtualizadasEm, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${siteUrl}/controle-financeiro-pessoal`, lastModified: paginasGestaoAtualizadasEm, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${siteUrl}/controle-de-ponto`, lastModified: paginasGestaoAtualizadasEm, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${siteUrl}/vendas-mobile`, lastModified: landingAtualizadaEm, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${siteUrl}/vendas-e-emissao-de-notas`, lastModified: landingAtualizadaEm, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${siteUrl}/custos-e-precificacao`, lastModified: landingAtualizadaEm, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${siteUrl}/crm-de-vendas`, lastModified: landingAtualizadaEm, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${siteUrl}/gestao-de-projetos`, lastModified: landingAtualizadaEm, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${siteUrl}/suporte`, lastModified: paginasGestaoAtualizadasEm, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${siteUrl}/termos`, lastModified: paginasGestaoAtualizadasEm, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${siteUrl}/privacidade`, lastModified: paginasGestaoAtualizadasEm, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${siteUrl}/cookies`, lastModified: paginasGestaoAtualizadasEm, changeFrequency: 'yearly', priority: 0.3 },
  ];
}
