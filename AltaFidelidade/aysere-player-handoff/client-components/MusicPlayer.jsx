import { useEffect, useRef, useState } from "react";
import CDDisc from "./CDDisc";
import CDCase from "./CDCase";

// Capas de exemplo geradas em SVG — troque por imagens reais (ex.: "/covers/minha-musica.jpg")
const demoCover = (a, b, c) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient></defs><rect width='100' height='100' fill='url(#g)'/><circle cx='70' cy='30' r='22' fill='${c}' opacity='.8'/><rect x='10' y='62' width='50' height='26' fill='${c}' opacity='.5'/></svg>`
  )}`;

export const DEMO_TRACKS = [
  { id: 1, duration: "3:42", trackNumber: 1, title: "Neon Tide", artist: "Aurora Lane", color: "#e11d2a", cover: demoCover("#ff6a3d", "#5b1fa8", "#ffd23f"), src: "" },
  { id: 2, duration: "4:05", trackNumber: 2, title: "Paper Skies", artist: "The Quiet Hours", color: "#0f766e", cover: demoCover("#a7f3d0", "#0e7490", "#ffffff"), src: "" },
  { id: 3, duration: "2:58", trackNumber: 3, title: "Low Orbit", artist: "Kiro", color: "#1d4ed8", cover: demoCover("#0b1026", "#3b82f6", "#f472b6"), src: "" },
  { id: 4, duration: "3:31", trackNumber: 4, title: "Saudade FM", artist: "Lua Norte", color: "#ca8a04", cover: demoCover("#fde68a", "#f97316", "#7c2d12"), src: "" },
  { id: 5, duration: "4:17", trackNumber: 5, title: "Glasshouse", artist: "Mira Vale", color: "#9333ea", cover: demoCover("#f5d0fe", "#6d28d9", "#22d3ee"), src: "" },
  { id: 6, duration: "3:09", trackNumber: 6, title: "Static Bloom", artist: "Nightjar", color: "#171717", cover: demoCover("#111827", "#ef4444", "#f9fafb"), src: "" },
];

const Icon = {
  play: <path d="M8 5v14l11-7z" />,
  pause: <path d="M6 5h4v14H6zM14 5h4v14h-4z" />,
  prev: <path d="M6 6h2v12H6zM9.5 12 18 18V6z" />,
  next: <path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z" />,
};
const Svg = ({ children }) => (
  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">{children}</svg>
);

export default function MusicPlayer({ tracks = DEMO_TRACKS }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef(null);
  const track = tracks[index];

  // troca de faixa
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.load();
    if (playing && track.src) audio.play().catch(() => {});
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  // play / pause
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track.src) return;
    playing ? audio.play().catch(() => setPlaying(false)) : audio.pause();
  }, [playing, track.src]);

  const select = (i) => {
    if (i === index) return setPlaying((p) => !p);
    setIndex(i);
    setPlaying(true);
  };
  const step = (d) => {
    setIndex((i) => (i + d + tracks.length) % tracks.length);
    setPlaying(true);
  };

  return (
    <div className="min-h-screen bg-[#a9c7cc] p-6 text-slate-800 md:p-10">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,420px)_1fr]">
        {/* Tocando agora */}
        <section className="flex flex-col items-center gap-6 lg:sticky lg:top-10 lg:self-start">
          <div key={track.id} className="w-full max-w-[380px] transition-all duration-500">
            <CDDisc cover={track.cover} spinning={playing} speed={2.5} spindle />
          </div>

          <div className="text-center">
            <h2 className="text-2xl font-semibold tracking-tight">{track.title}</h2>
            <p className="text-slate-600">{track.artist}</p>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={() => step(-1)} className="rounded-full p-3 hover:bg-white/40" aria-label="Anterior">
              <Svg>{Icon.prev}</Svg>
            </button>
            <button
              onClick={() => setPlaying((p) => !p)}
              className="rounded-full p-4 text-white shadow-lg transition hover:scale-105"
              style={{ background: track.color }}
              aria-label={playing ? "Pausar" : "Tocar"}
            >
              <Svg>{playing ? Icon.pause : Icon.play}</Svg>
            </button>
            <button onClick={() => step(1)} className="rounded-full p-3 hover:bg-white/40" aria-label="Próxima">
              <Svg>{Icon.next}</Svg>
            </button>
          </div>

          <audio ref={audioRef} src={track.src || undefined} onEnded={() => step(1)} />
        </section>

        {/* Lista de seleção: CDs nas caixinhas */}
        <section>
          <h3 className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-slate-600">Sua coleção</h3>
          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3">
            {tracks.map((t, i) => (
              <div key={t.id} className="flex flex-col gap-5">
                <CDCase
                  {...t}
                  selected={i === index}
                  playing={i === index && playing}
                  onClick={() => select(i)}
                />
                <div className="px-1">
                  <p className="truncate text-sm font-medium">{t.title}</p>
                  <p className="truncate text-xs text-slate-600">{t.artist}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
