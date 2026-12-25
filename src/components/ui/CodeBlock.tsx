import React, { useState } from 'react';
import { Check, Copy, FileCode2 } from 'lucide-react';
import { CodeLang } from '../../types';
import { highlight } from '../../lib/highlight';
import { useToast } from '../../context/ToastContext';

interface CodeBlockProps {
  filename: string;
  code: string;
  lang: CodeLang;
  maxHeight?: number;
  showLang?: boolean;
}

const LANG_LABEL: Record<CodeLang, string> = {
  shell: 'shell',
  python: 'python',
  cpp: 'c++',
  kotlin: 'kotlin',
  swift: 'swift',
  js: 'javascript',
  text: 'text'
};

export const CodeBlock: React.FC<CodeBlockProps> = ({
  filename,
  code,
  lang,
  maxHeight,
  showLang = true
}) => {
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      showToast('代码已复制到剪贴板');
      window.setTimeout(() => setCopied(false), 1800);
    });
  };

  const tokens = highlight(code, lang);

  return (
    <div className="code">
      <div className="code__bar">
        <span className="code__file">
          <FileCode2 size={13} />
          {filename}
        </span>
        {showLang ? <span className="code__lang">{LANG_LABEL[lang]}</span> : null}
        <button
          type="button"
          className="code__copy"
          onClick={handleCopy}
          data-copied={copied}
          aria-label={`复制 ${filename} 中的代码`}
        >
          {copied ? <Check size={11} strokeWidth={2.5} /> : <Copy size={11} />}
          <span>{copied ? '已复制' : '复制'}</span>
        </button>
      </div>
      <pre
        className="code__body"
        style={maxHeight ? ({ '--code-max': `${maxHeight}px` } as React.CSSProperties) : undefined}
        tabIndex={0}
        aria-label={`${filename} 代码`}
      >
        <code>
          {tokens.map((token, i) =>
            token.kind === 'plain' ? (
              <React.Fragment key={i}>{token.text}</React.Fragment>
            ) : (
              <span key={i} className={`tok-${token.kind}`}>
                {token.text}
              </span>
            )
          )}
        </code>
      </pre>
    </div>
  );
};
