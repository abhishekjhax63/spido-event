import { createFileRoute } from "@tanstack/react-router";
import { PageHero, Schedule } from "@/components/spido/Misc";
import { MEDIA } from "@/data/media";

export const Route = createFileRoute("/schedule")({
  component: () => (
    <>
      <PageHero kicker="Two-day schedule" title="The" accent="Timeline" image={MEDIA.city}>
        Day 01 is for the arena. Day 02 is for the builders. Exact dates and timings are announcing
        soon.
      </PageHero>
      <Schedule heading={false} />
    </>
  ),
});
