/**
 * ============================================================================
 *  CONFIGURAÇÃO DA BARBEARIA — EDITE ESTE ARQUIVO PARA PERSONALIZAR O SITE
 * ============================================================================
 *
 * Este é o ÚNICO arquivo que precisa ser alterado para adaptar este template
 * a uma barbearia real (nome, endereço, textos, redes sociais, etc).
 * Nenhum componente deve ter texto de marca "hardcoded" — todos consomem
 * este objeto. Serviços, equipe e horário de funcionamento NÃO estão aqui —
 * eles vêm do banco de dados e são editados pelo dono direto no site, em
 * `/admin` (ver server/server.js e web/src/pages/admin).
 *
 * Tudo abaixo é RASCUNHO/PLACEHOLDER de exemplo.
 */

export const barbershopConfig = {
  brand: {
    name: "BARBER & CO.",
    foundedYear: "1920",
    tagline: "O Ritual do Homem Moderno",
  },

  hero: {
    headline: "O Ritual do\nHomem Moderno",
    subheadline:
      "Experiência premium em cada detalhe, unindo a tradição de 1920 com a precisão contemporânea.",
    ctaLabel: "Agendar Horário",
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAW9YbU5Zy51fEBf6RYbJO-aTNJxJ57VTDnBHJDQQ6I9QaJCBugtH3gzR-nUJQ9PIAlqDojUEl09L4iG-17PPfaRhA6g7Z1pi0MKr88JHOhwFc5YHsgMvtKqx0doAqEGsHyGEoSKQLEo5C7Mh7KzKZf0QJf5PaDUbMTrk9iENUO1dmXevheIK73vdg1lqNF26q0Qe3vdnm95pQLGR_NikEMHr_nBk3SHw_PG-UVGoP6Gq19Ieev03edaQ",
    imageAlt:
      "Fotografia em preto e branco de alto contraste de uma estação de barbeiro tradicional em uma barbearia premium.",
  },

  navigation: [
    { label: "Serviços", href: "#services", icon: "content_cut" },
    { label: "Nossa Equipe", href: "#team", icon: "group" },
    { label: "Assinatura", href: "#membership", icon: "star" },
    { label: "Depoimentos", href: "#testimonials", icon: "format_quote" },
    { label: "Contato", href: "#contact", icon: "location_on" },
  ],

  membership: {
    title: "Clube de Assinatura",
    priceLabel: "R$ 299",
    priceSuffix: "/ mês",
    perks: [
      "Cortes Ilimitados",
      "Prioridade de Agendamento",
      "Degustação de Single Malt",
    ],
    ctaLabel: "TORNAR-SE MEMBRO",
  },

  signatureService: {
    title: "The Gentleman's Cut",
    description:
      "Nosso serviço de assinatura exclusivo para clientes que valorizam a impecabilidade diária.",
    ctaLabel: "Ver Assinatura",
  },

  testimonial: {
    quote:
      "O melhor atendimento que já tive. Ambiente sofisticado e profissionais que realmente entendem de visagismo.",
    author: "Ricardo Sanches",
    role: "Advogado",
    rating: 5,
  },

  contact: {
    addressLines: ["Av. Brigadeiro Faria Lima, 3477", "Itaim Bibi, São Paulo - SP"],
    mapsUrl: "https://maps.google.com",
    whatsappNumber: "+55 11 99999-9999",
    whatsappHref: "https://wa.me/5511999999999",
  },

  footer: {
    legalLinks: [
      { label: "Política de Privacidade", href: "#" },
      { label: "Termos de Serviço", href: "#" },
      { label: "Acessibilidade", href: "#" },
    ],
    copyright: `© ${new Date().getFullYear()} BARBER & CO. TODOS OS DIREITOS RESERVADOS.`,
  },
} as const;

export type BarbershopConfig = typeof barbershopConfig;
