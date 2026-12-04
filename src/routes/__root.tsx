import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import interWoff2 from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url";
import playfairWoff2 from "@fontsource/playfair-display/files/playfair-display-latin-700-normal.woff2?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { captureWhatsAppSource } from "../lib/whatsapp-source";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-elegant transition-all hover:-translate-y-0.5 hover:bg-primary/90 active:scale-[0.98]"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-elegant transition-all hover:-translate-y-0.5 hover:bg-primary/90 active:scale-[0.98]"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-input bg-background px-6 py-2.5 text-sm font-medium text-foreground transition-all hover:-translate-y-0.5 hover:bg-accent active:scale-[0.98]"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Gabriel Callegaro de Souza | Advogado Trabalhista | OAB/RS 142.158" },
      {
        name: "description",
        content:
          "Advogado Trabalhista no Rio Grande do Sul. Verbas rescisórias, horas extras, vínculo empregatício, acidentes de trabalho e demais direitos trabalhistas.",
      },
      { name: "theme-color", content: "#8B0000" },
      { property: "og:site_name", content: "Gabriel Callegaro Advocacia Trabalhista" },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "pt_BR" },
      { property: "og:title", content: "Gabriel Callegaro de Souza | Advogado Trabalhista | OAB/RS 142.158" },
      { name: "twitter:title", content: "Gabriel Callegaro de Souza | Advogado Trabalhista | OAB/RS 142.158" },
      { property: "og:description", content: "Advogado Trabalhista no Rio Grande do Sul. Atendimento online e presencial. Verbas rescisórias, horas extras, vínculo, acidente de trabalho e mais." },
      { name: "twitter:description", content: "Advogado Trabalhista no Rio Grande do Sul. Atendimento online e presencial. Verbas rescisórias, horas extras, vínculo, acidente de trabalho e mais." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/360637c4-e994-4363-a880-d98606fb0be9/id-preview-ee70cb7b--8243123b-d7da-4215-adaf-30c030e2e928.lovable.app-1780314375836.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/360637c4-e994-4363-a880-d98606fb0be9/id-preview-ee70cb7b--8243123b-d7da-4215-adaf-30c030e2e928.lovable.app-1780314375836.png" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: interWoff2,
        crossOrigin: "anonymous",
      },
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: playfairWoff2,
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
    scripts: [
      {
        type: "text/javascript",
        // Guarda a origem da visita (utm_source=bing) antes de qualquer renderização.
        children: `try{var s=null;new URLSearchParams(location.search).forEach(function(v,k){if(k.toLowerCase()==="utm_source"&&String(v).toLowerCase()==="bing")s="bing";});if(s)sessionStorage.setItem("origem",s);}catch(e){}`,
      },
      {
        type: "text/javascript",
        children: "(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-PTWB6VN9');",
      },
      {
        async: true,
        src: "https://www.googletagmanager.com/gtag/js?id=AW-18242464644",
      },
      {
        async: true,
        src: "https://www.googletagmanager.com/gtag/js?id=G-HXE3Q6NJC7",
      },
      {
        type: "text/javascript",
        children: "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','AW-18242464644');gtag('config','G-HXE3Q6NJC7');",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body>
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-PTWB6VN9"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
            title="Google Tag Manager"
          />
        </noscript>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  // Guarda a origem da visita (utm_source=bing) em qualquer página do site.
  useEffect(() => {
    captureWhatsAppSource();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
