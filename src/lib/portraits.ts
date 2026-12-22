// Portraits of officials, keyed by personId. Only photos with a stated source and reuse terms are
// listed; everyone else gets an initials tile. Files are local WebP copies in public/officials/.
// The same person can have several personIds (one per roster source), so entries may share a photo.
// House portraits were matched to roster rows by district and Congress, not by name alone.
export interface Portrait {
  src: string
  width: number
  height: number
  sourceUrl: string
  author: string
  license: string
  licenseUrl: string
}

const house = (file: string, commonsFile: string): Portrait => ({
  src: `/officials/${file}.webp`,
  width: 288,
  height: 387,
  sourceUrl: `https://commons.wikimedia.org/wiki/File:${commonsFile}`,
  author: 'House of Representatives of the Philippines',
  license: 'Public domain in the Philippines',
  // RA 8293, section 176: no copyright in works of the Government of the Philippines.
  licenseUrl: 'https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/2/4371',
})

const alba = house('jose-manuel-alba', 'Rep._Jose_Manuel_Alba_(20th_Congress).jpg')
const flores = house('jonathan-keith-flores', 'Rep._Jonathan_Keith_Flores_(20th_Congress).jpg')
const audreyZubiri = house('audrey-zubiri', 'Rep._Audrey_Kay_Zubiri_(20th_Congress).jpg')
const laarniRoque = house('laarni-roque', 'Rep._Laarni_Roque_(20th_Congress).jpg')
const joseZubiri = house('jose-maria-zubiri-jr', 'Rep._Jose_Maria_Zubiri_Jr._(19th_Congress).jpg')

export const portraits: Readonly<Record<string, Portrait>> = {
  'jose-manuel-joeman-alba': alba,
  'oh-fcf95d24ea': alba, // Representative, 1st District, 2022
  'jonathan-keith-john-flores': flores,
  'oh-02f7d26250': flores, // Representative, 2nd District, 2019 and 2022
  'audrey-zubiri': audreyZubiri,
  'laarni-roque': laarniRoque,
  'oh-8a65ad7e1d': laarniRoque, // Representative, 4th District, 2022
  'oh-db2374d539': joseZubiri, // Representative, 3rd District, 2022
  'oh-319f6ae7d3': joseZubiri, // Governor, 2016 and 2019
  'oh-61495a3289': {
    // Mayor of Valencia City, 2016 to 2025
    src: '/officials/azucena-huervas.webp',
    width: 400,
    height: 493,
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:AZUCENA_HUERVAS.jpg',
    author: 'City Government of Valencia, Bukidnon',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
  },
}

export const portraitOf = (personId: string): Portrait | undefined =>
  Object.hasOwn(portraits, personId) ? portraits[personId] : undefined

/** First letters of the first and last name, ignoring nicknames in quotes and suffixes. */
export function initialsOf(name: string): string {
  const parts = name
    .replace(/["“(][^"”)]*["”)]/g, ' ')
    .split(/\s+/)
    .filter((p) => /^\p{L}/u.test(p) && !/^(?:jr|sr|ii|iii|iv)\.?$/i.test(p))
  const picked = parts.length > 1 ? [parts[0], parts[parts.length - 1]] : parts
  return picked.map((p) => [...p][0]).join('').toLocaleUpperCase('en-PH')
}
