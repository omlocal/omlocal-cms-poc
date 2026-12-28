import type { ReactNode } from 'react'
import { LinkOrA } from './LinkOrA'
import s from './RichText.module.css'
import type { RichTextBlockT } from './types'
import { normalizeHref } from './url'

/**
 * Lexical -> JSX. Eigener, kleiner Konverter statt @payloadcms/richtext-lexical/react:
 * der Import erzeugt paragraph/text/linebreak/heading/quote/link/list/listitem/image
 * und (fuer Scroll-Anker wie #weiterlesen) anchor-Knoten. Kein dangerouslySetInnerHTML,
 * alles React-Text.
 */

type LexicalNode = {
  type?: string
  text?: string
  format?: number | string
  tag?: string
  url?: string
  fields?: { url?: string; newTab?: boolean }
  listType?: string
  listTag?: string
  src?: string
  alt?: string
  width?: number | string
  height?: number | string
  anchorId?: string
  children?: LexicalNode[]
}

/** href fuer einen Link-Knoten: #anker bleibt Anker, externe URLs bleiben exakt wie im
 *  Original (kein Trailing-Slash-Umbau), self-host wird interner Pfad (next/link),
 *  Media-Dateien bleiben absolut; tel:/mailto: ohne Leerzeichen (Payload-Validierung). */
function linkHref(node: LexicalNode): string | null {
  const raw = (node.fields?.url ?? node.url ?? '').trim()
  if (!raw) return null
  if (raw.startsWith('#')) return raw
  if (/^(?:tel|mailto|sms):/i.test(raw)) return raw.replace(/\s+/g, '')
  if (/^https?:\/\//i.test(raw)) {
    try {
      const u = new URL(raw)
      if (['omlocal.de', 'www.omlocal.de'].includes(u.hostname)) {
        if (u.pathname.startsWith('/wp-content/')) return raw
        return `${u.pathname}${u.search}${u.hash}`
      }
    } catch {
      /* fallthrough */
    }
    return raw
  }
  return normalizeHref(raw)
}

function renderText(node: LexicalNode, key: string): ReactNode {
  if (node.type === 'linebreak') return <br key={key} />
  const format = typeof node.format === 'number' ? node.format : 0
  const text = node.text ?? ''
  const strong = (format & 1) !== 0
  const em = (format & 2) !== 0
  const strike = (format & 4) !== 0
  const underline = (format & 8) !== 0
  const code = (format & 16) !== 0

  let el: ReactNode = text
  if (code) el = <code>{el}</code>
  if (strike) el = <s>{el}</s>
  if (underline) el = <u>{el}</u>
  if (em) el = <em>{el}</em>
  if (strong) el = <strong>{el}</strong>
  return <span key={key}>{el}</span>
}

function renderChildren(nodes: LexicalNode[] | undefined, keyPrefix: string): ReactNode[] {
  if (!nodes?.length) return []
  return nodes.map((n, i) => renderNode(n, `${keyPrefix}-${i}`))
}

function renderNode(node: LexicalNode, key: string): ReactNode {
  switch (node.type) {
    case 'text':
    case 'linebreak':
      return renderText(node, key)
    case 'paragraph': {
      const children = renderChildren(node.children, key)
      if (!children.length) return null
      return <p key={key}>{children}</p>
    }
    case 'list': {
      const children = renderChildren(node.children, key)
      const ordered = node.listType === 'number' || node.listType === 'ordered'
      return ordered ? <ol key={key}>{children}</ol> : <ul key={key}>{children}</ul>
    }
    case 'listitem':
      return <li key={key}>{renderChildren(node.children, key)}</li>
    case 'link': {
      const href = linkHref(node)
      const children = renderChildren(node.children, key)
      if (!href) return <span key={key}>{children}</span>
      return (
        <LinkOrA key={key} href={href}>
          {children}
        </LinkOrA>
      )
    }
    case 'heading': {
      const children = renderChildren(node.children, key)
      const tag = /^h[2-6]$/.test(node.tag ?? '') ? (node.tag as string) : 'h3'
      const Tag = tag as 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
      return <Tag key={key}>{children}</Tag>
    }
    case 'quote':
      return <blockquote key={key}>{renderChildren(node.children, key)}</blockquote>
    case 'image': {
      const src = (node.src ?? '').trim()
      if (!src) return null
      const width = node.width ? Number(node.width) : undefined
      const height = node.height ? Number(node.height) : undefined
      return (
        <img
          key={key}
          src={src}
          alt={node.alt ?? ''}
          width={width && Number.isFinite(width) ? width : undefined}
          height={height && Number.isFinite(height) ? height : undefined}
          sizes="100vw"
          loading="lazy"
          decoding="async"
        />
      )
    }
    case 'anchor': {
      const id = (node.anchorId ?? '').trim()
      if (!id) return null
      return <span key={key} id={id} className={s.anchor} />
    }
    default: {
      const children = node.children?.length ? renderChildren(node.children, key) : null
      if (children) return <div key={key}>{children}</div>
      if (node.text) return <span key={key}>{node.text}</span>
      return null
    }
  }
}

export function RichTextBlock({ block, bare = false }: { block: RichTextBlockT; bare?: boolean }) {
  const root = (block.content as { root?: LexicalNode } | undefined)?.root
  const children = root?.children
  if (!children?.length) return null
  // Reiner Anker-Block (nur anchor-Knoten): kein sichtbarer Inhalt, kein Abstand.
  const anchorOnly = children.every((n) => n?.type === 'anchor')
  return (
    <div className={bare ? s.bare : anchorOnly ? s.anchorOnly : s.rt} data-block="richText">
      {renderChildren(children, 'rt')}
    </div>
  )
}
