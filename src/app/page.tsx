import { Chat } from "@/components/Chat";
import { Footer, Header } from "@/components/Chrome";
import { Compare } from "@/components/Compare";
import { Contact } from "@/components/Contact";
import { Estimator } from "@/components/Estimator";
import { HeroFilm } from "@/components/HeroFilm";
import { Process } from "@/components/Process";
import { Projects } from "@/components/Projects";
import { Reveal } from "@/components/Reveal";
import { Services } from "@/components/Services";
import { Stats } from "@/components/Stats";
import { TowerFilm } from "@/components/TowerFilm";
import { Tracker } from "@/components/Tracker";
import { Voices } from "@/components/Voices";

export default function Home() {
  return (
    <>
      <Header />
      <main id="isi">
        <HeroFilm />
        <Stats />
        <Services />
        <Compare />
        <TowerFilm />
        <Projects />
        <Process />
        <Estimator />
        <Tracker />
        <Voices />
        <Contact />
      </main>
      <Footer />
      <Chat />
      <Reveal />
    </>
  );
}
