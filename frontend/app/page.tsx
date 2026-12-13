"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const features = [
  {
    number: "01",
    title: "Your music library",
    description:
      "Your music, hosted on your own server. Organize tracks, create playlists, and keep your collection in one place.",
    detail: "A home for every track.",
    mark: "library",
  },
  {
    number: "02",
    title: "Jam together",
    description:
      "Create a room, invite your friends, and listen together. Shared playback keeps everyone in sync.",
    detail: "One room. One rhythm.",
    mark: "jam",
  },
  {
    number: "03",
    title: "Your own streaming space",
    description:
      "Discover, organize, and stream your collection with a personal music experience built around you.",
    detail: "Your server. Your rules.",
    mark: "space",
  },
];

const roomSignals = [
  { name: "YOU", delay: "0s", width: "w-10" },
  { name: "ALEX", delay: "0.18s", width: "w-16" },
  { name: "MIRA", delay: "0.36s", width: "w-12" },
];

export default function Home() {
  const pageRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      // MatchMedia automatically reverts animations when a query stops matching.
      const mm = gsap.matchMedia();

      mm.add(
        "(prefers-reduced-motion: no-preference)",
        () => {
          const intro = gsap.timeline({
            defaults: { ease: "power3.out" },
          });

          intro
            .from(".nav-reveal", {
              y: -18,
              autoAlpha: 0,
              duration: 0.8,
              stagger: 0.1,
            })
            .from(
              ".hero-kicker",
              { y: 18, autoAlpha: 0, duration: 0.65 },
              "-=0.25",
            )
            .from(
              ".hero-title-line",
              {
                yPercent: 115,
                rotateX: -35,
                autoAlpha: 0,
                duration: 1.1,
                stagger: 0.12,
                transformOrigin: "50% 100%",
              },
              "-=0.2",
            )
            .from(
              ".hero-copy, .hero-actions, .hero-footnote",
              { y: 22, autoAlpha: 0, duration: 0.7, stagger: 0.12 },
              "-=0.45",
            )
            .from(
              ".hero-art",
              { scale: 0.78, rotate: -12, autoAlpha: 0, duration: 1.25 },
              "-=0.9",
            );

          // Continuous ambient motion.
          gsap.to(".record-disc", {
            rotate: 360,
            duration: 18,
            ease: "none",
            repeat: -1,
          });

          gsap.to(".orbit-one", {
            rotate: -360,
            duration: 34,
            ease: "none",
            repeat: -1,
          });

          gsap.to(".orbit-two", {
            rotate: 360,
            duration: 48,
            ease: "none",
            repeat: -1,
          });

          gsap.to(".eq-bar", {
            scaleY: () => gsap.utils.random(0.28, 1),
            duration: 0.42,
            stagger: { each: 0.055, repeat: -1, yoyo: true },
            ease: "sine.inOut",
            transformOrigin: "50% 100%",
          });

          gsap.to(".float-note", {
            y: -16,
            rotate: 7,
            duration: 2.4,
            stagger: 0.35,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          });

          gsap.to(".hero-glow", {
            scale: 1.16,
            opacity: 0.72,
            duration: 3.2,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          });

          // Scroll-based reveals.
          gsap.from(".feature-heading", {
            y: 42,
            autoAlpha: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: {
              trigger: ".feature-heading",
              start: "top 82%",
              once: true,
            },
          });

          gsap.utils.toArray<HTMLElement>(".section-kicker").forEach((el) => {
            gsap.from(el, {
              y: 18,
              autoAlpha: 0,
              duration: 0.7,
              scrollTrigger: {
                trigger: el,
                start: "top 88%",
                once: true,
              },
            });
          });

          gsap.utils
            .toArray<HTMLElement>(".feature-card")
            .forEach((card, i) => {
              gsap.from(card, {
                y: 54,
                rotateX: 7,
                autoAlpha: 0,
                duration: 0.85,
                delay: i * 0.1,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: card,
                  start: "top 88%",
                  once: true,
                },
              });
            });

          gsap.from(".room-panel", {
            y: 70,
            scale: 0.96,
            autoAlpha: 0,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: ".room-panel",
              start: "top 82%",
              once: true,
            },
          });

          gsap.from(".room-copy > *", {
            x: -28,
            autoAlpha: 0,
            duration: 0.7,
            stagger: 0.12,
            scrollTrigger: {
              trigger: ".room-copy",
              start: "top 82%",
              once: true,
            },
          });

          gsap.to(".room-orbit", {
            rotate: 360,
            duration: 28,
            repeat: -1,
            ease: "none",
          });

          gsap.from(".footer-reveal", {
            y: 24,
            autoAlpha: 0,
            duration: 0.8,
            stagger: 0.1,
            scrollTrigger: {
              trigger: "footer",
              start: "top 92%",
              once: true,
            },
          });

          // A restrained parallax layer on the hero artwork.
          gsap.to(".hero-art", {
            y: 115,
            ease: "none",
            scrollTrigger: {
              trigger: ".hero-section",
              start: "top top",
              end: "bottom top",
              scrub: 1,
            },
          });
        },
        pageRef,
      );

      // useGSAP reverts its own context; this explicitly disposes matchMedia
      // listeners and any media-query-specific animations as well.
      return () => mm.revert();
    },
    { scope: pageRef },
  );

  return (
    <main ref={pageRef} className="overflow-hidden bg-background text-text">
      {/* Navigation */}
      <nav className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-6 sm:px-10">
        <Link
          href="/"
          className="nav-reveal text-xl font-semibold tracking-tight"
          aria-label="Syncropy home"
        >
          syncropy<span className="text-primary">.</span>
        </Link>

        <div className="nav-reveal hidden items-center gap-9 text-sm text-text/55 sm:flex">
          <Link href="#features" className="transition hover:text-text">
            Features
          </Link>
          <Link href="#about" className="transition hover:text-text">
            The experience
          </Link>
        </div>

        <div className="nav-reveal flex items-center gap-4">
          <Link
            href="/login"
            className="text-sm text-text/65 transition hover:text-text"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="group inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-text transition duration-300 hover:-translate-y-0.5 hover:opacity-85"
          >
            Get started
            <span className="transition-transform duration-300 group-hover:translate-x-1">
              ↗
            </span>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero-section relative isolate mx-auto flex min-h-[760px] max-w-7xl flex-col justify-center px-6 pb-28 pt-20 sm:min-h-[820px] sm:px-10 lg:min-h-[860px] lg:flex-row lg:items-center lg:gap-4 lg:pb-32 lg:pt-10">
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="hero-glow absolute left-[48%] top-[8%] h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-primary/10 blur-[100px]" />
          <div className="absolute bottom-[8%] left-[4%] h-64 w-64 rounded-full bg-secondary/10 blur-[100px]" />
          <div className="absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-text/10 to-transparent" />
          <div className="absolute inset-0 opacity-[0.14] [background-image:radial-gradient(var(--text)_0.65px,transparent_0.65px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-3xl text-center lg:mx-0 lg:max-w-[58%] lg:text-left">
          <div className="hero-kicker mb-8 inline-flex items-center gap-3 rounded-full border border-text/10 bg-background/70 px-4 py-2 text-[10px] font-medium tracking-[0.24em] text-text/55 backdrop-blur">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-50" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            YOUR MUSIC. YOUR SPACE.
          </div>

          <h1 className="select-none text-[clamp(4.4rem,11vw,9.8rem)] font-semibold leading-[0.82] tracking-[-0.085em]">
            <span className="block overflow-hidden pb-2">
              <span className="hero-title-line inline-block">Music,</span>
            </span>
            <span className="block overflow-hidden pb-3">
              <span className="hero-title-line inline-block">without</span>
            </span>
            <span className="block overflow-hidden pb-3">
              <span className="hero-title-line inline-block text-primary">
                borders.
              </span>
            </span>
          </h1>

          <p className="hero-copy mx-auto mt-9 max-w-xl text-base leading-8 text-text/60 sm:text-lg lg:mx-0">
            Your music, your library, your people. A personal streaming space
            where listening alone is optional.
          </p>

          <div className="hero-actions mt-9 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <Link
              href="/signup"
              className="group inline-flex items-center gap-8 rounded-full bg-primary px-7 py-4 text-sm font-medium text-text transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_50px_-18px_var(--primary)]"
            >
              Make yourself at home
              <span className="text-lg transition-transform duration-300 group-hover:translate-x-1">
                ↗
              </span>
            </Link>
            <Link
              href="#features"
              className="rounded-full border border-text/15 px-7 py-4 text-sm text-text/70 transition duration-300 hover:border-text/35 hover:bg-text/5 hover:text-text"
            >
              Explore Syncropy
            </Link>
          </div>

          <div className="hero-footnote mt-12 flex items-center justify-center gap-3 text-xs text-text/40 lg:justify-start">
            <span className="h-px w-8 bg-primary/70" />
            Built for the love of music.
          </div>
        </div>

        {/* Decorative player / record artwork */}
        <div className="hero-art relative mx-auto mt-20 flex aspect-square w-full max-w-[470px] items-center justify-center lg:mt-0 lg:max-w-[42%]">
          <div className="absolute inset-[4%] rounded-full border border-text/10" />
          <div className="orbit-one absolute inset-[1%] rounded-full border border-dashed border-primary/25">
            <span className="absolute left-[13%] top-[15%] h-2.5 w-2.5 rounded-full bg-primary shadow-[0_0_24px_var(--primary)]" />
          </div>
          <div className="orbit-two absolute inset-[10%] rounded-full border border-text/10">
            <span className="absolute bottom-[8%] right-[17%] h-2 w-2 rounded-full bg-secondary shadow-[0_0_20px_var(--secondary)]" />
          </div>
          <div className="absolute inset-[17%] rounded-full bg-primary/10 blur-3xl" />

          <div
            className="record-disc relative flex aspect-square w-[72%] items-center justify-center rounded-full border border-text/15 shadow-[0_35px_100px_-45px_var(--text)]"
            style={{
              background:
                "repeating-radial-gradient(circle, color-mix(in srgb, var(--text) 10%, var(--background)) 0 1px, var(--background) 2px 8px)",
            }}
          >
            <div className="absolute inset-[7%] rounded-full border border-text/10" />
            <div className="absolute inset-[14%] rounded-full border border-text/10" />
            <div className="absolute inset-[21%] rounded-full border border-text/10" />
            <div className="absolute inset-[28%] rounded-full border border-text/10" />
            <div className="relative z-10 flex h-[34%] w-[34%] flex-col items-center justify-center rounded-full bg-primary text-center shadow-[0_0_50px_-18px_var(--primary)]">
              <span className="text-[clamp(0.55rem,1.4vw,0.75rem)] font-semibold tracking-[0.18em] text-text">
                SYN
              </span>
              <span className="mt-1 text-[8px] tracking-[0.2em] text-text/65">
                SIDE A
              </span>
              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-background/80" />
            </div>
          </div>

          <div className="float-note absolute -left-1 top-[22%] rounded-2xl border border-text/10 bg-background/85 p-4 shadow-xl shadow-text/5 backdrop-blur-xl sm:left-0">
            <div className="mb-2 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              <span className="text-[9px] tracking-[0.2em] text-text/45">
                NOW PLAYING
              </span>
            </div>
            <p className="text-xs font-medium">Your next favourite</p>
            <p className="mt-1 text-[10px] text-text/45">
              From your own library
            </p>
          </div>

          <div className="float-note absolute -bottom-1 right-0 rounded-2xl border border-text/10 bg-background/85 p-4 shadow-xl shadow-text/5 backdrop-blur-xl sm:right-[-2%]">
            <div className="mb-3 flex items-center justify-between gap-8">
              <span className="text-[9px] tracking-[0.2em] text-text/45">
                IN THE ROOM
              </span>
              <span className="text-[9px] text-primary">● LIVE</span>
            </div>
            <div className="flex items-center gap-2">
              {roomSignals.map((person, i) => (
                <span
                  key={person.name}
                  className={`flex h-7 w-7 items-center justify-center rounded-full border border-background text-[8px] font-semibold text-text ${
                    i === 1 ? "bg-secondary/20" : "bg-primary/20"
                  }`}
                  style={{ animationDelay: person.delay }}
                >
                  {person.name.slice(0, 1)}
                </span>
              ))}
              <span className="ml-1 text-[10px] text-text/55">3 listening</span>
            </div>
          </div>

          <div className="float-note absolute right-[8%] top-[9%] flex h-12 items-end gap-1 rounded-xl border border-text/10 bg-background/80 px-3 py-2 backdrop-blur-xl">
            {Array.from({ length: 13 }).map((_, i) => (
              <span
                key={i}
                className="eq-bar h-5 w-1 rounded-full bg-primary"
                style={{ opacity: 0.35 + (i % 4) * 0.15 }}
              />
            ))}
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-[9px] tracking-[0.25em] text-text/35 lg:flex">
          SCROLL TO EXPLORE
          <span className="h-10 w-px bg-gradient-to-b from-primary/70 to-transparent" />
        </div>
      </section>

      {/* Moving statement */}
      <section className="border-y border-text/10 py-5">
        <div className="flex items-center justify-center gap-5 overflow-hidden whitespace-nowrap text-[10px] tracking-[0.28em] text-text/45 sm:gap-10 sm:text-xs">
          <span>YOUR COLLECTION</span>
          <span className="text-primary">✳</span>
          <span>YOUR PEOPLE</span>
          <span className="text-primary">✳</span>
          <span>YOUR RHYTHM</span>
          <span className="hidden text-primary sm:inline">✳</span>
          <span className="hidden sm:inline">YOUR SPACE</span>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="relative mx-auto max-w-7xl px-6 py-28 sm:px-10 sm:py-36"
      >
        <div className="pointer-events-none absolute right-0 top-20 -z-10 h-72 w-72 rounded-full bg-secondary/10 blur-[100px]" />
        <div className="feature-heading flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="section-kicker text-[10px] font-medium tracking-[0.25em] text-primary">
              THE SYNCROPY EXPERIENCE / 01—03
            </p>
            <h2 className="mt-6 text-4xl font-semibold leading-[1.05] tracking-[-0.055em] sm:text-6xl">
              All your music.
              <br />
              <span className="text-text/35">All in one orbit.</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-7 text-text/55">
            The familiar feeling of a music library, with the freedom of hosting
            it yourself and the joy of sharing it.
          </p>
        </div>

        <div className="mt-16 grid gap-4 md:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.number}
              className="feature-card group relative min-h-[340px] overflow-hidden rounded-3xl border border-text/10 bg-text/[0.025] p-7 transition duration-500 hover:-translate-y-2 hover:border-primary/40 hover:bg-primary/[0.035] sm:p-8"
            >
              <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full border border-text/10 transition duration-700 group-hover:scale-125 group-hover:border-primary/30" />
              <div className="absolute -right-5 -top-5 h-28 w-28 rounded-full border border-text/10 transition duration-700 group-hover:rotate-45 group-hover:scale-110" />
              <div className="flex items-center justify-between">
                <span className="text-xs tracking-[0.18em] text-primary">
                  / {feature.number}
                </span>
                <span className="text-[9px] tracking-[0.2em] text-text/30">
                  {feature.detail}
                </span>
              </div>

              <div className="relative mt-14 flex h-20 items-center">
                {feature.mark === "library" && (
                  <div className="relative flex items-center gap-2 transition-transform duration-500 group-hover:translate-x-2">
                    <span className="h-14 w-14 rotate-[-9deg] rounded-xl border border-primary/40 bg-primary/15" />
                    <span className="-ml-10 mt-3 h-14 w-14 rotate-[8deg] rounded-xl border border-secondary/40 bg-secondary/15" />
                    <span className="-ml-10 mt-6 flex h-14 w-14 items-center justify-center rounded-xl border border-text/15 bg-background text-lg">
                      ♪
                    </span>
                  </div>
                )}
                {feature.mark === "jam" && (
                  <div className="relative flex h-16 items-center">
                    <span className="absolute left-0 h-12 w-12 rounded-full border border-primary/40 bg-primary/15 transition-transform duration-500 group-hover:-translate-x-2" />
                    <span className="absolute left-8 h-12 w-12 rounded-full border border-secondary/40 bg-secondary/15 transition-transform duration-500 group-hover:translate-x-2" />
                    <span className="absolute left-16 h-12 w-12 rounded-full border border-text/20 bg-background/80 transition-transform duration-500 group-hover:translate-x-4" />
                    <span className="relative ml-5 text-xl">♫</span>
                  </div>
                )}
                {feature.mark === "space" && (
                  <div className="relative flex h-16 w-28 items-center justify-center">
                    <span className="absolute h-16 w-16 rounded-full border border-dashed border-primary/50 transition-transform duration-700 group-hover:rotate-90" />
                    <span className="absolute h-11 w-11 rounded-full border border-secondary/50 transition-transform duration-700 group-hover:-rotate-45" />
                    <span className="h-3 w-3 rounded-full bg-primary shadow-[0_0_24px_var(--primary)]" />
                  </div>
                )}
              </div>

              <h3 className="mt-8 text-2xl font-semibold tracking-tight">
                {feature.title}
              </h3>
              <p className="mt-4 max-w-sm text-sm leading-7 text-text/55">
                {feature.description}
              </p>
              <span className="absolute bottom-7 right-8 text-xl text-text/20 transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-primary">
                ↗
              </span>
            </article>
          ))}
        </div>
      </section>

      {/* Jamming feature */}
      <section id="about" className="px-6 pb-28 sm:px-10 sm:pb-36">
        <div className="room-panel relative mx-auto grid max-w-7xl overflow-hidden rounded-[2rem] border border-text/10 bg-secondary/[0.08] lg:grid-cols-[1fr_0.95fr]">
          <div className="room-copy relative z-10 flex flex-col justify-center p-8 sm:p-14 lg:p-16">
            <p className="text-[10px] font-medium tracking-[0.25em] text-primary">
              THE BEST PART / LISTEN TOGETHER
            </p>
            <h2 className="mt-7 text-4xl font-semibold leading-[1.02] tracking-[-0.06em] sm:text-6xl">
              Same song.
              <br />
              Different places.
              <br />
              <span className="text-primary">One room.</span>
            </h2>
            <p className="mt-7 max-w-lg text-sm leading-7 text-text/60 sm:text-base">
              Start a jamming room, invite your friends, and experience music
              together. Syncropy handles shared playback so everyone stays on
              the same beat.
            </p>
            <div className="mt-9 flex flex-wrap gap-2">
              {["Shared playback", "Private rooms", "Listen together"].map(
                (item) => (
                  <span
                    key={item}
                    className="rounded-full border border-text/10 bg-background/35 px-4 py-2 text-[10px] tracking-wide text-text/60"
                  >
                    {item}
                  </span>
                ),
              )}
            </div>
            <Link
              href="/signup"
              className="group mt-10 inline-flex w-fit items-center gap-6 border-b border-primary/50 pb-2 text-sm font-medium transition-colors hover:text-primary"
            >
              Bring your people
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                ↗
              </span>
            </Link>
          </div>

          {/* Abstract synchronized-room visual */}
          <div className="relative flex min-h-[390px] items-center justify-center overflow-hidden border-t border-text/10 lg:min-h-[600px] lg:border-l lg:border-t-0">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,color-mix(in_srgb,var(--secondary)_20%,transparent),transparent_65%)]" />
            <div className="room-orbit absolute h-[440px] w-[440px] rounded-full border border-dashed border-text/15 sm:h-[520px] sm:w-[520px]">
              <span className="absolute left-[12%] top-[23%] h-3 w-3 rounded-full bg-primary shadow-[0_0_25px_var(--primary)]" />
              <span className="absolute bottom-[17%] right-[12%] h-2.5 w-2.5 rounded-full bg-secondary shadow-[0_0_25px_var(--secondary)]" />
            </div>
            <div className="absolute h-[330px] w-[330px] rounded-full border border-text/10 sm:h-[400px] sm:w-[400px]" />
            <div className="absolute h-[220px] w-[220px] rounded-full border border-text/10 sm:h-[280px] sm:w-[280px]" />

            <div className="relative z-10 w-[min(82%,360px)] rounded-3xl border border-text/15 bg-background/85 p-5 shadow-2xl shadow-text/10 backdrop-blur-xl sm:p-6">
              <div className="flex items-center justify-between border-b border-text/10 pb-4">
                <div>
                  <p className="text-[9px] tracking-[0.2em] text-text/40">
                    LISTENING ROOM
                  </p>
                  <p className="mt-1 text-sm font-semibold">late night mix</p>
                </div>
                <span className="flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[9px] text-primary">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
                  LIVE
                </span>
              </div>

              <div className="mt-5 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-2xl">
                  ♫
                </div>
                <div>
                  <p className="text-sm font-medium">The shared soundtrack</p>
                  <p className="mt-1 text-xs text-text/45">
                    Playing for everyone
                  </p>
                </div>
              </div>

              <div className="mt-6 flex h-12 items-end gap-1.5">
                {Array.from({ length: 34 }).map((_, i) => (
                  <span
                    key={i}
                    className="w-full rounded-t-full bg-primary/65"
                    style={{
                      height: `${18 + ((i * 17 + 11) % 29)}px`,
                      opacity: 0.35 + ((i * 7) % 6) * 0.1,
                    }}
                  />
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-text/10 pt-4">
                <div className="flex -space-x-2">
                  {["Y", "A", "M", "+"].map((person, i) => (
                    <span
                      key={person}
                      className={`flex h-8 w-8 items-center justify-center rounded-full border-2 border-background text-[9px] font-semibold ${
                        i === 1
                          ? "bg-secondary/25"
                          : i === 2
                            ? "bg-primary/25"
                            : "bg-text/10"
                      }`}
                    >
                      {person}
                    </span>
                  ))}
                </div>
                <span className="text-[10px] text-text/45">
                  Everyone is in sync
                </span>
              </div>
            </div>

            <span className="absolute right-[9%] top-[15%] rotate-12 text-3xl text-primary/70">
              ♪
            </span>
            <span className="absolute bottom-[13%] left-[10%] -rotate-12 text-2xl text-secondary/70">
              ♫
            </span>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative mx-auto max-w-7xl px-6 pb-32 text-center sm:px-10 sm:pb-40">
        <div className="absolute left-1/2 top-1/2 -z-10 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[100px]" />
        <p className="footer-reveal text-[10px] tracking-[0.25em] text-primary">
          YOUR MUSIC IS WAITING
        </p>
        <h2 className="footer-reveal mt-6 text-4xl font-semibold tracking-[-0.06em] sm:text-6xl">
          Make room for music.
        </h2>
        <p className="footer-reveal mx-auto mt-5 max-w-md text-sm leading-7 text-text/55">
          Bring your collection home. Then bring your friends along.
        </p>
        <Link
          href="/signup"
          className="footer-reveal group mt-9 inline-flex items-center gap-8 rounded-full bg-primary px-7 py-4 text-sm font-medium text-text transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_50px_-18px_var(--primary)]"
        >
          Get started with Syncropy
          <span className="text-lg transition-transform duration-300 group-hover:translate-x-1">
            ↗
          </span>
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-text/10 px-6 py-8 sm:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-xs text-text/40 sm:flex-row">
          <p className="footer-reveal">
            <span className="font-semibold text-text">syncropy.</span> Made for
            the love of music.
          </p>
          <p className="footer-reveal tracking-[0.16em]">HOST. JAM. REPEAT.</p>
          <Link
            href="/login"
            className="footer-reveal transition hover:text-text"
          >
            Already have an account? Log in ↗
          </Link>
        </div>
      </footer>
    </main>
  );
}
