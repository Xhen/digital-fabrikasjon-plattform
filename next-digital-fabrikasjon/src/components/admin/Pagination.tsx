'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'

interface Props {
  total: number
  page: number
  pageSize: number
}

export function Pagination({ total, page, pageSize }: Props) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const totalPages = Math.ceil(total / pageSize)

  if (totalPages <= 1) return null

  function href(p: number) {
    const params = new URLSearchParams(searchParams.toString())
    if (p === 1) params.delete('page')
    else params.set('page', String(p))
    const qs = params.toString()
    return qs ? `${pathname}?${qs}` : pathname
  }

  const pages: (number | 'ellipsis-start' | 'ellipsis-end')[] = []
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i)
  } else {
    pages.push(1)
    if (page > 3) pages.push('ellipsis-start')
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i)
    if (page < totalPages - 2) pages.push('ellipsis-end')
    pages.push(totalPages)
  }

  const btnBase = 'px-3 py-1.5 rounded-lg transition text-sm'
  const btnOutline = `${btnBase} border border-[#C2D8DA] text-[#214C50] hover:bg-[#C2D8DA]/30`
  const btnActive = `${btnBase} bg-[#214C50] text-white font-semibold`

  return (
    <div className="flex items-center gap-1 mt-4 flex-wrap">
      {page > 1 && (
        <Link href={href(page - 1)} className={btnOutline}>
          ←
        </Link>
      )}
      {pages.map((p) =>
        typeof p === 'string' ? (
          <span key={p} className="px-2 text-gray-400 text-sm select-none">…</span>
        ) : (
          <Link key={p} href={href(p)} className={p === page ? btnActive : btnOutline}>
            {p}
          </Link>
        )
      )}
      {page < totalPages && (
        <Link href={href(page + 1)} className={btnOutline}>
          →
        </Link>
      )}
      <span className="ml-2 text-xs text-gray-400">{total} totalt</span>
    </div>
  )
}
