import { BuddyBanner } from "./components/home/BuddyBanner";
import { Hero } from "./components/home/Hero";
import { Welcome } from "./components/home/Welcome";
import { Stats } from "./components/home/Stats";
import { EducationProcess } from "./components/home/EducationProcess";
import { News } from "./components/home/News";
import { Tracks } from "./components/home/Tracks";
import { Companies } from "./components/home/Companies";
import { Directions } from "./components/home/Directions";
import { FacultyPreview } from "./components/home/FacultyPreview";

export default function Home() {
  return (
    <>
      <BuddyBanner />
      <Hero />
      <Welcome />
      <Stats />
      <EducationProcess />
      <News />
      <Tracks />
      <Companies />
      <Directions />
      <FacultyPreview />
    </>
  );
}
