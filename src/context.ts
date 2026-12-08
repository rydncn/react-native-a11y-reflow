import { createContext } from 'react'
import type { Thresholds } from './decide'

export interface TextSizeContextValue extends Thresholds {
  /** Set only by the test provider: the decision, whatever the phone says. */
  forced?: boolean | undefined
}

export const TextSizeContext = createContext<TextSizeContextValue>({})
