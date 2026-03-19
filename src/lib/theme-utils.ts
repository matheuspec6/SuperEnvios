"use client"

export function updateThemePreset(value: string) {
  document.documentElement.setAttribute("data-theme-preset", value)
  try {
    localStorage.setItem("themePreset", value)
  } catch {}
  try {
    document.cookie = `themePreset=${value}; path=/; max-age=${60 * 60 * 24 * 365}`
  } catch {}
}
