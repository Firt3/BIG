import { useState, useEffect } from 'react'

export function usePersistentState<T>(key: string, defaultValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [state, setState] = useState<T>(() => {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : defaultValue
    } catch (error) {
      console.warn(`Error loading ${key} from localStorage:`, error)
      return defaultValue
    }
  })

  const setPersistentState = (value: T | ((prev: T) => T)) => {
    setState(prevState => {
      const newState = typeof value === 'function' ? (value as (prev: T) => T)(prevState) : value
      try {
        localStorage.setItem(key, JSON.stringify(newState))
      } catch (error) {
        console.warn(`Error saving ${key} to localStorage:`, error)
      }
      return newState
    })
  }

  return [state, setPersistentState]
}