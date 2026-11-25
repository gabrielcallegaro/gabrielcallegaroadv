import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";

import html from "@/static/calculadora-trabalhista.html?raw";

export const Route = createFileRoute("/loginadmin-callegaro")({
  server: {
    handlers: {
      GET: async () =>
        new Response(html, {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store",
            "X-Robots-Tag": "noindex, nofollow",
          },
        }),
    },
  },
});
