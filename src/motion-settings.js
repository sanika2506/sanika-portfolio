import { createContext, useContext, useSyncExternalStore } from 'react'

const systemPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
function subscribe(onChange) {
  systemPreference.addEventListener('change', onChange)
  return () => systemPreference.removeEventListener('change', onChange)
}

export function useSystemPreference() {
  return useSyncExternalStore(subscribe, () => systemPreference.matches)
}

export const ReducedMotion = createContext(false)
export function useReducedMotion() {
  return useContext(ReducedMotion)
}
