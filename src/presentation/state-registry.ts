/** The 44 approved states in presentation order. */

export type StateKind =
  /** Waits for the presenter. */
  | 'stop'
  /** Moves on by itself (S6.1 flows into S6.2). */
  | 'auto'
  /** A waypoint inside a longer movement (T4.1, T4.2, T5.1). Never stopped at. */
  | 'waypoint';

export interface PresentationState {
  id: string;
  slide: number;
  name: string;
  kind: StateKind;
}

export const slideTitles = [
  'Introduction', 'Business Overview', 'The Problem', 'Our Solution',
  'Customer Experience', 'Business Experience', 'Technical Architecture',
  'Programming Logic', 'Input Validation', 'Project Documentation',
  'Pilot Results', 'Thank You',
];

const define = (slide: number, entries: [id: string, name: string, kind?: StateKind][]): PresentationState[] =>
  entries.map(([id, name, kind = 'stop']) => ({ id, slide, name, kind }));

export const states: PresentationState[] = [
  ...define(1, [['S1.1', 'Opening State'], ['S1.2', 'Introduction']]),
  ...define(2, [['S2.1', 'The Business'], ['S2.2', 'The Mission']]),
  ...define(3, [
    ['S3.1', 'Existing Storefront'], ['S3.2', 'Limited Personalization'],
    ['S3.3', 'Conventional Ordering'], ['S3.4', 'Disconnected Insights'],
  ]),
  ...define(4, [
    ['S4.1', 'Central Solution'], ['S4.2', 'For Customers'], ['S4.3', 'Our Solution'],
    ['T4.1', 'Customer Features Rearrange', 'waypoint'], ['T4.2', 'Customer Features Converge', 'waypoint'],
  ]),
  ...define(5, [
    ['S5.1', 'Customer Experience'], ['S5.2', 'Checkout Endpoint'],
    ['T5.1', 'The Order Travels', 'waypoint'],
  ]),
  ...define(6, [['S6.1', 'Order Received', 'auto'], ['S6.2', 'Business Demonstration']]),
  ...define(7, [
    ['S7.1', 'Two Platforms'], ['S7.2', 'Application Logic'],
    ['S7.3', 'Technical Architecture'], ['S7.4', 'Follow the Customer Data'],
  ]),
  ...define(8, [
    ['S8.1', 'Programming Logic & Code Quality'], ['S8.2', 'Naming Conventions'], ['S8.3', 'Comments'],
    ['S8.4', 'Modular Functions'], ['S8.5', 'Programming Logic'], ['S8.6', 'Data Structures'],
  ]),
  ...define(9, [
    ['S9.1', 'Validation Engine'], ['S9.2', 'Invalid Email'],
    ['S9.3', 'Inventory Constraint'], ['S9.4', 'Valid Transaction'],
  ]),
  ...define(10, [
    ['S10.1', 'Testing Documentation'], ['S10.2', 'README and Installation'], ['S10.3', 'User Documentation'],
    ['S10.4', 'Organized Project Source'], ['S10.5', 'Complete Documentation'],
  ]),
  ...define(11, [
    ['S11.1', 'Refinement Process'], ['S11.2', 'First Customer Feedback'], ['S11.3', 'Second Customer Feedback'],
    ['S11.4', 'Business-Owner Feedback'], ['S11.5', 'Completed Refinement'],
  ]),
  ...define(12, [['S12.1', 'Return to the Candle'], ['S12.2', 'Thank You']]),
];

/** The states the presentation can rest in. */
export const stops = states.filter((s) => s.kind !== 'waypoint');

export function stateById(id: string): PresentationState {
  const state = states.find((s) => s.id === id);
  if (!state) throw new Error(`Unknown presentation state "${id}"`);
  return state;
}
