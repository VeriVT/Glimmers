import Link from "next/link";

const cards = [
  {
    href: "/panel",
    title: "Viewer panel",
    description: "Prayer wall and community faith meter."
  },
  {
    href: "/config",
    title: "Broadcaster config",
    description: "Moderation queue and threshold settings."
  }
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-12">
      <div className="glass-panel frost-line mx-auto w-full max-w-3xl p-8">
        <p className="mb-2 text-xs uppercase tracking-[0.35em] text-faith/70">
          Faith Points
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-white">
          Twitch extension starter
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
          Use this page outside Twitch for local UI iteration. Inside Twitch,
          register the panel and config surfaces from the exported static build.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {cards.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="glass-panel block rounded-3xl p-5 transition duration-300 hover:-translate-y-0.5 hover:border-faith/30 hover:bg-white/10"
            >
              <h2 className="text-lg font-medium text-white">{card.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                {card.description}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
