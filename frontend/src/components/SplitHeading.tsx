import TextBlockAnimation from './text_block';

interface SplitHeadingProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'span';
  className?: string;
}

export function SplitHeading({ text, as = 'h2', className = '' }: SplitHeadingProps) {
  const Tag = as;
  return (
    <TextBlockAnimation blockColor="var(--accent-primary)" duration={0.45} stagger={0.08}>
      <Tag className={className}>{text}</Tag>
    </TextBlockAnimation>
  );
}
