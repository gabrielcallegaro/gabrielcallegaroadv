import { useEffect, useState } from "react";
import { captureWhatsAppSource, getWhatsAppLink } from "@/lib/whatsapp-source";

/**
 * Href do WhatsApp do visitante atual.
 *
 * O primeiro render (server e hidratação) usa o link padrão; depois de montado
 * o link do Bing entra quando a visita veio do Bing. Assim o href nunca
 * diverge entre o HTML do servidor e o primeiro render do navegador.
 */
export function useWhatsAppLink(fallback: string): string {
  const [href, setHref] = useState(fallback);

  useEffect(() => {
    captureWhatsAppSource();
    setHref(getWhatsAppLink(fallback));
  }, [fallback]);

  return href;
}
