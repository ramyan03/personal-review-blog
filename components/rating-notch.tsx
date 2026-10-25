import { formatRating } from "@/components/stars";

/**
 * The score as a numeral, cut into the corner of a cover. Five tiny stars were
 * the hardest thing on the page to read; a figure in the accent reads at a
 * glance from across the grid. The notch takes the page colour so the numeral
 * looks punched out of the artwork rather than laid on top of it.
 */
export default function RatingNotch({
  rating,
  size = "md",
}: {
  rating: number;
  size?: "md" | "lg";
}) {
  const large = size === "lg";
  return (
    <span
      className={`absolute flex items-baseline gap-1 bg-ink ${
        large
          ? "-bottom-6 -left-3 rounded-tr-[20px] pt-2.5 pr-4 pl-3"
          : "-bottom-5 -left-2.5 rounded-tr-[18px] pt-2 pr-3.5 pl-2.5"
      }`}
      role="img"
      aria-label={`${formatRating(rating)} out of 5`}
    >
      <span
        aria-hidden="true"
        className={`leading-[0.85] font-bold tracking-[-0.05em] text-accent ${
          large ? "text-numeral-lg" : "text-numeral"
        }`}
      >
        {formatRating(rating)}
      </span>
      <span aria-hidden="true" className="text-sm font-semibold text-fg-faint">
        /5
      </span>
    </span>
  );
}
