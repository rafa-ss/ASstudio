import type { LucideIcon } from "lucide-react";
import { CalendarCheck, Clock3, HandCoins, ScanFace, Scissors, Sparkles } from "lucide-react";

export interface NavLink {
  label: string;
  href: string;
}

export interface ServiceHighlight {
  name: string;
  description: string;
  image: string;
  icon: LucideIcon;
}

export interface GalleryItem {
  src: string;
  alt: string;
  category: "cortes" | "barba" | "acabamento";
  title: string;
}

/**
 * Conteúdo institucional e comercial inicial da homepage.
 *
 * IMPORTANTE: serviços, valores, horários e canais de contato definitivos serão
 * administrados pelo painel (FASE 6) e persistidos no MySQL via API. Nenhum dado
 * pessoal, telefone ou endereço fictício é utilizado aqui.
 */
export const navigation: NavLink[] = [
  { label: "Início", href: "/#inicio" },
  { label: "Serviços", href: "/#servicos" },
  { label: "A casa", href: "/#sobre" },
  { label: "Galeria", href: "/#galeria" },
  { label: "Blog", href: "/blog" },
  { label: "Contato", href: "/#contato" },
];

export const serviceHighlights: ServiceHighlight[] = [
  {
    name: "Corte",
    description:
      "Leitura do seu estilo, caimento e rotina. Do clássico ao contemporâneo, com acabamento preciso e natural.",
    image: "/images/servico-corte.jpg",
    icon: Scissors,
  },
  {
    name: "Barba",
    description:
      "Desenho alinhado ao seu rosto, toalha quente e navalha. Cuidado completo para uma barba com presença.",
    image: "/images/servico-barba.jpg",
    icon: ScanFace,
  },
  {
    name: "Acabamento",
    description:
      "Contornos, nuca e detalhes finais para manter o corte em dia entre uma visita e outra.",
    image: "/images/servico-acabamento.jpg",
    icon: Sparkles,
  },
];

export const galleryItems: GalleryItem[] = [
  {
    src: "/images/galeria-corte-1.jpg",
    alt: "Corte degradê com acabamento texturizado",
    category: "cortes",
    title: "Textura & degradê",
  },
  {
    src: "/images/galeria-barba-1.jpg",
    alt: "Barba desenhada com contorno preciso",
    category: "barba",
    title: "Barba alinhada",
  },
  {
    src: "/images/servico-corte.jpg",
    alt: "Finalização de corte clássico com tesoura",
    category: "cortes",
    title: "Clássico contemporâneo",
  },
  {
    src: "/images/servico-barba.jpg",
    alt: "Ritual de barba com navalha",
    category: "barba",
    title: "Ritual de navalha",
  },
  {
    src: "/images/servico-acabamento.jpg",
    alt: "Detalhe de acabamento na nuca",
    category: "acabamento",
    title: "Precisão nos detalhes",
  },
  {
    src: "/images/galeria-ambiente.jpg",
    alt: "Bancada da AS Studio com espelho e iluminação creme",
    category: "acabamento",
    title: "A casa AS Studio",
  },
];

export const differentials = [
  {
    icon: CalendarCheck,
    title: "Hora marcada",
    description: "Seu tempo respeitado, com agenda organizada e atendimento sem pressa.",
  },
  {
    icon: Clock3,
    title: "Atenção total",
    description: "Um barbeiro por vez: cada detalhe recebe o cuidado que merece.",
  },
  {
    icon: HandCoins,
    title: "Pagamento presencial",
    description: "Você acerta diretamente na barbearia, depois do atendimento.",
  },
];

export const site = {
  name: "AS Studio",
  tagline: "Barbearia",
  instagramUrl: import.meta.env.VITE_INSTAGRAM_URL ?? "",
  whatsappNumber: (import.meta.env.VITE_WHATSAPP_NUMBER ?? "").replace(/\D/g, ""),
};

export function whatsappLink(message: string) {
  if (!site.whatsappNumber) return "";
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/**
 * Depoimentos de demonstração para a primeira versão visual.
 * Substituir por avaliações reais, com consentimento dos clientes, quando o
 * módulo de conteúdo estiver disponível. Nenhum nome ou dado pessoal é usado.
 */
export const testimonials = [
  {
    quote: "Atendimento pontual e um corte que respeita o meu estilo. Saí exatamente como queria.",
    author: "Cliente AS Studio",
  },
  {
    quote: "O cuidado com a barba faz diferença. Toalha quente, navalha e atenção em cada etapa.",
    author: "Cliente AS Studio",
  },
  {
    quote: "Ambiente reservado, conversa boa e acabamento impecável. É o tipo de lugar que dá vontade de voltar.",
    author: "Cliente AS Studio",
  },
];
