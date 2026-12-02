'use client'

import { Comments as CommentsComponent } from 'pliny/comments'
import { useEffect, useState } from 'react'
import siteMetadata from '@/data/siteMetadata'

// Fallback for Disqus oklch color issue
const RGB_FALLBACK = 'rgb(100, 116, 139)'

function normalizeColorValue(value: string): string {
  return value.includes('oklch') ? RGB_FALLBACK : value
}

function installDisqusOklchFallback(): () => void {
  if (typeof window === 'undefined') {
    return () => {}
  }

  let restored = false
  const originalGetComputedStyle = window.getComputedStyle.bind(window)

  window.getComputedStyle = ((element: Element, pseudoElt?: string | null) => {
    const computed = originalGetComputedStyle(element, pseudoElt)

    return new Proxy(computed, {
      get(target, prop, receiver) {
        if (prop === 'getPropertyValue') {
          return (property: string) => normalizeColorValue(target.getPropertyValue(property))
        }

        const value = Reflect.get(target, prop, target)
        if (typeof value === 'function') {
          return value.bind(target)
        }
        if (typeof value === 'string') {
          return normalizeColorValue(value)
        }
        return Reflect.get(target, prop, receiver)
      },
    })
  }) as typeof window.getComputedStyle

  return () => {
    if (restored) return
    restored = true
    window.getComputedStyle = originalGetComputedStyle
  }
}

export default function Comments({ slug }: { slug: string }) {
  const [loadComments, setLoadComments] = useState(false)

  useEffect(() => {
    if (!loadComments) return

    const restore = installDisqusOklchFallback()

    const observer = new MutationObserver(() => {
      if (document.querySelector('#disqus_thread iframe')) {
        window.setTimeout(() => {
          restore()
        }, 500)
        observer.disconnect()
      }
    })

    observer.observe(document.body, { childList: true, subtree: true })

    const fallbackTimer = window.setTimeout(() => {
      observer.disconnect()
      restore()
    }, 5000)

    return () => {
      observer.disconnect()
      window.clearTimeout(fallbackTimer)
      restore()
    }
  }, [loadComments])

  if (!siteMetadata.comments?.provider) {
    return null
  }

  return (
    <>
      {loadComments ? (
        <CommentsComponent commentsConfig={siteMetadata.comments} slug={slug} />
      ) : (
        <button onClick={() => setLoadComments(true)}>Load Comments</button>
      )}
    </>
  )
}
