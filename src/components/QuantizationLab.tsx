import React, { useMemo, useState } from 'react';
import { Info } from 'lucide-react';
import { recipes } from '../data/portal';
import { SectionHead } from './ui/SectionHead';
import { Reveal } from './ui/Reveal';
import { CodeBlock } from './ui/CodeBlock';
import { useTablist } from '../lib/useTablist';

const BARS = 40;
const CENTER = (BARS - 1) / 2;
const SIGMA = 6.4;

const buildBars = (levels: number) => {
  const step = BARS / levels;
  return Array.from({ length: BARS }, (_, index) => {
    const quantized = Math.floor(index / step) * step;
    const distance = Math.abs(quantized - CENTER);
    const height = Math.exp(-(distance * distance) / (2 * SIGMA * SIGMA));
    return {
      height: Math.max(6, height * 100),
      dim: Math.abs(index - CENTER) > CENTER * 0.78
    };
  });
};

export const QuantizationLab: React.FC = () => {
  const [activeId, setActiveId] = useState('w8');
  const recipe = recipes.find((item) => item.id === activeId) ?? recipes[2];
  const { ref, onKeyDown } = useTablist<string>(setActiveId);

  const bars = useMemo(() => buildBars(recipe.levels), [recipe.levels]);
  const saved = Math.round(100 - recipe.sizePct);

  return (
    <section id="quantize" className="sec" aria-labelledby="quant-title">
      <div className="container">
        <Reveal>
          <SectionHead
            index="04"
            eyebrow="量化实验台"
            title={
              <span id="quant-title">
                换一个 recipe，
                <span className="alt">体积、延迟和精度各自让一步</span>
              </span>
            }
            lead="以 2.60 GB 的 FP32 权重为基线，对比四档量化配方。数值是参考量级，真实收益取决于模型结构、设备与 NPU 后端。"
          />
        </Reveal>

        <Reveal delay={60}>
          <div className="lab">
            <div>
              <div
                className="recipes"
                role="tablist"
                aria-label="量化配方"
                aria-orientation="vertical"
                ref={ref}
                onKeyDown={onKeyDown}
              >
                {recipes.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    data-id={item.id}
                    aria-selected={item.id === activeId}
                    className="recipe"
                    data-active={item.id === activeId}
                    onClick={() => setActiveId(item.id)}
                  >
                    <span className="recipe__dot" aria-hidden="true" />
                    <span>
                      <span className="recipe__name">{item.name}</span>
                      <span className="recipe__id">{item.recipe}</span>
                    </span>
                    <span className="recipe__size">{item.size}</span>
                  </button>
                ))}
              </div>

              <div className="dist">
                <div className="dist__head">
                  <b>权重分布与量化台阶</b>
                  <span>{recipe.levels >= BARS ? '连续取值' : `${recipe.levels} 档台阶`}</span>
                </div>
                <div className="dist__plot" role="img" aria-label={`${recipe.name} 权重分布示意`}>
                  {bars.map((bar, index) => (
                    <span
                      key={index}
                      className="dist__bar"
                      data-dim={bar.dim}
                      style={{ height: `${bar.height}%` }}
                    />
                  ))}
                </div>
                <div className="dist__scale">
                  <span>-3σ</span>
                  <span>0</span>
                  <span>+3σ</span>
                </div>
              </div>
            </div>

            <div className="lab__right">
              <div className="stats">
                <div className="stat">
                  <div className="stat__k">权重体积</div>
                  <div className="stat__v">{recipe.size}</div>
                  <div className="stat__sub" data-tone="cool">
                    相比基线节省 {saved}%
                  </div>
                </div>
                <div className="stat">
                  <div className="stat__k">相对延迟</div>
                  <div className="stat__v">{recipe.latency}</div>
                  <div className="stat__sub">以 FP32 为 1.00</div>
                </div>
                <div className="stat">
                  <div className="stat__k">质量保留</div>
                  <div className="stat__v">{recipe.quality}</div>
                  <div className="stat__sub" data-tone="accent">
                    参考量级
                  </div>
                </div>
                <div className="stat">
                  <div className="stat__k">校准依赖</div>
                  <div className="stat__v" style={{ fontSize: '0.95rem' }}>
                    {recipe.calibration}
                  </div>
                  <div className="stat__sub">激活量化方式</div>
                </div>
              </div>

              <CodeBlock filename="quantize.sh" code={recipe.command} lang="shell" maxHeight={236} />

              <div className="lab__note">
                <Info size={15} />
                <span>
                  <strong>{recipe.name}：</strong>
                  {recipe.detail}
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
