import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import HelpBanner from '../components/HelpBanner'
import FilterBar from '../components/FilterBar'
import { FeaturedCard } from '../components/OfficialCard'
import OfficialGroupSection from '../components/OfficialGroupSection'
import PageMasthead from '../components/layout/PageMasthead'
import { loadAll } from '../lib/data'
import { filterOfficials, isFormer, parseFilters, serializeFilters, sortOfficials } from '../lib/filter'
import type { Filters } from '../lib/filter'
import { groupOfficials } from '../lib/group'
import type { OfficialGroup } from '../lib/group'
import { useDocTitle, useT } from '../lib/i18n'
import portalConfig from '../../portal.config'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'

const data = loadAll()
const years = [...data.salnByPerson.values()].flat().map((r) => r.year)
const [firstYear, lastYear] = [Math.min(...years), Math.max(...years)]

/** The sitting governor and vice governor (a post counts once), for the row above the directory. */
function provincialHeads(today: Date) {
  const sitting = data.officials.filter((o) => o.level === 'province' && !isFormer(o, today))
  return [/^governor$/i, /^vice[ -]governor$/i].flatMap((re) => sitting.find((o) => re.test(o.position.trim())) ?? [])
}

export default function OfficialsPage() {
  const t = useT()
  useDocTitle('docTitle')
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(params, data.geo), [params])
  const shown = useMemo(
    () =>
      sortOfficials(
        filterOfficials(data.officials, data.salnByPerson, data.geo, filters, new Date()),
        data.salnByPerson,
        filters,
        new Date(),
      ),
    [filters],
  )
  const grouped = useMemo(() => groupOfficials(shown, data.geo, new Date()), [shown])
  // A location, level or name filter narrows the list enough to open every group.
  const autoOpen = Boolean(filters.lgu || filters.barangay || filters.q.trim() || filters.level)
  const onChange = (next: Filters, replace = false) => setParams(serializeFilters(next), { replace })

  // The featured row belongs to the unfiltered front page; with any filter on, only the results show.
  const featured = params.size === 0 ? provincialHeads(new Date()) : []

  return (
    <>
      <PageMasthead
        title={t('heroTitle')}
        titleTestId="hero-title"
        contextRight={
          years.length > 0 &&
          (firstYear === lastYear
            ? t('reportingYears.one', { from: firstYear })
            : t('reportingYears.other', { from: firstYear, to: lastYear }))
        }
      >
        <p className="mt-2 max-w-3xl type-lead text-white md:mt-3.5">{t('heroPurpose')}</p>
        <p data-testid="hero-summary" className="mt-1 max-w-3xl type-body text-white/85">
          {t('heroSummary')}
        </p>
        <p data-testid="hero-hashtags" className="mt-3 type-meta text-accent-300">
          {portalConfig.hashtags}
        </p>
      </PageMasthead>
      <div className="page-container space-y-6 py-5 md:py-7">
      {featured.length > 0 && (
        <section aria-label={t('featuredHeading')} data-testid="featured">
          <ul className="grid gap-3 md:gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-6">
            {featured.map((o, i) => (
              <FeaturedCard key={o.id} official={o} saln={data.salnByPerson.get(o.personId)} lead={i === 0} />
            ))}
          </ul>
        </section>
      )}
      <p className="border border-l-4 border-rule-strong border-l-primary-500 bg-paper-2 px-4 py-3 type-body-sm text-gray-800 md:px-5">
        <strong>{t('coverageTitle')}</strong> {t('coverageBody')}
      </p>
      <section aria-labelledby="directory-heading" className="border border-rule bg-white">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-3 py-3 md:px-5 md:py-4">
          <h2 id="directory-heading" className="type-group-title text-gray-900">{t('directoryTitle')}</h2>
          <p id="results-status" tabIndex={-1} className="type-meta font-semibold text-gray-700" role="status">
        {shown.length === 1 ? t('resultCount.one') : t('resultCount.other', { n: shown.length })}
      </p>
        </div>
        <div className="border-t border-rule bg-paper-2 px-3 py-3 md:px-5 md:py-4">
          <FilterBar geo={data.geo} filters={filters} onChange={onChange} />
        </div>
      </section>
      {shown.length === 0 ? (
        <Card>
          <p className="text-gray-700">{t('noResults')}</p>
        </Card>
      ) : (
        <>
          <GroupSet title={t('currentHeading')} id="current" groups={grouped.current} former={false} autoOpen={autoOpen} />
          <GroupSet title={t('formerHeading')} id="former" groups={grouped.former} former autoOpen={autoOpen} />
        </>
      )}
      <HelpBanner />
      </div>
    </>
  )
}

type Level = 'provincial' | 'sp' | 'house' | 'municipal' | 'barangay'
const LEVEL_ORDER: Level[] = ['provincial', 'sp', 'house', 'municipal', 'barangay']
const levelOf = (g: OfficialGroup): Level =>
  g.kind === 'lgu' ? 'municipal' : g.kind

function GroupSet({
  title,
  id,
  groups,
  former,
  autoOpen,
}: {
  title: string
  id: string
  groups: OfficialGroup[]
  former: boolean
  autoOpen: boolean
}) {
  const t = useT()
  if (groups.length === 0) return null
  const cities = data.geo.nodes.filter((n) => n.type === 'city').length
  const municipalities = data.geo.nodes.filter((n) => n.type === 'municipality').length
  const barangays = data.geo.nodes.filter((n) => n.type === 'barangay').length
  const desc: Record<Level, string> = {
    provincial: t('levelDesc.provincial'),
    sp: t('levelDesc.sp'),
    house: t('levelDesc.house'),
    municipal: t('levelDesc.municipal', { cities, municipalities }),
    barangay: t('levelDesc.barangay', { n: barangays }),
  }
  const titles: Record<Level, string> = {
    provincial: t('groupProvincial'),
    sp: t('groupSp'),
    house: t('groupHouse'),
    municipal: t('levelMunicipal'),
    barangay: t('levelBarangay'),
  }
  return (
    <section aria-labelledby={`${id}-heading`} data-testid={`${id}-officials`} className="space-y-4">
      <h2 id={`${id}-heading`} className="type-section-title text-gray-900">
        {title}
      </h2>
      <div className="space-y-6">
        {LEVEL_ORDER.map((level) => {
          const rows = groups.filter((g) => levelOf(g) === level)
          if (rows.length === 0) return null
          const row = (g: OfficialGroup, single: boolean) => (
            <OfficialGroupSection
              key={`${g.key}:${autoOpen}`}
              group={g}
              geo={data.geo}
              salnByPerson={data.salnByPerson}
              defaultOpen={autoOpen || (!former && g.kind === 'house')}
              description={single ? desc[level] : undefined}
              asHeading={single}
            />
          )
          // Provincial heads, board, House: the level is a single row that carries its own description.
          if (level !== 'municipal' && level !== 'barangay') return <ul key={level} data-level={level}>{row(rows[0], true)}</ul>
          const total = rows.reduce((s, g) => s + g.officials.length, 0)
          const hid = `${id}-${level}-heading`
          return (
            <div key={level} data-level={level} className="space-y-3">
              <div className="flex items-start justify-between gap-3 py-1">
                <div className="min-w-0">
                  <h3 id={hid} className="type-group-title text-gray-900">
                    {titles[level]}
                  </h3>
                  <p className="type-body-sm text-gray-700">{desc[level]}</p>
                </div>
                <Badge variant="gray" size="md" className="shrink-0" data-testid="level-total">
                  {total === 1 ? t('groupCount.one') : t('groupCount.other', { n: total })}
                </Badge>
              </div>
              <ul className="space-y-2 sm:space-y-3">{rows.map((g) => row(g, false))}</ul>
            </div>
          )
        })}
      </div>
    </section>
  )
}
