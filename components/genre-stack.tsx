import Link from "next/link";
import Cover from "@/components/cover";
import IndexLink from "@/components/index-link";
import { GENRES, genrePanel, type Genre } from "@/lib/genre";
import type { Review } from "@/lib/format";

const COVERS = 3;

/** One line under each genre's name; his own descriptions from the old count panel. */
const LINES: Record<Genre, string> = {
  Books: "Novels, mostly finished on the GO.",
  Film: "Seen in a cinema wherever possible.",
  Anime: "Series and features together.",
};

const IDS: Record<Genre, string> = { Books: "books", Film: "film", Anime: "anime" };

/**
 * The three genres as cards that stack as you scroll. Each one sticks a little
 * lower than the last, so the next slides up over it and the earlier ones stay
 * peeking above as edges. This replaces a full screen per genre, which spent
 * three viewports saying one word each; a stack keeps the beat but costs one
 * screen plus the scroll it takes to deal the cards.
 *
 * The cards carry their own covers and counts, so the separate count panel
 * that used to sit above them is gone.
 */
export default function GenreStack({ byGenre }: { byGenre: Record<Genre, Review[]> }) {
  return (
    <section id="genres" aria-label="Genres" className="genre-stack mx-auto max-w-[1420px] px-5 pt-16 pb-8 sm:px-10 lg:px-[72px]">
      {GENRES.map((genre, i) => {
        const reviews = byGenre[genre] ?? [];
        const panel = genrePanel(genre);
        const covers = reviews.filter((r) => r.cover).slice(0, COVERS);
        return (
          <article
            key={genre}
            id={IDS[genre]}
            className="genre-card"
            style={{ background: panel.card, ["--stack-i" as string]: i }}
          >
            <span aria-hidden="true" className="genre-card-word font-serif italic">
              {genre}
            </span>

            <div className="relative flex min-w-0 flex-1 flex-col lg:basis-[340px]">
              <p className="m-0 flex items-baseline gap-4 text-xs font-semibold tracking-[0.14em] uppercase" style={{ color: panel.stat }}>
                <span className="text-sm tracking-normal">(0{i + 1})</span>
                {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
              </p>
              <h2
                className="m-0 mt-4 font-serif text-display leading-[0.92] font-medium tracking-[-0.02em] italic"
                style={{ color: panel.heading }}
              >
                {genre}
              </h2>
              <p className="mt-5 max-w-[34ch] font-serif text-lg leading-[1.5] text-fg-quote">{LINES[genre]}</p>
              <IndexLink
                genre={genre}
                className="mt-8 self-start text-xs font-semibold tracking-[0.08em] text-accent uppercase transition-colors hover:text-fg-bright lg:mt-auto"
              >
                ( See all {genre} )
              </IndexLink>
            </div>

            <div className="relative grid flex-1 grid-cols-3 content-center gap-3 sm:gap-4 lg:basis-[480px]">
              {covers.map((review) => (
                <Link key={review.slug} href={`/reviews/${review.slug}`} className="genre-card-cover relative block" aria-label={`${review.title}: read the review`}>
                  <Cover title={review.title} genre={review.genre} cover={review.cover} rounded="rounded-[14px]" className="w-full" letterClassName="text-[48px]" sizes="(min-width: 1024px) 14vw, 28vw" />
                </Link>
              ))}
            </div>
          </article>
        );
      })}
    </section>
  );
}
