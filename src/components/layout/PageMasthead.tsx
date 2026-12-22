import type { ReactNode } from 'react'
import { useT } from '../../lib/i18n'

/** Full-width blue band that opens a page and holds its h2 (the site title in the header is the h1). */
export default function PageMasthead({
  title,
  titleTestId,
  titleClass = 'type-page-title',
  contextRight,
  before,
  aside,
  children,
}: {
  title: ReactNode
  titleTestId?: string
  titleClass?: string
  contextRight?: ReactNode
  before?: ReactNode
  aside?: ReactNode
  children?: ReactNode
}) {
  const t = useT()
  return (
    <header className="on-dark border-b border-primary-900 bg-primary-500 py-6 text-white md:pb-11 md:pt-10">
      <div className="page-container">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6 border-b border-white/20 pb-2.5 type-eyebrow text-white/85 md:mb-5 md:pb-4">
          <p>{t('salnLong')}</p>
          {contextRight && <p>{contextRight}</p>}
        </div>
        <div className={aside ? 'grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:gap-10' : ''}>
          <div className="min-w-0">
            {before}
            <h2 data-testid={titleTestId} className={titleClass}>
              {title}
            </h2>
            {children}
          </div>
          {aside}
        </div>
      </div>
    </header>
  )
}
