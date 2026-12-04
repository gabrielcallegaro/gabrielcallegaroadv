import { type AnchorHTMLAttributes, forwardRef } from "react";
import { WHATSAPP_URL } from "@/lib/contact";
import { useWhatsAppLink } from "@/hooks/use-whatsapp-link";

export const WhatsAppLink = forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement>>(
  ({ href, onClick, ...props }, ref) => {
    // Todo botão de WhatsApp do site resolve o href por aqui: quem veio do
    // Bing recebe o link do Bing, os demais recebem o link padrão.
    const resolvedHref = useWhatsAppLink(href ?? WHATSAPP_URL);
    const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (typeof window !== "undefined" && (window as any).dataLayer) {
        (window as any).dataLayer.push({ event: "whatsapp_click" });
      }
      onClick?.(e);
    };
    return <a ref={ref} {...props} href={resolvedHref} onClick={handleClick} />;
  }
);
WhatsAppLink.displayName = "WhatsAppLink";
