import { useT } from '../lib/i18n'
import { initialsOf, portraitOf } from '../lib/portraits'
import type { Official } from '../lib/types'

// Photo when we hold one with reuse terms, initials otherwise. Decorative: the name is always next to it.
export default function OfficialPortrait({ official, dark = false }: { official: Official; dark?: boolean }) {
  const p = portraitOf(official.personId)
  if (p) {
    return (
      <img
        src={p.src}
        alt={''}
        width={p.width}
        height={p.height}
        loading="lazy"
        decoding="async"
        data-testid="portrait-photo"
        className="h-full w-full object-cover object-[center_12%]"
      />
    )
  }
  return (
    <span
      aria-hidden="true"
      data-testid="portrait-initials"
      className={`grid h-full w-full place-items-center type-initials ${dark ? 'bg-primary-800 text-white' : 'bg-primary-50 text-primary-700'}`}
    >
      {initialsOf(official.name)}
    </span>
  )
}

/** Profile portrait with its photo credit. */
export function ProfilePortrait({ official }: { official: Official }) {
  const t = useT()
  const p = portraitOf(official.personId)
  const link = 'text-white underline underline-offset-2'
  return (
    <figure className="w-36 type-body-sm text-white/85 md:w-44">
      <div className="aspect-square w-full overflow-hidden">
        {p ? (
          <img
            src={p.src}
            alt={t('portraitAlt', { name: official.name })}
            width={p.width}
            height={p.height}
            decoding="async"
            className="h-full w-full object-cover object-[center_15%]"
          />
        ) : (
          <OfficialPortrait official={official} dark />
        )}
      </div>
      {p && (
        <figcaption className="mt-2" data-testid="photo-credit">
          <a className={link} href={p.sourceUrl} target="_blank" rel="noopener noreferrer">{t('photo')}</a>{' '}
          {t('photoBy', { author: p.author })} &middot;{' '}
          <a className={link} href={p.licenseUrl} target="_blank" rel="noopener noreferrer">{p.license}</a> &middot; {t('photoEdited')}
        </figcaption>
      )}
    </figure>
  )
}
