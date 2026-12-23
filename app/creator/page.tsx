import type { Metadata } from "next";
import { active, commits, contributions, creator, made, path, projects, repos, streak, studies, total } from "../../content/creator";
import { TextReveal } from "../../registry/boraui/text-reveal";
import { TechLogo } from "../../registry/boraui/tech-logo";
import { drawings } from "../../site/creator-drawings";
import { CreatorScene } from "../../site/creator-scene";
import { CopyEmail, Links, Story, Marks, Place, Stack, Year } from "../../site/creator-work";

export const metadata: Metadata = {
  title: "Creator",
  description: "Marco Soto Maceda builds AI agents and the interfaces around them, from Lima.",
};

const wrote = { "vista-movil": "javascript", "sound-dock": "swift", "pi-orchestrator": "typescript", "agent-mem": "rust", "unity-ai": "csharp", "t3code-themes": "python" } as const;
const known = { TypeScript: "typescript", Python: "python", JavaScript: "javascript", "Jupyter Notebook": "jupyter" } as const;

const links = [
  { app: "github", href: creator.github, name: "GitHub" },
  { app: "linkedin", href: creator.linkedin, name: "LinkedIn" },
  { app: "x", href: creator.x, name: "X" },
] as const;

export default function CreatorPage() {
  return (
    <div className="maker">
      <CreatorScene className="maker-hero">
        <p className="maker-hello">AI Software Engineer in Lima, Peru</p>
        <h1><TextReveal>{creator.name}</TextReveal></h1>
        <p className="maker-lead">I build AI agents that work with a company’s real data, and the screens that help people trust them. I made BoraUI to share how.</p>
        <div className="maker-actions">
          <a className="maker-button" href={`mailto:${creator.email}`}>Write to me</a>
          <a className="maker-button" data-quiet href="#work">See my work</a>
        </div>
        <Links links={[...links]} />
      </CreatorScene>

      <div className="maker-facts">
        <p><Place of="titanius" size={46} /><span><b>AI Software Engineer</b>Titanius Consulting</span></p>
        <p><Place of="utec" size={46} /><span><b>Information Systems</b>UTEC</span></p>
        <p>
          <svg viewBox="0 0 92 50" role="img" aria-label="Speaks Spanish and English"><path d="M4 18C4 8 11 3 21 3h16c10 0 16 6 16 15S47 33 37 33H20l-10 8 2-10C7 28 4 24 4 18Z" /><path d="M88 31c0-8-6-13-14-13H56c-8 0-13 5-13 13s5 13 13 13h17l9 5-2-8c5-2 8-6 8-10Z" /><text x="28.500" y="22.500">Hola</text><text x="65.500" y="35.500">Hello</text></svg>
        </p>
      </div>
      <div className="maker-stack"><Stack /></div>

      <section className="maker-section" id="work" aria-labelledby="work-title">
        <header><h2 id="work-title">Selected work</h2></header>
        <Story place="titanius" title="Ask ten million rows a question" tools={["python", "langgraph", "fastapi", "sqlserver", "airflow", "kubernetes"]} demo="query" sample>
          I lead the AI architecture of a copilot that turns a plain question into SQL, checks it and answers from 10.26 million records.
        </Story>
        <Story place="meditech" title="25 to 40 leads a day stopped getting lost" tools={["python", "langchain", "odoo"]} demo="channels" sample>
          Three agents answer in two or three seconds. A person takes it from there.
        </Story>
        <Story place="utec" title="Contracts, scans and SAP behind one question" tools={["langgraph", "fastapi", "postgresql", "redis", "sap", "docker"]} demo="documents" sample>
          I led BSF Copilot, from the architecture to the delivery, for a logistics company.
        </Story>
        <Story place="utec" title="From an hour of setup to 3 minutes" tools={["unity", "csharp", "mcp"]} demo="threads">
          Preparing Unity took my students up to an hour, so I made an open source tool where an agent does it.
        </Story>
      </section>

      <section className="maker-section" aria-labelledby="year-title">
        <header><h2 id="year-title">A year of building</h2></header>
        <div className="maker-panel">
          <dl className="maker-numbers">
            <div><dt>Contributions</dt><dd>{total}</dd></div>
            <div><dt>Active days</dt><dd>{active}</dd></div>
            <div><dt>Longest streak</dt><dd>{streak} days</dd></div>
            <div><dt>Public repositories</dt><dd>{repos}</dd></div>
          </dl>
          <Year days={contributions} />
        </div>
        <div className="maker-git">
          <div>
            <h3>Latest commits</h3>
            <ol className="maker-log">
              {commits.map((commit) => <li key={commit.repo}><Marks names={[wrote[commit.repo as keyof typeof wrote] ?? "typescript"]} /><a href={commit.url}><b>{commit.message}</b><span>{commit.repo}<time dateTime={commit.date}>{new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(commit.date))}</time></span></a></li>)}
            </ol>
          </div>
          <div>
            <h3>Main language of each repository</h3>
            <div className="maker-made" aria-hidden="true">{made.map((language) => <i key={language.name} style={{ flexGrow: language.share }} />)}</div>
            <ul className="maker-languages">{made.map((language) => <li key={language.name}><i aria-hidden="true" />{language.name in known ? <TechLogo tech={known[language.name as keyof typeof known]} size={20} label={null} /> : null}{language.name}<span>{language.share}%</span></li>)}</ul>
          </div>
        </div>
      </section>

      <section className="maker-section" aria-labelledby="open-title">
        <header><h2 id="open-title">Open source</h2><p>Tools I needed for my own work, free to use.</p></header>
        <ul className="maker-projects">
          {projects.map((project) => (
            <li key={project.id}>
              <a href={project.href}>
                <svg viewBox="0 0 200 145" aria-hidden="true" data-drawing={project.id}>{drawings[project.id]}</svg>
                <span><b>{project.name}</b><Marks names={project.made} /></span>
                <p>{project.text}</p>
              </a>
            </li>
          ))}
        </ul>
        <p className="maker-more"><a href={`${creator.github}?tab=repositories`}>All my repositories</a></p>
      </section>

      <section className="maker-section maker-paths" aria-label="Experience and education">
        {([["Experience", path], ["Education and awards", studies]] as const).map(([title, steps]) => (
          <div key={title}>
            <h2>{title}</h2>
            <ol className="maker-path">
              {steps.map((step) => (
                <li key={step.what}>
                  <span className="maker-path__mark">{step.mark === "aws" ? <TechLogo tech="aws" size={26} label={null} /> : <Place of={step.mark} size={42} />}</span>
                  <small>{step.when}</small><b>{step.what}</b><span>{step.where}</span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </section>

      <CreatorScene className="maker-end" dusk kite={false}>
        <h2>Let’s build something</h2>
        <p className="maker-lead">I take freelance work on agents, data and interfaces. Tell me what you have in mind, in English or Spanish.</p>
        <div className="maker-actions">
          <a className="maker-button" href={`mailto:${creator.email}`}>Write to me</a>
          <CopyEmail email={creator.email} />
          <a className="maker-button" data-quiet href={creator.cv}>Read my CV</a>
        </div>
        <Links links={[...links]} />
      </CreatorScene>
    </div>
  );
}
