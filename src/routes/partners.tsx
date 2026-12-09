import { createFileRoute } from "@tanstack/react-router";
import { PageHero, Partners } from "@/components/spido/Misc";

export const Route = createFileRoute("/partners")({
  component: () => (
    <>
      <PageHero kicker="Partners & sponsors" title="Powered by" accent="Allies">
        Proposed partners, shown by name until each partnership and its official logo are approved.
      </PageHero>
      <Partners heading={false} />
    </>
  ),
});
