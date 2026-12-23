"use client";

export type RollingNumberProps = {
  value: number;
  /** Intl.NumberFormat options: currency, compact, decimals. */
  format?: Intl.NumberFormatOptions;
  /** Set it explicitly so the server and the browser agree. */
  locale?: string;
  className?: string;
};

export function RollingNumber({ value, format, locale = "en-US", className }: RollingNumberProps) {
  const text = new Intl.NumberFormat(locale, format).format(value);
  const characters = [...text];
  return (
    <>
      <style href="bora-rolling-number" precedence="default">
        {css}
      </style>
      <span className={className ? `bora-rolling ${className}` : "bora-rolling"}>
        <span className="bora-rolling__sr">{text}</span>
        <span className="bora-rolling__digits" aria-hidden="true">
          {characters.map((character, index) => {
            const key = characters.length - index; // counted from the right, so units stay units
            const digit = "0123456789".indexOf(character);
            if (digit < 0) return <span key={`s${key}`}>{character}</span>;
            return (
              <span key={key} className="bora-rolling__digit">
                <span style={{ transform: `translateY(${-digit * 10}%)` }}>
                  {"0123456789".split("").map((n) => (
                    <span key={n}>{n}</span>
                  ))}
                </span>
              </span>
            );
          })}
        </span>
      </span>
    </>
  );
}

const css = `
.bora-rolling { position: relative; display: inline-block; font-variant-numeric: tabular-nums; white-space: pre; }
.bora-rolling__digits { display: inline-flex; line-height: 1.2; }
.bora-rolling__digit { display: inline-block; height: 1.2em; overflow: hidden; }
.bora-rolling__digit > span { display: block; transition: transform 500ms cubic-bezier(0.22, 1, 0.36, 1); }
.bora-rolling__digit > span > span { display: block; height: 1.2em; }
.bora-rolling__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) {
  .bora-rolling__digit > span { transition: none; }
}
`;
