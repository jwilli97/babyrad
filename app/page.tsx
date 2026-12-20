import { socials } from "@/lib/site";
import { unreleasedI } from "@/lib/unreleased";
import { UnreleasedPlayer } from "./_components/unreleased-player";

export default function Home() {
  const links = socials.filter((s) => s.href);

  return (
    <div className="flex min-h-screen flex-col bg-deep">
      <main className="screen relative flex-[1_0_auto] overflow-hidden">
        <div
          aria-hidden="true"
          className="grid-floor absolute -inset-x-full bottom-0 h-160 opacity-55"
        />
        <div className="relative mx-auto max-w-280 px-[clamp(12px,4vw,40px)] pb-[clamp(120px,13vw,170px)]">
          <div className="relative pt-[clamp(30px,7vw,84px)] pb-[clamp(26px,5vw,60px)] text-center">
            <div aria-hidden="true" className="flare absolute -inset-x-[20%] top-[54%] h-0.5 opacity-85" />
            <h1 className="chrome-text relative font-display text-[clamp(2rem,11vw,7.5rem)] leading-none tracking-[0.04em] [filter:drop-shadow(0_3px_0_rgb(0_6_40/0.85))_drop-shadow(0_0_26px_rgb(120_180_255/0.4))]">
              BABYRAD
            </h1>
          </div>

          <UnreleasedPlayer release={unreleasedI} />
        </div>
      </main>

      <footer className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 px-[clamp(8px,2.6vw,28px)] pt-3 pb-4 text-[13px] tracking-[0.14em] text-steel uppercase">
        <span className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="size-2.5 rounded-full bg-led shadow-[0_0_4px_#ff6bd5,0_0_16px_#ff3cc7,inset_0_-2px_2px_rgb(0_0_0/0.35)]"
          />
          <span className="micro">BR-01 · Black Ice</span>
        </span>
        {links.length > 0 ? (
          <nav aria-label="Social" className="flex flex-wrap gap-x-5.5">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2 text-[#bfe6ff] no-underline hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>
        ) : null}
        <span className="flex items-center gap-4.5">
          © babyrad
          <span aria-hidden="true" className="speaker h-5.5 w-16.5 -skew-x-16" />
        </span>
      </footer>
    </div>
  );
}
