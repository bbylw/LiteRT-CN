import React from 'react';
import { Box, Cpu, GitBranch, MessageSquare, Play, Terminal } from 'lucide-react';
import { paths } from '../data/portal';
import { SectionHead } from './ui/SectionHead';
import { Reveal } from './ui/Reveal';

const icon = (name: string) => {
  switch (name) {
    case 'migrate':
      return <GitBranch size={14} />;
    case 'sample':
      return <Play size={14} />;
    case 'convert':
      return <Box size={14} />;
    case 'llm':
      return <MessageSquare size={14} />;
    case 'agent':
      return <Terminal size={14} />;
    default:
      return <Cpu size={14} />;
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
        <div className="routes">
          {paths.map((path) => (
            <article key={path.title} className="route">
              <div className="route__id">
                <span className="route__icon">{icon(path.icon)}</span>
                <span className="route__tag">{path.tag}</span>
              </div>
              <div className="route__body">
                <h3 className="route__title">{path.title}</h3>
                <p className="route__text">{path.desc}</p>
              </div>
              <a
                href={path.url}
                target="_blank"
                rel="noopener noreferrer"
                className="route__link"
              >
                {path.link}
              </a>
            </article>
          ))}
        </div>
      </Reveal>
    </div>
  </section>
);
