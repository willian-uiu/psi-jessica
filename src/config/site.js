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
 * Parâmetros editáveis dos efeitos visuais (Escultura 3D Three.js + GSAP editorial).
 * Centralizados aqui para facilitar ajustes finos de estética e intensidade.
 */
export const EFFECTS_CONFIG = {
  three: {
    minViewportWidth: 768,
    breathingSpeed: 0.42,
    distortionStrength: 0.18,
    mouseTilt: 0.28,
    mouseLerp: 0.045,
    particleCount: 28,
    ringOpacity: 0.28,
  },
  gsap: {
    heroStagger: 0.12,
    revealY: 24,
    revealDuration: 0.9,
    cardStagger: 0.1,
    imageZoomFrom: 1.05,
  },
};
