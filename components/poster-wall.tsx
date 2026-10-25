const ROWS = 3;

/**
 * The hero background: every cover on the site, dealt into rows that drift
 * sideways in alternating directions behind the title. A review blog's most
 * characteristic material is the artwork, so the hero is made of it rather
 * than of decoration. The title sits on a solid card above it, which is what
 * lets the wall run brighter than the old masked columns could. Each row is
 * doubled so the loop has no seam, and the whole thing is decorative, hidden
 * from assistive tech, and stopped under prefers-reduced-motion.
 */
export default function PosterWall({ covers }: { covers: string[] }) {
  if (covers.length === 0) return null;

  // Each row starts at a different point in the list, so the same cover never
  // lines up vertically across rows.
  const rows = Array.from({ length: ROWS }, (_, row) => {
    const offset = Math.floor((covers.length / ROWS) * row);
    return [...covers.slice(offset), ...covers.slice(0, offset)];
  });

  return (
    <div className="poster-wall" aria-hidden="true">
      {rows.map((row, index) => (
        <div key={index} className={`poster-row poster-row-${index + 1}`}>
          {[...row, ...row].map((cover, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={`${cover}-${i}`}
              src={cover}
              alt=""
              loading={i < 8 ? "eager" : "lazy"}
              decoding="async"
            />
          ))}
        </div>
      ))}
    </div>
  );
}
