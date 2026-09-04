interface SectionProps {
  children: React.ReactNode
  className?: string
  id?: string
  background?: 'default' | 'muted' | 'primary' | 'secondary'
}

export function Section({
  children,
  className = '',
  id,
  background = 'default',
}: SectionProps) {
  const backgroundStyles = {
    default: '',
    muted: 'bg-muted/30',
    primary: 'bg-primary text-primary-foreground',
    secondary: 'bg-secondary text-secondary-foreground',
  }

  return (
    <section
      id={id}
      className={`py-16 md:py-24 ${backgroundStyles[background]} ${className}`}
    >
      {children}
    </section>
  )
}

export default Section
