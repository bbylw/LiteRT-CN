export type Theme = 'dark' | 'light';

export type CodeLang = 'shell' | 'python' | 'cpp' | 'kotlin' | 'swift' | 'js' | 'text';

export interface Metric {
  label: string;
  value: string;
  unit?: string;
  tone?: 'accent' | 'cool';
}

export interface Scenario {
  id: string;
  tab: string;
  model: string;
  device: string;
  metrics: Metric[];
  log: string;
}

export interface PipelineStep {
  id: string;
  index: string;
  title: string;
  sub: string;
  detail: string;
  chips: string[];
  note: string;
  filename: string;
  code: string;
}

export interface Recipe {
  id: string;
  name: string;
  recipe: string;
  size: string;
  sizePct: number;
  latency: string;
  latencyPct: number;
  quality: string;
  qualityPct: number;
  calibration: string;
  levels: number;
  detail: string;
  command: string;
}

export interface SdkSnippet {
  id: string;
  file: string;
  language: string;
  install: string;
  lang: CodeLang;
  code: string;
  note: string;
}

export interface HardwareRow {
  vendor: string;
  backend: string;
  platforms: string;
  precision: string;
  status: string;
  statusKind: 'ok' | 'dev' | 'preview';
  scope: 'mobile' | 'desktop' | 'web';
}

export interface ReleaseRow {
  channel: string;
  targets: string;
  artifact: string;
  cadence: string;
  status: string;
}

export interface PathItem {
  title: string;
  desc: string;
  tag: string;
  link: string;
  url: string;
  icon: 'migrate' | 'sample' | 'convert' | 'llm' | 'agent' | 'backend';
}

export interface CliCommand {
  id: string;
  label: string;
  cmd: string;
  output: string;
}

export interface BenchEntry {
  device: string;
  os: string;
  backend: 'NPU' | 'GPU' | 'CPU';
  prefill: number;
  decode: number;
  ttft: string;
  memory: string;
}
