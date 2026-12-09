import { createFileRoute } from "@tanstack/react-router";
import { HallOfChampions, PageHero } from "@/components/spido/Misc";
import { MEDIA } from "@/data/media";

export const Route = createFileRoute("/leaderboard")({
  component: () => (
    <>
      <PageHero kicker="Leaderboard" title="Hall of" accent="Champions" image={MEDIA.arena}>
        Three podiums. Results will be announced after the event.
      </PageHero>
      <HallOfChampions heading={false} />
    </>
  ),
});
