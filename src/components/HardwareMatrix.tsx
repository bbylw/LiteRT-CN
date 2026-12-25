import React, { useMemo, useState } from 'react';
import { Cpu } from 'lucide-react';
import { hardwareMatrix, releaseMatrix } from '../data/portal';
import { SectionHead } from './ui/SectionHead';
import { Reveal } from './ui/Reveal';
import { useTablist } from '../lib/useTablist';

type Scope = 'all' | 'mobile' | 'desktop' | 'web';

const scopes: { id: Scope; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'mobile', label: '移动' },
  { id: 'desktop', label: '桌面' },
  { id: 'web', label: 'Web' }
];

export const HardwareMatrix: React.FC = () => {
  const [scope, setScope] = useState<Scope>('all');
  const { ref, onKeyDown } = useTablist<string>((id) => setScope(id as Scope));

  const rows = useMemo(
    () => (scope === 'all' ? hardwareMatrix : hardwareMatrix.filter((row) => row.scope === scope)),
    [scope]
  );

  return (
    <section id="hardware" className="sec" aria-labelledby="hw-title">
      <div className="container">
        <Reveal>
          <SectionHead
            index="08"
            eyebrow="硬件与发布"
            title={
              <span id="hw-title">
                一张接口，
                <span className="alt">接通九家厂商的加速器</span>
              </span>
            }
            lead="驱动差异收敛在厂商后端里；发布侧同时维护 nightly 构建、持续集成与 Android 稳定版。"
          />
        </Reveal>

        <Reveal delay={60}>
          <div className="matrix">
            <div className="matrix__head">
              <span className="matrix__title">
                <Cpu size={14} />
                加速器支持矩阵
                <span>{rows.length} 项</span>
              </span>
              <div className="bench__tabs" role="tablist" aria-label="平台筛选" ref={ref} onKeyDown={onKeyDown}>
                {scopes.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    data-id={item.id}
                    aria-selected={scope === item.id}
                    className="tab"
                    data-active={scope === item.id}
                    onClick={() => setScope(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="matrix__scroll" tabIndex={0} role="region" aria-label="加速器支持矩阵表格">
              <table className="mtable">
                <thead>
                  <tr>
                    <th scope="col">厂商 / 设备</th>
                    <th scope="col">后端</th>
                    <th scope="col">平台</th>
                    <th scope="col">推荐精度</th>
                    <th scope="col">状态</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={`${row.vendor}-${row.backend}`}>
                      <td>{row.vendor}</td>
                      <td>
                        <code>{row.backend}</code>
                      </td>
                      <td>{row.platforms}</td>
                      <td>
                        <code>{row.precision}</code>
                      </td>
                      <td>
                        <span className="state" data-kind={row.statusKind}>
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="matrix">
            <div className="matrix__head">
              <span className="matrix__title">
                发布通道
                <span>nightly + 6–8 周稳定版</span>
              </span>
            </div>
            <div className="matrix__scroll" tabIndex={0} role="region" aria-label="发布通道表格">
              <table className="mtable">
                <thead>
                  <tr>
                    <th scope="col">通道</th>
                    <th scope="col">目标平台</th>
                    <th scope="col">产物</th>
                    <th scope="col">节奏</th>
                    <th scope="col">状态</th>
                  </tr>
                </thead>
                <tbody>
                  {releaseMatrix.map((row) => (
                    <tr key={row.channel}>
                      <td>{row.channel}</td>
                      <td>{row.targets}</td>
                      <td>
                        <code>{row.artifact}</code>
                      </td>
                      <td>{row.cadence}</td>
                      <td>
                        <span className="state" data-kind="ok">
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
