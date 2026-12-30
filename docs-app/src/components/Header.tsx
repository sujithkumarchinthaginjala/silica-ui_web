import { useEffect, useRef, useState } from 'react';
import { PACKAGE_INFO } from '../constants/packageInfo';
import { copyToClipboard } from '../utils/clipboard';
import { CheckIcon } from './Icons';
import '../styles/header.css';

const command = 'npm i ' + PACKAGE_INFO.name;

export function InstallButton({ disabled = false }: { disabled?: boolean }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  async function copy() {
    if (!await copyToClipboard(command, 'Install command copied')) return;
    window.clearTimeout(timer.current);
    setCopied(true);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  }
  return (
    <button type="button" disabled={disabled} className="install-command" aria-label={`Copy ${command}`}
      data-copied={copied} onClick={copy} title={`Copy ${command}`}>
      {copied ? <CheckIcon /> : (
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <path d="m3 4.5 4 4.5-4 4.5M9 13.5h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <code>{copied ? 'Copied!' : command}</code>
    </button>
  );
}
