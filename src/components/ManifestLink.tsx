"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"

export function ManifestLink() {
  const pathname = usePathname()

  useEffect(() => {
    const isParent = pathname.startsWith("/parent")
    const href = isParent ? "/manifest-parent.json" : "/manifest.json"

    let link = document.querySelector<HTMLLinkElement>('link[rel="manifest"]')
    if (!link) {
      link = document.createElement("link")
      link.rel = "manifest"
      document.head.appendChild(link)
    }
    link.href = href
  }, [pathname])

  return null
}
