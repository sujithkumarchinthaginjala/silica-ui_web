import type { SilDialog as SilDialogElement, SilDrawer as SilDrawerElement, SilSnackbar as SilSnackbarElement, SilStepper as SilStepperElement, SilToastStack as SilToastStackElement } from 'silica-ui';

// Bind the behavior used by the live documentation preview and its copied examples.
export function bindActions(root: HTMLElement | null) {
  if (!root) return () => {};
  const timers = new Set<ReturnType<typeof setTimeout>>();

  function handleClick(event: Event) {
    const trigger = event.composedPath().find(
      (node): node is HTMLElement => node instanceof HTMLElement && Boolean(node.dataset.previewAction)
    );
    if (!trigger) return;
    const target = root?.querySelector<HTMLElement>(trigger.dataset.previewTarget || ':not(*)');
    if (!target) return;
    const message = trigger.dataset.previewMessage || 'Changes saved';
    const variant = trigger.dataset.previewVariant || 'success';

    switch (trigger.dataset.previewAction) {
      case 'show':
        if (target.localName === 'sil-dialog') {
          trigger.focus({ preventScroll: true });
          (target as SilDialogElement).show();
        } else if (target.localName === 'sil-drawer') {
          (target as SilDrawerElement).show(trigger);
        }
        break;
      case 'close':
        if (target.localName === 'sil-dialog' || target.localName === 'sil-drawer') (target as SilDialogElement | SilDrawerElement).close();
        break;
      case 'next':
        if (target.localName === 'sil-stepper') (target as SilStepperElement).next();
        break;
      case 'previous':
        if (target.localName === 'sil-stepper') (target as SilStepperElement).prev();
        break;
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
          (target as SilToastStackElement).show({ title: message, variant });
        } else if (target.localName === 'sil-snackbar') {
          (target as SilSnackbarElement).show({ message, variant });
        }
        break;
      case 'notify-async': {
        if (target.localName !== 'sil-toast-stack') break;
        const toast = (target as SilToastStackElement).show({ title: trigger.dataset.previewMessage || 'Exporting tokens', variant: 'pending', duration: 0 });
        const timer = setTimeout(() => {
          toast?.morph({ title: trigger.dataset.previewResult || 'Export ready', description: trigger.dataset.previewDescription || 'Token files prepared.', variant: 'success', duration: 4500 });
          timers.delete(timer);
        }, 900);
        timers.add(timer);
        break;
      }
    }
  }

  function handleSubmit(event: Event) {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.hasAttribute('data-preview-form')) return;
    event.preventDefault();
    if (!form.reportValidity()) return;
    const output = form.querySelector('[data-preview-output]');
    if (output) {
      const values: Record<string, unknown[]> = Object.create(null);
      for (const [name, value] of new FormData(form)) {
        const displayValue = value instanceof File ? { name: value.name, size: value.size, type: value.type } : value;
        (values[name] ??= []).push(displayValue);
      }
      output.textContent = JSON.stringify(Object.fromEntries(Object.entries(values).map(([name, entries]) => [name, entries.length === 1 ? entries[0] : entries])), null, 2);
      output.removeAttribute('hidden');
    }
  }

  function handleReset(event: Event) {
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
