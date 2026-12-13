import Link from "next/link";

const features = [
  {
    number: "01",
    title: "Your music library",
    description:
      "Your music, hosted on your own server. Organize tracks, create playlists, and keep your collection in one place.",
  },
  {
    number: "02",
    title: "Jam together",
    description:
      "Create a room, invite your friends, and listen together. Shared playback keeps everyone in sync.",
  },
  {
    number: "03",
    title: "Your own streaming space",
    description:
      "Discover, organize, and stream your collection with a personal music experience built around you.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-text">
      {/* Navigation */}
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-7">
        <Link href="/" className="text-xl font-semibold tracking-tight">
          syncropy<span className="text-primary">.</span>
        </Link>

        <div className="hidden items-center gap-8 text-sm text-text/60 sm:flex">
          <Link href="#features" className="transition hover:text-text">
            Features
          </Link>
          <Link href="#about" className="transition hover:text-text">
            About
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="text-sm text-text/70 transition hover:text-text"
          >
            Log in
          </Link>

          <Link
            href="/signup"
            className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-text transition hover:opacity-85"
          >
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto flex min-h-[75vh] max-w-6xl flex-col items-center justify-center px-6 py-24 text-center">
        <div className="mb-8 rounded-full border border-text/10 px-4 py-2 text-xs tracking-widest text-text/60">
          YOUR MUSIC. YOUR SPACE.
        </div>

        <h1 className="text-6xl font-semibold tracking-[-0.065em] sm:text-8xl md:text-9xl">
          Syncropy<span className="text-primary">.</span>
        </h1>

        <p className="mt-5 text-sm tracking-[0.3em] text-text/50 sm:text-base">
          HOST <span className="text-primary">·</span> JAM{" "}
          <span className="text-primary">·</span> REPEAT
        </p>

        <p className="mt-10 max-w-xl text-base leading-8 text-text/65 sm:text-lg">
          Your music, your library, your people. A personal streaming experience
          where listening alone is optional.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link
            href="/signup"
            className="rounded-full bg-primary px-7 py-3.5 text-sm font-medium text-text transition hover:opacity-85"
          >
            Get started
          </Link>

          <Link
            href="/login"
            className="rounded-full border border-text/15 px-7 py-3.5 text-sm font-medium transition hover:bg-text/5"
          >
            Already a user? Log in
          </Link>
        </div>

        <div className="mt-24 flex items-center gap-3 text-xs text-text/40">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />A little
          project for the love of music.
        </div>
      </section>

      {/* Divider */}
      <div className="mx-auto max-w-6xl px-6">
        <div className="border-t border-text/10" />
      </div>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-28">
        <div className="max-w-xl">
          <p className="text-xs font-medium tracking-[0.25em] text-primary">
            WHAT IT&apos;S ABOUT
          </p>

          <h2 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
            Music is better when it&apos;s shared.
          </h2>

          <p className="mt-5 leading-7 text-text/60">
            Everything you need for your music, with one extra reason to bring
            your friends along.
          </p>
        </div>

        <div className="mt-16 grid gap-5 md:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.number}
              className="group rounded-2xl border border-text/10 bg-text/2.5 p-7 transition duration-300 hover:border-primary/40 hover:bg-primary/4"
            >
              <span className="text-sm text-primary">/ {feature.number}</span>

              <h3 className="mt-12 text-xl font-semibold tracking-tight">
                {feature.title}
              </h3>

              <p className="mt-4 text-sm leading-7 text-text/55">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Jamming section */}
      <section id="about" className="px-6 pb-28">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl border border-text/10 bg-secondary/10 p-8 sm:p-14">
          <p className="text-xs tracking-[0.25em] text-primary">
            THE BEST PART
          </p>

          <h2 className="mt-6 max-w-2xl text-4xl font-semibold tracking-tight sm:text-6xl">
            Same song.
            <br />
            Different places.
            <br />
            <span className="text-primary">One room.</span>
          </h2>

          <p className="mt-6 max-w-lg leading-7 text-text/60">
            Start a jamming room, invite your friends, and experience music
            together. Syncropy handles shared playback so everyone stays on the
            same beat.
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            {["Shared playback", "Private rooms", "Listen together"].map(
              (item) => (
                <span
                  key={item}
                  className="rounded-full border border-text/10 px-4 py-2 text-xs text-text/60"
                >
                  {item}
                </span>
              ),
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-text/10 px-6 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-text/40 sm:flex-row">
          <p>
            <span className="font-semibold text-text">syncropy.</span> Made for
            the love of music.
          </p>

          <p>Host. Jam. Repeat.</p>
        </div>
      </footer>
    </main>
  );
}
