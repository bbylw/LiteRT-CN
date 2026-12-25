import {
  BenchEntry,
  CliCommand,
  HardwareRow,
  PathItem,
  PipelineStep,
  Recipe,
  ReleaseRow,
  Scenario,
  SdkSnippet
} from '../types';

/* ---------------------------------------------------------------------------
   Runtime scenarios — numbers come from published LiteRT / LiteRT-LM results.
   ------------------------------------------------------------------------- */

export const scenarios: Scenario[] = [
  {
    id: 'llm',
    tab: 'Gemma 4 · GPU',
    model: 'gemma-4-E2B-it.litertlm · 2.58 GB',
    device: 'Samsung S26 Ultra · Android',
    metrics: [
      { label: 'Prefill', value: '3808', unit: 'tk/s', tone: 'cool' },
      { label: 'Decode', value: '52', unit: 'tk/s' },
      { label: 'TTFT', value: '0.30', unit: 's', tone: 'accent' }
    ],
    log: `$ litert lm run \\
    --from-huggingface-repo=litert-community/gemma-4-E2B-it-litert-lm \\
    gemma-4-E2B-it.litertlm --backend=gpu \\
    --prompt="端侧推理为什么更省电？"

[LiteRT-LM 0.21.0] backend=gpu  device=Samsung S26 Ultra
weights   gemma-4-E2B-it.litertlm   2.58 GB
prefill   3808 tk/s   decode 52 tk/s   TTFT 0.30 s
peak mem  676 MB      kv-cache int8 [on]

> 权重常驻在设备内存里，省掉了网络往返和
  服务器侧的排队等待。同样一次前向计算，
  端侧只付出本地算力的电费，单位 token 的
  能耗被压到云端链路的一小部分。`
  },
  {
    id: 'vision',
    tab: 'Vision · zero-copy',
    model: 'segmentation.tflite · INT8',
    device: 'Samsung S25 · ML Drift GPU',
    metrics: [
      { label: '端到端', value: '10', unit: 'ms', tone: 'accent' },
      { label: '对比 CPU', value: '8.3', unit: 'x', tone: 'cool' },
      { label: '拷贝次数', value: '0', unit: 'copy' }
    ],
    log: `$ litert benchmark segmentation.tflite --android --gpu

[litert benchmark] device: SM-S938U (Samsung S25)
backend  : ML Drift GPU · OpenCL · zero-copy
--------------------------------------------------
mode              end-to-end
pure_gpu          10 ms     <- 全链路共享缓冲区
pure_gpu + memcpy 11 ms     GPU 内部多余拷贝
cpu + gpu buffer  12 ms     预处理留在 CPU
pure_cpu          83 ms     CPU 基线
--------------------------------------------------
status  PASSED   delegation 100% GPU`
  },
  {
    id: 'web',
    tab: 'LiteRT.js · WebGPU',
    model: 'blaze_face.tflite · 本地文件',
    device: '浏览器 · WebGPU / WASM',
    metrics: [
      { label: '后端', value: 'WebGPU' },
      { label: '出网请求', value: '0', unit: '次', tone: 'cool' },
      { label: 'WASM 回退', value: '可用', tone: 'accent' }
    ],
    log: `$ npm install @litertjs/core

// 页面初始化
import { loadLiteRt, loadAndCompile, Tensor } from '@litertjs/core';
await loadLiteRt('/wasm/');

const model = await loadAndCompile('/models/blaze_face.tflite', {
  accelerator: 'webgpu',   // 不支持时回退 'wasm'
});

const input = new Tensor(pixels, [1, 224, 224, 3]);
const [output] = await model.run(input);
const scores = await output.data();

// 帧输入全程留在本地 GPU 缓冲区，
// 页面初始化之后没有任何外部请求。`
  }
];

/* ---------------------------------------------------------------------------
   Pipeline — mirrors the LiteRT CLI workflow end to end.
   ------------------------------------------------------------------------- */

export const pipelineSteps: PipelineStep[] = [
  {
    id: 'fetch',
    index: '01',
    title: '取模型',
    sub: 'litert download',
    detail:
      '从 Hugging Face 社区仓库拉取 .tflite 或 .litertlm，也可以把本地文件导入集中缓存，后续命令按模型引用直接调用。',
    chips: ['litert-community', 'Kaggle Models', '本地 .tflite', 'litert import'],
    note: '缓存目录默认在 ~/.cache/litert-cli，litert list 可以查看已托管的模型与体积。',
    filename: 'fetch.sh',
    code: `# 只拉取权重文件
litert download litert-community/MobileNet-v3-large \\
  --file "*.tflite" --output models/mobilenet

# 导入本地模型并起一个引用名
litert import ./my_model.tflite --model-ref my_model

# 查看缓存里有哪些模型
litert list`
  },
  {
    id: 'convert',
    index: '02',
    title: '转格式',
    sub: 'litert convert',
    detail:
      'Hugging Face 模式直接产出 .litertlm 包，PyTorch 脚本模式产出经典 .tflite；转换前可以用 --dry-run 查看解析出的任务、目标与导出参数。',
    chips: ['Gemma 4', 'Qwen3.5', 'Whisper / Kokoro', 'flash diffusion'],
    note: '受许可证保护的模型需要先在 Hugging Face 接受条款并登录（hf auth login 或设置 HF_TOKEN）。',
    filename: 'convert.sh',
    code: `# LLM：一次导出 .litertlm 包
litert convert Qwen/Qwen3-0.6B --output out/qwen3

# 先看导出计划，不写文件
litert convert google/gemma-4-E2B-it --dry-run

# PyTorch 脚本：导出 .tflite
litert convert resnet18.py --output out/resnet18`
  },
  {
    id: 'quantize',
    index: '03',
    title: '量化',
    sub: 'litert quantize',
    detail:
      '按 recipe 选择量化策略：默认动态 INT8，只压权重时用 weight_only，追求吞吐用静态 W8A8，显存吃紧时切到 4-bit 分组量化。',
    chips: ['dynamic_wi8_afp32', 'weight_only_wi8_afp32', 'static_wi8_ai8', 'dynamic_wi4b32_afp32'],
    note: '静态 W8A8 需要提供校准数据脚本；量化前后建议各跑一次 benchmark 对比精度与延迟。',
    filename: 'quantize.sh',
    code: `# 默认：动态 INT8 权重 + FP32 激活
litert quantize model.tflite \\
  --recipe dynamic_wi8_afp32 \\
  --output model_int8.tflite

# 静态 W8A8，需要校准集
litert quantize model.tflite \\
  --recipe static_wi8_ai8 \\
  --calibration-data calib_data.py \\
  --output model_w8a8.tflite`
  },
  {
    id: 'compile',
    index: '04',
    title: 'AOT 编译',
    sub: 'litert compile',
    detail:
      '把量化后的图提前编译成 NPU 可执行产物，跳过设备端的动态编译预热，首个请求就能跑满算力。',
    chips: ['sm8750', 'sm8650', 'AI Pack', 'Clang 18+'],
    note: '当前仅支持 Linux 主机与高通 NPU，产物名为 model_Qualcomm_SM8750.tflite；更多厂商后端在推进中。',
    filename: 'compile.sh',
    code: `# 为单个 SoC 编译
litert compile model_int8.tflite --target sm8750

# 多个目标一起出，并打包成 AI Pack
litert compile model_int8.tflite \\
  --target sm8750 --target sm8650 \\
  --export-aipack ./ai_pack`
  },
  {
    id: 'run',
    index: '05',
    title: '运行与基准',
    sub: 'litert run / benchmark',
    detail:
      '在桌面或连接的 Android 设备上直接运行，加速器按 NPU、GPU、CPU 顺序回退；benchmark 会先建立算子缓存，再报告延迟、吞吐与峰值内存。',
    chips: ['--android', '--npu', '--desktop', '--iterations'],
    note: '设备没有识别到时先执行 adb kill-server；--gpu --cpu 可以让 GPU 失败后自动回退到 CPU。',
    filename: 'run.sh',
    code: `# 已 AOT 编译的模型，直接在 NPU 上跑
litert run model_Qualcomm_SM8750.tflite --android --npu --cpu

# 多轮基准，输出延迟与峰值内存
litert benchmark model_Qualcomm_SM8750.tflite \\
  --android --npu --iterations 100

# 桌面 CPU 上做快速回归
litert benchmark model.tflite --desktop --cpu
`
  }
];

/* ---------------------------------------------------------------------------
   Quantization recipes
   ------------------------------------------------------------------------- */

export const recipes: Recipe[] = [
  {
    id: 'fp32',
    name: 'FP32 基线',
    recipe: 'none',
    size: '2.60 GB',
    sizePct: 100,
    latency: '1.00x',
    latencyPct: 100,
    quality: '基线',
    qualityPct: 100,
    calibration: '不需要',
    levels: 48,
    detail: '未量化的浮点权重，精度上限最高，适合作为对比基准或调试数值问题。',
    command: `# 不做量化，直接导出浮点模型
litert convert google/gemma-4-E2B-it \\
  --quantize none --output out/gemma4_fp32`
  },
  {
    id: 'w8w',
    name: '仅权重量化',
    recipe: 'weight_only_wi8_afp32',
    size: '0.66 GB',
    sizePct: 25,
    latency: '0.55x',
    latencyPct: 55,
    quality: '≈ 99.8%',
    qualityPct: 99.8,
    calibration: '不需要',
    levels: 16,
    detail: '只把权重压到 INT8，激活保持 FP32。改动最小，适合先验证量化是否影响精度。',
    command: `litert quantize model.tflite \\
  --recipe weight_only_wi8_afp32 \\
  --output model_w8.tflite`
  },
  {
    id: 'w8',
    name: '动态 INT8（默认）',
    recipe: 'dynamic_wi8_afp32',
    size: '0.66 GB',
    sizePct: 25,
    latency: '0.42x',
    latencyPct: 42,
    quality: '≈ 99.7%',
    qualityPct: 99.7,
    calibration: '不需要',
    levels: 16,
    detail: '权重 INT8、激活在运行时动态定标，不需要校准集，是 LiteRT CLI 的默认 recipe。',
    command: `litert quantize model.tflite \\
  --recipe dynamic_wi8_afp32 \\
  --output model_int8.tflite`
  },
  {
    id: 'w8a8',
    name: '静态 W8A8',
    recipe: 'static_wi8_ai8',
    size: '0.66 GB',
    sizePct: 25,
    latency: '0.31x',
    latencyPct: 31,
    quality: '≈ 99.4%',
    qualityPct: 99.4,
    calibration: '需要校准集',
    levels: 16,
    detail: '权重与激活都用 INT8 定点，延迟最低，但必须提供有代表性的校准数据来定标。',
    command: `litert quantize model.tflite \\
  --recipe static_wi8_ai8 \\
  --calibration-data calib_data.py \\
  --output model_w8a8.tflite`
  },
  {
    id: 'w4',
    name: '4-bit 分组量化',
    recipe: 'dynamic_wi4b32_afp32',
    size: '0.35 GB',
    sizePct: 13,
    latency: '0.26x',
    latencyPct: 26,
    quality: '≈ 98.6%',
    qualityPct: 98.6,
    calibration: '不需要',
    levels: 8,
    detail: '权重按 32 元素分组压到 4-bit，体积最小，适合显存紧张的手机与笔记本场景。',
    command: `litert convert Qwen/Qwen3-1.7B \\
  --quantize dynamic_wi4b32_afp32 \\
  --prefill-lengths 128,512 --cache-length 4096 \\
  --output out/qwen3_w4`
  }
];

/* ---------------------------------------------------------------------------
   SDK snippets — CompiledModel API for each language binding
   ------------------------------------------------------------------------- */

export const sdkSnippets: SdkSnippet[] = [
  {
    id: 'python',
    file: 'inference.py',
    language: 'Python',
    install: 'pip install ai-edge-litert',
    lang: 'python',
    note: 'Python 侧默认编译到 CPU；传入 HardwareAccelerator.GPU 即切换到 GPU 后端。',
    code: `import numpy as np
from ai_edge_litert.compiled_model import (
    CompiledModel,
    HardwareAccelerator,
)

# 编译到 GPU；不传第二个参数则编译到 CPU
model = CompiledModel.from_file(
    "mobilenet_v4.tflite", HardwareAccelerator.GPU
)

inputs = model.create_input_buffers(0)
outputs = model.create_output_buffers(0)

pixels = np.zeros((1, 224, 224, 3), dtype=np.float32)
inputs[0].write(pixels)
model.run_by_index(0, inputs, outputs)

logits = outputs[0].read(1001, np.float32)
print("top-1", int(logits.argmax()))`
  },
  {
    id: 'cpp',
    file: 'runtime.cc',
    language: 'C++',
    install: '构建 litert::litert target',
    lang: 'cpp',
    note: 'C++ 侧可以用 RAII 句柄管理生命周期，LITERT_ASSIGN_OR_RETURN 直接展开错误分支。',
    code: `#include "litert/cc/litert_compiled_model.h"
#include "litert/cc/litert_environment.h"
#include "litert/cc/litert_options.h"

LITERT_ASSIGN_OR_RETURN(auto env, litert::Environment::Create({}));

litert::Options options;
LITERT_ABORT_IF_ERROR(options.SetHardwareAccelerators(
    litert::HwAccelerators::kNpu | litert::HwAccelerators::kGpu |
    litert::HwAccelerators::kCpu));

LITERT_ASSIGN_OR_RETURN(
    auto model,
    litert::CompiledModel::Create(env, "mobilenet_v4.tflite", options));

LITERT_ASSIGN_OR_RETURN(auto inputs, model.CreateInputBuffers(0));
LITERT_ASSIGN_OR_RETURN(auto outputs, model.CreateOutputBuffers(0));

LITERT_ABORT_IF_ERROR(inputs[0].Write(pixels));
LITERT_ABORT_IF_ERROR(model.Run(0, inputs, outputs));
LITERT_ABORT_IF_ERROR(outputs[0].Read(logits));`
  },
  {
    id: 'kotlin',
    file: 'Classifier.kt',
    language: 'Android · Kotlin',
    install: 'com.google.ai.edge.litert:litert',
    lang: 'kotlin',
    note: 'Android 侧 minSdk 24 起即可使用 CompiledModel，GPU 加速需要额外引入 litert-gpu。',
    code: `import com.google.ai.edge.litert.Accelerator
import com.google.ai.edge.litert.CompiledModel

val model = CompiledModel.create(
    context.filesDir.resolve("mobilenet_v4.tflite").path,
    CompiledModel.Options(Accelerator.NPU),
)

val inputs = model.createInputBuffers()
val outputs = model.createOutputBuffers()

inputs[0].writeFloat(pixels)
model.run(inputs, outputs)

val scores = outputs[0].readFloat()
val top1 = scores.indexOfFirst { it == scores.max() }`
  },
  {
    id: 'swift',
    file: 'Inference.swift',
    language: 'iOS · Swift',
    install: 'LiteRT-Swift · Swift Package',
    lang: 'swift',
    note: '高速路径走 Metal 加速器；Apple Core AI 后端是当前新增的选项，ANE 支持仍在推进。',
    code: `import LiteRT

let environment = try Environment()
let options = try Options()
try options.setHardwareAccelerators([.npu, .gpu, .cpu])

let model = try CompiledModel(
    filePath: Bundle.main.path(forResource: "mobilenet_v4", ofType: "tflite")!,
    environment: environment,
    options: options
)

let inputs = try model.createInputBuffers()
let outputs = try model.createOutputBuffers()

try inputs[0].write(pixels)
try model.run(inputs: inputs, outputs: outputs)
let scores: [Float] = try outputs[0].read()`
  },
  {
    id: 'js',
    file: 'browser.js',
    language: 'Web · JavaScript',
    install: 'npm install @litertjs/core',
    lang: 'js',
    note: 'WASM 文件需要自行托管，加载完成后整个推理过程不再产生外部请求。',
    code: `import { loadLiteRt, loadAndCompile, Tensor } from "@litertjs/core";

await loadLiteRt("/wasm/");

const model = await loadAndCompile("/models/mobilenet_v4.tflite", {
  accelerator: "webgpu", // 不支持 WebGPU 时回退 "wasm"
});

const input = new Tensor(pixels, [1, 224, 224, 3]);
const [output] = await model.run(input);
const logits = await output.data();

input.delete();
output.delete();`
  }
];

/* ---------------------------------------------------------------------------
   Hardware + release matrix
   ------------------------------------------------------------------------- */

export const hardwareMatrix: HardwareRow[] = [
  {
    vendor: 'Qualcomm',
    backend: 'QNN · Hexagon NPU',
    platforms: 'Android / Windows on ARM',
    precision: 'INT8 / INT4',
    status: '稳定支持',
    statusKind: 'ok',
    scope: 'mobile'
  },
  {
    vendor: 'MediaTek',
    backend: 'Neuron · APU',
    platforms: 'Android',
    precision: 'INT8 / INT4',
    status: '稳定支持',
    statusKind: 'ok',
    scope: 'mobile'
  },
  {
    vendor: 'Google Tensor',
    backend: 'Tensor NPU 后端',
    platforms: 'Android',
    precision: 'INT8',
    status: '稳定支持',
    statusKind: 'ok',
    scope: 'mobile'
  },
  {
    vendor: 'Samsung S.LSI',
    backend: 'ENN',
    platforms: 'Android',
    precision: 'INT8 / FP16',
    status: '稳定支持',
    statusKind: 'ok',
    scope: 'mobile'
  },
  {
    vendor: 'Broadcom',
    backend: '厂商 NPU 后端',
    platforms: 'Android / Linux',
    precision: 'INT8',
    status: '稳定支持',
    statusKind: 'ok',
    scope: 'desktop'
  },
  {
    vendor: 'Intel',
    backend: 'OpenVINO NPU',
    platforms: 'Linux / Windows',
    precision: 'INT8 / FP16',
    status: '稳定支持',
    statusKind: 'ok',
    scope: 'desktop'
  },
  {
    vendor: 'NVIDIA',
    backend: '厂商 GPU 后端',
    platforms: 'Linux / Windows',
    precision: 'FP16 / INT8',
    status: '稳定支持',
    statusKind: 'ok',
    scope: 'desktop'
  },
  {
    vendor: 'Arm',
    backend: 'Vulkan ML',
    platforms: 'Android / Linux GPU',
    precision: 'FP16',
    status: '稳定支持',
    statusKind: 'ok',
    scope: 'mobile'
  },
  {
    vendor: 'Apple',
    backend: 'Core AI · Metal',
    platforms: 'iOS / macOS',
    precision: 'FP16',
    status: 'Metal 已支持，ANE 规划中',
    statusKind: 'dev',
    scope: 'desktop'
  },
  {
    vendor: 'ARM / x86 / RISC-V',
    backend: 'XNNPack CPU',
    platforms: '全平台',
    precision: 'FP32 / FP16 / INT8',
    status: '稳定支持',
    statusKind: 'ok',
    scope: 'desktop'
  },
  {
    vendor: '浏览器',
    backend: 'WebGPU / WASM',
    platforms: 'Chrome / Edge / Safari / Firefox',
    precision: 'FP16 / INT8',
    status: '稳定支持',
    statusKind: 'ok',
    scope: 'web'
  },
  {
    vendor: '浏览器',
    backend: 'WebNN',
    platforms: 'Chromium 系',
    precision: 'INT8',
    status: '规划中',
    statusKind: 'preview',
    scope: 'web'
  }
];

export const releaseMatrix: ReleaseRow[] = [
  {
    channel: 'Nightly Wheels',
    targets: 'Linux x86_64 / macOS arm64 / Windows x86_64',
    artifact: 'PyPI 每夜构建包',
    cadence: '每日',
    status: '通过'
  },
  {
    channel: 'Continuous CI',
    targets: 'Linux x86_64 / macOS arm64 / Windows x86_64',
    artifact: 'C++ 二进制与测试',
    cadence: '每次提交',
    status: '通过'
  },
  {
    channel: 'Android CMake',
    targets: 'Android 交叉编译（x86_64 校验）',
    artifact: 'CMake 产物 / AAR',
    cadence: '随版本',
    status: '通过'
  },
  {
    channel: 'Android 稳定版',
    targets: 'Android 7.0 起（minSdk 24）',
    artifact: 'com.google.ai.edge.litert:litert',
    cadence: '2.5.0 · 2026-12-16',
    status: '最新'
  },
  {
    channel: '稳定版节奏',
    targets: '全平台运行时与工具链',
    artifact: '运行时 / LM / CLI',
    cadence: '6–8 周',
    status: '进行中'
  }
];

/* ---------------------------------------------------------------------------
   Benchmarks — LiteRT-LM, Gemma 4 E2B (2.58 GB)
   ------------------------------------------------------------------------- */

export const benchGroups: { id: string; label: string; rows: BenchEntry[] }[] = [
  {
    id: 'phone',
    label: '手机',
    rows: [
      {
        device: 'Samsung S26 Ultra',
        os: 'Android',
        backend: 'GPU',
        prefill: 3808,
        decode: 52,
        ttft: '0.30 s',
        memory: '676 MB'
      },
      {
        device: 'Samsung S26 Ultra',
        os: 'Android',
        backend: 'CPU',
        prefill: 557,
        decode: 47,
        ttft: '1.80 s',
        memory: '1733 MB'
      },
      {
        device: 'iPhone 17 Pro',
        os: 'iOS',
        backend: 'GPU',
        prefill: 2878,
        decode: 56,
        ttft: '0.30 s',
        memory: '1450 MB'
      },
      {
        device: 'iPhone 17 Pro',
        os: 'iOS',
        backend: 'CPU',
        prefill: 532,
        decode: 25,
        ttft: '1.90 s',
        memory: '607 MB'
      }
    ]
  },
  {
    id: 'desktop',
    label: '笔记本与桌面',
    rows: [
      {
        device: 'RTX 4090 · Arm 2.3 GHz',
        os: 'Linux',
        backend: 'GPU',
        prefill: 11234,
        decode: 143,
        ttft: '0.10 s',
        memory: '913 MB'
      },
      {
        device: 'MacBook Pro M4',
        os: 'macOS',
        backend: 'GPU',
        prefill: 7835,
        decode: 160,
        ttft: '0.10 s',
        memory: '1623 MB'
      },
      {
        device: 'Intel Lunar Lake',
        os: 'Windows',
        backend: 'GPU',
        prefill: 3751,
        decode: 48,
        ttft: '0.30 s',
        memory: '3540 MB'
      },
      {
        device: 'MacBook Pro M4',
        os: 'macOS',
        backend: 'CPU',
        prefill: 901,
        decode: 42,
        ttft: '1.10 s',
        memory: '736 MB'
      },
      {
        device: 'Intel Lunar Lake',
        os: 'Windows',
        backend: 'CPU',
        prefill: 435,
        decode: 30,
        ttft: '2.40 s',
        memory: '3505 MB'
      },
      {
        device: 'RTX 4090 · Arm 2.3 GHz',
        os: 'Linux',
        backend: 'CPU',
        prefill: 260,
        decode: 35,
        ttft: '4.00 s',
        memory: '1628 MB'
      }
    ]
  },
  {
    id: 'edge',
    label: '边缘设备',
    rows: [
      {
        device: 'Raspberry Pi 5 · 16 GB',
        os: 'Linux',
        backend: 'CPU',
        prefill: 133,
        decode: 8,
        ttft: '7.80 s',
        memory: '1546 MB'
      }
    ]
  }
];

/* ---------------------------------------------------------------------------
   Developer paths
   ------------------------------------------------------------------------- */

export const paths: PathItem[] = [
  {
    title: '从 TensorFlow Lite 迁移',
    desc: '把 Interpreter 调用换成 CompiledModel，模型文件与预处理管线都可以原样保留。',
    tag: '迁移指南',
    link: '阅读迁移指南',
    url: 'https://ai.google.dev/edge/litert/migration',
    icon: 'migrate'
  },
  {
    title: '运行预训练模型',
    desc: '图像分割示例覆盖 CPU、GPU、NPU 三条路径，附 Kotlin 与 C++ 完整工程。',
    tag: '示例工程',
    link: '浏览示例代码',
    url: 'https://github.com/google-ai-edge/litert-samples',
    icon: 'sample'
  },
  {
    title: '转换 PyTorch 模型',
    desc: 'LiteRT Torch 支持经典视觉模型与生成式模型的导出，含调试与误差定位工具。',
    tag: '转换器',
    link: '查看转换器',
    url: 'https://github.com/google-ai-edge/litert-torch',
    icon: 'convert'
  },
  {
    title: '部署端侧大模型',
    desc: 'LiteRT-LM 覆盖 Gemma 4、Qwen3.5、Phi-4 与 Whisper，支持多模态与工具调用。',
    tag: 'GenAI 运行时',
    link: '查看 LiteRT-LM',
    url: 'https://github.com/google-ai-edge/LiteRT-LM',
    icon: 'llm'
  },
  {
    title: '把工作流交给 Agent',
    desc: 'SKILL.md 剧本覆盖转换、量化、验证、基准与迁移，可以直接接入编码 Agent。',
    tag: 'Agent Skills',
    link: '获取技能脚本',
    url: 'https://github.com/google-ai-edge/litert-samples/tree/main/skills',
    icon: 'agent'
  },
  {
    title: '构建自有 NPU 后端',
    desc: '在 LiteRT 之外发布独立的 NPU 调度与编译插件，接入自研芯片或私有驱动。',
    tag: '后端指南',
    link: '阅读后端指南',
    url: 'https://github.com/google-ai-edge/LiteRT/blob/main/litert/BUILD_YOUR_OWN_BACKEND.md',
    icon: 'backend'
  }
];

/* ---------------------------------------------------------------------------
   CLI transcript
   ------------------------------------------------------------------------- */

export const cliCommands: CliCommand[] = [
  {
    id: 'help',
    label: 'litert --help',
    cmd: 'litert --help',
    output: `Usage: litert [OPTIONS] COMMAND [ARGS]...

  LiteRT command-line toolkit for on-device models.

Commands:
  download   Download models from the Hugging Face Hub.
  convert    Convert PyTorch / HF checkpoints to .tflite or .litertlm.
  quantize   Quantize a LiteRT model with a recipe.
  compile    AOT compile a model for NPU targets.
  run        Run a model on desktop, Android, or cloud devices.
  benchmark  Profile latency, throughput and peak memory.
  visualize  Open a model in Model Explorer.
  import     Import a local model into the local cache.
  list       List managed models.
  delete     Delete a managed model.
  clean      Remove all local caches.
  lm         Run or benchmark LLMs through LiteRT-LM.`
  },
  {
    id: 'convert',
    label: 'litert convert',
    cmd: 'litert convert Qwen/Qwen3-0.6B --output out/qwen3',
    output: `[litert convert] resolved export plan
  task        text_generation
  target      cpu_gpu
  quantize    dynamic_wi8_afp32
  prefill     256
  cache       4096

fetching checkpoint .................... done
building graph ....................... done
quantizing weights (INT8) ............ done
writing bundle ....................... done

out/qwen3/qwen3.litertlm              586 MB
status  OK  (5 min 12 s)`
  },
  {
    id: 'quantize',
    label: 'litert quantize',
    cmd: 'litert quantize model.tflite --recipe static_wi8_ai8 --calibration-data calib_data.py --output model_w8a8.tflite',
    output: `[litert quantize] recipe: static_wi8_ai8
  weights      INT8 per-channel
  activations  INT8 asymmetric
  calibration  calib_data.py (128 samples)

analyzing tensors ................... 100%
inserting Q/DQ pairs ................ 100%
verifying graph ..................... ok

model.tflite           41.2 MB
model_w8a8.tflite      11.6 MB   (-71.8%)
status  OK`
  },
  {
    id: 'compile',
    label: 'litert compile',
    cmd: 'litert compile model_w8a8.tflite --target sm8750',
    output: `[litert compile] target: sm8750 (Qualcomm SM8750)
  toolchain  Clang 18.1.8
  backend    QNN 2.x AOT

partitioning graph .................. 12 partitions
compiling partitions ................ done
fixing up metadata .................. done

model_Qualcomm_SM8750.tflite          12.4 MB
status  OK  (no JIT warm-up needed at runtime)`
  },
  {
    id: 'run',
    label: 'litert run --npu',
    cmd: 'litert run model_Qualcomm_SM8750.tflite --android --npu --cpu',
    output: `[litert run] device: SM8750 reference board
  accelerator order: NPU, CPU

loading model ....................... ok
creating input buffers .............. 1 x [1,224,224,3] f32
dispatch ........................... NPU (12/12 partitions)

output[0]  float32 [1,1001]
latency    2.21 ms (first call, no warm-up)
status  OK`
  },
  {
    id: 'benchmark',
    label: 'litert benchmark',
    cmd: 'litert benchmark model_Qualcomm_SM8750.tflite --android --npu --iterations 100',
    output: `[litert benchmark] device: SM8750 reference board
--------------------------------------------------
  warmup runs        10
  measured runs     100
  latency min      2.14 ms
  latency avg      2.21 ms  (452 FPS)
  latency max      2.46 ms
  peak memory      28.6 MB
  delegation       100% NPU
--------------------------------------------------
status  PASSED`
  },
  {
    id: 'lm',
    label: 'litert lm run',
    cmd: 'litert lm run --from-huggingface-repo=litert-community/gemma-4-E2B-it-litert-lm gemma-4-E2B-it.litertlm --backend=gpu',
    output: `[LiteRT-LM 0.21.0] loading gemma-4-E2B-it.litertlm (2.58 GB)
backend   gpu          kv-cache  int8
prefill   3808 tk/s   decode   52 tk/s
ttft      0.30 s      peak mem 676 MB

> 端侧推理把权重常驻在设备内存里，
  省掉了网络往返和服务器侧的排队。`
  },
  {
    id: 'visualize',
    label: 'litert visualize',
    cmd: 'litert visualize model.tflite',
    output: `[litert visualize] starting Model Explorer
  graph      1 subgraph / 184 nodes
  tensors    318
  server     http://localhost:8080

tip: litert visualize --stop-all 可关闭后台服务`
  }
];
