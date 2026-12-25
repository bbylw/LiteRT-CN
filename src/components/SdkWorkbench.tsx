import React, { useState } from 'react';
import { Code2, Terminal } from 'lucide-react';
import { sdkSnippets } from '../data/portal';
import { SectionHead } from './ui/SectionHead';
import { Reveal } from './ui/Reveal';
import { CodeBlock } from './ui/CodeBlock';
import { useTablist } from '../lib/useTablist';

export const SdkWorkbench: React.FC = () => {
  const [activeId, setActiveId] = useState(sdkSnippets[0].id);
  const snippet = sdkSnippets.find((item) => item.id === activeId) ?? sdkSnippets[0];
  const { ref, onKeyDown } = useTablist<string>(setActiveId);

  return (
    <section id="sdk" className="sec" aria-labelledby="sdk-title">
      <div className="container">
        <Reveal>
          <SectionHead
            index="07"
            eyebrow="多语言绑定"
            title={
              <span id="sdk-title">
                五份示例，
                <span className="alt">同一套 CompiledModel 语义</span>
              </span>
            }
            lead="创建编译模型、拿输入输出缓冲区、运行、读回结果。换语言只是换语法，调用顺序完全一致。"
          />
        </Reveal>

        <Reveal delay={60}>
          <div className="sdk">
            <div
              className="sdk__rail"
              role="tablist"
              aria-label="语言绑定"
              aria-orientation="vertical"
              ref={ref}
              onKeyDown={onKeyDown}
            >
              <div className="sdk__rail-title">Bindings</div>
              {sdkSnippets.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  data-id={item.id}
                  aria-selected={item.id === activeId}
                  className="sdk__file"
                  data-active={item.id === activeId}
                  onClick={() => setActiveId(item.id)}
                >
                  <Code2 size={13} />
                  <span>{item.file}</span>
                  <small>{item.language}</small>
                </button>
              ))}
            </div>

            <div className="sdk__main">
              <div className="sdk__meta">
                <Terminal size={12} />
                <span className="prompt">$</span>
                <b>{snippet.install}</b>
              </div>
              <CodeBlock
                filename={snippet.file}
                code={snippet.code}
                lang={snippet.lang}
                maxHeight={432}
              />
              <div className="sdk__foot">
                <span>{snippet.note}</span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
