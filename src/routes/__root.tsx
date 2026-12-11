import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Outlet, Link, createRootRouteWithContext } from "@tanstack/react-router";

import { Nav } from "@/components/spido/Nav";
import { Footer } from "@/components/spido/Footer";
import { PageTransition } from "@/components/spido/PageTransition";
import { usePageMeta } from "@/lib/meta";

function NotFoundComponent() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      <div className="glass notch relative max-w-lg p-10 text-center">
        <p className="hud text-crimson">Signal lost</p>
        <h1 className="font-display text-metal mt-4 text-8xl">404</h1>
        <h2 className="font-display mt-3 text-3xl text-platinum">Page not found</h2>
        <p className="mt-3 text-sm text-silver">
          The page you're looking for doesn't exist, or has been moved to another part of the
          multiverse.
        </p>
        <Link
          to="/"
          className="btn3d btn3d--sm mt-8 inline-flex"
        >
          Return home
        </Link>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  usePageMeta();

  return (
    <QueryClientProvider client={queryClient}>
      {/* One unified shell: nav + routed page + footer, over a film-grain layer. */}
      <div className="grain">
        <Nav />
        <main>
          <PageTransition>
            <Outlet />
          </PageTransition>
        </main>
        <Footer />
      </div>
    </QueryClientProvider>
  );
}
