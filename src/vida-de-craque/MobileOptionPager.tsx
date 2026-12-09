import { Children, cloneElement, isValidElement, useId, useState, type HTMLAttributes, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import './mobile-option-pager.css'

type Props = HTMLAttributes<HTMLDivElement> & { children: ReactNode; initialIndex?: number }

export default function MobileOptionPager({ children, initialIndex = 0, ...group }: Props) {
  const cards = Children.toArray(children)
  const [index, setIndex] = useState(initialIndex)
  const id = useId()
  const total = cards.length
  const current = Math.max(0, Math.min(index, total - 1))
  const go = (offset: number) => setIndex(Math.max(0, Math.min(current + offset, total - 1)))

  return <div className="vc-option-pager">
    {total > 1 && <div className="vc-option-pager-nav" role="group" aria-label="Navegar pelas opções">
      <button type="button" aria-controls={id} aria-disabled={current === 0} onClick={() => go(-1)}>
        <ChevronLeft size={17} aria-hidden="true"/> Anterior
      </button>
      <span role="status" aria-atomic="true">Opção {current + 1} de {total}</span>
      <button type="button" aria-controls={id} aria-disabled={current === total - 1} onClick={() => go(1)}>
        Próximo <ChevronRight size={17} aria-hidden="true"/>
      </button>
    </div>}
    <div {...group} id={id} className={`${group.className ?? ''} vc-option-pager-cards`}>
      {cards.map((card, position) =>
        isValidElement<{ 'data-vc-option-current'?: boolean }>(card)
          ? cloneElement(card, { 'data-vc-option-current': position === current })
          : card
      )}
    </div>
  </div>
}
