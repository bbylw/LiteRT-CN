import React, { useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { SectionHead } from './ui/SectionHead';
import { Reveal } from './ui/Reveal';
import { CodeBlock } from './ui/CodeBlock';

type SourceId = 'hf' | 'script' | 'tflite';
type RecipeId = 'none' | 'dynamic_wi8_afp32' | 'dynamic_wi4b32_afp32' | 'static_wi8_ai8';
type TargetId = 'cpu_gpu' | 'npu:qualcomm' | 'sm8750' | 'sm8650';

const sources: { id: SourceId; label: string; sub: string }[] = [
  { id: 'hf', label: 'Hugging Face 模型', sub: 'Qwen/Qwen3-0.6B' },
  { id: 'script', label: 'PyTorch 脚本', sub: 'resnet18.py' },
  { id: 'tflite', label: '已有 .tflite', sub: 'mobilenet_v4.tflite' }
];

const recipeOptions: { id: RecipeId; label: string; sub: string }[] = [
  { id: 'dynamic_wi8_afp32', label: '动态 INT8', sub: '默认' },
  { id: 'dynamic_wi4b32_afp32', label: '4-bit 分组', sub: '体积最小' },
  { id: 'static_wi8_ai8', label: '静态 W8A8', sub: '需校准集' },
  { id: 'none', label: '不量化', sub: 'FP32 基线' }
];

const targetOptions: { id: TargetId; label: string; sub: string }[] = [
  { id: 'cpu_gpu', label: 'CPU / GPU', sub: '通用产物' },
  { id: 'npu:qualcomm', label: 'NPU 导出', sub: 'npu:qualcomm' },
  { id: 'sm8750', label: 'SM8750 AOT', sub: '高通 SoC' },
  { id: 'sm8650', label: 'SM8650 AOT', sub: '高通 SoC' }
];

const isSoc = (target: TargetId) => target === 'sm8750' || target === 'sm8650';

export const Builder: React.FC = () => {
  const [source, setSource] = useState<SourceId>('hf');
  const [recipe, setRecipe] = useState<RecipeId>('dynamic_wi8_afp32');
  const [target, setTarget] = useState<TargetId>('cpu_gpu');

  const result = useMemo(() => {
    const lines: string[] = [];
    let artifact = '';

    if (source === 'hf') {
      const convertTarget = isSoc(target) ? 'npu:qualcomm' : target;
      lines.push('# 1) 导出并量化到 .litertlm');
      lines.push('litert convert Qwen/Qwen3-0.6B \\');
      if (recipe !== 'none') lines.push(`  --quantize ${recipe} \\`);
      lines.push(`  --target ${convertTarget} \\`);
      lines.push('  --output ./out/qwen3');
      artifact = recipe === 'none' ? './out/qwen3/qwen3.litertlm' : './out/qwen3/qwen3.litertlm';

      if (isSoc(target)) {
        lines.push('');
        lines.push(`# 2) 针对 ${target.toUpperCase()} 提前编译`);
        lines.push(`litert compile ./out/qwen3/qwen3.tflite --target ${target}`);
        artifact = `qwen3_Qualcomm_${target.toUpperCase()}.tflite`;
      }

      lines.push('');
      lines.push('# 3) 在设备上跑一次基准');
      lines.push(
        `litert benchmark ${artifact} --android ${target === 'cpu_gpu' ? '--gpu' : '--npu'}`
      );
    }

    if (source === 'script') {
      lines.push('# 用脚本模式导出 .tflite');
      lines.push('litert convert resnet18.py \\');
      if (recipe !== 'none') lines.push(`  --quantize-recipe ${recipe} \\`);
      if (isSoc(target)) lines.push(`  --target ${target} \\`);
      lines.push('  --output ./out/resnet18');

      artifact = isSoc(target)
        ? `resnet18_Qualcomm_${target.toUpperCase()}.tflite`
        : './out/resnet18/resnet18.tflite';

      lines.push('');
      lines.push('# 校准延迟与算子覆盖');
      lines.push(
        `litert benchmark ${artifact} ${isSoc(target) ? '--android --npu' : '--desktop --cpu'}`
      );
    }

    if (source === 'tflite') {
      const quantized = recipe === 'none' ? 'mobilenet_v4.tflite' : './out/mobilenet_v4_int8.tflite';

      if (recipe !== 'none') {
        lines.push('# 1) 量化现有模型');
        lines.push('litert quantize mobilenet_v4.tflite \\');
        lines.push(`  --recipe ${recipe} \\`);
        if (recipe === 'static_wi8_ai8') lines.push('  --calibration-data calib_data.py \\');
        lines.push(`  --output ${quantized}`);
        lines.push('');
      }

      if (isSoc(target)) {
        lines.push('# 2) AOT 编译到 NPU');
        lines.push(`litert compile ${quantized} --target ${target}`);
        artifact = `model_Qualcomm_${target.toUpperCase()}.tflite`;
        lines.push('');
        lines.push('# 3) 在设备上验证');
        lines.push(`litert benchmark ${artifact} --android --npu`);
      } else {
        artifact = quantized;
        lines.push(`# 2) 在 ${target === 'cpu_gpu' ? '桌面或手机' : 'NPU'} 上验证`);
        lines.push(
          `litert benchmark ${quantized} ${target === 'cpu_gpu' ? '--desktop --cpu' : '--android --npu'}`
        );
      }
    }

    return { code: lines.join('\n'), artifact };
  }, [source, recipe, target]);

  return (
    <section id="convert" className="sec" aria-labelledby="convert-title">
      <div className="container">
        <Reveal>
          <SectionHead
            index="05"
            eyebrow="转换配置台"
            title={
              <span id="convert-title">
                选好来源、精度和目标，
                <span className="alt">拿到可以直接跑的命令</span>
              </span>
            }
            lead="三种输入、四档量化、四类目标硬件，组合出真实的 LiteRT CLI 调用序列。"
          />
        </Reveal>

        <Reveal delay={60}>
          <div className="builder">
            <div className="builder__controls">
              <div>
                <div className="field__label">
                  <b>01</b> 输入来源
                </div>
                <div className="seg" role="radiogroup" aria-label="输入来源">
                  {sources.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={source === item.id}
                      className="seg__opt"
                      data-active={source === item.id}
                      onClick={() => setSource(item.id)}
                    >
                      {item.label}
                      <small>{item.sub}</small>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="field__label">
                  <b>02</b> 量化策略
                </div>
                <div className="seg" role="radiogroup" aria-label="量化策略">
                  {recipeOptions.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={recipe === item.id}
                      className="seg__opt"
                      data-active={recipe === item.id}
                      onClick={() => setRecipe(item.id)}
                    >
                      {item.label}
                      <small>{item.sub}</small>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="field__label">
                  <b>03</b> 目标硬件
                </div>
                <div className="seg" role="radiogroup" aria-label="目标硬件">
                  {targetOptions.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={target === item.id}
                      className="seg__opt"
                      data-active={target === item.id}
                      onClick={() => setTarget(item.id)}
                    >
                      {item.label}
                      <small>{item.sub}</small>
                    </button>
                  ))}
                </div>
              </div>

              <div className="builder__summary">
                <SlidersHorizontal size={13} />
                <span>产物</span>
                <code>{result.artifact}</code>
              </div>
            </div>

            <CodeBlock
              filename="build_and_benchmark.sh"
              code={result.code}
              lang="shell"
              maxHeight={430}
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
};
