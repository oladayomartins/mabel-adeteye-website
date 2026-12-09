import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import JournalFlipbook, { type JournalSection } from "@/components/JournalFlipbook";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Take This With You — a guided journal from the MAA Insight Room",
  description:
    "Preview Take This With You, the MAA Insight Room guided journal: notes on finding your words, earning trust and making your experience count. Turn the pages online.",
  path: "/journal",
});

const PAGE_COUNT = 64;
const pages = Array.from(
  { length: PAGE_COUNT },
  (_, i) => `/journal/p${String(i + 1).padStart(2, "0")}.jpg`,
);

const sections: JournalSection[] = [
  { label: "Cover", page: 1 },
  { label: "Contents", page: 5 },
  { label: "Part One · How we are understood", page: 6 },
  { label: "Part Two · What people come to trust", page: 20 },
  { label: "Part Three · What comes next", page: 34 },
  { label: "Pages to return to", page: 48 },
  { label: "The toolkit", page: 55 },
  { label: "A final question", page: 60 },
  { label: "Notes from the room", page: 61 },
  { label: "About MAA", page: 62 },
  { label: "Back cover", page: 64 },
];

const crumbs = [
  { name: "Home", path: "/" },
  { name: "MAA Insight Room", path: "/insight-room" },
  { name: "Journal", path: "/journal" },
];

export default function JournalPage() {
  return (
    <>
      <Breadcrumbs crumbs={crumbs} />

      <section className="shell pt-8 pb-10 md:pt-12">
        <p className="eyebrow">MAA Insight Room · A guided journal</p>
        <h1 className="h1 mt-3">Take This With You</h1>
        <p className="lede mt-3 max-w-[58ch]">
          Notes on finding your words, earning trust and making your experience count. First
          edition, 2026 · 64 pages, A5.
        </p>
      </section>

      <section className="band band-ink">
        <JournalFlipbook pages={pages} sections={sections} pageWidth={559} pageHeight={794} />
      </section>

      <section className="shell py-14 md:py-20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link href="/insight-room#register" className="btn btn-primary">
            Join the next Insight Room
          </Link>
          <p className="text-[0.875rem] text-[color:var(--color-muted)]">
            Free · First Friday of every month, 7:00 p.m. WAT.
          </p>
        </div>
      </section>
    </>
  );
}
