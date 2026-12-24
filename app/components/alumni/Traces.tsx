/**
 * Фон-«печатная плата» для раздела выпускников: дорожки с прямыми углами и
 * скруглениями, по которым бегут импульсы. Отсылка к профилю кафедры —
 * микропроцессорная техника, ПЛИС и сети.
 *
 * Пути заданы в системе координат 1440×560 и растягиваются под контейнер.
 */

// d-атрибуты дорожек и точки-«пятачки» на их концах
const TRACES: { d: string; delay: string; duration: string }[] = [
  { d: "M-20 120 H 300 l 60 60 H 720 l 48 -48 H 1120 l 60 60 H 1460", delay: "0s", duration: "7s" },
  { d: "M-20 240 H 180 l 56 56 H 640 l 64 -64 H 980 l 40 40 H 1460", delay: "1.6s", duration: "8.5s" },
  { d: "M-20 380 H 420 l 52 -52 H 860 l 56 56 H 1240 l 44 44 H 1460", delay: "3.1s", duration: "9.5s" },
  { d: "M-20 500 H 260 l 48 -48 H 700 l 52 52 H 1080 l 56 -56 H 1460", delay: "4.4s", duration: "8s" },
];

const NODES: { x: number; y: number }[] = [
  { x: 300, y: 120 },
  { x: 768, y: 132 },
  { x: 1180, y: 180 },
  { x: 236, y: 296 },
  { x: 704, y: 232 },
  { x: 472, y: 328 },
  { x: 916, y: 384 },
  { x: 308, y: 452 },
  { x: 1136, y: 444 },
];

export function Traces({ className = "" }: { className?: string }) {
  return (
    <>
      <TraceLines className={className} />
      <Nodes className={className} />
    </>
  );
}

function TraceLines({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 560"
      preserveAspectRatio="none"
      aria-hidden
      className={`pointer-events-none absolute inset-0 size-full [mask-image:linear-gradient(180deg,rgba(0,0,0,0.35)_0%,rgba(0,0,0,0.9)_45%,rgba(0,0,0,1)_100%)] ${className}`}
    >
      {/* Сами дорожки — приглушённые */}
      {TRACES.map((t, i) => (
        <path
          key={`t${i}`}
          d={t.d}
          fill="none"
          stroke="#0088ff"
          strokeOpacity="0.28"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      ))}

      {/* Импульсы, бегущие по тем же дорожкам */}
      {TRACES.map((t, i) => (
        <path
          key={`p${i}`}
          className="trace-pulse"
          style={
            {
              "--pulse-delay": t.delay,
              "--pulse-duration": t.duration,
            } as React.CSSProperties
          }
          d={t.d}
          fill="none"
          stroke="#0088ff"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}

    </svg>
  );
}

/**
 * Контактные площадки в узлах дорожек. Раньше это были <circle> внутри того же
 * SVG с preserveAspectRatio="none" — при растягивании они превращались в овалы.
 * Поэтому вынесены в отдельный слой обычными элементами фиксированного размера.
 */
function Nodes({ className = "" }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden>
      {NODES.map((n, i) => (
        <span
          key={`n${i}`}
          className="absolute flex size-[14px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#0088ff]/35"
          style={{ left: `${(n.x / 1440) * 100}%`, top: `${(n.y / 560) * 100}%` }}
        >
          <span className="size-[5px] rounded-full bg-[#0088ff]/55" />
        </span>
      ))}
    </div>
  );
}
