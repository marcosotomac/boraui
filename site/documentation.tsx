import { agentPrompt, installCommand, referenceUrl } from "../content/agent-prompt";
import { readFile } from "node:fs/promises";
import { ViewTransition, type ReactNode } from "react";
import Link from "next/link";
import { components, kinds, REPO, type ComponentDoc, type Kind } from "../content/components";
import { detailPath, isWide, sectionOf, sections } from "../content/sections";
import generated from "../content/generated.json";
import registry from "../registry.json";
import { CodeBlock } from "../registry/boraui/code-block";
import { CopyCommand } from "./copy-command";
import { LibraryIndex } from "./library-index";
import { States } from "./previews";

/** One layer of the page. The name pairs it with the same layer of the next piece: they leave together and settle one after another. */
function Layer({ order, children }: { order: 1 | 2 | 3; children: ReactNode }) {
  return <ViewTransition name={`piece-${order}`} share={`piece piece-${order}`} default="none">{children}</ViewTransition>;
}

export async function Documentation({ doc }: { doc: ComponentDoc }) {
  const item = registry.items.find((item) => item.name === doc.slug)!;
  const source = await readFile(item.files[0].path, "utf8");
  const dependencies = components.filter((c) => item.registryDependencies?.includes(`${REPO}/${c.slug}`));
  const wide = isWide(doc.kind);
  const props = generated.props[doc.slug as keyof typeof generated.props] as { name: string; type: string; optional: boolean; note: string }[];
  const code = `${generated.imports[doc.slug as keyof typeof generated.imports]}\n\n${doc.usage}`;
  return (
    <div className="wrap docs">
      <LibraryIndex>
        {(Object.keys(kinds) as Kind[]).map((kind) => (
          <section key={kind}>
            <p>{kinds[kind]}</p>
            {components.filter((c) => c.kind === kind).map((c) => (
              <Link key={c.slug} href={detailPath(c)} scroll={false} aria-current={c === doc ? "page" : undefined}>{c.name}</Link>
            ))}
          </section>
        ))}
      </LibraryIndex>
      <div className="doc">
        <Layer order={1}>
        <Link className="breadcrumb" href={`/${sectionOf(doc.kind)}`}>← {sections[sectionOf(doc.kind)].title}</Link>
        <h1>{doc.name}</h1>
        <p className="lead">{doc.description}</p>
        <div className="install-actions">
          <CopyCommand command={installCommand(doc.slug)} />
          <CopyCommand prompt command={agentPrompt(doc)} />
        </div>
        <div className="agent-links">
          <Link href="/agents">Set up your agent</Link>
          <a href={referenceUrl(doc.slug)}>Markdown reference</a>
        </div>

        </Layer>
        <Layer order={2}>
        <h2>See it</h2>
        <States slug={doc.slug} wide={wide} />

        </Layer>
        <Layer order={3}>
        <h2>Use it</h2>
        <CodeBlock title={`${doc.name} example`} code={code} />
        <details className="source-panel">
          <summary>Source code</summary>
          {dependencies.length > 0 && (
            <div className="source-links">
              Uses {dependencies.map((dep) => <Link key={dep.slug} href={detailPath(dep)}>{dep.name}</Link>)}
            </div>
          )}
          <CodeBlock title={`${doc.slug}.tsx`} code={source} />
        </details>
        <p><strong>Good for:</strong> {doc.useWhen}</p>
        <p><strong>Not for:</strong> {doc.avoidWhen}</p>

        {props.length > 0 && (
          <>
            <h2>Props</h2>
            <dl className="props">
              {props.map((p) => (
                <div key={p.name}>
                  <dt><code>{p.name}</code>{!p.optional && <span> required</span>}</dt>
                  <dd>{p.note} <code className="type">{p.type}</code></dd>
                </div>
              ))}
            </dl>
          </>
        )}

        {doc.behavior.length > 0 && (
          <>
            <h2>Good to know</h2>
            <ul>{doc.behavior.map((b) => <li key={b}>{b}</li>)}</ul>
          </>
        )}
        </Layer>
      </div>
    </div>
  );
}
