import type { Metadata } from 'next'
import { NotFoundContent } from '@/components/layout/NotFoundContent'

export const metadata: Metadata = {
  title: 'Seite nicht gefunden - OMlocal!',
  robots: { index: false, follow: true },
}

export default function NotFound() {
  return <NotFoundContent />
}
