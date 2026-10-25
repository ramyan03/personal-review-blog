import { Suspense } from "react";
import Link from "next/link";
import Eyebrow from "@/components/eyebrow";
import PosterWall from "@/components/poster-wall";
import Reveal from "@/components/reveal";
import ScrollDown from "@/components/scroll-down";
import SocialLinks from "@/components/social-links";
import GenreStack from "@/components/genre-stack";
import ReviewIndex from "@/components/review-index";
import HashTarget from "@/components/hash-target";
import SnapScope from "@/components/snap-scope";
import { GENRES, type Genre } from "@/lib/genre";
import type { Review } from "@/lib/format";
import { getLandingQuote, getReviews } from "@/lib/reviews";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import type { Metadata } from "next";

/* absolute, or the shared template would render "Ramyan Reviews . Ramyan Reviews". */
export const metadata: Metadata = {
  title: { absolute: SITE_NAME },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

/*
 * The landing page runs: hero, quote, the stacked genre cards, then the review
 * index itself. The count panel is gone; the hero and the genre cards carry
 * the numbers. The index used to be a click away behind a closing panel, which
 * left no sign that there was anything below the fold; now the page simply
 * keeps going into it. /reviews is kept alive as a redirect here, so old
 * links and ?genre= still work, but there is only one index.
 */

export default async function LandingPage() {
  const reviews = await getReviews();
  const quote = await getLandingQuote();

  const byGenre = Object.fromEntries(
    GENRES.map((genre) => [
      genre,
      reviews.filter((review) => review.genre === genre),
    ]),
  ) as Record<Genre, Review[]>;

  const covers = reviews
    .map((review) => review.cover)
    .filter((cover): cover is string => Boolean(cover));

  return (
    <>
      <HashTarget />
      <SnapScope untilId="genres" />

      <main>
        {/* Hero */}
        <section
          id="top"
          className="panel relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-10 text-center"
        >
          <PosterWall covers={covers} />

          {/*
            The title sits on a solid card so the poster wall behind it can run
            bright. The two links are the shortcut past the intro: straight to
            the index, or straight to the newest review.
          */}
          <div className="relative z-[1] flex max-w-[760px] flex-col items-center rounded-[28px] bg-ink px-7 py-10 sm:px-14 sm:py-12">
            <h1 className="m-0 max-w-[13ch] font-serif text-display leading-[0.92] font-medium tracking-[-0.02em] text-fg-bright italic">
              Ramyan Reviews
            </h1>
            <p className="mt-6 max-w-[520px] font-serif text-lg leading-[1.6] text-fg-quote">
              Books, films, and anime, reviewed as I finish them.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-x-7 gap-y-3 text-xs font-semibold tracking-[0.08em] uppercase">
              <a href="#all-reviews" className="text-accent transition-colors hover:text-fg-bright">
                ( Browse {reviews.length} reviews )
              </a>
              {reviews[0] ? (
                <Link href={`/reviews/${reviews[0].slug}`} className="text-fg-quote transition-colors hover:text-fg-bright">
                  ( Latest: {reviews[0].title} )
                </Link>
              ) : null}
            </div>
            <SocialLinks className="mt-8" />
          </div>

          {/*
            Only the scroll cue is left at the foot. The corner labels it used
            to share the row with could not be read over a wall this bright,
            and the count they carried is now the first link on the card.
          */}
          <div className="absolute inset-x-0 bottom-8 z-[1] flex justify-center">
            <div className="flex flex-col items-center gap-3 rounded-[18px] bg-ink px-5 pt-3 pb-4">
              <Eyebrow>Scroll</Eyebrow>
              <ScrollDown targetId="quote" label="Down to the quote" />
            </div>
          </div>
        </section>

        {/* The handpicked quote, edited in /keystatic under Landing quote. */}
        {quote ? (
          <section
            id="quote"
            className="panel relative flex min-h-screen flex-col items-center justify-center bg-ink px-6 py-20 text-center"
          >
            <Reveal>
              <div className="max-w-[760px]">
                <p className="mt-0 mb-7 font-serif text-2xl leading-[1.5] text-fg-bright italic">
                  &ldquo;{quote.text}&rdquo;
                </p>
                {quote.review ? (
                  <>
                    <p className="mb-8 text-sm text-fg-soft">
                      on <em className="font-serif">{quote.review.title}</em>,{" "}
                      {quote.review.subject}
                    </p>
                    <Link
                      href={`/reviews/${quote.review.slug}`}
                      className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.08em] text-accent uppercase transition-colors hover:text-fg-bright"
                    >
                      Read the full review
                      <svg
                        width="12"
                        height="9"
                        viewBox="0 0 12 9"
                        aria-hidden="true"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.5}
                      >
                        <path d="M1 4.5h10M7 1l3.5 3.5L7 8" />
                      </svg>
                    </Link>
                  </>
                ) : null}
              </div>
            </Reveal>

            <div className="absolute bottom-10">
              <ScrollDown targetId="genres" label="Down to the genres" />
            </div>
          </section>
        ) : null}

        <GenreStack byGenre={byGenre} />

        {/*
          The index, on the same page rather than behind a click. The top
          padding is there because the bar is fixed and this panel snaps to the
          top of the viewport, so the heading has to clear it rather than sit
          underneath it.
        */}
        <section
          id="all-reviews"
          className="panel pt-24 pb-20 lg:pt-28 lg:pb-[120px]"
        >
          <div className="mx-auto max-w-[1420px] px-5 sm:px-10 lg:px-[72px]">
            <Eyebrow className="mb-4">The index</Eyebrow>
            <h2 className="m-0 font-serif text-xl leading-[1.15] font-medium tracking-[-0.01em] text-fg-bright lg:text-2xl">
              Reviews
            </h2>
            <p className="mt-3 mb-6 max-w-[560px] font-serif text-base leading-[1.5] text-fg-muted lg:text-lg">
              Everything so far. Search, filter by genre or rating, or change the
              order.
            </p>
          </div>
          <Suspense fallback={null}>
            <ReviewIndex reviews={reviews} />
          </Suspense>
        </section>
      </main>
    </>
  );
}
