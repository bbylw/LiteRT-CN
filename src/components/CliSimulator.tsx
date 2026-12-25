import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, SquareTerminal, Trash2 } from 'lucide-react';
import { cliCommands } from '../data/portal';
import { SectionHead } from './ui/SectionHead';
import { Reveal } from './ui/Reveal';
import { useToast } from '../context/ToastContext';

interface Entry {
  id: number;
  cmd: string;
  output: string;
}

const initialEntry: Entry = {
  id: 0,
  cmd: cliCommands[0].cmd,
  output: cliCommands[0].output
};

export const CliSimulator: React.FC = () => {
  const [history, setHistory] = useState<Entry[]>([initialEntry]);
  const [last, setLast] = useState<string | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    if (history.length <= 1) {
      body.scrollTop = 0;
      return;
    }
    body.scrollTop = body.scrollHeight;
  }, [history]);

  const run = (id: string) => {
    const command = cliCommands.find((item) => item.id === id);
    if (!command) return;
    setLast(id);
    setHistory((prev) => [
      ...prev,
      { id: Date.now(), cmd: command.cmd, output: command.output }
    ]);
  };

  const clear = () => {
    setHistory([]);
    setLast(null);
    showToast('终端输出已清空');
  };

  return (
    <section id="cli" className="sec" aria-labelledby="cli-title">
      <div className="container">
        <Reveal>
          <SectionHead
            index="10"
            eyebrow="命令行"
            title={
              <span id="cli-title">
                整条链路，
                <span className="alt">在终端里一次走完</span>
              </span>
            }
            lead="下面是一个可交互的终端：点击任意命令，查看 LiteRT CLI 实际会打印什么。"
          />
        </Reveal>

        <Reveal delay={60}>
          <div className="screen term">
            <div className="term__head">
              <span className="term__label">
                <SquareTerminal size={13} />
                litert · zsh
              </span>
              <button type="button" className="term__clear" onClick={clear} aria-label="清空终端输出">
                <Trash2 size={11} />
                清空
              </button>
            </div>

            <div className="term__actions" role="toolbar" aria-label="命令快捷执行">
              {cliCommands.map((command) => (
                <button
                  key={command.id}
                  type="button"
                  className="term__chip"
                  data-active={last === command.id}
                  onClick={() => run(command.id)}
                >
                  {command.label}
                </button>
              ))}
              <button
                type="button"
                className="term__chip"
                onClick={() => {
                  setHistory([initialEntry]);
                  setLast(cliCommands[0].id);
                }}
              >
                <RotateCcw size={10} style={{ marginRight: 4, verticalAlign: '-1px' }} />
                重置
              </button>
            </div>

            <div
              className="term__body"
              ref={bodyRef}
              role="log"
              aria-label="终端输出"
              aria-live="polite"
              tabIndex={0}
            >
              {history.length === 0 ? (
                <div className="term__empty">终端已清空，点击上方命令继续。</div>
              ) : (
                history.map((entry) => (
                  <div key={entry.id} className="term__entry">
                    <div className="term__cmd">$ {entry.cmd}</div>
                    <pre className="term__out">{entry.output}</pre>
                  </div>
                ))
              )}
            </div>

            <div className="term__foot">
              <span>litert-cli-nightly · Python 3.11+</span>
              <span style={{ marginLeft: 'auto' }}>输出为演示数据</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
