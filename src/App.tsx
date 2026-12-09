import { useEffect } from 'react'
import { SceneCanvas } from './scene/SceneCanvas'
import { Loader } from './ui/Loader'
import { Cursor } from './ui/Cursor'
import { Nav } from './ui/Nav'
import { SpiderEgg } from './ui/SpiderEgg'
import { Hero } from './sections/Hero'
import { GamingArena } from './sections/GamingArena'
import { PrizeReveal } from './sections/PrizeReveal'
import { Schedule } from './sections/Schedule'
import { PortalTransition } from './sections/PortalTransition'
import { Hackathon } from './sections/Hackathon'
import { AIMasterclass } from './sections/AIMasterclass'
import { Partners } from './sections/Partners'
import { Leaderboard } from './sections/Leaderboard'
import { Register } from './sections/Register'
import { Ending } from './sections/Ending'
import { Footer } from './sections/Footer'
import { useSmoothScroll } from './lib/useSmoothScroll'
import { useSceneDirector } from './lib/useSceneDirector'
import { useCinematic } from './lib/store'
import { ScrollTrigger } from './lib/gsap'

export default function App() {
  const entered = useCinematic((s) => s.entered)
  useSmoothScroll(entered)
  useSceneDirector(entered)

  // recalculate scroll triggers once the journey has mounted
  useEffect(() => {
    if (!entered) return
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 420)
    return () => window.clearTimeout(t)
  }, [entered])

  return (
    <>
      <SceneCanvas />
      <Loader />
      <Cursor />
      {entered && <Nav />}
      {entered && <SpiderEgg />}

      <main className="sp-dom-layer">
        <Hero />
        <GamingArena />
        <PrizeReveal />
        <Schedule />
        <PortalTransition />
        <Hackathon />
        <AIMasterclass />
        <Partners />
        <Leaderboard />
        <Register />
        <Ending />
      </main>

      <Footer />
    </>
  )
}
