/**
 * Configurações centralizadas do site da Psicóloga Jéssica Alves da Costa.
 * Integrado ao ecossistema de agendamento online (agendamentoPSI-C-).
 */
const BOOKING_URL = 'https://agendamento.jessicalvespsi.com';

export const SITE_CONFIG = {
  brandName: 'Jéssica Alves',
  fullName: 'Jéssica Alves da Costa',
  profession: 'Psicóloga Clínica',
  crp: 'CRP 13/11854',
  domain: 'https://jessicalvespsi.com',
  // URL do sistema de agendamento online (CTA principal)
  bookingUrl: BOOKING_URL,
  privacyUrl: `${BOOKING_URL}/privacidade`,
  // Canal secundário para dúvidas (link direto WhatsApp, sem encurtador)
  whatsappUrl:
    'https://wa.me/5583996630364?text=Oi%21%20Estou%20pensando%20em%20dar%20o%20primeiro%20passo%20para%20cuidar%20da%20minha%20sa%C3%BAde%20mental.%20Gostaria%20de%20entender%20melhor%20como%20o%20seu%20trabalho%20pode%20me%20auxiliar%20nesse%20processo.',
  instagramUrl: 'https://www.instagram.com/jessicalves.psi',
  lattesUrl: 'https://lattes.cnpq.br/0454683791391631',
  // Flag para habilitar/desabilitar o botão flutuante discreto de WhatsApp pós-Hero
  showFloatingWhatsapp: true,
};

/**
 * Parâmetros editáveis dos efeitos visuais (WebGL nativo leve + animações CSS/IO).
 */
export const EFFECTS_CONFIG = {
  webgl: {
    minViewportWidth: 768,
    particleCount: 38,
    waveOpacity: 0.4,
    particleOpacity: 0.3,
    mouseLerp: 0.035,
    speed: 0.25,
  },
  motion: {
    staggerStepMs: 85,
  },
};
