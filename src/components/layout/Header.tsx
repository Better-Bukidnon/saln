import { Link, NavLink } from 'react-router'
import portalConfig from '../../../portal.config'
import { useT } from '../../lib/i18n'
import LanguageSwitcher from '../LanguageSwitcher'
import { Button } from '../ui/Button'

const tab =
  'inline-flex min-h-11 items-center gap-1.5 border-b-[3px] border-transparent px-2.5 type-nav text-gray-700 transition-colors hover:bg-primary-50 hover:text-primary-500 aria-[current=page]:border-primary-500 aria-[current=page]:bg-primary-50 aria-[current=page]:text-primary-500 md:min-h-[3.25rem] md:px-4'
const ext = { target: '_blank', rel: 'noopener noreferrer' } as const

const SITES = [
  { key: 'navBudget', url: portalConfig.budgetUrl },
  { name: 'BetterBukidnon', url: portalConfig.mainSiteUrl },
  { name: 'SALN Tracker PH', url: portalConfig.betterGovSalnUrl },
] as const

export default function Header() {
  const t = useT()
  return (
    <>
      <section aria-label={`${t('volunteerProject')} BetterBukidnon.org`} className="on-dark bg-primary-600 text-white">
        <p className="page-container flex min-h-9 flex-wrap items-center gap-x-2 py-1 type-body-sm md:min-h-10">
          {t('volunteerProject')}
          <a href={portalConfig.mainSiteUrl} {...ext} className="bg-white px-1.5 py-0.5 type-amount text-primary-700 hover:underline">
            BetterBukidnon.org
          </a>
        </p>
      </section>
      <header className="z-50 w-full border-b-2 border-primary-900 bg-white lg:sticky lg:top-0">
        <div className="page-container">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-rule py-3 md:py-4">
            <Link to="/" className="flex min-h-11 min-w-0 items-center gap-3 md:gap-5">
              <img src="/logo.svg" alt={t('logoAlt')} className="h-9 w-auto shrink-0 md:h-12" />
              <div className="min-w-0 border-l border-rule-strong pl-3 md:pl-5">
                <h1 className="type-header-title text-ink">{t('siteTitle')}</h1>
                <p className="hidden type-eyebrow text-gray-700 sm:block">{t('headerSubtitle')}</p>
              </div>
            </Link>
            <div className="ml-auto flex items-center gap-2 sm:gap-3">
              <Button href={portalConfig.submitUrl} {...ext} size="sm">
                {t('bannerSubmit')}
              </Button>
              <LanguageSwitcher />
            </div>
          </div>
          <nav aria-label={t('navMain')} className="flex flex-wrap items-stretch justify-between gap-x-4">
            <div className="flex">
              <NavLink to="/" end className={tab}>
                {t('navHome')}
              </NavLink>
              <NavLink to="/about" className={tab}>
                {t('navAbout')}
              </NavLink>
            </div>
            <div className="flex w-full flex-wrap justify-between border-t border-rule sm:w-auto sm:border-t-0">
              {SITES.map((s) => (
                <a key={s.url} href={s.url} {...ext} className={tab}>
                  {'key' in s ? t(s.key) : s.name}
                  <span aria-hidden="true" className="hidden text-primary-500 sm:inline">&#8599;</span>
                </a>
              ))}
            </div>
          </nav>
        </div>
      </header>
    </>
  )
}
