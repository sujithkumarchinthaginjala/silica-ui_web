import { useEffect, useRef, useState } from 'react';
import type { ComponentDocSpec } from '../data/componentTypes';
import { DemoBlock } from './DemoBlock';
import '../styles/lesson.css';

interface Lesson {
  question: string;
  task: string;
  takeaway: string;
  events: string[];
}

const lessons: Record<string, Lesson> = {
  card: {
    question: 'How much of the card should be clickable?',
    task: 'Pick a cover for the next issue. Try the artwork, then the title. Select the same cover again to clear it.',
    takeaway: 'Make the whole card selectable when it represents one choice. If it contains separate actions such as Edit and Delete, keep the card static and give each action its own button.',
    events: ['ui-card-select'],
  },
  button: {
    question: 'Which action should stand out?',
    task: 'Create a workspace, then save a draft. Watch the counter as you try both buttons.',
    takeaway: 'Give the most likely next step the strongest emphasis. Both buttons fire the same event, so the handler determines the action.',
    events: ['ui-click'],
  },
  input: {
    question: 'Can someone fix a mistake before submitting?',
    task: 'Add a space to the workspace slug, leave the field, then replace the space with a hyphen.',
    takeaway: 'Put the format rule next to the field. Validate the value on blur so people can finish typing before correcting it.',
    events: ['ui-input','ui-input-change'],
  },
  checkbox: {
    question: 'Is this an independent choice?',
    task: 'Opt out of product updates, then use Space to opt back in.',
    takeaway: 'A checkbox can be cleared without choosing a replacement. Read checked to decide whether to include the option in a form.',
    events: ['ui-checkbox-change'],
  },
  radio: {
    question: 'Who should see this project?',
    task: 'Switch from the workspace to private access. Notice what happens to the previous choice.',
    takeaway: 'Group mutually exclusive choices under one label. Keep unavailable choices disabled and explain why they are unavailable.',
    events: ['ui-radio-change'],
  },
  toggle: {
    question: 'Should the change take effect immediately?',
    task: 'Turn email notifications off and back on. Watch the checked value change.',
    takeaway: 'Use a switch when the setting applies immediately. For a preference saved with the rest of a form, use a checkbox.',
    events: ['ui-toggle-change'],
  },
  dropdown: {
    question: 'How do you fit several plans into one line?',
    task: 'Open the menu, move through the plans with the arrow keys and select one with Enter.',
    takeaway: 'Keep the current choice visible after closing. Use radio buttons when people need to compare every option side by side.',
    events: ['ui-dropdown-change'],
  },
  accordion: {
    question: 'What can stay hidden until someone asks?',
    task: 'Open a section, try another, then close one. Follow the list of open sections below.',
    takeaway: 'Use the heading to tell readers what they will find inside. Keep essential instructions outside collapsed sections.',
    events: ['ui-accordion-change'],
  },
  carousel: {
    question: 'Can you browse without losing your place?',
    task: 'Move forward one slide, then return using the position controls.',
    takeaway: 'Keep the current position visible. The first slide has index zero, so add one when displaying its number to readers.',
    events: ['ui-carousel-change'],
  },
  tabs: {
    question: 'What changes when you switch views?',
    task: 'Select a different tab and compare the label with the panel it reveals.',
    takeaway: 'Pair each tab with a stable value. Use the value to restore the active view even when its visible label changes.',
    events: ['ui-tabs-change'],
  },
  stepper: {
    question: 'What if someone skips a required step?',
    task: 'Try jumping straight to Publish Build. Then use Continue and compare the two events.',
    takeaway: 'A blocked step leaves the current panel in place. Explain what needs to happen before the next step becomes available.',
    events: ['ui-step-blocked','ui-step-change','ui-complete'],
  },
  modal: {
    question: 'When does a task deserve the whole screen’s attention?',
    task: 'Open the dialog, switch views, then close it. Check where keyboard focus returns.',
    takeaway: 'Keep one decision in focus. Return people to the control that opened the dialog so they can resume their work.',
    events: ['ui-modal-open','ui-modal-view','ui-modal-close'],
  },
  snackbar: {
    question: 'What happens when another update arrives?',
    task: 'Trigger Success, then Info before the first message disappears. Watch the bottom of the window.',
    takeaway: 'The second message replaces the first in the same space. Use a toast stack when several updates must remain visible together.',
    events: ['ui-snackbar-open','ui-snackbar-replace','ui-snackbar-dismiss'],
  },
  toast: {
    question: 'How do you show progress without blocking work?',
    task: 'Try the promise example and follow the notification from verification to completion.',
    takeaway: 'Update a single notification as a task progresses. Reserve separate notifications for separate tasks.',
    events: ['ui-toast-open','ui-toast-morph','ui-toast-dismiss'],
  },
};

function describeEvent(event: CustomEvent) {
  const detail = event.detail ?? {};
  if (event.type.startsWith('ui-input')) {
    // Never echo typed credentials or other field contents.
    return 'Field updated';
  }
  const fields = ['cardId','selected','checked','value','index','openValues','reason','variant','view'];
  const pairs = fields.filter(key => detail[key] !== undefined)
    .map(key => key + ': ' + JSON.stringify(detail[key]));
  return pairs.join('  ·  ') || 'Activated';
}

export function ComponentLesson({ spec }: { spec: ComponentDocSpec }) {
  const lesson = lessons[spec.id];
  const demo = spec.basicDemo;
  const root = useRef<HTMLDivElement>(null);
  const [last, setLast] = useState<{name:string; detail:string; count:number} | null>(null);

  useEffect(() => {
    const stage = root.current!;
    const listener = (event: Event) => {
      if (target === stage && !(event.target as Element).closest('.demo-stage')) return;
      if (target === document && !stage.querySelector('.demo-stage')?.getClientRects().length) return;
      const detail = describeEvent(event as CustomEvent);
      setLast(previous => ({ name: event.type, detail, count: (previous?.count ?? 0) + 1 }));
    };
    // Floating notifications are rendered outside the demo in the document body.
    const target = ['toast','snackbar'].includes(spec.id) ? document : stage;
    lesson.events.forEach(name => target.addEventListener(name, listener, true));
    return () => lesson.events.forEach(name => target.removeEventListener(name, listener, true));
  }, [lesson, spec.id]);

  return (
    <section id="basic-usage" className="doc-section lesson" aria-label="Live example">

      <div className="lesson-lab" ref={root}>
        <DemoBlock keepPreview caption={spec.tag} stretch={demo.stretch}
          allowBackdropSwitch={demo.allowBackdropSwitch} snippets={demo.snippets}>
          {demo.render()}
        </DemoBlock>
        <div className="lesson-event" role="status" aria-atomic="true">
          <span className="lesson-label">Live event {last && String(last.count).padStart(2,'0')}</span>
          <code>{last?.name ?? lesson.events[0]}</code>
          <span>{last?.detail ?? lesson.task}</span>
        </div>
      </div>
    </section>
  );
}

export function ComponentUsage({ spec }: { spec: ComponentDocSpec }) {
  const lesson = lessons[spec.id];
  return (
    <section className="lesson-rule">
        <h3>{lesson.question}</h3>
        <p>{lesson.takeaway}</p>
        <details>
          <summary>Implementation notes</summary>
          <ul className="doc-list">{spec.usageNotes.map(note => <li key={note}>{note}</li>)}</ul>
        </details>
    </section>
  );
}
