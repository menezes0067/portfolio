import type { ComponentProps } from 'react';

interface Variant {
  primary?: boolean;
}

const BASE =
  'inline-flex min-h-11.5 items-center whitespace-pre border px-5 font-semibold';
const OUTLINE = 'border-soft hover:bg-ink hover:text-paper';
const PRIMARY = 'border-ink bg-ink text-paper hover:bg-paper hover:text-ink';

const styles = (primary?: boolean) => `${BASE} ${primary ? PRIMARY : OUTLINE}`;

export function Button({ primary, ...props }: Variant & Omit<ComponentProps<'button'>, 'className'>) {
  return <button type="button" {...props} className={styles(primary)} />;
}

export function ButtonLink({ primary, children, ...props }: Variant & Omit<ComponentProps<'a'>, 'className'>) {
  const external = props.href?.startsWith('http') && { target: '_blank', rel: 'noopener' };
  return (
    <a {...external} {...props} className={styles(primary)}>
      {children}
    </a>
  );
}
