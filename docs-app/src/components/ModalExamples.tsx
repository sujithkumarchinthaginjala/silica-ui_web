import { useState } from 'react';
import { UiModal } from 'silica-ui/react';
import { ArrowRightIcon } from './Icons';
import '../styles/modal-examples.css';

type Choice = {
  id: string;
  name: string;
  hint: string;
  title: string;
  body: string;
  action: string;
  placement?: 'center' | 'sheet';
  size?: 'sm' | 'md' | 'lg';
  tone?: 'success' | 'warning' | 'danger';
};

const share = {
  title: 'Share this collection?',
  body: 'Anyone with the link will be able to view the collection. Only you can edit it.',
  action: 'Share link',
};

const examples: Record<'placement' | 'size' | 'tone', Choice[]> = {
  placement: [
    { ...share, id: 'center', name: 'Center', hint: 'Bring a decision into focus.', placement: 'center' },
    { ...share, id: 'sheet', name: 'Bottom sheet', hint: 'Keep the page visible above the options.', placement: 'sheet' },
  ],
  size: [
    { ...share, id: 'sm', name: 'Small', hint: '390 px · Short confirmations', size: 'sm' },
    { ...share, id: 'md', name: 'Medium', hint: '480 px · Forms and settings', size: 'md' },
    { ...share, id: 'lg', name: 'Large', hint: '660 px · Detailed previews', size: 'lg' },
  ],
  tone: [
    { id: 'success', name: 'Success', hint: 'Confirm a result.', tone: 'success',
      title: 'Your collection is live', body: 'The link is ready to share. Visitors can view all 14 prints.', action: 'Done' },
    { id: 'warning', name: 'Warning', hint: 'Explain a consequence.', tone: 'warning',
      title: 'Leave without saving?', body: 'Your last two edits will be lost. Stay here to finish your collection.', action: 'Leave anyway' },
    { id: 'danger', name: 'Danger', hint: 'Flag an irreversible action.', tone: 'danger',
      title: 'Delete this collection?', body: 'All 14 prints will be removed from this collection. This cannot be undone.', action: 'Delete collection' },
  ],
};

function Illustration({ choice }: { choice: Choice }) {
  if (!choice.tone) {
    return <span className="modal-sketch" aria-hidden="true"><i><b /></i></span>;
  }
  const shapes = {
    success: 'M-25 0 L-8 17 L26 -18',
    warning: 'M0 -29 L31 23 H-31 Z',
    danger: 'M-21 -21 L21 21 M21 -21 L-21 21',
  };
  return <svg className="modal-symbol" viewBox="0 0 128 88" aria-hidden="true" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {Array.from({length: 9}, (_, i) =>
      <path key={i} d={shapes[choice.tone!]} transform={`translate(${56 + i * 2} ${52 - i * 2})`} />
    )}
  </svg>;
}

export function ModalExamples({ mode }: { mode: keyof typeof examples }) {
  const [choice, setChoice] = useState(examples[mode][0]);
  const [open, setOpen] = useState(false);
  const [persistent, setPersistent] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [result, setResult] = useState('');

  return (
    <div className="modal-examples">
      <div className="modal-choices">
        {examples[mode].map(item => (
          <button key={item.id} type="button" data-choice={item.id} aria-haspopup="dialog"
            onClick={() => { setChoice(item); setBlocked(false); setOpen(true); }}>
            <Illustration choice={item} />
            <strong>{item.name} <ArrowRightIcon /></strong>
            <span>{item.hint}</span>
          </button>
        ))}
      </div>
      {mode === 'tone' && (
        <label className="modal-lock">
          <input type="checkbox" role="switch" checked={persistent}
            onChange={event => { setPersistent(event.target.checked); setResult(''); }} />
          <span><strong>Keep open on Escape</strong>
            {persistent ? 'Press Escape in a dialog, then use a button to close it.' : 'Press Escape or click outside to dismiss the dialog.'}
          </span>
        </label>
      )}
      <div className="modal-outcome" role="status">
        {result || 'Practice only. No data will change.'}
      </div>
      <UiModal open={open} placement={choice.placement ?? 'center'} size={choice.size ?? 'md'}
        tone={choice.tone ?? ''} persistent={persistent}
        onUiModalBlocked={() => setBlocked(true)}
        onUiModalClose={event => {
          setOpen(false);
          setResult(choice.name + (event.detail.reason === 'confirm'
            ? ' · You chose “' + choice.action + '”. No data changed.'
            : ' · Dismissed without making changes.'));
        }}>
        <div className="modal-scenario" data-choice={choice.id}>
          <span>Silica Press &nbsp; / &nbsp; Demo</span>
          <h3>{choice.title}</h3>
          <p>{choice.body}</p>
          {blocked && <p role="status">This dialog stays open because the switch is on. Use a button to close it.</p>}
          <div>
            {choice.tone !== 'success' && <button type="button" data-modal-close="cancel">Cancel</button>}
            <button type="button" data-modal-close="confirm">{choice.action}</button>
          </div>
        </div>
      </UiModal>
    </div>
  );
}
