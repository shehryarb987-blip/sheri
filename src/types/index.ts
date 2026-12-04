export interface TitledText {
  title: string;
  body: string;
}

export interface StoryContent {
  /** The two people this was made by and for. */
  from: string;
  to: string;
  monogram: string;

  meta: { title: string; description: string };

  opening: {
    eyebrow: string;
    line: string;
    button: string;
    note: string;
  };

  hero: {
    greetings: { morning: string; afternoon: string; evening: string };
    line: string;
    signature: string;
    scrollCue: string;
  };

  before: { label: string; lines: string[] };

  name: {
    label: string;
    /** The name written in its original script. Leave empty ("") to hide it. */
    script: string;
    heading: string;
    paragraphs: string[];
  };

  facets: { label: string; heading: string; items: TitledText[] };

  promises: {
    label: string;
    heading: string;
    intro: string;
    hint: string;
    items: TitledText[];
    /** Appears only after every promise has been opened. */
    afterAll: string;
  };

  dawn: { line: string };

  seasons: { label: string; heading: string; items: TitledText[] };

  vow: {
    label: string;
    headline: string;
    lines: string[];
    pillars: string[];
    statement: string;
  };

  letter: {
    label: string;
    greeting: string;
    paragraphs: string[];
    signOff: string;
    signature: string;
  };

  closing: {
    names: [string, string];
    line: string;
    secretHint: string;
    secret: string;
    again: string;
    footer: string;
  };

  sound: { play: string; pause: string; volume: string };
}
