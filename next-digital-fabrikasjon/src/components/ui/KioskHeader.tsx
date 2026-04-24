'use client'

import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'

interface Props {
  orgSlug: string
  orgName?: string
  title?: string
  heroImage?: { url: string; bgColor?: string }
}

export default function KioskHeader({ orgSlug, orgName, title, heroImage }: Props) {
  const pathname = usePathname()
  const router = useRouter()
  const kioskRoot = `/kiosk/${orgSlug}`
  const showBack = pathname !== kioskRoot

  const goUp = () => {
    const parts = pathname.split('/').filter(Boolean)
    if (parts.length <= 2) {
      router.push(kioskRoot)
    } else {
      parts.pop()
      router.push('/' + parts.join('/'))
    }
  }

  return (
    <header
      className="mb-6 sm:mb-10 w-full pl-6 sm:pl-10 text-left grid grid-cols-3 grid-rows-2 gap-0 pb-5 relative overflow-hidden"
      style={{ backgroundColor: heroImage?.bgColor ?? '#FFE8C2' }}
    >
      {heroImage && (
        <div className="absolute right-0 top-0 h-full w-2/5 pointer-events-none">
          <Image
            src={heroImage.url}
            alt=""
            fill
            className="object-cover object-center"
            sizes="40vw"
            priority
          />
          <div
            className="absolute inset-y-0 left-0 w-2/3"
            style={{ background: `linear-gradient(to right, ${heroImage.bgColor ?? '#FFE8C2'}, transparent)` }}
          />
        </div>
      )}

      {/* Logo + org name */}
      <div className="col-start-1 row-start-1 relative z-10">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#E69138] mt-6 flex items-center gap-2">
          SmartMaking
          <Image src="/SmartMakingIkon.png" alt="SmartMaking ikon" width={40} height={40} className="object-contain mt-1" />
        </h1>
        {orgName && (
          <p className="mt-1 text-sm font-semibold text-[#214C50]">{orgName}</p>
        )}
      </div>

      {/* Back button */}
      {showBack && (
        <div className="col-start-1 row-start-2 flex items-center justify-center sm:justify-start relative z-10">
          <button
            onClick={goUp}
            aria-label="Tilbake"
            className="flex items-center justify-center w-14 h-14 rounded-full bg-[#E69138] shadow-md hover:bg-[#FF9E38] transition mt-5"
          >
            <Image src="/icons/back-button.png" alt="" width={28} height={28} />
          </button>
        </div>
      )}

      {/* Title */}
      <div className="col-start-2 row-start-2 flex items-center justify-center relative z-10">
        <h2 className="text-5xl font-medium text-center">{title}</h2>
      </div>
    </header>
  )
}
