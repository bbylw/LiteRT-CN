import React from 'react';

const groups = [
  {
    heading: '运行时与工具',
    links: [
      { text: 'LiteRT 运行时', url: 'https://github.com/google-ai-edge/LiteRT' },
      { text: 'LiteRT-LM', url: 'https://github.com/google-ai-edge/LiteRT-LM' },
      { text: 'LiteRT CLI', url: 'https://github.com/google-ai-edge/LiteRT-CLI' },
      { text: 'LiteRT Torch', url: 'https://github.com/google-ai-edge/litert-torch' },
      { text: 'AI-Edge Quantizer', url: 'https://github.com/google-ai-edge/ai-edge-quantizer' }
    ]
  },
  {
    heading: '文档',
    links: [
      { text: 'LiteRT 总览', url: 'https://ai.google.dev/edge/litert' },
      { text: '迁移指南', url: 'https://ai.google.dev/edge/litert/migration' },
      { text: 'NPU 加速', url: 'https://ai.google.dev/edge/litert/next/npu' },
      { text: 'Web 推理', url: 'https://ai.google.dev/edge/litert/web' },
      { text: 'Android 集成', url: 'https://ai.google.dev/edge/litert/android' }
    ]
  },
  {
    heading: '生态',
    links: [
      { text: '示例工程', url: 'https://github.com/google-ai-edge/litert-samples' },
      { text: 'Agent Skills', url: 'https://github.com/google-ai-edge/litert-samples/tree/main/skills' },
      { text: '模型库', url: 'https://huggingface.co/litert-community' },
      { text: 'AI Edge Gallery', url: 'https://github.com/google-ai-edge/gallery' },
      { text: '自建 NPU 后端', url: 'https://github.com/google-ai-edge/LiteRT/blob/main/litert/BUILD_YOUR_OWN_BACKEND.md' }
    ]
  },
  {
    heading: '社区',
    links: [
      { text: '贡献指南', url: 'https://github.com/google-ai-edge/LiteRT/blob/main/CONTRIBUTING.md' },
      { text: '安全策略', url: 'https://github.com/google-ai-edge/LiteRT/blob/main/SECURITY.md' },
      { text: 'Apache-2.0 许可', url: 'https://github.com/google-ai-edge/LiteRT/blob/main/LICENSE' },
      { text: '问题反馈', url: 'https://github.com/google-ai-edge/LiteRT/issues' }
    ]
  }
];

export const Footer: React.FC = () => (
  <footer className="footer">
    <div className="container">
      <div className="footer__grid">
        <div className="footer__brand">
          <div className="nav__brand">
            <span className="brand-mark">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 2.6 3 7.4l9 4.8 9-4.8-9-4.8Z" />
                <path d="m3 12.4 9 4.8 9-4.8" />
                <path d="m3 17.2 9 4.8 9-4.8" />
              </svg>
            </span>
            <span className="brand-name">LiteRT</span>
          </div>
          <p>
            Google AI Edge 旗下的端侧推理运行时。统一 CPU、GPU 与 NPU 的调度，
            让模型在设备本地完成推理，数据不必离开硬件。
          </p>
        </div>

        {groups.map((group) => (
          <div key={group.heading}>
            <div className="footer__heading">{group.heading}</div>
            <ul className="footer__list">
              {group.links.map((link) => (
                <li key={link.text}>
                  <a href={link.url} target="_blank" rel="noopener noreferrer">
                    {link.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="footer__bottom">
        <div>© 2026 Google AI Edge / LiteRT Community · Apache-2.0</div>
        <div>React 19 · TypeScript · Bun 构建，运行时零外部请求</div>
      </div>
    </div>
  </footer>
);
