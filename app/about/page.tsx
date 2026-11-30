import { Authors, allAuthors } from 'contentlayer/generated'
import { MDXLayoutRenderer } from 'pliny/mdx-components'
import AuthorLayout from '@/layouts/AuthorLayout'
import { coreContent } from 'pliny/utils/contentlayer'
import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({ title: 'About' })

export default function Page() {
  // const author = allAuthors.find((p) => p.slug === 'default') as Authors
  const poly = allAuthors.find((p) => p.slug === 'default') as Authors
  const katie = allAuthors.find((p) => p.slug === 'katiequill') as Authors
  const mainContent = coreContent(poly)
  const additionalContent = coreContent(katie)

  return (
    <>
      <div className="space-y-2 pt-6 pb-8 md:space-y-5">
        <h1 className="text-3xl leading-9 font-extrabold tracking-tight text-gray-900 sm:text-4xl sm:leading-10 md:text-6xl md:leading-14 dark:text-gray-100">
            About Us
        </h1>
      </div>
      <AuthorLayout content={mainContent}>
        <MDXLayoutRenderer code={poly.body.code} />
      </AuthorLayout>
      <AuthorLayout content={additionalContent}>
        <MDXLayoutRenderer code={katie.body.code} />
      </AuthorLayout>
    </>
  )
}
