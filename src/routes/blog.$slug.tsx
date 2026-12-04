import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { WhatsAppFloat } from "@/components/site/WhatsAppFloat";
import { getPostBySlug, posts, type BlogPost } from "@/content/blog";
import { WHATSAPP_URL } from "@/lib/contact";
import { useWhatsAppLink } from "@/hooks/use-whatsapp-link";

export const Route = createFileRoute("/blog/$slug")({
  head: ({ params }) => {
    const post = getPostBySlug(params.slug);
    if (!post) return { meta: [
      { title: "Artigo não encontrado | Gabriel Callegaro" },
      { name: "description", content: "O artigo solicitado não está disponível no blog de Gabriel Callegaro." },
      { property: "og:title", content: "Artigo não encontrado | Gabriel Callegaro" },
      { property: "og:description", content: "Consulte os artigos sobre direitos trabalhistas no blog de Gabriel Callegaro." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ] };
    const url = `https://callegaroadvocacia.com.br/blog/${post.slug}`;
    return {
      meta: [
        { title: `${post.title} | Blog — Gabriel Callegaro` },
        { name: "description", content: post.description },
        { property: "og:title", content: post.title },
        { property: "og:description", content: post.description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
        { property: "article:published_time", content: post.date },
      ],
      links: [{ rel: "canonical", href: `/blog/${post.slug}` }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: post.title,
            description: post.description,
            author: { "@type": "Person", name: post.author ?? "Gabriel Callegaro" },
            publisher: {
              "@type": "Organization",
              name: "Gabriel Callegaro Advocacia",
            },
            datePublished: post.date,
            dateModified: post.date,
            mainEntityOfPage: url,
          }),
        },
      ],
    };
  },
  loader: ({ params }): { post: BlogPost } => {
    const post = getPostBySlug(params.slug);
    if (!post) throw notFound();
    return { post };
  },
  notFoundComponent: () => (
    <main className="bg-white min-h-screen">
      <Header />
      <section className="pt-40 pb-20 text-center px-6">
        <h1 className="font-display text-3xl">Artigo não encontrado</h1>
        <Link to="/blog" className="mt-6 inline-block text-[var(--brand-wine)] underline">
          Voltar ao blog
        </Link>
      </section>
      <Footer />
    </main>
  ),
  errorComponent: ({ error }) => (
    <main className="bg-white min-h-screen">
      <Header />
      <section className="pt-40 pb-20 text-center px-6">
        <h1 className="font-display text-3xl">Erro ao carregar artigo</h1>
        <p className="mt-2 text-neutral-600">{error instanceof Error ? error.message : String(error)}</p>
      </section>
      <Footer />
    </main>
  ),
  component: PostPage,
});

function PostPage() {
  const { slug } = Route.useParams();
  const ctaHref = useWhatsAppLink(WHATSAPP_URL);
  const post = getPostBySlug(slug);
  if (!post) return null;

  // O botão do fim do artigo vem pronto no HTML do post: troca-se pelo link
  // do Bing quando a visita veio do Bing.
  const content = post.content.replaceAll(WHATSAPP_URL, ctaHref);

  const trackWhatsAppClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const link = target.closest("a");
    if (!link?.href.includes("wa.me")) return;
    const trackingWindow = window as Window & {
      dataLayer?: Array<Record<string, string>>;
    };
    trackingWindow.dataLayer?.push({ event: "whatsapp_click" });
  };

  return (
    <main className="bg-white min-h-screen">
      <Header />
      <article className="pt-32 pb-20">
        <div className="mx-auto max-w-3xl px-6">
          <Link to="/blog" className="text-sm text-[var(--brand-wine)] hover:underline">
            ← Voltar ao blog
          </Link>
          <p className="mt-6 text-xs uppercase tracking-wider text-neutral-500">
            {new Date(post.date).toLocaleDateString("pt-BR", {
              timeZone: "UTC",
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
            {post.author ? ` · ${post.author}` : ""}
          </p>
          <h1 className="mt-3 font-display text-4xl md:text-5xl font-semibold text-[var(--brand-darker)]">
            {post.title}
          </h1>
          <p className="mt-4 text-lg text-neutral-600">{post.description}</p>

          <div
            onClick={trackWhatsAppClick}
            className="blog-content mt-10 text-neutral-800 leading-relaxed space-y-5 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-[var(--brand-darker)] [&_h2]:mt-10 [&_h2]:mb-2 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-[var(--brand-darker)] [&_h3]:mt-7 [&_h3]:mb-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2 [&_a]:text-[var(--brand-wine)] [&_a]:underline [&_strong]:font-semibold [&_blockquote]:border-l-4 [&_blockquote]:border-[var(--brand-wine)] [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-neutral-700 [&_img]:w-full [&_img]:rounded-lg [&_img]:my-8 [&_img]:shadow-sm [&_.cta-button]:no-underline [&_.cta-button]:inline-flex [&_.cta-button]:items-center [&_.cta-button]:justify-center [&_.cta-button]:gap-2 [&_.cta-button]:bg-[var(--brand-wine)] [&_.cta-button]:text-white [&_.cta-button]:px-8 [&_.cta-button]:py-3.5 [&_.cta-button]:rounded-full [&_.cta-button]:border [&_.cta-button]:border-white/10 [&_.cta-button]:font-medium [&_.cta-button]:shadow-elegant [&_.cta-button]:transition-smooth [&_.cta-button]:mt-6 hover:[&_.cta-button]:-translate-y-0.5 hover:[&_.cta-button]:shadow-glow active:[&_.cta-button]:scale-[0.98]"
            dangerouslySetInnerHTML={{ __html: content }}
          />

          {posts.length > 1 && (
            <div className="mt-16 pt-8 border-t border-neutral-200">
              <p className="text-sm text-neutral-500">Outros artigos</p>
              <ul className="mt-4 space-y-2">
                {posts
                  .filter((p) => p.slug !== post.slug)
                  .slice(0, 3)
                  .map((p) => (
                    <li key={p.slug}>
                      <Link
                        to="/blog/$slug"
                        params={{ slug: p.slug }}
                        className="text-[var(--brand-wine)] hover:underline"
                      >
                        {p.title}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          )}
        </div>
      </article>
      <Footer />
      <WhatsAppFloat />
    </main>
  );
}