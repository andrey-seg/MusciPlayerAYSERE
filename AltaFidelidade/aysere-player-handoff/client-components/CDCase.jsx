import { useId } from "react";
import CDDisc from "./CDDisc";

/**
 * CDCase — CD dentro de uma caixa slim de acrílico (142 × 125 × 5,2 mm), vista de cima.
 *
 * Props
 *  - title, artist : texto da lombada e do adesivo
 *  - cover         : capa (vai impressa no disco)
 *  - color         : cor do encarte da lombada
 *  - selected      : destaca a caixa
 *  - playing       : disco gira dentro da caixa
 *  - serial        : código gravado no disco (opcional)
 *  - sticker       : mostra o adesivo na tampa (padrão true, só visual)
 *  - stickerSide   : "left" | "right" (padrão "left")
 *  - trackNumber, duration, year : textos extras do adesivo (opcionais)
 *  - onClick
 *
 * Hover: o CD desliza para fora da caixa, por baixo da tampa e do adesivo.
 * Tamanhos internos usam "cqw" (1cqw = 1% da largura da caixa), então tudo escala junto.
 */

// Medidas reais → % da caixa
const W = 142;
const H = 125;
const SPINE = 6.3; // % da largura
const DISC_H = 95.2; // 119 mm / 125 mm
const DISC_W = (DISC_H * H) / W; // diâmetro em % da largura
const DISC_LEFT = SPINE + (100 - SPINE - DISC_W) / 2 + 0.6;
const DISC_TOP = (100 - DISC_H) / 2;
const DISC_CX = DISC_LEFT + DISC_W / 2; // centro do disco (% da largura)

// Micro-riscos / poeira do acrílico
const SCRATCHES = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='s'><feTurbulence type='fractalNoise' baseFrequency='.012 .9' numOctaves='2' seed='7'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 9 -7.6'/></filter><rect width='100%' height='100%' filter='url(#s)'/></svg>"
)}")`;

export default function CDCase({
  title,
  artist,
  cover,
  color = "#e3262b",
  selected = false,
  playing = false,
  serial,
  sticker = true,
  stickerSide = "left",
  trackNumber = 1,
  duration,
  year,
  onClick,
  className = "",
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={`${title} — ${artist}`}
      className={`group relative block w-full select-none outline-none hover:z-20 focus-visible:ring-2 focus-visible:ring-sky-400 ${className}`}
      style={{ aspectRatio: `${W} / ${H}`, containerType: "inline-size" }}
    >
      {/* ===== sombras: ambiente + contato ===== */}
      <div
        className="pointer-events-none absolute transition-all duration-500 group-hover:opacity-80"
        style={{
          inset: "2cqw -0.5cqw -2.2cqw 1.2cqw",
          borderRadius: "2cqw",
          background: "rgba(20,40,45,.28)",
          filter: "blur(2.4cqw)",
        }}
      />
      <div
        className="pointer-events-none absolute"
        style={{
          inset: "0.4cqw -0.15cqw -0.5cqw 0.3cqw",
          borderRadius: "0.9cqw",
          background: "rgba(10,25,30,.30)",
          filter: "blur(0.35cqw)",
        }}
      />

      <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:-translate-y-1">
        {/* ================= BANDEJA (parte de trás) ================= */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{
            borderRadius: "0.9cqw",
            background:
              "linear-gradient(165deg, rgba(236,244,246,.50) 0%, rgba(214,228,232,.42) 55%, rgba(200,216,221,.50) 100%)",
            backdropFilter: "blur(3px) saturate(.9)",
            WebkitBackdropFilter: "blur(3px) saturate(.9)",
          }}
        >
          {/* encarte da lombada (papel atrás do acrílico) */}
          <div
            className="absolute overflow-hidden"
            style={{
              left: "0.55cqw",
              top: "0.55cqw",
              bottom: "0.55cqw",
              width: `calc(${SPINE}% - 0.55cqw)`,
              background: color,
            }}
          >
            <span
              className="absolute left-1/2 top-1/2 whitespace-nowrap font-medium uppercase text-white/95"
              style={{
                writingMode: "vertical-rl",
                transform: "translate(-50%,-50%) rotate(180deg)",
                fontSize: "2.2cqw",
                letterSpacing: "0.26em",
                fontFamily: "Helvetica, Arial, sans-serif",
              }}
            >
              {title}
              <span className="opacity-0">____</span>BY<span className="opacity-0">__</span>
              {artist}
            </span>
            {/* papel: leve sombreado nas bordas */}
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.12),rgba(0,0,0,0)_25%,rgba(0,0,0,0)_75%,rgba(0,0,0,.18))]" />
          </div>

          {/* relevo da bandeja: rebaixo do disco + roseta */}
          <svg
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id={`well-${uid}`} cx="50%" cy="50%" r="50%">
                <stop offset=".80" stopColor="rgba(255,255,255,0)" />
                <stop offset=".97" stopColor="rgba(70,100,110,.10)" />
                <stop offset="1" stopColor="rgba(255,255,255,.45)" />
              </radialGradient>
            </defs>
            {(() => {
              const cx = (DISC_CX / 100) * W;
              const cy = H / 2;
              const R = ((DISC_W / 100) * W) / 2 + 0.6;
              const petals = 12;
              return (
                <g>
                  {/* rebaixo onde o disco assenta */}
                  <circle cx={cx} cy={cy} r={R} fill={`url(#well-${uid})`} />
                  <circle cx={cx} cy={cy} r={R} fill="none" stroke="rgba(60,90,100,.22)" strokeWidth=".35" />
                  <circle cx={cx} cy={cy} r={R - 0.6} fill="none" stroke="rgba(255,255,255,.55)" strokeWidth=".3" />
                  {/* entalhes para o dedo (direita) */}
                  <path
                    d={`M ${cx + R - 0.2} ${cy - 9} A 9 9 0 0 1 ${cx + R - 0.2} ${cy + 9}`}
                    fill="rgba(60,90,100,.04)"
                    stroke="rgba(60,90,100,.14)"
                    strokeWidth=".3"
                  />
                  {/* anel de apoio */}
                  <circle cx={cx} cy={cy} r="17" fill="none" stroke="rgba(60,90,100,.16)" strokeWidth=".35" />
                  <circle cx={cx} cy={cy} r="16.4" fill="none" stroke="rgba(255,255,255,.45)" strokeWidth=".3" />
                  {/* roseta (pétalas que prendem o disco) */}
                  {Array.from({ length: petals }, (_, i) => (
                    <path
                      key={i}
                      transform={`rotate(${(360 / petals) * i} ${cx} ${cy})`}
                      d={`M ${cx} ${cy - 3.2} L ${cx - 1.35} ${cy - 7.4} Q ${cx} ${cy - 8.6} ${cx + 1.35} ${cy - 7.4} Z`}
                      fill="rgba(235,244,246,.55)"
                      stroke="rgba(60,90,100,.28)"
                      strokeWidth=".22"
                    />
                  ))}
                  <circle cx={cx} cy={cy} r="3.2" fill="rgba(200,215,220,.35)" stroke="rgba(60,90,100,.3)" strokeWidth=".25" />
                  <circle cx={cx} cy={cy} r="1.4" fill="none" stroke="rgba(255,255,255,.6)" strokeWidth=".25" />
                  {/* texto moldado */}
                  <text
                    x={cx + R - 14}
                    y={H - 4.2}
                    fontSize="1.6"
                    letterSpacing=".25"
                    fill="rgba(60,90,100,.25)"
                    fontFamily="Arial, sans-serif"
                    fontWeight="700"
                  >
                    SLIM CASE · 5.2 MM
                  </text>
                </g>
              );
            })()}
          </svg>

          {/* travas superior e inferior da bandeja */}
          <span
            className="absolute"
            style={{ left: "46%", top: 0, width: "12%", height: "1cqw", background: "rgba(90,120,130,.18)", borderRadius: "0 0 0.3cqw 0.3cqw" }}
          />
          <span
            className="absolute"
            style={{ left: "46%", bottom: 0, width: "12%", height: "1cqw", background: "rgba(90,120,130,.18)", borderRadius: "0.3cqw 0.3cqw 0 0" }}
          />
        </div>

        {/* ================= DISCO ================= */}
        <div
          className="absolute transition-transform duration-700 ease-[cubic-bezier(.22,.9,.3,1)] group-hover:[transform:translateX(42%)_rotate(70deg)]"
          style={{ left: `${DISC_LEFT}%`, top: `${DISC_TOP}%`, width: `${DISC_W}%`, willChange: "transform", backfaceVisibility: "hidden" }}
        >
          {/* sombra de contato do disco na bandeja */}
          <div
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{ transform: "translate(0.25cqw,0.35cqw)", background: "rgba(20,40,45,.22)", filter: "blur(0.4cqw)" }}
          />
          <CDDisc cover={cover} spinning={playing} speed={4} serial={serial} shadow={false} />
        </div>

        {/* ================= TAMPA (acrílico transparente) ================= */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" style={{ borderRadius: "0.9cqw" }}>
          {/* tom do acrílico (leve azul-esverdeado) */}
          <div className="absolute inset-0" style={{ background: "rgba(200,230,235,.05)" }} />

          {/* dobradiça: canaleta depois da lombada */}
          <div
            className="absolute inset-y-0"
            style={{
              left: `calc(${SPINE}% - 0.2cqw)`,
              width: "1.3cqw",
              background:
                "linear-gradient(90deg, rgba(30,60,70,.22) 0%, rgba(255,255,255,.85) 28%, rgba(255,255,255,.25) 55%, rgba(30,60,70,.14) 80%, rgba(255,255,255,.35) 100%)",
            }}
          />
          {/* reflexo cilíndrico sobre a lombada */}
          <div
            className="absolute inset-y-0 left-0"
            style={{
              width: `${SPINE}%`,
              background:
                "linear-gradient(90deg, rgba(255,255,255,.35), rgba(255,255,255,.05) 30%, rgba(255,255,255,0) 55%, rgba(255,255,255,.22) 85%, rgba(255,255,255,0))",
            }}
          />

          {/* brilho principal (luz vindo do canto superior esquerdo) */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(128deg, rgba(255,255,255,.34) 0%, rgba(255,255,255,.09) 18%, rgba(255,255,255,0) 36%, rgba(255,255,255,0) 70%, rgba(255,255,255,.10) 88%, rgba(255,255,255,.22) 100%)",
            }}
          />
          {/* reflexo suave secundário */}
          <div
            className="absolute"
            style={{
              left: "30%",
              top: "-30%",
              width: "28%",
              height: "160%",
              transform: "rotate(28deg)",
              background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.10) 45%, rgba(255,255,255,.14) 55%, rgba(255,255,255,0))",
            }}
          />
          {/* faixa de reflexo que corre no hover */}
          <div className="absolute -inset-y-1/4 left-[-40%] w-[18%] rotate-[18deg] bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[640%]" />

          {/* micro-riscos */}
          <div className="absolute inset-0" style={{ backgroundImage: SCRATCHES, backgroundSize: "60cqw 60cqw", opacity: 0.09, mixBlendMode: "screen" }} />

          {/* ---- espessura do acrílico: refração nas bordas ---- */}
          {/* contorno externo */}
          <div
            className="absolute inset-0"
            style={{
              borderRadius: "0.9cqw",
              boxShadow: "inset 0 0 0 0.12cqw rgba(255,255,255,.95), inset 0 0 0 0.3cqw rgba(110,140,150,.25)",
            }}
          />
          {/* faixa da borda (vê-se a lateral da caixa através do acrílico) */}
          <div
            className="absolute"
            style={{
              inset: "0.3cqw",
              borderRadius: "0.7cqw",
              boxShadow:
                "inset 0 0 0 0.55cqw rgba(235,245,247,.32), inset 0 0 0 0.62cqw rgba(255,255,255,.75), inset 0 0 0 0.85cqw rgba(60,95,105,.10)",
            }}
          />
          {/* borda inferior e direita um pouco mais escuras (lado oposto à luz) */}
          <div
            className="absolute inset-0"
            style={{
              borderRadius: "0.9cqw",
              boxShadow: "inset -0.35cqw -0.45cqw 0.6cqw rgba(30,60,70,.16), inset 0.3cqw 0.3cqw 0.5cqw rgba(255,255,255,.4)",
            }}
          />

          {/* articulações da dobradiça (topo e base) */}
          {["top", "bottom"].map((side) => (
            <span
              key={side}
              className="absolute"
              style={{
                [side]: "0.15cqw",
                left: `calc(${SPINE}% - 1cqw)`,
                width: "2.6cqw",
                height: "2.2cqw",
                borderRadius: "0.5cqw",
                background: "linear-gradient(90deg, rgba(255,255,255,.75), rgba(200,220,225,.35) 50%, rgba(255,255,255,.6))",
                boxShadow: "0 0 0 0.1cqw rgba(70,100,110,.25)",
              }}
            />
          ))}
        </div>

        {/* ================= ADESIVO (só visual) ================= */}
        {sticker && (
          <Sticker
            side={stickerSide}
            title={title}
            artist={artist}
            color={color}
            trackNumber={trackNumber}
            duration={duration}
            year={year}
          />
        )}
      </div>

      {/* seleção */}
      {selected && (
        <div
          className="pointer-events-none absolute -bottom-[7%] left-1/2 h-[2.2%] w-[22%] -translate-x-1/2 rounded-full"
          style={{ background: color, boxShadow: `0 0 12px ${color}` }}
        />
      )}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Adesivo colado na tampa (tamanhos em cqw = % da largura da caixa)    */
/* ------------------------------------------------------------------ */
const PAPER_GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .4 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>"
)}")`;

function Sticker({ side, title, artist, color, trackNumber, duration, year }) {
  const code = `TRK ${String(trackNumber).padStart(4, "0")}-${year ?? "2026"}`;
  const pos = side === "right" ? { right: "3.5%" } : { left: `${SPINE + 2.2}%` };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute overflow-hidden text-left text-neutral-900"
      style={{
        ...pos,
        top: "40%",
        width: "36%",
        padding: "1.4cqw 1.8cqw 1.2cqw",
        borderRadius: "0.6cqw",
        background: "#fbfbf7",
        fontFamily: "Helvetica, Arial, sans-serif",
        lineHeight: 1.4,
        boxShadow:
          "0 0.3cqw 0.8cqw rgba(0,0,0,.18), 0 0 0 0.12cqw rgba(0,0,0,.06), inset 0 0.15cqw 0 rgba(255,255,255,.9)",
      }}
    >
      {/* textura e brilho do papel (atrás do texto) */}
      <div className="absolute inset-0" style={{ backgroundImage: PAPER_GRAIN, opacity: 0.12, mixBlendMode: "multiply" }} />
      <div className="absolute inset-0 bg-[linear-gradient(130deg,rgba(255,255,255,.55),rgba(255,255,255,0)_40%,rgba(0,0,0,0)_75%,rgba(0,0,0,.05))]" />

      <div className="relative">
      {/* cabeçalho */}
      <div className="flex items-start justify-between" style={{ gap: "1cqw" }}>
        <div className="min-w-0">
          <p className="truncate font-bold uppercase" style={{ fontSize: "2.4cqw", letterSpacing: ".02em" }}>
            {artist}
          </p>
          <p className="truncate uppercase text-neutral-500" style={{ fontSize: "1.35cqw" }}>
            Faixa {String(trackNumber).padStart(2, "0")} · Lado A
          </p>
        </div>
        <p className="shrink-0 text-right uppercase text-neutral-500" style={{ fontSize: "1.3cqw" }}>
          {year ?? "2026"}
          <br />
          Ano
        </p>
      </div>

      {/* linha colorida */}
      <div style={{ height: "0.35cqw", background: color, margin: "1cqw 0" }} />

      {/* título */}
      <div className="flex items-baseline justify-between" style={{ gap: "1cqw" }}>
        <p className="truncate font-bold uppercase" style={{ fontSize: "2.5cqw" }}>
          {title}
        </p>
        {duration && (
          <p className="shrink-0 tabular-nums" style={{ fontSize: "1.5cqw" }}>
            {duration}
          </p>
        )}
      </div>
      <p className="uppercase text-neutral-600" style={{ fontSize: "1.35cqw", marginTop: "0.5cqw" }}>
        Ouvir 1 vez ao dia · repetir à vontade
      </p>

      {/* código marcado */}
      <div className="flex items-center" style={{ gap: "1cqw", marginTop: "1cqw" }}>
        <span className="uppercase" style={{ fontSize: "1.3cqw" }}>Cód</span>
        <span
          className="font-bold tabular-nums"
          style={{
            fontSize: "1.7cqw",
            background: "#ffe94d",
            padding: "0.15cqw 0.7cqw",
            letterSpacing: ".06em",
          }}
        >
          {code}
        </span>
      </div>

      {/* rodapé */}
      <div
        className="flex items-end justify-between"
        style={{ marginTop: "1.1cqw", gap: "1cqw" }}
      >
        <span className="uppercase text-neutral-500" style={{ fontSize: "1.2cqw" }}>
          Sem skip · repeat liberado
        </span>
        <span className="font-bold italic" style={{ fontSize: "2.2cqw", color, fontFamily: "Georgia, serif" }}>
          Side A
        </span>
      </div>

      </div>
    </div>
  );
}
