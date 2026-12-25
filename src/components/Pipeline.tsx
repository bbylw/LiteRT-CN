import React, { useState } from 'react';
import { GitBranch } from 'lucide-react';
import { pipelineSteps } from '../data/portal';
import { SectionHead } from './ui/SectionHead';
import { Reveal } from './ui/Reveal';
import { CodeBlock } from './ui/CodeBlock';
import { useTablist } from '../lib/useTablist';

export const Pipeline: React.FC = () => {
  const [activeId, setActiveId] = useState(pipelineSteps[0].id);
  const step = pipelineSteps.find((item) => item.id === activeId) ?? pipelineSteps[0];
  const { ref, onKeyDown } = useTablist<string>(setActiveId);

  return (
    <section id="pipeline" className="sec" aria-labelledby="pipeline-title">
      <div className="container">
        <Reveal>
          <SectionHead
            index="03"
            eyebrow="端到端流水线"
            title={
              <span id="pipeline-title">
                五条命令，
                <span className="alt">从权重文件到设备上的毫秒级响应</span>
              </span>
            }
            lead="每一段都有对应的 CLI 子命令，产物落在磁盘上，可以单独复现、单独替换。"
          />
        </Reveal>

        <Reveal delay={60}>
          <div className="pipeline">
            <div
              className="pipeline__rail"
              role="tablist"
              aria-label="流水线阶段"
              ref={ref}
              onKeyDown={onKeyDown}
            >
              {pipelineSteps.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  data-id={item.id}
                  aria-selected={item.id === activeId}
                  className="step"
                  data-active={item.id === activeId}
                  onClick={() => setActiveId(item.id)}
                >
                  <span className="step__num">{item.index}</span>
                  <span className="step__title">{item.title}</span>
                  <span className="step__sub">{item.sub}</span>
                </button>
              ))}
            </div>

            <div className="pipeline__body">
              <div className="pipeline__info">
                <h3>
                  <span className="mono" style={{ color: 'var(--accent)', marginRight: 8 }}>
                    {step.index}
                  </span>
                  {step.title}
                </h3>
                <p>{step.detail}</p>
                <div className="pipeline__chips">
                  {step.chips.map((chip) => (
                    <span key={chip} className="chip">
                      {chip}
                    </span>
                  ))}
                </div>
                <p className="pipeline__note">{step.note}</p>
                <div className="pipeline__chips">
                  <span className="chip" style={{ borderColor: 'var(--accent-line)', color: 'var(--accent)' }}>
                    <GitBranch size={11} />
                    {step.sub}
                  </span>
                </div>
              </div>

              <CodeBlock
                filename={step.filename}
                code={step.code}
                lang="shell"
                maxHeight={360}
              />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
