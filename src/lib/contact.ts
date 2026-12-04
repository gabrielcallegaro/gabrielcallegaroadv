// Dados de contato — altere aqui o número do WhatsApp do escritório.
export const WHATSAPP_NUMBER = "5551993049947"; // formato internacional, somente dígitos

// Mensagem enviada pelos botões quando o visitante NÃO veio do Bing:
// "Olá, preciso de ajuda para meu caso trabalhista."
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=Ol%C3%A1,%20preciso%20de%20ajuda%20para%20meu%20caso%20trabalhista.`;

// Mensagem enviada pelos botões quando o visitante veio do Bing (utm_source=bing):
// "Olá, quero mais informações sobre meu caso trabalhista."
export const WHATSAPP_URL_BING = `https://wa.me/${WHATSAPP_NUMBER}?text=Ol%C3%A1,%20quero%20mais%20informa%C3%A7%C3%B5es%20sobre%20meu%20caso%20trabalhista.`;

export const WHATSAPP_MESSAGE_BANCARIO = encodeURIComponent(
  "Olá, preciso de ajuda para meu caso trabalhista bancário.",
);
export const WHATSAPP_URL_BANCARIO = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MESSAGE_BANCARIO}`;

export const WHATSAPP_MESSAGE_PREVIDENCIARIO = encodeURIComponent(
  "Olá, preciso de ajuda com meu benefício do INSS.",
);
export const WHATSAPP_URL_PREVIDENCIARIO = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MESSAGE_PREVIDENCIARIO}`;

export const LAWYER = {
  name: "Gabriel Callegaro de Souza",
  oab: "OAB/RS 142.158",
  area: "Advocacia Trabalhista",
  region: "Rio Grande do Sul",
};
