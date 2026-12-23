/**
 * Animation durations, in seconds, for every cue. Changing a number here (or in
 * presentation.config.js of the finished build) speeds the whole cue up or slows
 * it down; the choreography inside keeps its proportions.
 */
export const motion = {
  /** Multiplies every duration. 0.9 is 10% faster, 1.2 is 20% slower. */
  scale: 1,
  /** Going back plays the same movement in reverse, this many times faster. */
  reverseSpeed: 2.2,
  /** How quickly an animation completes when the presenter presses Next early. */
  hurrySpeed: 5,
  /** 'ignore' always plays the choreography; 'respect' honors the system's reduced-motion setting. */
  reducedMotion: 'ignore' as 'ignore' | 'respect',

  cues: {
    'S1.1>S1.2': 1.3,
    'S1.2>S2.1': 1.7,
    'S2.1>S2.2': 2.0,
    'S2.2>S3.1': 1.5,
    'S3.1>S3.2': 1.0,
    'S3.2>S3.3': 1.0,
    'S3.3>S3.4': 1.0,
    'S3.4>S4.1': 1.5,
    'S4.1>S4.2': 1.6,
    'S4.2>S4.3': 1.6,
    'S4.3>S5.1': 2.9, // signature: features become the customer window
    'S5.1>S5.2': 0.6,
    'S5.2>S6.1': 5.0, // signature: the order travels
    'S6.1>S6.2': 0.6,
    'S6.2>S7.1': 1.9, // signature: window becomes a node
    'S7.1>S7.2': 1.9,
    'S7.2>S7.3': 1.6,
    'S7.3>S7.4': 4.0,
    'S7.4>S8.1': 2.1, // signature: logic becomes code
    'S8.1>S8.2': 0.6,
    'S8.2>S8.3': 0.6,
    'S8.3>S8.4': 0.6,
    'S8.4>S8.5': 0.6,
    'S8.5>S8.6': 0.6,
    'S8.6>S9.1': 1.9, // signature: code becomes the validation engine
    'S9.1>S9.2': 2.3,
    'S9.2>S9.3': 2.3,
    'S9.3>S9.4': 2.5,
    'S9.4>S10.1': 1.8, // signature: results become documentation
    'S10.1>S10.2': 0.65,
    'S10.2>S10.3': 0.65,
    'S10.3>S10.4': 0.65,
    'S10.4>S10.5': 0.65,
    'S10.5>S11.1': 1.8, // signature: documentation becomes feedback
    'S11.1>S11.2': 1.7,
    'S11.2>S11.3': 1.7,
    'S11.3>S11.4': 1.7,
    'S11.4>S11.5': 0.9,
    'S11.5>S12.1': 1.8, // signature: improvements become the candle
    'S12.1>S12.2': 1.3,
  } as Record<string, number>,
};
