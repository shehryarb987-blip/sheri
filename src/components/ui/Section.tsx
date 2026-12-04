import { cn } from "@/lib/stage";
import { Rise } from "@/components/ui/Reveal";

interface Props {
  id: string;
  /** Where this section sits on the night (0) → morning (1) journey. */
  phase: number;
  tone: "dark" | "light";
  /** Small label above the content, e.g. "Before you". */
  label?: string;
  /** Two-digit chapter number shown beside the label. */
  number?: string;
  className?: string;
  innerClassName?: string;
  children: React.ReactNode;
}

/**
 * One movement of the story. `data-phase` is read by the scroll tracker in
 * Story.tsx, which is what makes the background travel from night to morning.
 */
export default function Section({
  id,
  phase,
  tone,
  label,
  number,
  className,
  innerClassName,
  children,
}: Props) {
  return (
    <section
      id={id}
      data-phase={phase}
      aria-label={label}
      className={cn(
        tone === "dark" ? "tone-dark" : "tone-light",
        "relative flex min-h-svh w-full items-center overflow-x-clip px-6 py-28 sm:px-10 md:py-40",
        className,
      )}
      style={{
        paddingLeft: "max(1.5rem, env(safe-area-inset-left))",
        paddingRight: "max(1.5rem, env(safe-area-inset-right))",
      }}
    >
      <div className={cn("mx-auto w-full max-w-5xl", innerClassName)}>
        {label && (
          <Rise className="mb-9 md:mb-12" distance={12}>
            <p className="eyebrow">
              {number && <span className="faint">{number}</span>}
              <span>{label}</span>
            </p>
          </Rise>
        )}
        {children}
      </div>
    </section>
  );
}
