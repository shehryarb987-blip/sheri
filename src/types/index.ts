export interface ChapterMeta {
  numeral: string;
  title: string;
}

export interface ExperienceContent {
  recipient: string;
  meta: { title: string; description: string };
  loading: { monogram: string; caption: string };
  chapters: ChapterMeta[];
  firstImpression: {
    name: string;
    lineOne: string;
    lineTwo: string;
    button: string;
  };
  secretLetter: {
    hint: string;
    sealLetter: string;
    greeting: string;
    paragraphs: string[];
    button: string;
  };
  universe: { messages: string[]; button: string; tapHint: string };
  feelings: { scenes: string[]; button: string };
  moment: { countdown: string[]; line: string };
  proposal: {
    name: string;
    line: string;
    question: string;
    yes: string;
    no: string;
    notYet: {
      title: string;
      body: string;
      askAgain: string;
      readLetter: string;
    };
  };
  celebration: {
    title: string;
    lineOne: string;
    lineTwo: string;
    replay: string;
    button: string;
  };
  loveLetter: {
    greeting: string;
    paragraphs: string[];
    signOff: string;
    sealLetter: string;
    button: string;
  };
  keepsake: {
    title: string;
    recipient: string;
    subtitle: string;
    finalLines: string[];
    madeFor: string;
    restart: string;
  };
  audio: {
    mute: string;
    unmute: string;
    volume: string;
  };
}

export const CHAPTER = {
  FIRST_IMPRESSION: 0,
  SECRET_LETTER: 1,
  UNIVERSE: 2,
  FEELINGS: 3,
  MOMENT: 4,
  PROPOSAL: 5,
  CELEBRATION: 6,
  LOVE_LETTER: 7,
  KEEPSAKE: 8,
} as const;

export const CHAPTER_COUNT = 9;
