export function formatRelativeTime(dateString, language = "ar") {
  const date = new Date(dateString)
  const now = new Date()
  const seconds = Math.floor((now - date) / 1000)

  let formatter
  try {
    formatter = new Intl.RelativeTimeFormat(language, { numeric: "auto" })
  } catch (e) {
    console.warn(`Invalid language code for Intl.RelativeTimeFormat: ${language}. Falling back to 'en'.`, e)
    formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" })
  }

  if (seconds < 60) {
    return formatter.format(-seconds, "second")
  }

  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) {
    return formatter.format(-minutes, "minute")
  }

  const hours = Math.floor(minutes / 60)
  if (hours < 24) {
    return formatter.format(-hours, "hour")
  }

  const days = Math.floor(hours / 24)
  if (days < 30) {
    return formatter.format(-days, "day")
  }

  const months = Math.floor(days / 30)
  if (months < 12) {
    return formatter.format(-months, "month")
  }

  const years = Math.floor(months / 12)
  return formatter.format(-years, "year")
}
