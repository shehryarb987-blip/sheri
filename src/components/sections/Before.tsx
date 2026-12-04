"use client";

import { content } from "@/config/content";
import { cn } from "@/lib/stage";
import Section from "@/components/ui/Section";
import { Words } from "@/components/ui/Reveal";

/** Four sentences, each given a screen's worth of silence. The last one is the turn. */
export default function Before() {
  const c = content.before;
  const last = c.lines.length - 1;

  return (
    <Section id="before" phase={0.12} tone="dark" label={c.label} number="01" className="!items-start">
      <div className="flex flex-col gap-[26vh] pb-[12vh] pt-[6vh] md:gap-[30vh]">
        {c.lines.map((line, i) => (
          <Words
            key={i}
            as={i === last ? "h2" : "p"}
            text={line}
            stagger={0.06}
            className={cn(
              "display max-w-[21ch] text-[clamp(2.05rem,7.6vw,4.6rem)]",
              i % 2 === 1 && "ml-auto text-right",
              i === last && "accent italic",
            )}
          />
        ))}
      </div>
    </Section>
  );
}
