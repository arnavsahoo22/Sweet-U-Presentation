/**
 * Facts the team still has to confirm before competing.
 * Set `confirmed: true` once each is checked. Nothing here is ever shown to the judges;
 * it appears in rehearsal mode and in `npm run preflight`.
 */
export const evidence = {
  /** The "Actual" results on S9.2, S9.3, S9.4 and S10.1. The text below is what the slides show. */
  validation: {
    confirmed: false,
    case1: { name: 'Invalid email', actual: 'Rejected' },
    case2: { name: 'Insufficient inventory', actual: 'Rejected' },
    case3: { name: 'Valid order', actual: 'Accepted' },
  },
  checks: [
    { id: 'customer-feedback', confirmed: false, text: 'Slide 11: customer feedback is from real participants, and each one changed (or validated) the design' },
    { id: 'owner-conversation', confirmed: false, text: 'S3.4 and slide 11: the owner consultation really took place' },
    { id: 'ai-credits', confirmed: false, text: 'AI use and AI-generated images are credited wherever the rules require it' },
    { id: 'recordings', confirmed: false, text: 'Both recordings are final, and the business one opens on the new order' },
  ],
};
