import { Link } from 'react-router'
import { formatPeso } from '../lib/money'
import { latestSaln } from '../lib/data'
import { nodeByCode } from '../lib/geo'
import { useT } from '../lib/i18n'
import type { TFn } from '../lib/i18n'
import type { Geo, Level, Official, SalnRecord } from '../lib/types'
import OfficialPortrait from './OfficialPortrait'
import UnverifiedBadge from './UnverifiedBadge'
import { Badge } from './ui/Badge'
import type { BadgeVariant } from './ui/Badge'
import { STATUS_VARIANT } from './SalnCards'

export const LEVEL_VARIANT: Record<Level, BadgeVariant> = {
  province: 'primary',
  district: 'accent',
  city: 'danger',
  municipality: 'danger',
  barangay: 'gray',
}

function location(geo: Geo, o: Official, t: TFn): string {
  if (o.level === 'province' || o.level === 'district') return t('provinceWide')
  const n = nodeByCode(geo, o.geoCode)
  if (!n) return ''
  if (n.type === 'barangay') {
    const parent = n.parent ? nodeByCode(geo, n.parent) : undefined
    return parent ? `${n.name}, ${parent.name}` : n.name
  }
  return n.name
}

/** Declared totals of the latest SALN, or the "no data" line. */
function Record({ saln, dark = false }: { saln: SalnRecord[] | undefined; dark?: boolean }) {
  const t = useT()
  const latest = latestSaln(saln)
  const muted = dark ? 'text-white/80' : 'text-gray-700'
  if (!latest) {
    return (
      <>
        <p className={`type-eyebrow ${muted}`}>{t('declaredNetWorth')}</p>
        <p className="mt-0.5 type-label">{t('noSaln')}</p>
      </>
    )
  }
  return (
    <>
      <p className={`type-header-title ${dark ? 'text-gold-light' : 'text-primary-500'}`}>{latest.year}</p>
      <dl className="mt-1 space-y-1">
        <div>
          <dt className={`type-eyebrow ${muted}`}>{t('declaredNetWorth')}</dt>
          <dd className="type-figure">{formatPeso(latest.netWorth, true)}</dd>
        </div>
        {([['cols.assets', latest.totalAssets], ['cols.liabilities', latest.totalLiabilities]] as const).map(([k, v]) => (
          <div key={k} className="flex flex-wrap items-baseline justify-between gap-x-2">
            <dt className={`type-body-sm ${muted}`}>{t(k)}</dt>
            <dd className="type-amount">{formatPeso(v)}</dd>
          </div>
        ))}
      </dl>
      <Badge variant={STATUS_VARIANT[latest.status]} size="sm" className="mt-2" data-testid="card-status-badge">
        {t(`salnStatuses.${latest.status}`)}
      </Badge>
    </>
  )
}

function CardFooter({ official, saln, dark = false }: { official: Official; saln: SalnRecord[] | undefined; dark?: boolean }) {
  const t = useT()
  const n = saln?.length ?? 0
  return (
    <div className={`mt-auto flex min-h-10 flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t py-2 ${dark ? 'border-white/25 text-white/80' : 'border-rule text-gray-700'}`}>
      <span className="flex flex-wrap items-center gap-1.5 type-body-sm">
        {official.rosterVerified ? (n === 1 ? t('recordsCount.one') : t('recordsCount.other', { n })) : <UnverifiedBadge />}
        {official.sample && (
          <Badge variant="accent" size="sm" data-testid="sample-badge">
            {official.sample.badge}
          </Badge>
        )}
      </span>
      <span aria-hidden="true" className={`type-eyebrow ${dark ? 'text-white' : 'text-primary-500'}`}>
        {t('viewProfile')} &rarr;
      </span>
    </div>
  )
}

const stretched = "after:absolute after:inset-0 after:content-['']"

export default function OfficialCard({ official, saln, geo }: { official: Official; saln: SalnRecord[] | undefined; geo: Geo }) {
  const t = useT()
  return (
    <li className="relative -ml-px -mt-px flex min-w-0 flex-col border border-rule bg-white hover:z-[1] hover:outline hover:-outline-offset-1 hover:outline-primary-500">
      <div className="h-36 shrink-0 border-b border-rule bg-paper-2 p-2 md:h-44">
        <div className="mx-auto h-full w-full max-w-44 overflow-hidden">
          <OfficialPortrait official={official} />
        </div>
      </div>
      <div className="px-3 pb-2 pt-2.5 md:px-4">
        <h4 className="type-card-title text-gray-900">
          <Link to={`/official/${official.id}`} className={`hover:text-primary-500 ${stretched}`}>
            {official.name}
          </Link>
        </h4>
        <p className="mt-1 type-body-sm text-gray-700">{official.position}</p>
        <p className="type-body-sm text-gray-600">{location(geo, official, t)}</p>
        <Badge variant={LEVEL_VARIANT[official.level]} size="sm" className="mt-1.5" data-testid="level-badge">
          {t(`levels.${official.level}`)}
        </Badge>
      </div>
      <div className="px-3 pb-3 pt-1 text-gray-900 md:px-4">
        <Record saln={saln} />
      </div>
      <div className="mt-auto px-3 md:px-4">
        <CardFooter official={official} saln={saln} />
      </div>
    </li>
  )
}

/** Wide card for the governor (dark) and vice governor, shown above the directory. */
export function FeaturedCard({ official, saln, lead = false }: { official: Official; saln: SalnRecord[] | undefined; lead?: boolean }) {
  return (
    <li
      className={`relative grid min-w-0 grid-cols-[32%_minmax(0,1fr)] sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] ${
        lead ? 'on-dark border-t-4 border-gold bg-primary-900 text-white' : 'border border-rule bg-white text-gray-900'
      }`}
    >
      <div className="relative min-h-44 md:min-h-56">
        <div className="absolute inset-0 overflow-hidden">
          <OfficialPortrait official={official} dark={lead} />
        </div>
      </div>
      <div className="flex min-w-0 flex-col px-3 pt-4 sm:px-6 sm:pt-6">
        <p className={`mb-1.5 type-eyebrow ${lead ? 'text-gold-light' : 'text-primary-500'}`}>{official.position}</p>
        <h3 className="mb-3 type-featured-name">
          <Link to={`/official/${official.id}`} className={`hover:underline ${stretched}`}>
            {official.name}
          </Link>
        </h3>
        <div className="pb-4">
          <Record saln={saln} dark={lead} />
        </div>
        <CardFooter official={official} saln={saln} dark={lead} />
      </div>
    </li>
  )
}
