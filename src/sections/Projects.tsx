import { ButtonLink } from '../components/Button';
import { Diagram } from '../components/Diagram';
import { Section, SectionHeading } from '../components/Section';
import { type Project, projects } from '../data/projects';
import { useLanguage } from '../i18n/useLanguage';

interface ProjectsProps {
  selectedId: string;
  onSelect: (id: string) => void;
}

export function Projects({ selectedId, onSelect }: ProjectsProps) {
  const { t } = useLanguage();
  const selected = projects.find(({ id }) => id === selectedId) ?? projects[0];

  return (
    <Section id={t.sections.projects.slug}>
      <SectionHeading {...t.sections.projects} />
      <div
        data-solid
        className="mt-8 grid border border-line bg-paper md:grid-cols-[minmax(0,300px)_minmax(0,1fr)]"
      >
        <div role="group" aria-label={t.projects.choose} className="border-line md:border-r">
          {projects.map((project) => (
            <ProjectTab
              key={project.id}
              project={project}
              selected={project === selected}
              onSelect={onSelect}
            />
          ))}
        </div>
        <ProjectDetails project={selected} />
      </div>
    </Section>
  );
}

interface ProjectTabProps {
  project: Project;
  selected: boolean;
  onSelect: (id: string) => void;
}

function ProjectTab({ project, selected, onSelect }: ProjectTabProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(project.id)}
      className="group flex min-h-12.5 w-full items-center justify-between gap-3 border-b border-line px-4.5 text-left underline-offset-5 hover:underline aria-pressed:bg-ink aria-pressed:font-extrabold aria-pressed:text-paper md:min-h-15"
    >
      {project.id}/
      <span className="text-[14px] text-soft group-aria-pressed:text-paper">{project.language}</span>
    </button>
  );
}

function ProjectDetails({ project }: { project: Project }) {
  const { language, t } = useLanguage();
  return (
    <div aria-live="polite" className="grid content-start gap-5 p-[clamp(18px,3vw,36px)]">
      <h3 className="text-heading">{project.id}</h3>
      <p className="text-soft">{project.description[language]}</p>
      <Diagram key={project.id} nodes={project.diagram[language]} />
      <ul aria-label={t.projects.stack} className="flex flex-wrap gap-2">
        {project.stack.map((item) => (
          <li key={item} className="border border-line px-2.75 py-1 text-[14px]/[1.6]">
            {item}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-3">
        {project.site && (
          <ButtonLink primary href={project.site}>
            {t.projects.site}
          </ButtonLink>
        )}
        <ButtonLink primary={!project.site} href={project.code}>
          {t.projects.code}
        </ButtonLink>
      </div>
    </div>
  );
}
