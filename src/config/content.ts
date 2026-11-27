import type { ExperienceContent } from "@/types";

/**
 * THE HINA EXPERIENCE — every word shown on screen lives in this file.
 * Edit the text here; no other file needs to change.
 */
export const content: ExperienceContent = {
  recipient: "Hina",

  meta: {
    title: "For Hina",
    description: "A little universe, created just for you.",
  },

  loading: {
    monogram: "H",
    caption: "Preparing something just for you",
  },

  /** Small chapter mark shown in the top-left corner. */
  chapters: [
    { numeral: "I", title: "The First Impression" },
    { numeral: "II", title: "The Secret Letter" },
    { numeral: "III", title: "Her Universe" },
    { numeral: "IV", title: "The Feelings" },
    { numeral: "V", title: "The Unexpected Moment" },
    { numeral: "VI", title: "The Question" },
    { numeral: "VII", title: "The Celebration" },
    { numeral: "VIII", title: "The Private Letter" },
    { numeral: "IX", title: "The Final Surprise" },
  ],

  firstImpression: {
    name: "HINA",
    lineOne: "A little universe, created just for you.",
    lineTwo: "Some people deserve more than ordinary moments.",
    button: "ENTER YOUR WORLD",
  },

  secretLetter: {
    hint: "Tap the seal to open",
    sealLetter: "H",
    greeting: "Dear Hina,",
    paragraphs: [
      "Before you go any further, I want you to know that this little experience was made with one person in mind.",
      "You.",
      "Take your time. There’s something special waiting for you.",
    ],
    button: "CONTINUE MY STORY",
  },

  universe: {
    messages: [
      "Out of billions of people…",
      "Somehow, you became someone extraordinary.",
      "And that is something worth celebrating.",
    ],
    button: "CONTINUE",
    tapHint: "Tap to continue",
  },

  feelings: {
    scenes: [
      "Not every beautiful thing needs an explanation.",
      "Sometimes, one person simply makes everything feel different.",
      "And for me, that person is Hina.",
      "You’re my favourite person.",
      "And I wanted to create something beautiful just for you.",
    ],
    button: "CONTINUE",
  },

  moment: {
    countdown: ["3", "2", "1"],
    line: "There’s something I’ve wanted to ask you.",
  },

  proposal: {
    name: "HINA",
    line: "Every beautiful story begins with a question.",
    question: "WILL YOU BE MINE?",
    yes: "YES, WITH ALL MY HEART ❤️",
    no: "NOT YET 🙈",
    notYet: {
      title: "That’s perfectly okay.",
      body: "Take all the time you need. This little universe isn’t going anywhere — it will be right here whenever you’re ready.",
      askAgain: "ASK ME AGAIN",
      readLetter: "READ MY LETTER",
    },
  },

  celebration: {
    title: "SHE SAID YES!",
    lineOne: "HINA, YOU JUST MADE THIS MOMENT UNFORGETTABLE.",
    lineTwo: "I hope we create many more beautiful moments together.",
    replay: "REPLAY THE CELEBRATION",
    button: "THERE’S A LETTER FOR YOU",
  },

  loveLetter: {
    greeting: "Dear Hina,",
    paragraphs: [
      "You are my favourite person.",
      "I want to make something beautiful with you. ❤️",
      "I don’t need everything to be perfect. I just want the moments we create together to be genuine, special and unforgettable.",
      "You deserve to feel appreciated, valued and special.",
      "And today, I wanted to create a little something that reminds you just how special you are to me.",
    ],
    signOff: "With love. ❤️",
    sealLetter: "H",
    button: "ONE FINAL SURPRISE",
  },

  keepsake: {
    title: "A SPECIAL PLACE IN MY HEART",
    recipient: "HINA",
    subtitle: "An unforgettable little moment, created exclusively for you.",
    finalLines: ["Some moments become memories.", "Some people become unforgettable."],
    madeFor: "Made exclusively for Hina. ❤️",
    restart: "RELIVE IT FROM THE BEGINNING",
  },

  audio: {
    mute: "Mute sound",
    unmute: "Turn sound on",
    volume: "Volume",
  },
};
