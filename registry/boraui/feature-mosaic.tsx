import type { ReactNode } from "react";

export type MosaicCell = { title: string; text: string; /** Whatever shows it working. An illustration, or the piece itself. */ art: ReactNode };
export type FeatureMosaicProps = {
  title: string;
  description?: string;
  /** Six fill it. The wide ones change sides on every row. */
  cells: MosaicCell[];
  className?: string;
};

/** What a product does, one thing per tile, and every tile can be touched. */
export function FeatureMosaic({ title, description, cells, className }: FeatureMosaicProps) {
  return (
    <section className={className ? `bora-mosaic ${className}` : "bora-mosaic"}>
      <style href="bora-feature-mosaic" precedence="default">
        {css}
      </style>
      <header><h2>{title}</h2>{description && <p>{description}</p>}</header>
      <div className="bora-mosaic__grid">{cells.map((cell) => <article key={cell.title}><div>{cell.art}</div><h3>{cell.title}</h3><p>{cell.text}</p></article>)}</div>
    </section>
  );
}

const css = `
.bora-mosaic { --_tile: #f8f5f0; --_word: #2a221b; --_quiet: #6f6458; container-type: inline-size; width: 100%; color: var(--_word); font-size: 16px; line-height: 24px; } :where(.dark, [data-theme="dark"]) .bora-mosaic { --_tile: #191715; --_word: #f3ece2; --_quiet: #b5aa9d; }
.bora-mosaic > header { display: grid; gap: 10px; max-width: 620px; margin-bottom: 34px; } .bora-mosaic h2 { margin: 0; font-size: clamp(28px, 4.2cqi, 42px); line-height: 1.12; font-weight: 500; letter-spacing: -0.032em; text-wrap: balance; } .bora-mosaic > header p { margin: 0; color: var(--_quiet); font-size: 17px; line-height: 26px; text-wrap: pretty; }
.bora-mosaic__grid { display: grid; gap: 14px; } .bora-mosaic article { display: grid; grid-template-rows: 1fr auto auto; min-width: 0; padding: 28px 14px 22px; border-radius: 26px; background: var(--_tile); } .bora-mosaic article > div { display: grid; align-items: center; min-width: 0; padding-bottom: 28px; } .bora-mosaic h3 { margin: 0; font-size: 17px; line-height: 24px; font-weight: 560; letter-spacing: -0.015em; } .bora-mosaic article > p { margin: 3px 0 0; color: var(--_quiet); font-size: 15px; line-height: 22px; text-wrap: pretty; }
@container (min-width: 600px) { .bora-mosaic__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@container (min-width: 820px) { .bora-mosaic__grid { grid-template-columns: repeat(24, 1fr); } .bora-mosaic article { grid-column: span 11; padding: 40px 34px 30px; } .bora-mosaic article:nth-child(4n + 2), .bora-mosaic article:nth-child(4n + 3) { grid-column: span 13; } }
`;
