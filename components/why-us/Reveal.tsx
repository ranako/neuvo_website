
import { SiteText } from '@/components/studio/SiteContent'
import {
  Children,
  cloneElement,
  isValidElement,
  type CSSProperties,
  type ElementType,
  type ReactElement,
  type ReactNode,
} from "react"
import { useInView } from "./hooks"

type Props = {
  children: ReactNode
  as?: ElementType
  className?: string
  delay?: number
}

/** Fades + un-blurs its children into place the first time they scroll into view. */
export function Reveal({
  children,
  as: Tag = "div",
  className = "",
  delay = 0,
}: Props) {
  const [ref, inView] = useInView<HTMLElement>(0.18)
  return (
    <Tag
      className={`reveal ${inView ? "is-in" : ""} ${className}`}
      ref={ref}
      style={{ "--delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  )
}

function splitWords(node: ReactNode, counter: { n: number }): ReactNode {
  return Children.map(node, (child) => {
    if (typeof child === "string") {
      return child.split(/(\s+)/).map((part, i) =>
        part === "" || /^\s+$/.test(part) ? (
          part
        ) : (
          <span
            className="w"
            key={`${counter.n}-${i}`}
            style={{ "--i": counter.n++ } as CSSProperties}
          >
            <SiteText id="03b6dc565df2" value={part} source="components/why-us/Reveal.tsx"/>
          </span>
        ),
      )
    }
    if (isValidElement(child) && child.type !== "br") {
      const el = child as ReactElement<{ children?: ReactNode }>
      return cloneElement(el, undefined, splitWords(el.props.children, counter))
    }
    return child
  })
}

/**
 * Splits text into words that each fade in from a blur, one after another,
 * when the heading scrolls into view. Keeps <em>, <br/> and nested markup.
 */
export function Words({
  children,
  as: Tag = "span",
  className = "",
  delay = 0,
}: Props) {
  const [ref, inView] = useInView<HTMLElement>(0.25)
  return (
    <Tag
      className={`words ${inView ? "is-in" : ""} ${className}`}
      ref={ref}
      style={{ "--delay": `${delay}ms` } as CSSProperties}
    >
      {splitWords(children, { n: 0 })}
    </Tag>
  )
}
