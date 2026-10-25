import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Cover from "@/components/cover";
import ReviewBody from "@/components/review-body";
import GenreTag from "@/components/genre-tag";
import MoreInGenre from "@/components/more-in-genre";
import RatingNotch from "@/components/rating-notch";
import BackToIndex from "@/components/back-to-index";
import { reader } from "@/lib/reader";
import { byline, formatDate } from "@/lib/format";
import { readsUrl } from "@/lib/reads";
import { getReview, getReviews } from "@/lib/reviews";
import { REVIEWS_HREF } from "@/lib/links";
import { SITE_NAME } from "@/lib/site";
import { artworkDimensions } from "@/lib/artwork";

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const slugs = await reader.collections.reviews.list();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const review = await getReview(slug);
  if (!review) return {};

  /*
   * Shared into a feed, a review should preview as itself: its own artwork and
   * its own opening line. Without this every link on the site produced the
   * same generic card, which is what a link with nothing behind it looks like.
   */
  const description = review.excerpt;

  // No images here on purpose: opengraph-image.tsx in this folder composes the
  // card, and setting images explicitly would override it with the bare cover.
  return {
    title: review.title,
    description,
    alternates: { canonical: "/reviews/" + slug },
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      title: review.title,
      description,
      url: "/reviews/" + slug,
      publishedTime: review.date || undefined,
      authors: ["Ramyan Chelva"],
    },
    twitter: {
      card: "summary_large_image",
      title: review.title,
      description,
    },
  };
}

export default async function ReviewPage({ params }: Params) {
  const { slug } = await params;
  const review = await getReview(slug);
  if (!review) notFound();

  const [all, sizes] = await Promise.all([getReviews(), artworkDimensions()]);
  const readsHref = readsUrl(slug);
  const index = all.findIndex((item) => item.slug === slug);
  const newer = index > 0 ? all[index - 1] : null;
  const older = index >= 0 && index < all.length - 1 ? all[index + 1] : null;

  return (
    <main className="mx-auto max-w-[1420px] px-5 pt-8 pb-24 sm:px-10 lg:px-[72px] lg:pt-12 lg:pb-[140px]">
      {/*
        The cover leads, beside the writing rather than above it, with the
        score cut into its corner. On a wide screen the left column is sticky,
        which does the job the old running rail did: on a long review the
        cover and the score stay in view. The way back to the index rides at
        the top of that column, so it is never scrolled away. On a phone it
        stacks: back link, cover, then the writing.
      */}
      <div className="flex flex-col gap-14 lg:flex-row lg:items-start lg:gap-[88px]">
        <aside className="review-aside flex-none">
          <BackToIndex className="mb-8 inline-flex items-center gap-2 text-xs tracking-[0.1em] text-fg-soft uppercase transition-colors hover:text-fg lg:mb-6" />
          <div className="relative">
            <Cover
              title={review.title}
              genre={review.genre}
              cover={review.cover}
              rounded="rounded-[20px]"
              className="w-full"
              priority
              letterClassName="text-[96px]"
              sizes="(min-width: 1024px) 400px, 62vw"
            />
            {review.rating ? <RatingNotch rating={review.rating} size="lg" /> : null}
          </div>

          <dl className="mt-16 hidden grid-cols-[auto_1fr] gap-x-5 gap-y-2.5 text-sm lg:grid">
            <dt className="text-fg-faint">Genre</dt>
            <dd className="m-0"><GenreTag genre={review.genre} /></dd>
            <dt className="text-fg-faint">By</dt>
            <dd className="m-0 text-fg">{byline(review)}</dd>
            <dt className="text-fg-faint">Reviewed</dt>
            <dd className="m-0 text-fg">{formatDate(review.date)}</dd>
          </dl>
          {readsHref ? (
            <p className="mt-6 hidden lg:block">
              <a href={readsHref} className="border-b border-hairline pb-px text-sm text-fg-muted transition-colors hover:border-accent hover:text-accent">
                In my reading list &rarr;
              </a>
            </p>
          ) : null}
        </aside>

        <article className="min-w-0 flex-1 lg:max-w-[720px]">
          <div className="flex flex-wrap items-center gap-x-[14px] gap-y-2">
            <GenreTag genre={review.genre} size="md" />
            <span className="text-xs text-fg-faint lg:hidden">
              {byline(review)} &middot; {formatDate(review.date)}
            </span>
          </div>

          <h1 className="mt-4 mb-0 font-serif text-title leading-[0.95] font-medium tracking-[-0.02em] text-fg-bright italic">
            {review.title}
          </h1>

          {/* His chosen line for the review, set as a standfirst. */}
          {review.excerpt ? (
            <p className="mt-6 mb-0 font-serif text-lg leading-[1.45] text-fg-quote italic lg:text-xl lg:leading-[1.4]">{review.excerpt}</p>
          ) : null}

          {readsHref ? (
            <p className="mt-5 lg:hidden">
              <a href={readsHref} className="border-b border-hairline pb-px text-sm text-fg-muted transition-colors hover:border-accent hover:text-accent">
                In my reading list &rarr;
              </a>
            </p>
          ) : null}

          <div className="mt-11 border-t border-rule pt-10">
            <ReviewBody document={review.body} sizes={sizes} />
          </div>

          <MoreInGenre genre={review.genre} currentSlug={slug} reviews={all} />

          <nav className="mt-14 flex items-center justify-between gap-6 border-t border-rule pt-8 text-sm text-fg-soft">
            {newer ? (
              <Link
                href={`/reviews/${newer.slug}`}
                className="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-normal [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:1] transition-colors hover:text-fg"
              >
                ← {newer.title}
              </Link>
            ) : (
              <span />
            )}
            {older ? (
              <Link
                href={`/reviews/${older.slug}`}
                className="min-w-0 flex-1 overflow-hidden text-right text-ellipsis whitespace-normal [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:1] transition-colors hover:text-fg"
              >
                {older.title} →
              </Link>
            ) : (
              <span />
            )}
          </nav>
        </article>
      </div>
    </main>
  );
}
