/** "Our 2027" on the Table: the way in, above the daily games. */
import { Link } from "@tanstack/react-router";
import { useNewYear } from "@/lib/newYear";
import { ON_PASTEL, PASTEL, pastelButton } from "@/components/Pastel";
import { Glyph3D } from "@/components/Glyph3D";

export function NewYearCard() {
  const { open, year } = useNewYear();
  if (!open) return null;
  return (
    <section className="px-5 mb-8" aria-label={`Our ${year}`}>
      <Link
        to="/app/new-year"
        className="block relative rounded-[28px] p-5 active:scale-[0.99] transition-transform"
        style={{ background: PASTEL.butter, color: ON_PASTEL }}
      >
        <h2
          className="display"
          style={{ fontSize: 29, lineHeight: 1.04, letterSpacing: "-0.02em", maxWidth: "9.5em" }}
        >
          Who's coming with you into {year}?
        </h2>
        <p className="font-semibold mt-2" style={{ opacity: 0.8, maxWidth: "15em" }}>
          Thank someone. Promise someone something.
        </p>
        <span className="mt-4" style={pastelButton}>
          Open Our {year}
        </span>
        <span className="absolute right-3 bottom-3" aria-hidden="true">
          <Glyph3D name="cheers" size={104} />
        </span>
      </Link>
    </section>
  );
}
