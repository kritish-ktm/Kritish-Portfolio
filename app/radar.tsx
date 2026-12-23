import styles from "./radar.module.css";

// Bearings are clockwise from north, matching the sweep's rotation.
const echoes = [
  [38, 112],
  [76, 61],
  [121, 142],
  [164, 83],
  [215, 54],
  [248, 135],
  [297, 94],
  [326, 151],
];

export default function Radar() {
  return (
    <div className={styles.radar} aria-hidden>
      <div className={styles.sweep} />
      <svg viewBox="-200 -200 400 400" fill="none" stroke="currentColor">
        <g opacity=".44">
          {[42, 84, 126, 168, 186].map((r) => (
            <circle key={r} r={r} />
          ))}
          <circle r="149" strokeDasharray="2 6" />
          <path
            d="M-174 0H174 M0 -174V174 M-119 -119L119 119 M-119 119L119 -119"
            strokeDasharray="3 5"
          />
        </g>
        {Array.from({ length: 120 }, (_, i) => (
          <path
            key={i}
            d={i % 10 === 0 ? "M0 -171V-184" : "M0 -177V-181"}
            transform={`rotate(${i * 3})`}
            opacity={i % 10 === 0 ? 1 : 0.45}
          />
        ))}
        <g
          fill="currentColor"
          stroke="none"
          fontSize="11"
          fontFamily="monospace"
          textAnchor="middle"
        >
          <text y="-190">N</text>
          <text x="194" y="4">
            E
          </text>
          <text y="199">S</text>
          <text x="-194" y="4">
            W
          </text>
        </g>
        <circle r="10" />
        <circle r="3" fill="currentColor" />
        {echoes.map(([angle, r]) => (
          <g key={angle} transform={`rotate(${angle}) translate(0 -${r})`}>
            <circle r="3" fill="#adffdf" />
            <g
              className={styles.echo}
              style={{ animationDelay: `${(angle - 360) / 60}s` }}
            >
              <circle r="9" strokeWidth="2" />
              <circle r="15" opacity=".55" />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}
