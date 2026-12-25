import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Check,
  Copy,
  Play,
  RotateCcw,
  ShieldCheck,
  Terminal
} from 'lucide-react';
import { scenarios } from '../data/portal';
import { useToast } from '../context/ToastContext';

const INSTALL_CMD = 'uv pip install litert-cli-nightly';

const specs = [
  { k: '运行时版本', v: 'v2.5.0', s: '2026-12-16 发布' },
  { k: 'NPU 后端', v: '9', s: '家厂商直连' },
  { k: '语言绑定', v: '5', s: 'Python · C++ · Kotlin · Swift · JS' },
  { k: '发版节奏', v: '6–8 周', s: 'nightly 每日构建' }
];

export const Hero: React.FC = () => {
  const [activeId, setActiveId] = useState(scenarios[0].id);
  const [typed, setTyped] = useState('');
  const [streaming, setStreaming] = useState(true);
  const [copied, setCopied] = useState(false);
  const [runId, setRunId] = useState(0);
  const { showToast } = useToast();
  const logRef = useRef<HTMLPreElement | null>(null);

  const scenario = useMemo(
    () => scenarios.find((item) => item.id === activeId) ?? scenarios[0],
    [activeId]
  );

  useEffect(() => {
    const text = scenario.log;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      setTyped(text);
      setStreaming(false);
      return;
    }

    setTyped('');
    setStreaming(true);
    const step = Math.max(3, Math.ceil(text.length / 150));
    let index = 0;

    const timer = window.setInterval(() => {
      index = Math.min(text.length, index + step);
      setTyped(text.slice(0, index));
      if (index >= text.length) {
        window.clearInterval(timer);
        setStreaming(false);
      }
    }, 16);

    return () => window.clearInterval(timer);
  }, [scenario, runId]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [typed]);

  const handleCopy = () => {
    navigator.clipboard.writeText(INSTALL_CMD).then(() => {
      setCopied(true);
      showToast('安装命令已复制');
      window.setTimeout(() => setCopied(false), 1800);
    });
  };

  const renderLog = (text: string) =>
    text.split('\n').map((line, index) => (
      <React.Fragment key={index}>
        {line.startsWith('$') ? <span className="log-cmd">{line}</span> : line}
        {'\n'}
      </React.Fragment>
    ));

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="container">
        <div className="hero__grid">
          <div>
            <span className="hero__badge">
              <span className="beacon" aria-hidden="true" />
              LiteRT 运行时 <b>v2.5.0</b> · LiteRT-LM <b>0.21</b>
            </span>

            <h1 className="hero__title" id="hero-title">
              把生成式 AI 装进设备，
              <br />
              <em>而不是云端</em>
            </h1>

            <p className="hero__lead">
              LiteRT 延续 TensorFlow Lite 的工程积累，用 <strong>Compiled Model API</strong> 把
              CPU、GPU、NPU 的调度收敛成一条路径；配合 LiteRT-LM、LiteRT CLI 与 LiteRT.js，
              模型从权重文件一路走到设备芯片，全程留在端侧。
            </p>

            <div className="hero__install">
              <code className="hero__install-cmd">
                <span className="prompt">$</span>
                <span>
                  uv pip install <b>litert-cli-nightly</b>
                </span>
              </code>
              <button
                type="button"
                className="hero__install-copy"
                onClick={handleCopy}
                aria-label="复制安装命令"
              >
                {copied ? <Check size={13} strokeWidth={2.5} /> : <Copy size={13} />}
                <span>{copied ? '已复制' : '复制'}</span>
              </button>
            </div>

            <div className="hero__actions">
              <a href="#sdk" className="btn btn--primary">
                <Play size={15} fill="currentColor" />
                浏览多语言 SDK
              </a>
              <a href="#cli" className="btn btn--ghost">
                <Terminal size={15} />
                打开命令行终端
              </a>
            </div>

            <div className="hero__note">
              <span>
                <ShieldCheck size={13} /> 页面运行时零外部请求
              </span>
              <span>
                <Check size={13} /> 统一 CPU / GPU / NPU 调度
              </span>
              <span>
                <Check size={13} /> 5 种语言绑定，一套模型
              </span>
            </div>
          </div>

          <div className="panel panel--ticks screen instrument">
            <div className="instrument__head">
              <span className="instrument__title">
                <Activity size={14} />
                运行时推演
              </span>
              <span className="instrument__status">
                <span className="dot" aria-hidden="true" />
                {streaming ? 'STREAMING' : 'READY'}
              </span>
            </div>

            <div className="instrument__tabs" role="tablist" aria-label="推演场景">
              {scenarios.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  data-id={item.id}
                  aria-selected={item.id === activeId}
                  className="instrument__tab"
                  data-active={item.id === activeId}
                  onClick={() => setActiveId(item.id)}
                >
                  {item.tab}
                </button>
              ))}
            </div>

            <div className="instrument__meta">
              <span>{scenario.device}</span>
              <span aria-hidden="true">·</span>
              <span>{scenario.model}</span>
            </div>

            <div className="instrument__metrics">
              {scenario.metrics.map((metric) => (
                <div key={metric.label} className="metric">
                  <div className="metric__label">{metric.label}</div>
                  <div className="metric__value" data-tone={metric.tone}>
                    {metric.value}
                    {metric.unit ? <small>{metric.unit}</small> : null}
                  </div>
                </div>
              ))}
            </div>

            <pre className="instrument__log" ref={logRef} aria-live="off">
              {renderLog(typed)}
              {streaming ? <span className="caret" aria-hidden="true" /> : null}
            </pre>

            <div className="instrument__foot">
              <span className="instrument__foot-note">
                数据来自 LiteRT / LiteRT-LM 公开基准
              </span>
              <button
                type="button"
                className="replay"
                onClick={() => setRunId((id) => id + 1)}
              >
                <RotateCcw size={12} />
                重放
              </button>
            </div>
          </div>
        </div>

        <div className="spec-strip">
          {specs.map((spec) => (
            <div key={spec.k} className="spec">
              <span className="spec__k">{spec.k}</span>
              <span className="spec__v">
                {spec.v}
                <small>{spec.s}</small>
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
