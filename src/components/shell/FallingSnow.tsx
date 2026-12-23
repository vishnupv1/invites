import "./falling-snow.css";

const FLAKES = [
  { left: "4%", size: 28, delay: "-1.2s", duration: "9s", drift: "18px" },
  { left: "16%", size: 20, delay: "-3.4s", duration: "11s", drift: "-14px" },
  { left: "28%", size: 32, delay: "-0.6s", duration: "8.5s", drift: "10px" },
  { left: "41%", size: 22, delay: "-4.8s", duration: "12s", drift: "-20px" },
  { left: "53%", size: 26, delay: "-2.1s", duration: "10s", drift: "16px" },
  { left: "66%", size: 18, delay: "-5.2s", duration: "9.5s", drift: "-12px" },
  { left: "78%", size: 30, delay: "-1.8s", duration: "8s", drift: "14px" },
  { left: "90%", size: 22, delay: "-3.9s", duration: "11.5s", drift: "-16px" },
  { left: "11%", size: 16, delay: "-6.4s", duration: "13s", drift: "8px" },
  { left: "72%", size: 20, delay: "-7s", duration: "10.5s", drift: "-10px" },
  { left: "35%", size: 18, delay: "-2.7s", duration: "9.2s", drift: "12px" },
  { left: "84%", size: 24, delay: "-4.4s", duration: "10.8s", drift: "-8px" },
];

export function FallingSnow({ fixed = false }: { fixed?: boolean }) {
  return (
    <div className={`ir-snow${fixed ? " is-fixed" : ""}`} aria-hidden="true">
      {FLAKES.map((flake) => (
        <img
          key={`${flake.left}-${flake.delay}`}
          src="/christmas/snowflake.webp"
          alt=""
          style={{
            left: flake.left,
            width: flake.size,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
            ["--drift" as string]: flake.drift,
          }}
        />
      ))}
    </div>
  );
}
