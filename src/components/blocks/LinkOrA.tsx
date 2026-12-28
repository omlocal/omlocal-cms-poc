import Link from 'next/link'
import type { ReactNode } from 'react'
import { isInternal } from './url'

/** Internes Ziel -> next/link, extern -> <a rel="noopener noreferrer"> (kein target=_blank). */
export function LinkOrA({
  href,
  className,
  children,
}: {
  href: string
  className?: string
  children: ReactNode
}) {
  if (isInternal(href)) {
    return (
      <Link className={className} href={href}>
        {children}
      </Link>
    )
  }
  return (
    <a className={className} href={href} rel="noopener noreferrer">
      {children}
    </a>
  )
}
