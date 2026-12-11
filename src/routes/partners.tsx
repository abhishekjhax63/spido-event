import { createFileRoute } from "@tanstack/react-router";
import { PageHero, Partners } from "@/components/spido/Misc";

export const Route = createFileRoute("/partners")({
  component: () => (
    <>
      <PageHero kicker="Partners & sponsors" title="Powered by" accent="Allies">
        Official partner logos. Each partnership is being finalised, so no sponsorship commitment
        is implied until it is confirmed.
      </PageHero>
      <Partners heading={false} />
    </>
  ),
});
