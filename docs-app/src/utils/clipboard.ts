import { Snackbar } from '../components/silicaBindings';

export async function copyToClipboard(text: string, label = 'Copied to clipboard'): Promise<boolean> {
  let ok = false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      ok = true;
    }
  } catch {
    ok = false;
  }

  if (!ok && typeof document !== 'undefined') {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      ok = document.execCommand('copy');
      textarea.remove();
    } catch {
      ok = false;
    }
  }

  Snackbar.show({
    message: ok ? label : 'Unable to access clipboard — select code to copy.',
    variant: ok ? 'success' : 'warning',
    duration: 2400,
  });

  return ok;
}
