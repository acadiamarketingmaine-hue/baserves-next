import SectionBridge from './SectionBridge'
import CardRowView, { type CardRowItem, type CardRowViewProps } from './CardRowView'

export type { CardRowItem }

export interface CardRowProps extends Omit<CardRowViewProps, 'renderBridge'> {
  /** Suppress the generic recreation-directory bridge on standalone pages. */
  showBridge?: boolean
}

/** A row of photo or text cards; photo cards wear the global v2 kinetic hover-reveal interaction UI. */
export default function CardRow({ showBridge = true, ...rest }: CardRowProps) {
  return (
    <CardRowView
      {...rest}
      renderBridge={showBridge ? (title) => <SectionBridge heading={title} /> : undefined}
    />
  )
}
