import React from 'react';
import { SectionHead } from './ui/SectionHead';
import { Reveal } from './ui/Reveal';

const bindings = [
  { lang: 'Python', pkg: 'ai-edge-litert', entry: 'CompiledModel.from_file(path, GPU)' },
  { lang: 'C++', pkg: 'litert/cc', entry: 'litert_compiled_model.h' },
  { lang: 'Kotlin', pkg: 'com.google.ai.edge.litert', entry: 'CompiledModel.create(env, model, options)' },
  { lang: 'Swift', pkg: 'LiteRT', entry: 'CompiledModel(modelPath:accelerators:)' },
  { lang: 'JavaScript', pkg: '@litertjs/core', entry: 'loadAndCompile(url, { accelerator })' }
];

const sizes = [
  { name: 'FP32 基线', size: '2.60 GB', pct: 100, latency: '1.00x' },
  { name: '动态 INT8', size: '0.66 GB', pct: 25, latency: '0.42x' },
  { name: '4-bit 分组', size: '0.35 GB', pct: 13, latency: '0.26x' }
];

export const Features: React.FC = () => (
  <section id="capabilities" className="sec" aria-labelledby="cap-title">
    <div className="container">
      <Reveal>
        <SectionHead
          index="01"
          eyebrow="链路原理"
          title={
            <span id="cap-title">
              一条链路，
              <span className="alt">三处能验证的取舍</span>
            </span>
          }
          lead="编译、分发、压缩各做一次决定，每处都落在能验证的数字上。"
        />
      </Reveal>

      <div className="acts">
        <Reveal>
          <article className="act">
            <div className="act__lead">
              <div className="act__top">
                <span className="act__num">01</span>
                <span className="act__kicker">Compiled Model API</span>
              </div>
              <h3 className="act__title">编译一次，算力自己找</h3>
              <p className="act__text">
                不再手写 delegate 绑定。模型编译一次，运行时按 NPU、GPU、CPU 的顺序探测可用后端；
                输入输出挂在同一块缓冲区上，中间不做多余拷贝。
              </p>
              <div className="act__facts">
                <span>
                  <b>0</b> 行 delegate 代码
                </span>
                <span>
                  <b>0</b> 次多余缓冲拷贝
                </span>
                <span>
                  <b>3</b> 档加速器回退
                </span>
              </div>
            </div>

            <div className="act__proof">
              <div className="flow" aria-label="编译链路的加速器选择">
                <span className="flow__node">model.tflite</span>
                <span className="flow__arrow">·</span>
                <span className="flow__node" data-on="true">
                  CompiledModel
                </span>
                <span className="flow__arrow">·</span>
                <span className="flow__node" data-on="cool">
                  NPU
                </span>
                <span className="flow__node" data-on="cool">
                  GPU
                </span>
                <span className="flow__node" data-on="cool">
                  CPU
                </span>
                <span className="flow__arrow">·</span>
                <span className="flow__node">零拷贝 I/O</span>
              </div>
              <pre className="act__code">{`model = CompiledModel.from_file(
    "gemma-4-E2B_Qualcomm_SM8750.tflite",
    HardwareAccelerator.NPU,
)
model.run_by_index(0, inputs, outputs)`}</pre>
            </div>
          </article>
        </Reveal>

        <Reveal>
          <article className="act">
            <div className="act__lead">
              <div className="act__top">
                <span className="act__num">02</span>
                <span className="act__kicker">五种语言绑定</span>
              </div>
              <h3 className="act__title">一份权重，五种语言读</h3>
              <p className="act__text">
                同一个 <code>.tflite</code> 或 <code>.litertlm</code> 交给 Python、C++、Kotlin、
                Swift 与 JavaScript，入口都叫 CompiledModel；LiteRT-LM 0.21 在其上补齐对话、视觉与工具调用。
              </p>
              <div className="act__facts">
                <span>
                  <b>5</b> 种语言
                </span>
                <span>
                  <b>0.21</b> LM 版本
                </span>
                <span>
                  <b>1</b> 套模型文件
                </span>
              </div>
            </div>

            <div className="act__proof">
              <div className="bind">
                {bindings.map((item) => (
                  <div key={item.lang} className="bind__row">
                    <span className="bind__lang">{item.lang}</span>
                    <code className="bind__pkg">{item.pkg}</code>
                    <code className="bind__entry">{item.entry}</code>
                  </div>
                ))}
              </div>
            </div>
          </article>
        </Reveal>

        <Reveal>
          <article className="act">
            <div className="act__lead">
              <div className="act__top">
                <span className="act__num">03</span>
                <span className="act__kicker">量化 recipe</span>
              </div>
              <h3 className="act__title">精度换体积，也换延迟</h3>
              <p className="act__text">
                权重从 FP32 压到 INT8 或 4-bit 分组，包体掉到四分之一甚至八分之一；
                延迟随之下降，代价由 recipe 和校准数据决定。
              </p>
              <div className="act__facts">
                <span>
                  <b>2.60</b> GB 降到 0.35 GB
                </span>
                <span>
                  <b>0.26x</b> 延迟
                </span>
                <span>
                  <b>1</b> 档需要校准集
                </span>
              </div>
            </div>

            <div className="act__proof">
              <div className="sizes">
                {sizes.map((item) => (
                  <div key={item.name} className="sbar">
                    <span className="sbar__name">{item.name}</span>
                    <span className="sbar__track">
                      <span className="sbar__fill" style={{ width: `${item.pct}%` }} />
                    </span>
                    <span className="sbar__size">{item.size}</span>
                    <span className="sbar__lat">{item.latency}</span>
                  </div>
                ))}
                <p className="sizes__note">
                  以 gemma-4-E2B-it 的实测包体为准，延迟为同设备同后端的相对值。
                </p>
              </div>
            </div>
          </article>
        </Reveal>
      </div>
    </div>
  </section>
);
