import React, { useEffect, useState } from 'react';
import { Menu, Moon, Sun, Terminal, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';

const primaryLinks = [
  { id: 'capabilities', label: '原理' },
  { id: 'pipeline', label: '流水线' },
  { id: 'quantize', label: '量化' },
  { id: 'benchmarks', label: '基准' },
  { id: 'convert', label: '转换' },
  { id: 'sdk', label: 'SDK' }
];

const allLinks = [
  ...primaryLinks,
  { id: 'hardware', label: '硬件' },
  { id: 'stack', label: '架构' },
  { id: 'paths', label: '路径' },
  { id: 'cli', label: 'CLI' }
];

const Mark: React.FC = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 2.6 3 7.4l9 4.8 9-4.8-9-4.8Z" />
    <path d="m3 12.4 9 4.8 9-4.8" />
    <path d="m3 17.2 9 4.8 9-4.8" />
  </svg>
);

const GithubMark: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 1.8a10.2 10.2 0 0 0-3.23 19.9c.51.1.7-.22.7-.48v-1.7c-2.85.62-3.45-1.37-3.45-1.37-.47-1.19-1.14-1.5-1.14-1.5-.93-.64.07-.63.07-.63 1.03.07 1.57 1.06 1.57 1.06.92 1.57 2.4 1.12 2.98.85.09-.66.36-1.12.65-1.38-2.28-.26-4.67-1.14-4.67-5.06 0-1.12.4-2.03 1.05-2.75-.11-.26-.46-1.3.1-2.7 0 0 .86-.28 2.8 1.05a9.7 9.7 0 0 1 5.1 0c1.94-1.33 2.8-1.05 2.8-1.05.56 1.4.21 2.44.1 2.7a3.96 3.96 0 0 1 1.05 2.75c0 3.93-2.4 4.79-4.68 5.05.37.32.7.95.7 1.91v2.83c0 .27.18.59.7.49A10.2 10.2 0 0 0 12 1.8Z" />
  </svg>
);

export const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const [active, setActive] = useState('');
  const [stuck, setStuck] = useState(false);
  const [progress, setProgress] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('section[id]'));

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: '-42% 0px -50% 0px', threshold: [0, 0.2, 0.6] }
    );

    sections.forEach((section) => observer.observe(section));

    const onScroll = () => {
      setStuck(window.scrollY > 8);
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(height > 0 ? Math.min(100, (window.scrollY / height) * 100) : 0);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const handleToggleTheme = () => {
    toggleTheme();
    showToast(theme === 'dark' ? '已切换到浅色模式' : '已切换到深色模式');
  };

  return (
    <>
      <a className="skip-link" href="#main">
        跳到正文
      </a>
      <header className="nav" data-stuck={stuck}>
        <div className="container nav__inner">
          <a href="#top" className="nav__brand" aria-label="LiteRT 开发者门户，返回顶部">
            <span className="brand-mark">
              <Mark />
            </span>
            <span className="brand-name">LiteRT</span>
            <span className="brand-ver">v2.5.0</span>
          </a>

          <nav className="nav__links" aria-label="主导航">
            {primaryLinks.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                className="nav__link"
                data-active={active === link.id}
                aria-current={active === link.id ? 'true' : undefined}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="nav__right">
            <button
              type="button"
              className="icon-btn"
              onClick={handleToggleTheme}
              aria-label={theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'}
              title={theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <a
              href="https://github.com/google-ai-edge/LiteRT"
              target="_blank"
              rel="noopener noreferrer"
              className="nav__gh"
              aria-label="在 GitHub 上查看 LiteRT"
            >
              <GithubMark />
              <span>GitHub</span>
            </a>

            <a href="#cli" className="btn btn--primary nav__cta" aria-label="上手试用命令行终端">
              <Terminal size={15} />
              <span>上手试用</span>
            </a>

            <button
              type="button"
              className="icon-btn nav__menu-btn"
              onClick={() => setDrawerOpen((open) => !open)}
              aria-expanded={drawerOpen}
              aria-controls="nav-drawer"
              aria-label={drawerOpen ? '关闭菜单' : '打开菜单'}
            >
              {drawerOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
        <div className="nav__progress" style={{ '--p': `${progress}%` } as React.CSSProperties} />
      </header>

      <div className="drawer" id="nav-drawer" data-open={drawerOpen}>
        <nav aria-label="全部章节">
          <div className="drawer__list">
            {allLinks.map((link, index) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                className="drawer__link"
                onClick={() => setDrawerOpen(false)}
              >
                <span className="drawer__num">{String(index + 1).padStart(2, '0')}</span>
                {link.label}
              </a>
            ))}
          </div>
        </nav>
        <div className="drawer__foot">
          <button type="button" className="btn btn--ghost" onClick={handleToggleTheme}>
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            {theme === 'dark' ? '浅色模式' : '深色模式'}
          </button>
          <a
            href="https://github.com/google-ai-edge/LiteRT"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--quiet"
          >
            <GithubMark />
            GitHub
          </a>
        </div>
      </div>
    </>
  );
};
