import { useId } from "react";

/**
 * CDDisc — CD com a capa impressa na face de impressão (como um CD-R printable).
 *
 * Anatomia (proporções reais de um disco de 120 mm):
 *   borda transparente (~1 mm) → área impressa (capa) → faixa iridescente
 *   → centro de policarbonato transparente (anel de empilhamento, gravações) → furo de 15 mm
 *
 * Props
 *  - cover     : URL da capa
 *  - size      : px (opcional). Sem ele, ocupa 100% da largura do pai.
 *  - spinning  : gira (ao pausar, mantém o ângulo)
 *  - speed     : segundos por volta (padrão 3)
 *  - serial    : código gravado no centro (opcional)
 *  - shadow    : sombra projetada (padrão true)
 *  - spindle   : mostra o eixo do leitor (base preta + trava com esferas) no centro
 *  - className
 */

// Máscaras com bordas em degradê (anti-aliasing): ficam lisas mesmo girando.
// Recortar com border-radius/overflow-hidden em elementos rotacionados deixa a borda serrilhada.
const mask = (g) => ({ WebkitMaskImage: g, maskImage: g });

// "circle closest-side" → 100% = raio do disco. Furo: 7,5 mm / 60 mm = 12,5%
const HOLE_MASK = mask(
  "radial-gradient(circle closest-side, transparent 12.3%, #000 12.8%, #000 98.9%, transparent 100%)"
);

// Área impressa: vai até ~1 mm da borda e começa num diâmetro de ~41 mm
const PRINT_MASK = mask(
  "radial-gradient(circle closest-side, transparent 34.3%, #000 34.9%, #000 98.8%, transparent 100%)"
);

// Faixa onde a camada refletiva aparece pelo plástico transparente
const RAINBOW_MASK = mask(
  "radial-gradient(circle closest-side, transparent 80%, rgba(0,0,0,.6) 88%, #000 95%, #000 98.5%, transparent 100%)"
);
// Para peças redondas do leitor (prato, cilindro)
const ROUND_MASK = mask("radial-gradient(circle closest-side, #000 98%, transparent 100%)");
// Camadas que giram: força composição na GPU com suavização
const GPU = { willChange: "transform", backfaceVisibility: "hidden" };

// Granulado fosco da tinta impressa
const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>"
)}")`;

const fill = "absolute inset-0 rounded-full";
const centered = "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full";

export default function CDDisc({
  cover,
  size,
  spinning = false,
  speed = 3,
  serial = "CDR80 2611 0319 LF23",
  shadow = true,
  spindle = false,
  className = "",
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const spin = {
    ...GPU,
    animationDuration: `${speed}s`,
    animationTimingFunction: "linear",
    animationPlayState: spinning ? "running" : "paused",
  };
  return (
    <div
      className={`relative aspect-square shrink-0 rounded-full ${size ? "" : "w-full"} ${className}`}
      style={{
        ...(size ? { width: size, height: size } : null),
        // drop-shadow respeita o furo e o centro transparente (box-shadow não)
        filter: shadow
          ? "drop-shadow(0 10px 14px rgba(0,0,0,.22)) drop-shadow(0 1px 2px rgba(0,0,0,.25))"
          : undefined,
      }}
    >
      {/* ===== prato do motor (embaixo do disco, visto pelo centro transparente) ===== */}
      {spindle && (
        <div className={`${centered} h-[29%] w-[29%]`}>
          <div className="h-full w-full animate-spin rounded-full" style={{ ...spin, ...ROUND_MASK }}>
            <svg viewBox="0 0 100 100" className="h-full w-full">
              <defs>
                {/* furos vazados do prato */}
                <mask id={`tt-holes-${uid}`}>
                  <rect width="100" height="100" fill="#fff" />
                  {[60, 180, 300].map((a) => (
                    <circle
                      key={a}
                      cx={50 + 31 * Math.cos((a * Math.PI) / 180)}
                      cy={50 + 31 * Math.sin((a * Math.PI) / 180)}
                      r="4.6"
                      fill="#000"
                    />
                  ))}
                </mask>
                <radialGradient id={`tt-${uid}`} cx="42%" cy="38%" r="70%">
                  <stop offset="0" stopColor="#2a2a2b" />
                  <stop offset=".7" stopColor="#19191a" />
                  <stop offset="1" stopColor="#121213" />
                </radialGradient>
              </defs>

              <g mask={`url(#tt-holes-${uid})`}>
                {/* plástico preto fosco */}
                <circle cx="50" cy="50" r="49.5" fill={`url(#tt-${uid})`} />
                {/* degrau da borda */}
                <circle cx="50" cy="50" r="49.2" fill="none" stroke="rgba(255,255,255,.10)" strokeWidth=".5" />
                <circle cx="50" cy="50" r="43.5" fill="none" stroke="rgba(0,0,0,.6)" strokeWidth=".9" />
                <circle cx="50" cy="50" r="42.6" fill="none" stroke="rgba(255,255,255,.07)" strokeWidth=".6" />
                {/* base do cilindro central */}
                <circle cx="50" cy="50" r="24" fill="#0e0e0f" />
              </g>
              {/* borda interna dos furos */}
              {[60, 180, 300].map((a) => (
                <circle
                  key={a}
                  cx={50 + 31 * Math.cos((a * Math.PI) / 180)}
                  cy={50 + 31 * Math.sin((a * Math.PI) / 180)}
                  r="4.6"
                  fill="none"
                  stroke="rgba(0,0,0,.7)"
                  strokeWidth=".8"
                />
              ))}
            </svg>
          </div>
        </div>
      )}

      {/* ===== tudo que gira junto com o disco ===== */}
      <div
        className={`${fill} animate-spin`}
        style={{
          ...HOLE_MASK,
          ...spin,
        }}
      >
        {/* policarbonato (aparece na borda e no centro) */}
        <div
          className={fill}
          style={{
            background:
              spindle
              ? "radial-gradient(circle closest-side, rgba(246,249,250,.22) 0%, rgba(246,249,250,.2) 30%, rgba(225,232,235,.45) 100%)" // plástico sobre o prato preto
              : "radial-gradient(circle closest-side, rgba(246,249,250,.6) 0%, rgba(246,249,250,.5) 30%, rgba(225,232,235,.45) 100%)",
            backdropFilter: "blur(1.5px)",
            WebkitBackdropFilter: "blur(1.5px)",
          }}
        />

        {/* camada refletiva vista pelo plástico: faixa iridescente */}
        <div
          className={`${centered} h-[36%] w-[36%]`}
          style={{
            ...RAINBOW_MASK,
            background:
              "conic-gradient(from 200deg, #9fe3ff, #f3a6e4, #ffe99a, #a6f0c4, #9dbaff, #f7a9c0, #c9f3ff, #ffd28f, #a8dcff, #9fe3ff)",
          }}
        />

        {/* área impressa: base branca + capa + granulado da tinta */}
        <div className="absolute inset-[0.9%] rounded-full bg-white" style={PRINT_MASK}>
          <div
            className={`${fill} bg-cover bg-center`}
            style={{
              backgroundImage: cover ? `url("${cover}")` : undefined,
              filter: "saturate(.93) contrast(.97) brightness(1.02)", // tinta sobre o verniz branco
            }}
          />
          <div className={fill} style={{ backgroundImage: GRAIN, opacity: 0.14, mixBlendMode: "multiply" }} />
          {/* leve escurecimento nas bordas da impressão */}
          <div
            className={fill}
            style={{
              background:
                "radial-gradient(circle closest-side, rgba(0,0,0,.10) 34.8%, transparent 37%, transparent 96%, rgba(0,0,0,.10) 100%)",
            }}
          />
        </div>

        {/* detalhes de molde e gravação */}
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
          <defs>
            <path id={`ring-${uid}`} d="M50,50 m-14.2,0 a14.2,14.2 0 1,1 28.4,0 a14.2,14.2 0 1,1 -28.4,0" />
            <path id={`serial-${uid}`} d="M50,50 m-9.6,0 a9.6,9.6 0 1,1 19.2,0 a9.6,9.6 0 1,1 -19.2,0" />
          </defs>

          {/* borda externa do disco */}
          <circle cx="50" cy="50" r="49.85" fill="none" stroke="rgba(60,80,90,.35)" strokeWidth=".25" />
          <circle cx="50" cy="50" r="49.5" fill="none" stroke="rgba(255,255,255,.8)" strokeWidth=".25" />
          {/* contorno da área impressa */}
          <circle cx="50" cy="50" r="49.1" fill="none" stroke="rgba(0,0,0,.08)" strokeWidth=".2" />
          <circle cx="50" cy="50" r="17.1" fill="none" stroke="rgba(0,0,0,.10)" strokeWidth=".2" />

          {/* centro: anéis do molde */}
          <circle cx="50" cy="50" r="15.6" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth=".35" />
          <circle cx="50" cy="50" r="15.1" fill="none" stroke="rgba(0,0,0,.06)" strokeWidth=".2" />

          {/* texto em relevo do molde (bem sutil) */}
          <text fontSize="1.55" letterSpacing=".35" fill="rgba(70,90,100,.22)" fontFamily="Arial, sans-serif" fontWeight="700">
            <textPath href={`#ring-${uid}`} startOffset="2%">CD-R · 700MB · 80MIN · 52X</textPath>
          </text>
          <text fontSize="1.55" letterSpacing=".35" fill="rgba(70,90,100,.18)" fontFamily="Arial, sans-serif" fontWeight="700">
            <textPath href={`#ring-${uid}`} startOffset="58%">DIGITAL AUDIO · RECORDABLE</textPath>
          </text>

          {/* anel de empilhamento (relevo) */}
          <circle cx="50" cy="50" r="11.9" fill="none" stroke="rgba(255,255,255,.85)" strokeWidth=".45" />
          <circle cx="50" cy="50" r="11.4" fill="none" stroke="rgba(40,60,70,.22)" strokeWidth=".3" />
          <circle cx="50" cy="50" r="10.9" fill="none" stroke="rgba(255,255,255,.5)" strokeWidth=".25" />

          {/* número de série gravado a laser */}
          <text fontSize="1.65" letterSpacing=".12" fill="rgba(25,30,45,.72)" fontFamily="'Courier New', monospace" fontWeight="700">
            <textPath href={`#serial-${uid}`} startOffset="6%">{serial}</textPath>
          </text>

          {/* borda do furo */}
          <circle cx="50" cy="50" r="7.9" fill="none" stroke="rgba(255,255,255,.7)" strokeWidth=".4" />
          <circle cx="50" cy="50" r="6.45" fill="none" stroke="rgba(40,60,70,.35)" strokeWidth=".3" />
        </svg>
      </div>

      {/* ===== luz (fica parada enquanto o disco gira) ===== */}
      <div
        className={`${fill} pointer-events-none`}
        style={{
          ...HOLE_MASK,
          background:
            "linear-gradient(135deg, rgba(255,255,255,.38) 0%, rgba(255,255,255,0) 42%, rgba(0,0,0,0) 60%, rgba(0,0,0,.10) 100%)",
          mixBlendMode: "soft-light",
        }}
      />
      <div
        className={`${fill} pointer-events-none`}
        style={{
          ...HOLE_MASK,
          background:
            "conic-gradient(from 300deg, transparent 0deg, rgba(255,255,255,.22) 25deg, transparent 55deg, transparent 180deg, rgba(255,255,255,.15) 205deg, transparent 235deg)",
          mixBlendMode: "screen",
        }}
      />

      {/* ===== cilindro central do leitor (passa pelo furo do CD) ===== */}
      {spindle && (
        <div
          className={`${centered} h-[14.5%] w-[14.5%]`}
          style={{ filter: "drop-shadow(0 1.5px 1.5px rgba(0,0,0,.5)) drop-shadow(0 0 1px rgba(0,0,0,.4))" }}
        >
          <div className="h-full w-full animate-spin rounded-full" style={{ ...spin, ...ROUND_MASK }}>
            <svg viewBox="0 0 100 100" className="h-full w-full">
              <defs>
                <radialGradient id={`hub-${uid}`} cx="42%" cy="38%" r="72%">
                  <stop offset="0" stopColor="#2b2b2d" />
                  <stop offset=".75" stopColor="#1a1a1b" />
                  <stop offset="1" stopColor="#111112" />
                </radialGradient>
                <radialGradient id={`ball-${uid}`} cx="34%" cy="30%" r="75%">
                  <stop offset="0" stopColor="#ffffff" />
                  <stop offset=".22" stopColor="#e6e8ea" />
                  <stop offset=".55" stopColor="#9aa0a5" />
                  <stop offset=".85" stopColor="#5b6065" />
                  <stop offset="1" stopColor="#3a3d40" />
                </radialGradient>
                <radialGradient id={`pin-${uid}`} cx="40%" cy="35%" r="70%">
                  <stop offset="0" stopColor="#c9cdd0" />
                  <stop offset=".6" stopColor="#6c7176" />
                  <stop offset="1" stopColor="#2a2c2e" />
                </radialGradient>
              </defs>

              {/* topo do cilindro (preto fosco) */}
              <circle cx="50" cy="50" r="42" fill={`url(#hub-${uid})`} />
              {/* chanfro da borda */}
              <circle cx="50" cy="50" r="41.2" fill="none" stroke="rgba(255,255,255,.13)" strokeWidth="1.4" />
              <circle cx="50" cy="50" r="38.6" fill="none" stroke="rgba(0,0,0,.45)" strokeWidth="1" />

              {/* rasgos radiais (molas de plástico) */}
              {Array.from({ length: 9 }, (_, i) => 20 + i * 40).map((a) => {
                const r = (a * Math.PI) / 180;
                return (
                  <g key={a}>
                    <line
                      x1={50 + 19 * Math.cos(r)}
                      y1={50 + 19 * Math.sin(r)}
                      x2={50 + 40 * Math.cos(r)}
                      y2={50 + 40 * Math.sin(r)}
                      stroke="#050505"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                    <line
                      x1={50 + 19 * Math.cos(r) + 0.9}
                      y1={50 + 19 * Math.sin(r) + 0.9}
                      x2={50 + 40 * Math.cos(r) + 0.9}
                      y2={50 + 40 * Math.sin(r) + 0.9}
                      stroke="rgba(255,255,255,.07)"
                      strokeWidth=".8"
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}

              {/* esferas de aço nos entalhes da borda */}
              {[0, 120, 240].map((a) => {
                const r = (a * Math.PI) / 180;
                const x = 50 + 38.5 * Math.cos(r);
                const y = 50 + 38.5 * Math.sin(r);
                return (
                  <g key={a} transform={`rotate(${a} ${x} ${y})`}>
                    {/* entalhe */}
                    <rect x={x - 8} y={y - 7} width="12" height="14" rx="2" fill="#070707" />
                    {/* sombra + esfera */}
                    <circle cx={x + 1} cy={y + 1} r="5.6" fill="rgba(0,0,0,.6)" />
                    <circle cx={x} cy={y} r="5.3" fill={`url(#ball-${uid})`} transform={`rotate(${-a} ${x} ${y})`} />
                  </g>
                );
              })}

              {/* bucha central + eixo do motor */}
              <circle cx="50" cy="50" r="11.5" fill="#141415" />
              <circle cx="50" cy="50" r="11" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="1" />
              <circle cx="50" cy="50" r="5.6" fill="#030303" />
              <circle cx="50" cy="50" r="3.4" fill={`url(#pin-${uid})`} />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}
