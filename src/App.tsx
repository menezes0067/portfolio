import { useState } from 'react';
import { AsciiScene } from './ascii/AsciiScene';
import { Header } from './components/Header';
import { projects } from './data/projects';
import { useLanguage } from './i18n/useLanguage';
import { Contact } from './sections/Contact';
import { Hero } from './sections/Hero';
import { Profile } from './sections/Profile';
import { Projects } from './sections/Projects';
import { Stack } from './sections/Stack';
import { Timeline } from './sections/Timeline';
import { Terminal } from './terminal/Terminal';
import { useTerminal } from './terminal/useTerminal';

export function App() {
  const [projectId, setProjectId] = useState(projects[0].id);
  const { language } = useLanguage();
  const terminal = useTerminal({ openProject: setProjectId });

  return (
    <>
      {/* Recomeça ao trocar de idioma, porque o texto que a poeira contorna muda. */}
      <AsciiScene key={language} />
      <Header />
      <main className="relative z-1">
        <Hero />
        <Profile />
        <Projects selectedId={projectId} onSelect={setProjectId} />
        <Stack />
        <Timeline />
        <Contact />
      </main>
      <Terminal {...terminal} />
    </>
  );
}
