import React, { useMemo, useState } from 'react';
import { Check, Copy, Play, Terminal } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const INSTALL_CMD = 'uv pip install litert-cli-nightly';

interface Stage {
  idx: string;
  label: string;
  value: string;
  meta: string;
}

interface Target {
  id: string;
  label: string;
  sub: string;
  stages: [Stage, Stage, Stage];
  metrics: { label: string; value: string }[];
  command: string;
}

const targets: Target[] = [
  {
    id: 'phone',
    label: 'Android 手机',
    sub: 'Qualcomm NPU',
    stages: [
      {
        idx: '01',
        label: '模型文件',
        value: 'gemma-4-E2B-it.safetensors',
        meta: '5.20 GB · Hugging Face 权重'
      },
      {
        idx: '02',
        label: '编译',
        value: 'gemma-4-E2B_Qualcomm_SM8750.tflite',
        meta: 'dynamic_wi8_afp32 · 0.66 GB · AOT 到 sm8750'
      },
      {
        idx: '03',
        label: '设备',
        value: 'Samsung S26 Ultra · SM8750',
        meta: 'LiteRT-LM 0.21 · npu + gpu + cpu 回退'
      }
    ],
    metrics: [
      { label: 'prefill', value: '3808 tk/s' },
      { label: 'decode', value: '52 tk/s' },
      { label: 'TTFT', value: '0.30 s' }
    ],
    command: `litert convert google/gemma-4-E2B-it \\
  --quantize dynamic_wi8_afp32 --output out/gemma4
litert compile out/gemma4/gemma4.tflite --target sm8750
litert run gemma4_Qualcomm_SM8750.tflite --android --npu --cpu`
  },
  {
    id: 'laptop',
    label: '笔记本',
    sub: 'ML Drift GPU',
    stages: [
      {
        idx: '01',
        label: '模型文件',
        value: 'gemma-4-E2B-it.safetensors',
        meta: '5.20 GB · Hugging Face 权重'
      },
      {
        idx: '02',
        label: '编译',
        value: 'gemma-4-E2B-it.litertlm',
        meta: 'dynamic_wi8_afp32 · 0.66 GB · 不绑定 SoC'
      },
      {
        idx: '03',
        label: '设备',
        value: 'MacBook Pro M4 · Metal GPU',
        meta: 'ML Drift · 显存缓冲直接复用'
      }
    ],
    metrics: [
      { label: 'prefill', value: '7835 tk/s' },
      { label: 'decode', value: '160 tk/s' },
      { label: 'TTFT', value: '0.10 s' }
    ],
    command: `litert convert google/gemma-4-E2B-it \\
  --quantize dynamic_wi8_afp32 --output out/gemma4
litert run out/gemma4/gemma4.litertlm --desktop --gpu`
  },
  {
    id: 'browser',
    label: '浏览器',
    sub: 'WebGPU · WASM',
    stages: [
      {
        idx: '01',
        label: '模型文件',
        value: 'blaze_face.tflite',
        meta: '1.24 MB · 视觉模型'
      },
      {
        idx: '02',
        label: '编译',
        value: 'loadAndCompile()',
        meta: 'WebGPU 优先 · 不支持时回退 WASM'
      },
      {
        idx: '03',
        label: '设备',
        value: 'Chrome · WebGPU',
        meta: '帧数据留在本地显存 · 页面零外部请求'
      }
    ],
    metrics: [
      { label: '出网请求', value: '0 次' },
      { label: '后端', value: 'WebGPU' },
      { label: '回退', value: 'WASM' }
    ],
    command: `npm install @litertjs/core
await loadAndCompile('/models/blaze_face.tflite', {
  accelerator: 'webgpu'
});`
  }
];

const specs = [
  { k: '运行时版本', v: 'v2.5.0', s: '2026-12-16 发布' },
  { k: 'NPU 后端', v: '9', s: '家厂商直连' },
  { k: '语言绑定', v: '5', s: 'Python · C++ · Kotlin · Swift · JS' },
  { k: '发版节奏', v: '6–8 周', s: 'nightly 每日构建' }
];

export const Hero: React.FC = () => {
  const [activeId, setActiveId] = useState(targets[0].id);
  const [copied, setCopied] = useState<string | null>(null);
  const { showToast } = useToast();

  const target = useMemo(
    () => targets.find((item) => item.id === activeId) ?? targets[0],
    [activeId]
  );

  const copy = (text: string, key: string, message: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key);
      showToast(message);
      window.setTimeout(() => setCopied(null), 1800);
    });
  };

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="container">
        <div className="hero__intro">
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
            权重文件进来，编译产物出去。LiteRT 用 <strong>Compiled Model API</strong> 把
            CPU、GPU、NPU 的调度收敛成一条路径，再由 LiteRT-LM、LiteRT CLI 与 LiteRT.js
            把同一份模型送到手机、笔记本和浏览器。
          </p>

          <div className="hero__row">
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
                onClick={() => copy(INSTALL_CMD, 'install', '安装命令已复制')}
                aria-label="复制安装命令"
              >
                {copied === 'install' ? <Check size={13} strokeWidth={2.5} /> : <Copy size={13} />}
                <span>{copied === 'install' ? '已复制' : '复制'}</span>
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
          </div>
        </div>

        <div className="chain screen" role="group" aria-label="从模型文件到设备的编译链路">
          <div className="chain__head">
            <div>
              <span className="chain__eyebrow">同一条链路 · 三种落点</span>
              <p className="chain__lede">
                选一个目标，看这份权重被压到多大、落到哪颗芯片、跑出多少吞吐。
              </p>
            </div>

            <div className="chain__targets" role="radiogroup" aria-label="目标设备">
              {targets.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={item.id === activeId}
                  className="target"
                  data-active={item.id === activeId}
                  onClick={() => setActiveId(item.id)}
                >
                  <span className="target__label">{item.label}</span>
                  <span className="target__sub">{item.sub}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="chain__body">
            <span className="chain__rail" aria-hidden="true" />
            <ol className="chain__track">
              {target.stages.map((stage, index) => (
                <li
                  key={stage.idx}
                  className="node"
                  data-current={index === target.stages.length - 1}
                >
                  <div className="node__head">
                    <span className="node__idx">{stage.idx}</span>
                    <span className="node__label">{stage.label}</span>
                  </div>
                  <div className="node__value">{stage.value}</div>
                  <div className="node__meta">{stage.meta}</div>
                  {index === target.stages.length - 1 ? (
                    <div className="node__metrics">
                      {target.metrics.map((metric) => (
                        <span key={metric.label} className="node__metric">
                          <span>{metric.label}</span>
                          <b>{metric.value}</b>
                        </span>
                      ))}
                    </div>
                  ) : null}
                </li>
              ))}
            </ol>
          </div>

          <div className="chain__foot">
            <pre className="chain__cmd">{target.command}</pre>
            <button
              type="button"
              className="chain__copy"
              onClick={() => copy(target.command, 'cmd', '命令已复制')}
            >
              {copied === 'cmd' ? <Check size={12} strokeWidth={2.5} /> : <Copy size={12} />}
              {copied === 'cmd' ? '已复制' : '复制命令'}
            </button>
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
