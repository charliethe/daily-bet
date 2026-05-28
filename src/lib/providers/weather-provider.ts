const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY || ''

interface WeatherData {
  main: { temp: number }
  wind: { speed: number; deg: number }
  weather: { main: string; description: string }[]
}

export interface WeatherImpact {
  rainRisk: boolean
  windOut: boolean
  windIn: boolean
  boostRuns: boolean
  suppressRuns: boolean
  roofStatus: 'open' | 'closed' | 'retractable' | 'unknown'
  summary: string
}

export async function fetchWeather(lat: number, lon: number): Promise<WeatherData | null> {
  if (!OPENWEATHER_API_KEY) return null
  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}&units=imperial`
    const res = await fetch(url)
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

export function analyzeWeatherImpact(weather: WeatherData): WeatherImpact {
  const rainRisk = weather.weather.some((w) =>
    ['Rain', 'Drizzle', 'Thunderstorm'].includes(w.main)
  )
  const windSpeed = weather.wind.speed
  const windOut = windSpeed > 12
  const windIn = windSpeed > 8 && weather.wind.deg >= 0
  const temp = weather.main.temp
  const boostRuns = temp > 80
  const suppressRuns = temp < 50 || rainRisk

  return {
    rainRisk,
    windOut,
    windIn,
    boostRuns,
    suppressRuns,
    roofStatus: 'unknown',
    summary: buildSummary({ rainRisk, windOut, windIn, boostRuns, suppressRuns, roofStatus: 'unknown', summary: '' }),
  }
}

function buildSummary(impact: WeatherImpact): string {
  const parts: string[] = []
  if (impact.rainRisk) parts.push('Rain risk')
  if (impact.windOut) parts.push('Wind blowing out')
  if (impact.windIn) parts.push('Wind blowing in')
  if (impact.boostRuns) parts.push('Heat may boost runs')
  if (impact.suppressRuns) parts.push('Cool/rain may suppress runs')
  return parts.length ? parts.join(', ') : 'Neutral conditions'
}
