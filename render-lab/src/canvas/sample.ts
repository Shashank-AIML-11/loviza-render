import type { CanvasSpec } from './types';
export const sampleCanvas: CanvasSpec = {
  brand: { name: 'Apple Dental Clinic', ink: '#0b2a3c', paper: '#f4f1ea', accent: '#dc3232' },
  hook: 'Your first orthodontic visit, mapped out',
  chapters: [
    { title: 'Look', layout: 'steps', line: 'A careful check of teeth, bite and jaw', icon: 'tooth', color: '#0693e3',
      nodes: [{ label: 'Bite check', note: 'How the teeth meet, front to back', icon: 'stethoscope' }, { label: 'Digital scan', note: 'A quick 3D picture of your teeth', icon: 'camera' }, { label: 'X-ray review', note: 'Roots and jaw, checked on screen', icon: 'pulse' }] },
    { title: 'Plan', layout: 'checklist', line: 'Braces or aligners, chosen for your bite', icon: 'clipboard-text', color: '#00a870',
      nodes: [{ label: 'Clear aligners', note: 'Near-invisible, removable trays', icon: 'sparkle' }, { label: 'Braces', note: 'Steady, precise movement for complex bites', icon: 'ruler' }, { label: 'Timeline', note: 'A clear estimate before you start', icon: 'calendar-check' }] },
    { title: 'Treat', layout: 'flow', line: 'Gentle steps, checked every visit', icon: 'heartbeat', color: '#dc3232',
      nodes: [{ label: 'Fitting', note: 'Comfortable, adjusted to you', icon: 'wrench' }, { label: 'Progress check', note: 'Every visit, tracked against the plan', icon: 'chart-line-up' }, { label: 'Comfort care', note: 'Tips and support between visits', icon: 'smiley' }] },
    { title: 'Smile', layout: 'dashboard', line: 'A bite that feels right, and a smile to match', icon: 'smiley', color: '#f59e0b',
      nodes: [{ label: 'Retainer', note: 'Keeps the result in place', icon: 'shield-check' }, { label: 'Review', note: 'Your smile, compared with day one', icon: 'star' }, { label: 'Book a visit', note: 'Reply on WhatsApp for a time', icon: 'phone-call' }] },
  ],
  cta: 'WhatsApp +91 98808 08054',
  fps: 30,
  chapterSec: 4,
};

export const sampleCanvasVoiced: CanvasSpec = {
  ...sampleCanvas,
  timing: { hook: 3.2, chapters: [{ at: 3.2, dur: 6 }, { at: 9.2, dur: 6 }, { at: 15.2, dur: 6 }, { at: 21.2, dur: 6 }], outroAt: 27.2, total: 31 },
  says: [
    'Thinking about braces? Here is what your first orthodontic visit looks like.',
    'First, we look. A careful check of your teeth, your bite and your jaw.',
    'Then we plan. Braces or aligners, chosen for your bite.',
    'Treatment is gentle, with every step checked at each visit.',
    'And the result is a bite that feels right, and a smile to match.',
    'Message us on WhatsApp to book your visit.',
  ],
  voices: [],
};

import type { PostSpec } from './CanvasPost';
export const samplePost: PostSpec = {
  brand: sampleCanvas.brand,
  chapter: sampleCanvas.chapters[1]!,
  cta: sampleCanvas.cta,
  fps: 30,
  seconds: 5,
};
