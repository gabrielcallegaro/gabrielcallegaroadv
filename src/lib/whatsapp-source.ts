import { WHATSAPP_URL, WHATSAPP_URL_BING } from "@/lib/contact";

const ORIGEM_KEY = "origem";

/**
 * Lê o parâmetro utm_source da URL atual e, quando o valor é "bing",
 * grava a origem no sessionStorage para valer durante toda a visita.
 */
export function captureWhatsAppSource(): void {
  if (typeof window === "undefined") return;
  try {
    let origem: string | null = null;
    // Chave e valor comparados sem diferenciar maiúsculas e minúsculas.
    new URLSearchParams(window.location.search).forEach((value, key) => {
      if (key.toLowerCase() === "utm_source" && value.toLowerCase() === "bing") {
        origem = "bing";
      }
    });
    if (origem) window.sessionStorage.setItem(ORIGEM_KEY, origem);
  } catch {
    // sessionStorage indisponível (modo privado / iframe): segue com o link padrão.
  }
}

/** Origem salva nesta aba, ou null quando não foi registrada. */
export function getWhatsAppSource(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(ORIGEM_KEY);
  } catch {
    return null;
  }
}

/**
 * Link do WhatsApp do visitante atual: o do Bing quando ele veio do Bing,
 * o link padrão nos demais casos.
 */
export function getWhatsAppLink(fallback: string = WHATSAPP_URL): string {
  return getWhatsAppSource() === "bing" ? WHATSAPP_URL_BING : fallback;
}
