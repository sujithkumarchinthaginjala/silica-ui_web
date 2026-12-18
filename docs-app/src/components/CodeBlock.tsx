import { useMemo, useState } from 'react';
import { UiButton } from 'silica-ui/react';
import { copyToClipboard } from '../utils/clipboard';
import { tokenizeCode, type CodeLanguage } from '../utils/syntaxHighlight';
import { CheckIcon, CopyIcon } from './Icons';

interface CodeBlockProps {
  code: string;
  language?: CodeLanguage;
  title?: string;
  copyLabel?: string;
}

export function CodeBlock({ code, language = 'tsx', title, copyLabel }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const tokens = useMemo(() => tokenizeCode(code, language), [code, language]);

  const handleCopy = async () => {
    const ok = await copyToClipboard(code, copyLabel || `Copied ${language.toUpperCase()} code`);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="code-block">
      <div className="code-block-header">
        <span className="code-block-lang">{title || language}</span>
        <UiButton size="sm" variant="ghost" onUiClick={handleCopy} aria-label="Copy code snippet">
          <span className="btn-inner">
            {copied ? <CheckIcon /> : <CopyIcon />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </span>
        </UiButton>
      </div>
      <pre className="code-pre" tabIndex={0}>
        <code>
          {tokens.map((tok, idx) =>
            tok.type === 'plain' ? (
              <span key={idx}>{tok.value}</span>
            ) : (
              <span key={idx} className={`tok-${tok.type}`}>
                {tok.value}
              </span>
            )
          )}
        </code>
      </pre>
    </div>
  );
}
