import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/spido/Misc";
import { Experiences } from "@/components/spido/Experiences";

export const Route = createFileRoute("/events/")({
  component: Events,
});

function Events() {
  return (
    <>
      <PageHero kicker="Two days · four experiences" title="Explore the" accent="Events" />
      <Experiences heading={false} />
    </>
  );
}
