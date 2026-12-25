import React, { useEffect, useMemo, useState } from 'react';
import { Gauge, Info, Play, RotateCcw } from 'lucide-react';
import { benchGroups } from '../data/portal';
import { BenchEntry } from '../types';
import { SectionHead } from './ui/SectionHead';
import { Reveal } from './ui/Reveal';
import { useTablist } from '../lib/useTablist';

interface Group {
  device: string;
  os: string;
  rows: BenchEntry[];
}

const groupRows = (rows: BenchEntry[]): Group[] => {
  const map = new Map<string, Group>();
  for (const row of rows) {
    const key = `${row.device}__${row.os}`;
    const existing = map.get(key);
    if (existing) existing.rows.push(row);
    else map.set(key, { device: row.device, os: row.os, rows: [row] });
  }
  return Array.from(map.values());
};

const tone = (backend: BenchEntry['backend']) =>
  backend === 'NPU' ? 'npu' : backend === 'GPU' ? 'gpu' : 'cpu';

export const Benchmarks: React.FC = () => {
  const [activeId, setActiveId] = useState(benchGroups[0].id);
  const [animated, setAnimated] = useState(false);
  const [race, setRace] = useState(0);
  const { ref, onKeyDown } = useTablist<string>(setActiveId);

  const group = benchGroups.find((item) => item.id === activeId) ?? benchGroups[0];
  const groups = useMemo(() => groupRows(group.rows), [group]);
  const max = useMemo(
    () => Math.max(...group.rows.map((row) => row.prefill), 1),
    [group]
  );

  useEffect(() => {
    setAnimated(false);
    const timer = window.setTimeout(() => setAnimated(true), 80);
    return () => window.clearTimeout(timer);
  }, [activeId, race]);

  return (
    <section id="benchmarks" className="sec" aria-labelledby="bench-title">
      <div className="container">
        <Reveal>
          <SectionHead
            index="04"
            eyebrow="实测基准"
            title={
              <span id="bench-title">
                同一份权重，
                <span className="alt">换个后端就差一个数量级</span>
              </span>
            }
            lead="Gemma 4 E2B（2.58 GB）在手机、笔记本与边缘设备上的 prefill 与 decode 吞吐，数据取自 LiteRT-LM 公开基准。"
          />
        </Reveal>

        <Reveal delay={60}>
          <div className="panel panel--ticks bench">
            <div className="bench__head">
              <div
                className="bench__tabs"
                role="tablist"
                aria-label="基准设备分组"
                ref={ref}
                onKeyDown={onKeyDown}
              >
                {benchGroups.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    data-id={item.id}
                    aria-selected={item.id === activeId}
                    className="tab"
                    data-active={item.id === activeId}
                    onClick={() => setActiveId(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setRace((value) => value + 1)}
                style={{ height: 34, fontSize: '0.78rem' }}
              >
                {animated ? <Play size={13} fill="currentColor" /> : <RotateCcw size={13} />}
                重跑对比
              </button>
            </div>

            <div className="bench__legend">
              {(['NPU', 'GPU', 'CPU'] as const)
                .filter((backend) => group.rows.some((row) => row.backend === backend))
                .map((backend) => (
                  <span key={backend} className="legend__item">
                    <span className="legend__swatch" data-tone={tone(backend)} /> {backend}
                  </span>
                ))}
              <span style={{ marginLeft: 'auto' }}>
                条形长度 = prefill 吞吐（tk/s），组内归一
              </span>
            </div>

            <div className="bench__body">
              {groups.map((item) => (
                <div key={`${item.device}-${item.os}`} className="bgroup">
                  <div className="bgroup__head">
                    <span className="bgroup__dev">{item.device}</span>
                    <span className="bgroup__os">{item.os}</span>
                  </div>
                  {item.rows.map((row) => (
                    <div
                      key={`${row.device}-${row.backend}`}
                      className="brow"
                      data-tone={tone(row.backend)}
                      title={`${row.device} ${row.backend} · 峰值内存 ${row.memory}`}
                    >
                      <span className="brow__k">{row.backend}</span>
                      <div
                        className="brow__track"
                        role="progressbar"
                        aria-label={`${row.device} ${row.backend} prefill`}
                        aria-valuenow={row.prefill}
                        aria-valuemin={0}
                        aria-valuemax={max}
                      >
                        <span
                          className="brow__fill"
                          style={{ width: animated ? `${(row.prefill / max) * 100}%` : '0%' }}
                        />
                      </div>
                      <span className="brow__v">
                        {row.prefill.toLocaleString('en-US')}
                        <small>tk/s</small>
                      </span>
                      <span className="brow__sub">
                        decode {row.decode} · TTFT {row.ttft}
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <div className="bench__foot">
              <Info size={13} />
              <span>
                prefill 为长上下文预填充吞吐，decode 为逐 token 生成速率，TTFT 为
                首个 token 的等待时间。Raspberry Pi 5 仅提供 CPU 后端，因此没有 GPU 行。
              </span>
            </div>
          </div>
        </Reveal>

        <Reveal delay={90}>
          <div
            className="spec-strip"
            style={{ marginTop: 28 }}
            aria-label="基准关键结论"
          >
            <div className="spec">
              <span className="spec__k">
                <Gauge size={11} />
                手机 GPU 提升
              </span>
              <span className="spec__v">
                6.8x
                <small>prefill 对比 CPU</small>
              </span>
            </div>
            <div className="spec">
              <span className="spec__k">桌面 GPU 提升</span>
              <span className="spec__v">
                43x
                <small>RTX 4090 prefill</small>
              </span>
            </div>
            <div className="spec">
              <span className="spec__k">TTFT 最短</span>
              <span className="spec__v">
                0.10 s
                <small>桌面 GPU</small>
              </span>
            </div>
            <div className="spec">
              <span className="spec__k">Edge 端可用</span>
              <span className="spec__v">
                8 tk/s
                <small>Raspberry Pi 5 CPU</small>
              </span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
