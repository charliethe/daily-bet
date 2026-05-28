import type { OddsMarket } from '../types'

const ODDS_API_KEY = process.env.ODDS_API_KEY || ''

interface OddsApiResponse {
  id: string
  sport_key: string
  sport_title: string
  commence_time: string
  home_team: string
  away_team: string
  bookmakers: {
    key: string
    title: string
    last_update: string
    markets: {
      key: string
      last_update: string
      outcomes: {
        name: string
        price: number
        point?: number
      }[]
    }[]
  }[]
}

export async function fetchOdds(sport: string, region = 'us'): Promise<OddsMarket[]> {
  if (!ODDS_API_KEY) {
    return []
  }

  try {
    const url = `https://api.the-odds-api.com/v4/sports/${sport}/odds/?apiKey=${ODDS_API_KEY}&regions=${region}&markets=h2h,spreads,totals`
    const res = await fetch(url)
    if (!res.ok) {
      return []
    }
    const data: OddsApiResponse[] = await res.json()
    return parseOddsResponse(data)
  } catch {
    return []
  }
}

function decimalToAmerican(decimal: number): number {
  if (decimal >= 2) {
    return Math.round((decimal - 1) * 100)
  }
  return Math.round(-100 / (decimal - 1))
}

function parseOddsResponse(data: OddsApiResponse[]): OddsMarket[] {
  const markets: OddsMarket[] = []

  for (const game of data) {
    for (const bookmaker of game.bookmakers) {
      for (const market of bookmaker.markets) {
        for (const outcome of market.outcomes) {
          markets.push({
            id: `${game.id}-${bookmaker.key}-${market.key}-${outcome.name}`,
            gameId: game.id,
            sport: game.sport_key,
            bookmaker: bookmaker.key,
            marketKey: market.key,
            outcome: outcome.name,
            price: decimalToAmerican(outcome.price),
            point: outcome.point,
            timestamp: game.commence_time,
            lastUpdate: bookmaker.last_update,
            homeTeam: game.home_team,
            awayTeam: game.away_team,
          })
        }
      }
    }
  }

  return markets
}

export function calculateImpliedProbability(americanOdds: number): number {
  if (americanOdds > 0) {
    return 100 / (americanOdds + 100)
  }
  return Math.abs(americanOdds) / (Math.abs(americanOdds) + 100)
}

export function removeVig(probabilities: number[]): number[] {
  const totalVigorish = probabilities.reduce((a, b) => a + b, 0)
  return probabilities.map((p) => p / totalVigorish)
}

export function estimateFairOdds(probability: number): number {
  if (probability >= 0.5) {
    return Math.round(-(probability / (1 - probability)) * 100)
  }
  return Math.round(((1 - probability) / probability) * 100)
}

export function getTeamName(raw: string): string {
  return raw
}
