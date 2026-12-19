import { useId, useState } from "react";
import "./CouplingSection.css";

const pathways = [
  {
    label: "Mechanical",
    path: "M55 164 H220 C285 164 300 118 365 118 S460 201 530 201 H645",
    summary:
      "An applied load could transfer strain through the binder into piezoelectric inclusions. An electrical readout would test that pathway.",
    color: "#eec286",
  },
  {
    label: "Thermal",
    path: "M55 164 H230 C285 164 315 228 380 228 S475 147 540 147 H645",
    summary:
      "A temperature difference could produce an electrical response where pyroelectric constituents are present. Equal-temperature controls would distinguish this pathway.",
    color: "#f5a584",
  },
  {
    label: "Magnetic",
    path: "M55 164 H212 C275 164 330 177 388 177 S490 115 548 115 H645",
    summary:
      "An applied field could interact with the magnetite-bearing regions. A separately controlled study would be needed to establish any electrical or optical response.",
    color: "#a4decc",
  },
] as const;

export function CouplingSection() {
  const [selected, setSelected] = useState(0);
  const name = useId();
  const desc = useId();
  const readout = useId();
  const hatching = useId();
  const item = pathways[selected];
  return (
    <figure className="coupling-plate" aria-labelledby={name}>
      <header>
        <p>Research plate 01 · Composite cross-section</p>
        <h3 id={name}>From input to readout</h3>
      </header>
      <div
        className="coupling-controls"
        role="group"
        aria-label="Select a proposed input"
      >
        {pathways.map((entry, index) => (
          <button
            key={entry.label}
            type="button"
            aria-pressed={index === selected}
            aria-controls={readout}
            onClick={() => setSelected(index)}
          >
            <small>0{index + 1}</small>
            {entry.label}
          </button>
        ))}
      </div>
      <svg
        viewBox="0 0 700 320"
        role="img"
        aria-label={item.label + " coupling schematic"}
        aria-describedby={desc}
      >
        <desc id={desc}>
          A highlighted path connects an applied input through a layered
          composite to a proposed readout.
        </desc>
        <defs>
          <pattern
            id={hatching}
            width="9"
            height="9"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <path
              d="M0 0v9"
              stroke="#8d9589"
              strokeOpacity=".28"
              strokeWidth="2"
            />
          </pattern>
        </defs>
        <path d="M149 87 231 56h320l-82 31z" fill="#45443d" stroke="#927c62" />
        <path d="m469 87 82-31v173l-82 31z" fill="#292d30" stroke="#927c62" />
        <path d="M149 87h320v173H149z" fill="#212c32" stroke="#927c62" />
        <path d="M149 87h320v173H149z" fill={"url(#" + hatching + ")"} />
        <path
          d="m150 139 58 5 46-13 63 7 45 11 42-12 65 3m-319 64 57-13 48 9 71-16 40 14 46-1 57 13"
          fill="none"
          stroke="#889994"
          strokeWidth="2"
        />
        <g fill="#757d7e" stroke="#c1c9c5" strokeWidth="2">
          <path d="m208 109 23-9 19 17-7 19-24-3zM310 167l15-19 22 5 7 23-23 14zM394 108l28-10 16 17-10 19-24-2z" />
          <circle cx="257" cy="217" r="12" />
          <circle cx="421" cy="221" r="11" />
        </g>
        <path
          d="M54 164 H645"
          stroke="#a9a59d"
          strokeOpacity=".33"
          strokeDasharray="5 7"
        />
        <path
          d={item.path}
          fill="none"
          stroke="#10151a"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <path
          className="coupling-trace"
          d={item.path}
          fill="none"
          stroke={item.color}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <g fill="#172126" stroke={item.color} strokeWidth="2">
          <circle cx="54" cy="164" r="8" />
          <circle
            cx="645"
            cy={selected === 0 ? 201 : selected === 1 ? 147 : 115}
            r="8"
          />
        </g>
        <g
          fontFamily="system-ui,sans-serif"
          fontSize="17"
          fontWeight="650"
          fill="#e9e4d7"
          textAnchor="middle"
        >
          <text x="67" y="285">
            Input
          </text>
          <text x="304" y="285">
            Composite
          </text>
          <text x="627" y="285">
            Readout
          </text>
        </g>
      </svg>
      <figcaption id={readout} aria-live="polite" aria-atomic="true">
        <p>{item.summary}</p>
        <small>
          Illustrative coupling graph · Not measured data. Geometry, paths and
          inclusion positions are schematic.
        </small>
      </figcaption>
    </figure>
  );
}
