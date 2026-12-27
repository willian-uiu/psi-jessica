/**
 * Configurações centralizadas do site da Psicóloga Jéssica Alves da Costa.
 *
 * Para substituir o encurtador pelo link direto oficial do WhatsApp antes do merge,
 * atualize `whatsappUrl` para:
 *   'https://wa.me/55DDDNUMERO?text=Ol%C3%A1%2C%20J%C3%A9ssica!%20Gostaria%20de%20informa%C3%A7%C3%B5es%20sobre%20atendimento%20psicol%C3%B3gico.'
 */
export const SITE_CONFIG = {
  brandName: 'Jéssica Alves',
  fullName: 'Jéssica Alves da Costa',
  profession: 'Psicóloga Clínica',
  crp: 'CRP 13/11854',
  domain: 'https://jessicalvespsi.com',
  // Link unificado em todos os CTAs (substituir por https://wa.me/55... antes do merge)
  whatsappUrl: 'https://bit.ly/3Vhuqjy',
  instagramUrl: 'https://www.instagram.com/jessicalves.psi',
  lattesUrl: 'https://lattes.cnpq.br/0454683791391631',
  // Flag para habilitar/desabilitar o botão flutuante discreto de WhatsApp pós-Hero
  showFloatingWhatsapp: true,
};

/**
 * Parâmetros editáveis dos efeitos visuais (Three.js em fundo claro + GSAP editorial).
 * Centralizados aqui para facilitar ajustes finos de estética e intensidade.
 */
export const EFFECTS_CONFIG = {
  three: {
    minViewportWidth: 768,
    particleCount: 42,
    waveOpacity: 0.48,
    particleOpacity: 0.34,
    mouseLerp: 0.035,
    speed: 0.28,
  },
  gsap: {
    heroStagger: 0.12,
    revealY: 26,
    revealDuration: 0.9,
    cardStagger: 0.11,
    imageZoomFrom: 1.07,
  },
};
