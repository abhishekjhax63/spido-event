import { useCallback, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Loader } from "@/components/spido/Loader";
import { Hero } from "@/components/spido/Hero";
import { CautionBanner } from "@/components/spido/CautionBanner";
import { SwingTransition } from "@/components/spido/SwingTransition";
import { Experiences } from "@/components/spido/Experiences";
import { Gaming, StateChampionship } from "@/components/spido/Gaming";
import { AiMasterclass, Hackathon, Rounds } from "@/components/spido/Innovation";
import { Faq, FinalCta, HallOfChampions, Partners, Schedule } from "@/components/spido/Misc";

// No og:image here: hosting injects the project's social preview.
export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const [play, setPlay] = useState(false);
  const done = useCallback(() => setPlay(true), []);
  return (
    <>
      <Loader onDone={done} />
      <Hero play={play} />
      <CautionBanner />
      <Experiences />
      <SwingTransition word="ARENA" scene="Scene 02 — Swinging into the arena" tone="crimson" />
      <Gaming />
      <StateChampionship />
      <SwingTransition
        word="FUTURE"
        scene="Scene 03 — Crossing into the lab"
        tone="electric"
        reverse
      />
      <Hackathon />
      <Rounds />
      <AiMasterclass />
      <HallOfChampions />
      <Schedule />
      <Partners />
      <Faq />
      <FinalCta />
    </>
  );
}
