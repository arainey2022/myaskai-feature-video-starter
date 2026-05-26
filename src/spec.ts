export const composition = {
  width: 1920,
  height: 1080,
  fps: 30,
  defaultDurationInFrames: 1800,
};

export const motion = {
  hold: {
    revealCard: 80,
    titleBeat: 75,
    demoBeat: 72,
    interlude: 75,
    loadingVerb: 18,
    endTagline: 75,
    endMark: 30,
    endLockup: 45,
  },
  ease: {
    in: 'cubic-bezier(0.32, 0.72, 0.36, 1.00)',
    out: 'cubic-bezier(0.65, 0.00, 0.35, 1.00)',
  },
  fadeFrames: 9,
};
