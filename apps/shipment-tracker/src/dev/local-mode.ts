export function isLocalDevelopment(): boolean {
  return import.meta.env.DEV
    && typeof window !== 'undefined'
    && new URLSearchParams(window.location.search).get('useLocalData') === 'true';
}
