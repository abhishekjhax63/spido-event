import { useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";

/**
 * Premium route transition: each navigation remounts the page under a short
 * cinematic wipe so the site never hard-cuts between pages.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <div key={pathname} className="page-in">
      {children}
    </div>
  );
}
