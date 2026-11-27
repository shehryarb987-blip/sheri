import gsap from "gsap";

// Keep GSAP timelines on wall-clock time. By default GSAP stretches time after a
// dropped frame, which would let the countdown drift away from the heartbeat audio.
gsap.ticker.lagSmoothing(0);

export { gsap };
