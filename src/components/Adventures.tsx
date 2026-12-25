import React from 'react';
import {
  ArrowUpRight,
  Box,
  Cpu,
  GitBranch,
  MessageSquare,
  Play,
  Terminal
} from 'lucide-react';
import { paths } from '../data/portal';
import { SectionHead } from './ui/SectionHead';
import { Reveal } from './ui/Reveal';

const icon = (name: string) => {
  switch (name) {
    case 'migrate':
      return <GitBranch size={15} />;
    case 'sample':
      return <Play size={15} />;
    case 'convert':
      return <Box size={15} />;
    case 'llm':
      return <MessageSquare size={15} />;
    case 'agent':
      return <Terminal size={15} />;
    default:
      return <Cpu size={15} />;
  }
};

export const Adventures: React.FC = () => (
  <section id="paths" className="sec" aria-labelledby="paths-title">
    <div className="container">
      <Reveal>
        <SectionHead
          index="09"
          eyebrow="起步路径"
          title={
            <span id="paths-title">
              按你手上的模型和目标设备，
              <span className="alt">选一条最短的路</span>
            </span>
          }
          lead="每条路径都对应官方文档或示例工程，从这里可以直接跳到具体操作。"
        />
      </Reveal>

      <Reveal delay={60}>
        <div className="paths">
          {paths.map((path) => (
            <article key={path.title} className="path">
              <div className="path__top">
                <span className="path__icon">{icon(path.icon)}</span>
                <span className="path__tag">{path.tag}</span>
              </div>
              <h3 className="path__title">{path.title}</h3>
              <p className="path__text">{path.desc}</p>
              <a
                href={path.url}
                target="_blank"
                rel="noopener noreferrer"
                className="path__link"
              >
                {path.link}
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      </Reveal>
    </div>
  </section>
);
