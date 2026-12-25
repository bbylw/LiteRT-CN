import React, { useState } from 'react';
import { Boxes } from 'lucide-react';
import { SectionHead } from './ui/SectionHead';
import { Reveal } from './ui/Reveal';

interface Layer {
  id: string;
  code: string;
  name: string;
  sub: string;
  badge: string;
  detail: string;
  facts: { k: string; v: string }[];
  techs: string[];
}

const layers: Layer[] = [
  {
    id: 'l04',
    code: 'L04',
    name: '应用与语言绑定',
    sub: 'LiteRT-LM · LiteRT.js · CompiledModel',
    badge: '5 种语言',
    detail:
      '上层只关心输入输出。Python、C++、Kotlin、Swift 与 JavaScript 共享同一套 CompiledModel 语义，LiteRT-LM 在其上补齐对话、视觉与工具调用的编排。',
    facts: [
      { k: '运行时', v: 'v2.5.0' },
      { k: 'LM 版本', v: '0.21.0' }
    ],
    techs: ['Python ai-edge-litert', 'Kotlin / Swift 原生绑定', 'LiteRT.js @litertjs/core', 'LiteRT-LM 多模态编排']
  },
  {
    id: 'l03',
    code: 'L03',
    name: '编译与量化',
    sub: 'Converter · Quantizer · AOT',
    badge: '4 种 recipe',
    detail:
      '把 PyTorch 与 Hugging Face 权重转成 .tflite 或 .litertlm，再按 recipe 压缩精度。需要固定启动延迟时，提前把子图编译成 NPU 可执行产物。',
    facts: [
      { k: '量化 recipe', v: '4 档' },
      { k: 'AOT 目标', v: 'sm8750 / sm8650' }
    ],
    techs: ['LiteRT Torch 导出', 'AI-Edge Quantizer', '静态 W8A8 校准', 'NPU AOT 编译']
  },
  {
    id: 'l02',
    code: 'L02',
    name: '运行时与调度',
    sub: 'CompiledModel · ML Drift · XNNPack',
    badge: 'NPU / GPU / CPU',
    detail:
      '编译产物在这一层被派发到具体加速器。加速器按 NPU、GPU、CPU 顺序探测，不可用时自动回退；异步执行与共享缓冲区把调度开销压到最低。',
    facts: [
      { k: '加速器', v: 'CPU · GPU · NPU' },
      { k: '调度', v: '异步 + 零拷贝' }
    ],
    techs: ['自动加速器选择', 'ML Drift GPU', 'XNNPack CPU', '厂商 dispatch 插件']
  },
  {
    id: 'l01',
    code: 'L01',
    name: '硅片与厂商后端',
    sub: 'Qualcomm · MediaTek · Intel · Apple',
    badge: '9 家厂商',
    detail:
      '驱动差异留在这一层。Qualcomm、MediaTek、Google Tensor、Intel、Samsung、Broadcom、Arm、NVIDIA 与 Apple 各自维护后端，上层 API 保持一致。',
    facts: [
      { k: 'NPU 后端', v: '9 家' },
      { k: '覆盖平台', v: 'Android · iOS · 桌面 · Web' }
    ],
    techs: ['QNN / Neuron / ENN', 'OpenVINO NPU', 'Vulkan ML', 'Core AI · Metal']
  }
];

export const ExplodedStack: React.FC = () => {
  const [activeId, setActiveId] = useState('l02');
  const active = layers.find((layer) => layer.id === activeId) ?? layers[2];

  return (
    <section id="stack" className="sec" aria-labelledby="stack-title">
      <div className="container">
        <Reveal>
          <SectionHead
            index="02"
            eyebrow="分层架构"
            title={
              <span id="stack-title">
                四层执行栈，
                <span className="alt">每一层都独立可替换</span>
              </span>
            }
            lead="从权重文件到硅片，路径被切成四段。任何一段换实现，其余三段都不必改。"
          />
        </Reveal>

        <Reveal delay={60}>
          <div className="stack">
            <div className="stack__layers" role="tablist" aria-label="执行栈分层" aria-orientation="vertical">
              {layers.map((layer) => (
                <button
                  key={layer.id}
                  type="button"
                  role="tab"
                  data-id={layer.id}
                  aria-selected={layer.id === activeId}
                  className="layer"
                  data-active={layer.id === activeId}
                  onClick={() => setActiveId(layer.id)}
                >
                  <span className="layer__row">
                    <span className="layer__code">{layer.code}</span>
                    <span className="layer__name">{layer.name}</span>
                    <span className="layer__badge">{layer.badge}</span>
                  </span>
                  <span className="layer__sub">{layer.sub}</span>
                </button>
              ))}
            </div>

            <div className="panel panel--ticks stack__detail" role="tabpanel">
              <div className="stack__detail-head">
                <span className="stack__detail-title">{active.name}</span>
                <span className="stack__detail-code">{active.code}</span>
              </div>
              <p className="stack__detail-text">{active.detail}</p>
              <div className="stack__facts">
                {active.facts.map((fact) => (
                  <div key={fact.k} className="fact">
                    <div className="fact__k">{fact.k}</div>
                    <div className="fact__v">{fact.v}</div>
                  </div>
                ))}
              </div>
              <div className="stack__tech">
                {active.techs.map((tech) => (
                  <span key={tech} className="chip">
                    {tech}
                  </span>
                ))}
              </div>
              <div style={{ marginTop: 18 }} className="stack__detail-sub">
                <Boxes size={12} />
                {active.sub}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
