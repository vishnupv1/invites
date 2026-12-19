import "./falling-dots.css";

type Dot = {
  left: string;
  size: number;
  delay: number;
  duration: number;
  drift: number;
  tone: "white" | "yellow";
};

const DOTS: Dot[] = [
  { left: "3%", size: 5, delay: 0.1, duration: 9.2, drift: 10, tone: "white" },
  { left: "8%", size: 8, delay: 1.4, duration: 11, drift: -14, tone: "yellow" },
  { left: "13%", size: 4, delay: 2.6, duration: 8.4, drift: 8, tone: "white" },
  { left: "18%", size: 7, delay: 0.6, duration: 10.4, drift: -10, tone: "yellow" },
  { left: "23%", size: 5, delay: 3.2, duration: 9.6, drift: 16, tone: "white" },
  { left: "28%", size: 9, delay: 1.8, duration: 12, drift: -8, tone: "yellow" },
  { left: "33%", size: 4, delay: 4.1, duration: 8.8, drift: 12, tone: "white" },
  { left: "38%", size: 6, delay: 0.9, duration: 10.8, drift: -16, tone: "yellow" },
  { left: "43%", size: 5, delay: 2.2, duration: 9.4, drift: 6, tone: "white" },
  { left: "48%", size: 8, delay: 3.7, duration: 11.4, drift: -12, tone: "yellow" },
  { left: "53%", size: 4, delay: 1.1, duration: 8.6, drift: 14, tone: "white" },
  { left: "58%", size: 7, delay: 4.6, duration: 10.2, drift: -6, tone: "yellow" },
  { left: "63%", size: 5, delay: 2.9, duration: 9.8, drift: 10, tone: "white" },
  { left: "68%", size: 9, delay: 0.4, duration: 11.8, drift: -18, tone: "yellow" },
  { left: "73%", size: 4, delay: 3.5, duration: 8.2, drift: 8, tone: "white" },
  { left: "78%", size: 6, delay: 1.6, duration: 10.6, drift: -10, tone: "yellow" },
  { left: "83%", size: 5, delay: 4.8, duration: 9.1, drift: 12, tone: "white" },
  { left: "88%", size: 8, delay: 2.4, duration: 11.2, drift: -8, tone: "yellow" },
  { left: "93%", size: 4, delay: 0.8, duration: 8.9, drift: 6, tone: "white" },
  { left: "97%", size: 6, delay: 3.9, duration: 10.1, drift: -12, tone: "yellow" },
  { left: "11%", size: 3, delay: 5.2, duration: 7.8, drift: 4, tone: "white" },
  { left: "36%", size: 3, delay: 5.8, duration: 8.1, drift: -4, tone: "yellow" },
  { left: "61%", size: 3, delay: 6.1, duration: 7.6, drift: 5, tone: "white" },
  { left: "86%", size: 3, delay: 5.5, duration: 8.3, drift: -5, tone: "yellow" },
];

export function FallingDots() {
  return (
    <div className="ir-fall" aria-hidden="true">
      {DOTS.map((dot, index) => (
        <span
          key={index}
          className={`ir-fall-dot is-${dot.tone}`}
          style={{
            left: dot.left,
            width: dot.size,
            height: dot.size,
            animationDelay: `${dot.delay}s`,
            animationDuration: `${dot.duration}s`,
            ["--drift" as string]: `${dot.drift}px`,
          }}
        />
      ))}
    </div>
  );
}
