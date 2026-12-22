import { useLanguage } from '../i18n/useLanguage';
import type { ShapeName } from './shapes';

interface AsciiSlotProps {
  shape: ShapeName;
  className?: string;
}

/** Reserva o espaço de um objeto. Quem desenha é a AsciiScene. */
export function AsciiSlot({ shape, className = 'min-h-75 md:min-h-90' }: AsciiSlotProps) {
  const { t } = useLanguage();
  return (
    <div
      data-shape={shape}
      role="img"
      aria-label={t.shapes[shape]}
      className={`self-stretch ${className}`}
    />
  );
}
