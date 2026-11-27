import { cn } from "@/lib/hooks";

interface Props {
  letter: string;
  tone?: "gold" | "rose";
  className?: string;
  style?: React.CSSProperties;
}

const TONES = {
  gold: {
    body: "radial-gradient(circle at 34% 28%, #fbe9bf 0%, #dcb878 30%, #b08a4b 68%, #7d5f2e 100%)",
    ring: "rgba(92, 66, 26, 0.55)",
    text: "#6b4e22",
    highlight: "rgba(255, 246, 220, 0.75)",
  },
  rose: {
    body: "radial-gradient(circle at 34% 28%, #d24a68 0%, #a01c40 34%, #6e0c28 70%, #430516 100%)",
    ring: "rgba(40, 0, 12, 0.6)",
    text: "#3d0312",
    highlight: "rgba(255, 190, 200, 0.5)",
  },
};

/** A pressed wax seal with an embossed monogram. Sized by its container (use width + aspect-square). */
export default function WaxSeal({ letter, tone = "gold", className, style }: Props) {
  const t = TONES[tone];
  return (
    <div
      aria-hidden="true"
      className={cn("relative aspect-square select-none", className)}
      style={{
        // An uneven outline, like wax that spread under a stamp.
        borderRadius: "47% 53% 50% 50% / 52% 48% 53% 47%",
        background: t.body,
        boxShadow:
          "0 1px 1px rgba(255,255,255,0.35) inset, 0 -3px 6px rgba(0,0,0,0.35) inset, 0 6px 14px rgba(0,0,0,0.55), 0 2px 3px rgba(0,0,0,0.5)",
        containerType: "inline-size",
        ...style,
      }}
    >
      <div
        className="absolute inset-[13%] flex items-center justify-center rounded-full"
        style={{
          boxShadow: `0 0 0 1.5px ${t.ring}, 0 2px 3px rgba(0,0,0,0.35) inset, 0 -1px 1px ${t.highlight} inset`,
        }}
      >
        <span
          className="font-serif font-semibold leading-none"
          style={{
            fontSize: "46cqw",
            color: t.text,
            textShadow: `0 1px 0 ${t.highlight}, 0 -1px 1px rgba(0,0,0,0.3)`,
            transform: "translateY(-4%)",
          }}
        >
          {letter}
        </span>
      </div>
    </div>
  );
}
