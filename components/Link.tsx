/* eslint-disable jsx-a11y/anchor-has-content */
import Link from 'next/link'
import type { LinkProps } from 'next/link'
import { AnchorHTMLAttributes } from 'react'

const CustomLink = ({ href, ...rest }: LinkProps & AnchorHTMLAttributes<HTMLAnchorElement>) => {
  const isInternalLink = href && href.startsWith('/')
  const isAnchorLink = href && href.startsWith('#')

  if (isInternalLink) {
    return (
      <Link
        className="text-primary-950 hover:text-secondary-600 dark:text-primary-500 break-words dark:hover:text-gray-50"
        href={href}
        {...rest}
      />
    )
  }

  if (isAnchorLink) {
    return (
      <a
        className="text-primary-950 hover:text-secondary-600 dark:text-primary-500 break-words dark:hover:text-gray-50"
        href={href}
        {...rest}
      />
    )
  }

  return (
    <a
      className="text-primary-950 hover:text-secondary-600 dark:text-primary-500 break-words dark:hover:text-gray-50"
      target="_blank"
      rel="noopener noreferrer"
      href={href}
      {...rest}
    />
  )
}

export default CustomLink
