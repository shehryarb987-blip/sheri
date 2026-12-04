import type { StoryContent } from "@/types";

/**
 * NIGHT TO MORNING — every word Hina reads lives in this file.
 * Edit the text here and save; no other file needs to change.
 */
export const content: StoryContent = {
  from: "Sheri",
  to: "Hina",
  monogram: "S & H",

  meta: {
    title: "For Hina — from Sheri",
    description: "Something Sheri made, only for Hina.",
  },

  opening: {
    eyebrow: "Private · made for one person",
    line: "Hina, this was made slowly, by hand, by someone who thinks about you more than he says.",
    button: "Open it",
    note: "Best with sound on",
  },

  hero: {
    greetings: {
      morning: "Good morning, Hina",
      afternoon: "Good afternoon, Hina",
      evening: "Good evening, Hina",
    },
    line: "A message was never going to be enough. So I built you a place.",
    signature: "— Sheri",
    scrollCue: "Scroll slowly",
  },

  before: {
    label: "Before you",
    lines: [
      "Before you, my life was not empty.",
      "It was just quiet, in a way I had stopped noticing.",
      "Then you arrived — and for the first time, I heard how quiet it had been.",
      "You did not complete my life, Hina. You made me want to build one.",
    ],
  },

  name: {
    label: "Your name",
    // Set to "" if you would rather not show the name in Urdu script.
    script: "حنا",
    heading: "Hina means henna.",
    paragraphs: [
      "Henna is never rushed. It is drawn by hand, line by line, with patience. And it does not sit on the surface — the longer it stays, the deeper its colour becomes.",
      "That is exactly what you have been to me. Not a moment that passed through my life. A colour that stayed, and grows deeper every single day.",
    ],
  },

  facets: {
    label: "What you are to me",
    heading: "Four words I use for you when you are not listening.",
    items: [
      {
        title: "My calm",
        body: "The world gets loud. Then I hear your voice, and everything in me remembers how to be still.",
      },
      {
        title: "My reason",
        body: "I work harder, speak softer and plan further ahead — simply because you exist.",
      },
      {
        title: "My pride",
        body: "I do not only love you. I admire you: your mind, your heart, the way you carry yourself through hard days.",
      },
      {
        title: "My home",
        body: "Not a place. A person. Wherever you are is the direction I am always walking in.",
      },
    ],
  },

  promises: {
    label: "What I will do",
    heading: "Love is a decision I make with my hands.",
    intro: "Feelings are easy to say. So these are not feelings. These are five things I will actually do.",
    hint: "Touch each promise to open it",
    items: [
      {
        title: "I will keep learning you.",
        body: "Your silences, your moods, the things you never say out loud. I will never decide that I know you well enough to stop paying attention.",
      },
      {
        title: "I will show up.",
        body: "On the easy days, and especially on the days when showing up costs me something. You will never have to wonder where I am.",
      },
      {
        title: "I will protect your peace.",
        body: "Your name is safe with me in every room — whether you are standing in it or not.",
      },
      {
        title: "I will respect you.",
        body: "Your dreams, your opinions, your no. I will never ask you to become smaller so that I can feel bigger.",
      },
      {
        title: "I will stay loyal.",
        body: "With my eyes, my words, my time and my heart. Not because I am supposed to — because I have already chosen.",
      },
    ],
    afterAll: "You opened all five. I meant every one of them. — Sheri",
  },

  dawn: {
    line: "You are the morning of my life.",
  },

  seasons: {
    label: "Every stage of life",
    heading: "Beside you, in every season.",
    items: [
      {
        title: "Now",
        body: "While we are still learning each other — I am patient, I am certain, and I am not going anywhere.",
      },
      {
        title: "When we build",
        body: "A home, a future, a life with both our names on it. I will carry my half, and more of it on the days you are tired.",
      },
      {
        title: "When it is hard",
        body: "When life tests us, I will stand next to you, never across from you. It will always be us against the problem.",
      },
      {
        title: "When we are old",
        body: "When our hair has turned silver and the world has moved on, I will still reach for your hand first.",
      },
    ],
  },

  vow: {
    label: "The promise",
    headline: "I choose you.",
    lines: [
      "Today. Tomorrow.",
      "On the ordinary days no one will remember.",
      "For the rest of my life.",
    ],
    pillars: ["To choose you", "To value you", "To respect you", "To stay loyal"],
    statement:
      "Hina, you are not just a part of my life. You are the person I want to choose, value, respect and stay loyal to — for all of it.",
  },

  letter: {
    label: "A letter",
    greeting: "Hina,",
    paragraphs: [
      "I am not good at saying everything I feel when you are right in front of me. So I built this instead — slowly and carefully, the way I want to do everything that concerns you.",
      "I want you to know that you are deeply important to me. Not only on special days. Every day. You are the first person I want to tell when something good happens, and the only person I want beside me when something does not.",
      "I cannot promise that life will always be gentle with us. I can promise that I will be. You have my honesty, my effort, my respect and my loyalty — completely, and for as long as I live.",
      "Thank you for being exactly who you are.",
    ],
    signOff: "Yours, for a lifetime,",
    signature: "Sheri",
  },

  closing: {
    names: ["Sheri", "Hina"],
    line: "Made by Sheri. For Hina. For always.",
    secretHint: "There is one more thing — touch the &",
    secret: "If I were given a hundred lifetimes, Hina, I would look for you in every one of them.",
    again: "Read it again",
    footer: "Made with patience · for one person only",
  },

  sound: {
    play: "Play the music",
    pause: "Pause the music",
    volume: "Volume",
  },
};
