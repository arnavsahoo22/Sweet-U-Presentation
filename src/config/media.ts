/** The two screen recordings. Replace the files; nothing else needs to change. */
export const media = {
  customer: { src: 'assets/videos/customer.mp4' },
  business: { src: 'assets/videos/business.mp4' },
  /** The team narrates over the recordings, so they are silent. */
  muted: true,
  /** How long S6.1 (the new order) shows before it counts as S6.2, while the recording keeps playing. */
  businessOpeningSeconds: 4,
  /** The same moment when no recording has been supplied yet. */
  businessOpeningPlaceholderSeconds: 1.6,
};
