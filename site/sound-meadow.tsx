/** A wave standing like tall grass. It bends when someone comes near. */
export function SoundMeadow() {
  return (
    <div className="door__wave" aria-hidden="true">
      {Array.from({ length: 34 }, (_, i) => {
        const hill = Math.exp(-(((i - 9) / 5) ** 2)) + Math.exp(-(((i - 22) / 7) ** 2)) * 0.72;
        return <i key={i} style={{ height: `${10 + hill * (62 + Math.sin(i * 2.4) * 24)}%`, animationDelay: `${i * 42}ms` }} />;
      })}
    </div>
  );
}
