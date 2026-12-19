import { Fragment, type CSSProperties } from 'react'
import { cn } from '@/lib/utils'

type HeadingProps = {
  children: string
  as?: 'h2' | 'h3'
  id?: string
  className?: string
  stretch?: number
}

/** Título de sección: cada palabra sube desde una máscara al entrar en pantalla (ver ScrollMotion). */
export function Heading({ children, as: Tag = 'h2', id, className, stretch = 115 }: HeadingProps) {
  const words = children.split(' ')
  const style: CSSProperties = { fontStretch: `${stretch}%` }

  return (
    <Tag id={id} data-heading className={cn('display', className)} style={style}>
      {words.map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          <span className="word-mask">
            <span data-word className="inline-block">
              {word}
            </span>
          </span>
          {index < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </Tag>
  )
}
