"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { PARTICIPANTS } from "@/lib/participants";

// picks deadline
const DEADLINE = new Date("2026-03-19T12:00:00-05:00");

// top 5 cfb all-time for the standings preview
const TOP_5_CFB = [...PARTICIPANTS]
  .sort((a, b) => a.cfbRank - b.cfbRank)
  .slice(0, 5);

// ─── animated number counter ──────────────────────────────────────────────────
function AnimatedNumber({ target, duration = 1200, suffix = "" }) {
  const [value, setValue] = useState(0);
  const started = useRef(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          function tick(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            // ease out cubic
            const ease = 1 - Math.pow(1 - progress, 3);
            setValue(Math.round(ease * target));
            if (progress < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, duration]);

  return (
    <span ref={ref}>
      {value}
      {suffix}
    </span>
  );
}

// ─── countdown timer ─────────────────────────────────────────────────────────
function Countdown() {
  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    function compute() {
      const diff = DEADLINE - Date.now();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, locked: true });
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeLeft({ days, hours, minutes, seconds, locked: false });
    }
    compute();
    const id = setInterval(compute, 1000);
    return () => clearInterval(id);
  }, []);

  if (!timeLeft) {
    return (
      <div className="flex gap-3 justify-center">
        {["--", "--", "--", "--"].map((v, i) => (
          <TimeUnit key={i} value={v} label={["Days", "Hours", "Mins", "Secs"][i]} />
        ))}
      </div>
    );
  }

  if (timeLeft.locked) {
    return (
      <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-50 border border-red-200 rounded-full text-red-600 font-semibold text-sm">
        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
        Picks are locked — tournament has started
      </div>
    );
  }

  return (
    <div className="flex gap-3 sm:gap-5 justify-center">
      <TimeUnit value={timeLeft.days} label="Days" />
      <TimeUnit value={timeLeft.hours} label="Hours" />
      <TimeUnit value={timeLeft.minutes} label="Mins" />
      <TimeUnit value={timeLeft.seconds} label="Secs" urgent={timeLeft.days === 0 && timeLeft.hours < 2} />
    </div>
  );
}

function TimeUnit({ value, label, urgent = false }) {
  return (
    <div className="flex flex-col items-center">
      <div
        className={[
          "w-16 sm:w-20 h-16 sm:h-20 rounded-2xl flex items-center justify-center",
          "text-2xl sm:text-3xl font-black tabular-nums shadow-md",
          urgent
            ? "bg-red-500 text-white shadow-red-200"
            : "bg-clemson-purple text-white shadow-purple-200",
        ].join(" ")}
        style={{ backgroundColor: urgent ? "#EF4444" : "#522D80" }}
      >
        {String(value).padStart(2, "0")}
      </div>
      <span className="mt-1.5 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
        {label}
      </span>
    </div>
  );
}

// ─── rank medal ───────────────────────────────────────────────────────────────
function RankMedal({ rank }) {
  if (rank === 1) return <span className="text-lg">🥇</span>;
  if (rank === 2) return <span className="text-lg">🥈</span>;
  if (rank === 3) return <span className="text-lg">🥉</span>;
  return (
    <span className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-500">
      {rank}
    </span>
  );
}

// ─── main page ────────────────────────────────────────────────────────────────
export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">

      {/* minimal top bar on home page */}
      <nav className="border-b border-gray-100 bg-white px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto flex items-center justify-between h-14">
          <div className="flex items-center gap-2">
            <span className="text-xl">🏀</span>
            <span className="font-black text-base" style={{ color: "#522D80" }}>
              The Pick&apos;em
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/leaderboard"
              className="text-sm font-semibold text-gray-600 hover:text-gray-900 transition-colors px-3 py-1.5 rounded-lg hover:bg-gray-50"
            >
              Leaderboard
            </Link>
            <Link
              href="/bracket"
              className="text-sm font-bold text-white px-4 py-2 rounded-xl transition-all shadow-md hover:shadow-lg active:scale-95"
              style={{ backgroundColor: "#F56600" }}
            >
              My Bracket
            </Link>
          </div>
        </div>
      </nav>

      {/* ─── HERO ─── */}
      <section className="relative overflow-hidden">
        {/* background gradient blobs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div
            className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full opacity-10 blur-3xl"
            style={{ backgroundColor: "#522D80" }}
          />
          <div
            className="absolute -top-16 right-0 w-[400px] h-[400px] rounded-full opacity-10 blur-3xl"
            style={{ backgroundColor: "#F56600" }}
          />
        </div>

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 text-center">
          {/* eyebrow */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-50 border border-orange-100 text-sm font-semibold mb-6" style={{ color: "#F56600" }}>
            <span>March Madness 2026</span>
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "#F56600" }} />
            <span>17 Competitors</span>
          </div>

          {/* title */}
          <h1 className="text-6xl sm:text-7xl lg:text-8xl font-black tracking-tight leading-none mb-4" style={{ color: "#522D80" }}>
            The Pick&apos;em
          </h1>

          {/* subtitle */}
          <p className="text-xl sm:text-2xl text-gray-500 font-medium mb-2">
            Clemson Business Frat &amp; Friends
          </p>

          {/* built with Claude tagline */}
          <p className="text-sm text-gray-400 font-mono mb-10">
            Built overnight with{" "}
            <span className="text-gray-500 font-semibold">Claude Code</span>
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/bracket"
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl font-black text-white text-lg shadow-xl transition-all duration-200 hover:scale-105 hover:shadow-2xl active:scale-95"
              style={{ backgroundColor: "#F56600", boxShadow: "0 8px 30px rgba(245,102,0,0.35)" }}
            >
              Fill Out Your Bracket
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
            <Link
              href="/leaderboard"
              className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl font-bold text-gray-700 text-base border-2 border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50 transition-all duration-200"
            >
              View Leaderboard
            </Link>
          </div>
        </div>
      </section>

      {/* ─── COUNTDOWN ─── */}
      <section className="bg-gray-50 border-y border-gray-100 py-12 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-2">
            Picks Lock At
          </p>
          <p className="text-lg font-bold text-gray-700 mb-8">
            Thursday, March 19 &bull; 12:00 PM EST
          </p>
          <Countdown />
        </div>
      </section>

      {/* ─── TOP 5 STANDINGS ─── */}
      <section className="py-14 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-black" style={{ color: "#522D80" }}>
                CFB All-Time Standings
              </h2>
              <p className="text-sm text-gray-400 mt-0.5">
                Historical rankings from the football pool
              </p>
            </div>
            <Link
              href="/leaderboard"
              className="text-sm font-bold transition-colors hover:opacity-80"
              style={{ color: "#F56600" }}
            >
              Full standings →
            </Link>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            {TOP_5_CFB.map((p, i) => (
              <div
                key={p.name}
                className={[
                  "flex items-center gap-4 px-5 py-4 transition-colors hover:bg-gray-50",
                  i < TOP_5_CFB.length - 1 ? "border-b border-gray-100" : "",
                ].join(" ")}
              >
                <div className="flex items-center justify-center w-8">
                  <RankMedal rank={p.cfbRank} />
                </div>
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-black text-white shadow-sm shrink-0"
                  style={{ backgroundColor: p.color }}
                >
                  {p.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-gray-900">{p.name}</span>
                    {p.crown && <span className="text-sm">👑</span>}
                  </div>
                  <div className="text-xs text-gray-400">
                    2025: #{p.cfb2025Rank} &bull; {p.cfb2025} pts
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-black text-gray-900 text-lg">
                    {p.cfbAllTime.toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-400">all-time pts</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 text-center text-xs text-gray-400">
            CBB standings will appear once brackets are submitted
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section className="bg-gray-50 border-t border-gray-100 py-14 px-4">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-black text-center mb-10" style={{ color: "#522D80" }}>
            How It Works
          </h2>
          <div className="grid sm:grid-cols-3 gap-5">
            {[
              {
                icon: "📋",
                title: "Pick All 63 Games",
                body: "Fill out your bracket before the first tipoff Thursday at noon. Every game, every round.",
              },
              {
                icon: "💰",
                title: "Scoring: 1-2-4-8-16-32",
                body: "Points double each round. Getting a Final Four pick right is worth 16. The championship is 32 points.",
              },
              {
                icon: "🎯",
                title: "Tiebreaker",
                body: "Predict the total combined points scored in the championship game. Closest guess wins ties.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm text-center"
              >
                <div className="text-4xl mb-3">{card.icon}</div>
                <h3 className="font-bold text-gray-900 mb-2">{card.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{card.body}</p>
              </div>
            ))}
          </div>

          {/* clemson note */}
          <div
            className="mt-6 rounded-2xl px-6 py-4 border text-center"
            style={{ backgroundColor: "#FFF7F0", borderColor: "#FED7AA" }}
          >
            <span className="text-sm font-semibold" style={{ color: "#F56600" }}>
              🐯 Clemson loyalty matters — traitors will be identified and shamed publicly
            </span>
          </div>
        </div>
      </section>

      {/* ─── FUN STATS ─── */}
      <section className="py-14 px-4">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-black text-center mb-10" style={{ color: "#522D80" }}>
            By The Numbers
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { value: 17, label: "Competitors", suffix: "" },
              { value: 63, label: "Games to Pick", suffix: "" },
              { value: 192, label: "Max Points", suffix: "" },
              { value: 1, label: "Traitor Detector", suffix: "" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 text-center"
              >
                <div
                  className="text-4xl sm:text-5xl font-black mb-1 tabular-nums"
                  style={{ color: "#F56600" }}
                >
                  <AnimatedNumber target={stat.value} suffix={stat.suffix} />
                </div>
                <div className="text-xs sm:text-sm font-semibold text-gray-500 uppercase tracking-wide">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FOOTER CTA ─── */}
      <section
        className="py-16 px-4 text-center relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, #522D80 0%, #3d1f60 100%)" }}
      >
        {/* decorative circles */}
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10" style={{ backgroundColor: "#F56600", transform: "translate(30%, -30%)" }} />
        <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full opacity-10" style={{ backgroundColor: "#F56600", transform: "translate(-30%, 30%)" }} />

        <div className="relative max-w-xl mx-auto">
          <div className="text-5xl mb-4">🏆</div>
          <h2 className="text-3xl font-black text-white mb-3">
            Ready to Play?
          </h2>
          <p className="text-purple-200 mb-8 text-base">
            Picks lock Thursday at noon. Don&apos;t be the person who forgot.
          </p>
          <Link
            href="/bracket"
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl font-black text-white text-lg shadow-xl transition-all duration-200 hover:scale-105 active:scale-95"
            style={{ backgroundColor: "#F56600", boxShadow: "0 8px 30px rgba(245,102,0,0.4)" }}
          >
            Fill Out My Bracket
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="bg-white border-t border-gray-100 py-6 px-4 text-center">
        <p className="text-sm text-gray-400">
          The Pick&apos;em &mdash; Clemson Business Frat &amp; Friends &bull; March Madness 2026
        </p>
        <p className="text-xs text-gray-300 mt-1">
          Built overnight with Claude Code by Anthropic
        </p>
      </footer>
    </div>
  );
}
