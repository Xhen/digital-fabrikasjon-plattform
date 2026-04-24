import Image from 'next/image'
import type { StaffGridBlockProps } from './types'
import { urlFor } from './sanityImage'

export function StaffGridBlock({ heading, intro, staff }: StaffGridBlockProps) {
  if (!staff?.length) return null

  return (
    <section className="w-full text-left">
      {heading && (
        <h2 className="text-xl font-bold text-[#E69138] mb-4 text-left">{heading}</h2>
      )}
      {intro && (
        <p className="mb-6 text-base text-black">{intro}</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {staff.map((person, i) => {
          const photoUrl = person.photo?.asset
            ? urlFor(person.photo.asset).width(96).height(96).url()
            : null

          return (
            <div key={person._key || String(i)} className="flex items-start gap-4">
              {photoUrl ? (
                <Image
                  src={photoUrl}
                  alt={person.name}
                  width={96}
                  height={96}
                  className="h-24 w-24 object-cover flex-shrink-0"
                />
              ) : (
                <div className="h-24 w-24 bg-gray-200 flex-shrink-0" />
              )}

              <div className="text-black text-sm leading-6">
                <p><span className="font-bold">Navn:</span> {person.name}</p>
                {person.education && (
                  <p><span className="font-bold">Utdanning:</span> {person.education}</p>
                )}
                {person.role && (
                  <p><span className="font-bold">Rolle:</span> {person.role}</p>
                )}
                {person.location && (
                  <p><span className="font-bold">Sted:</span> {person.location}</p>
                )}
                {person.contact && (
                  <p>
                    <span className="font-bold">Kontakt:</span>{' '}
                    {person.contact.includes('@') ? (
                      <a href={`mailto:${person.contact}`} className="underline hover:text-[#488B90]">
                        {person.contact}
                      </a>
                    ) : person.contact}
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
