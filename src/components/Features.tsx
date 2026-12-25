import React from 'react';
import { Cpu, Globe, Layers, MessageSquare, Terminal, Zap } from 'lucide-react';
import { SectionHead } from './ui/SectionHead';
import { Reveal } from './ui/Reveal';

export const Features: React.FC = () => (
  <section id="capabilities" className="sec" aria-labelledby="cap-title">
    <div className="container">
      <Reveal>
        <SectionHead
          index="01"
          eyebrow="能力面"
          title={
            <span id="cap-title">
              运行时、编译链与工具，
              <span className="alt">收敛成一套端侧路径</span>
            </span>
          }
          lead="LiteRT V2 把执行、压缩和调试拆成可组合的几层：上层用 CompiledModel 选算力，中间用 recipe 控体积，底层由厂商后端接手。"
        />
      </Reveal>

      <Reveal delay={60}>
        <div className="caps">
          <article className="cap cap--7">
            <div className="cap__top">
              <span className="cap__icon">
                <Layers size={17} />
              </span>
              <span className="cap__tag">核心路径</span>
              <span className="cap__num">01</span>
            </div>
            <h3 className="cap__title">CompiledModel：一条路径覆盖三种算力</h3>
            <p className="cap__text">
              不再手写 Delegate 绑定。模型编译一次，运行时按 NPU、GPU、CPU 的顺序挑选可用后端，
              并把输入输出接到同一块缓冲区上，省掉中途的拷贝。
            </p>
            <div className="flow" aria-hidden="true">
              <span className="flow__node">model.tflite</span>
              <span className="flow__arrow">·</span>
              <span className="flow__node" data-on="true">
                CompiledModel
              </span>
              <span className="flow__arrow">·</span>
              <span className="flow__node" data-on="cool">
                NPU · GPU · CPU
              </span>
              <span className="flow__arrow">·</span>
              <span className="flow__node">零拷贝 I/O</span>
            </div>
            <div className="cap__chips">
              <span className="chip">自动加速器选择</span>
              <span className="chip">真异步执行</span>
              <span className="chip">缓冲区互操作</span>
              <span className="chip">无需手工 Delegate</span>
            </div>
          </article>

          <article className="cap cap--5">
            <div className="cap__top">
              <span className="cap__icon cap__icon--cool">
                <MessageSquare size={17} />
              </span>
              <span className="cap__tag">GenAI 运行时</span>
              <span className="cap__num">02</span>
            </div>
            <h3 className="cap__title">LiteRT-LM 0.21</h3>
            <p className="cap__text">
              Gemma 4、Qwen4-35B-A3B、Phi-4 与 Whisper 都能以单个
              <code>.litertlm</code> 包跑起来，多模态、工具调用与差分更新都在运行时内解决。
            </p>
            <div className="cap__chips">
              <span className="chip chip--cool">MTP 草稿模型</span>
              <span className="chip chip--cool">int8 KV-cache</span>
              <span className="chip">LLGuidance 约束解码</span>
              <span className="chip">ModelSync</span>
            </div>
          </article>

          <article className="cap cap--4">
            <div className="cap__top">
              <span className="cap__icon">
                <Cpu size={17} />
              </span>
              <span className="cap__tag">硅片接入</span>
              <span className="cap__num">03</span>
            </div>
            <h3 className="cap__title">统一 NPU 接口</h3>
            <p className="cap__text">
              一套 C / C++ / Kotlin / Swift / Python 接口，直连九家芯片厂商的 NPU 驱动，
              不必为每颗芯片维护一套代码。
            </p>
            <div className="cap__chips">
              <span className="chip">Qualcomm</span>
              <span className="chip">MediaTek</span>
              <span className="chip">Google Tensor</span>
              <span className="chip">Intel</span>
              <span className="chip">Samsung</span>
            </div>
          </article>

          <article className="cap cap--4">
            <div className="cap__top">
              <span className="cap__icon cap__icon--cool">
                <Zap size={17} />
              </span>
              <span className="cap__tag">GPU 加速</span>
              <span className="cap__num">04</span>
            </div>
            <h3 className="cap__title">ML Drift GPU</h3>
            <p className="cap__text">
              Vulkan 1.3、OpenCL 与 Metal 共用一套后端，权重在显存里直接流转，
              视觉与多模态模型的吞吐不再被带宽拖住。
            </p>
            <div className="cap__chips">
              <span className="chip chip--cool">显存缓冲区共享</span>
              <span className="chip">FP16 / FP32 混合</span>
            </div>
          </article>

          <article className="cap cap--4">
            <div className="cap__top">
              <span className="cap__icon">
                <Globe size={17} />
              </span>
              <span className="cap__tag">浏览器</span>
              <span className="cap__num">05</span>
            </div>
            <h3 className="cap__title">LiteRT.js</h3>
            <p className="cap__text">
              同一个 .tflite 文件通过 <code>@litertjs/core</code> 在浏览器里跑，
              WebGPU 优先、WASM 兜底，还能和 TensorFlow.js 张量互通。
            </p>
            <div className="cap__chips">
              <span className="chip">WebGPU</span>
              <span className="chip">XNNPack · WASM</span>
              <span className="chip">tfjs 互操作</span>
            </div>
          </article>

          <article className="cap cap--12">
            <div className="cap__top">
              <span className="cap__icon">
                <Terminal size={17} />
              </span>
              <span className="cap__tag">工具链与 Agent</span>
              <span className="cap__num">06</span>
            </div>
            <h3 className="cap__title">命令行把整条链路串起来，Agent 直接接管</h3>
            <p className="cap__text">
              从下载、转换、量化到 AOT 编译与基准，12 个子命令覆盖全流程；配套的 SKILL.md
              剧本让编码 Agent 按同一套命令完成验证与回归。
            </p>
            <div className="mini-term" aria-label="命令行示例">
              <div>
                <span className="cmt">$</span> <span className="cmd">litert convert Qwen/Qwen3-0.6B --output out/qwen3</span>
              </div>
              <div className="ok">✓ out/qwen3/qwen3.litertlm 586 MB · dynamic_wi8_afp32</div>
              <div>
                <span className="cmt">$</span> <span className="cmd">litert benchmark model_Qualcomm_SM8750.tflite --android --npu</span>
              </div>
              <div className="ok">✓ avg 2.21 ms · 452 FPS · 100% NPU delegation</div>
            </div>
          </article>
        </div>
      </Reveal>
    </div>
  </section>
);
