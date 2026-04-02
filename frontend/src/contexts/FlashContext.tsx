import { createContext, useContext, useState, useCallback } from 'react'

type FlashType = 'notice' | 'alert'

interface FlashContextValue {
  flash: { type: FlashType; message: string } | null
  setFlash: (type: FlashType, message: string) => void
  clearFlash: () => void
}

const FlashContext = createContext<FlashContextValue>({
  flash: null,
  setFlash: () => {},
  clearFlash: () => {},
})

export function FlashProvider({ children }: { children: React.ReactNode }) {
  const [flash, setFlashState] = useState<{ type: FlashType; message: string } | null>(null)

  const setFlash = useCallback((type: FlashType, message: string) => {
    setFlashState({ type, message })
    setTimeout(() => setFlashState(null), 4000)
  }, [])

  const clearFlash = useCallback(() => setFlashState(null), [])

  return (
    <FlashContext.Provider value={{ flash, setFlash, clearFlash }}>
      {children}
    </FlashContext.Provider>
  )
}

export function useFlash() {
  return useContext(FlashContext)
}
