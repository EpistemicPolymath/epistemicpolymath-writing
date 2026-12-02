import Link from 'next/link'
import { slug } from 'github-slugger'
interface Props {
  text: string
}

const Tag = ({ text }: Props) => {
  return (
    <Link
      href={`/tags/${slug(text)}`}
      className="hover:text-secondary-600 dark:text-primary-500 mr-3 text-sm font-medium text-gray-900 uppercase dark:hover:text-gray-50"
    >
      {text.split(' ').join('-')}
    </Link>
  )
}

export default Tag
