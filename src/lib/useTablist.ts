import { useCallback, useRef } from 'react';

/**
 * Roving tabindex for tablist widgets: Left/Right/Home/End move selection.
 * Items are queried from the container so each tab stays focusable by click.
 */
export const useTablist = <T extends string>(
  onSelect: (id: T) => void
) => {
  const ref = useRef<HTMLDivElement | null>(null);

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
      if (!keys.includes(event.key)) return;

      const items = Array.from(
        ref.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]') ?? []
      );
      if (items.length === 0) return;

      const current = items.findIndex((item) => item === document.activeElement);
      if (current === -1) return;

      event.preventDefault();
      let next = current;
      if (event.key === 'ArrowLeft') next = (current - 1 + items.length) % items.length;
      if (event.key === 'ArrowRight') next = (current + 1) % items.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = items.length - 1;

      const target = items[next];
      target.focus();
      const id = target.dataset.id as T | undefined;
      if (id) onSelect(id);
    },
    [onSelect]
  );

  return { ref, onKeyDown };
};
