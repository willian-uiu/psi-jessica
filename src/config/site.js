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
  // Canal secundário para dúvidas (substituir por https://wa.me/55... antes do merge)
  whatsappUrl: 'https://bit.ly/3Vhuqjy',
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
