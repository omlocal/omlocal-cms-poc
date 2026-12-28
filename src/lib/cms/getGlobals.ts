import type { Footer, Header, Setting } from '@/payload-types'
import { getPayloadClient } from './client'

export async function getSettings(): Promise<Setting> {
  const payload = await getPayloadClient()
  const doc = (await payload.findGlobal({ slug: 'settings', depth: 2 })) as Setting
  return doc
}

export async function getHeader(): Promise<Header> {
  const payload = await getPayloadClient()
  const doc = (await payload.findGlobal({ slug: 'header', depth: 2 })) as Header
  return doc
}

export async function getFooter(): Promise<Footer> {
  const payload = await getPayloadClient()
  const doc = (await payload.findGlobal({ slug: 'footer', depth: 2 })) as Footer
  return doc
}

export async function getGlobals(): Promise<{ settings: Setting; header: Header; footer: Footer }> {
  const [settings, header, footer] = await Promise.all([getSettings(), getHeader(), getFooter()])
  return { settings, header, footer }
}
