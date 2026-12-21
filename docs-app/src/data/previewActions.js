// Bind the behavior used by the live documentation preview and its copied examples.
export function bindActions(root) {
  const timers = new Set();
  function handleClick(event) {
    const trigger = event.composedPath().find(
      node => node instanceof HTMLElement && Boolean(node.dataset.previewAction)
    );
    if (!trigger) return;
    const target = root.querySelector(trigger.dataset.previewTarget || ':not(*)');
    if (!target) return;
    const message = trigger.dataset.previewMessage || 'Changes saved';
    const variant = trigger.dataset.previewVariant || 'success';

    switch (trigger.dataset.previewAction) {
      case 'show':
        if (target.localName === 'sil-dialog') {
          trigger.focus({ preventScroll: true });
          target.show();
        } else {
          target.show(trigger);
        }
        break;
      case 'close': target.close(); break;
      case 'next': target.next(); break;
      case 'previous': target.prev(); break;
      case 'submit':
        if (target instanceof HTMLFormElement) {
          event.preventDefault();
          target.requestSubmit();
        }
        break;
      case 'reset':
        if (target instanceof HTMLFormElement) {
          event.preventDefault();
          target.reset();
        }
        break;
      case 'notify':
        if (target.localName === 'sil-toast-stack') {
          target.show({ title: message, variant });
        } else {
          target.show({ message, variant });
        }
        break;
      case 'notify-async': {
        const toast = target.show({ title: trigger.dataset.previewMessage || 'Exporting tokens', variant: 'pending', duration: 0 });
        const timer = setTimeout(() => {
          toast?.morph({ title: trigger.dataset.previewResult || 'Export ready', description: trigger.dataset.previewDescription || 'Token files prepared.', variant: 'success', duration: 4500 });
          timers.delete(timer);
        }, 900);
        timers.add(timer);
        break;
      }
    }
  }

  function handleSubmit(event) {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.hasAttribute('data-preview-form')) return;
    event.preventDefault();
    if (!form.reportValidity()) return;
    const output = form.querySelector('[data-preview-output]');
    if (output) {
      output.textContent = JSON.stringify(Object.fromEntries(new FormData(form)), null, 2);
      output.removeAttribute('hidden');
    }
  }

  function handleReset(event) {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    const output = form.querySelector('[data-preview-output]');
    if (output) {
      output.textContent = '';
      output.setAttribute('hidden', '');
    }
  }

  root.addEventListener('sil-click', handleClick);
  root.addEventListener('submit', handleSubmit);
  root.addEventListener('reset', handleReset);
  return () => {
    root.removeEventListener('sil-click', handleClick);
    root.removeEventListener('submit', handleSubmit);
    root.removeEventListener('reset', handleReset);
    timers.forEach(timer => clearTimeout(timer));
  };
}


