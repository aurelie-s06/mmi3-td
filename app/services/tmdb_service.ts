import env from '#start/env'
import ky, { type KyInstance } from 'ky'

/**
 * https://developer.themoviedb.org/reference/movie-popular-list
 */
export interface TmdbMovie {
  id: number
  title: string
  original_title: string
  overview: string
  poster_path: string | null
  backdrop_path: string | null
  release_date: string
  vote_average: number
  vote_count: number
  popularity: number
  original_language: string
}

/**
 * Dates de sortie d'un film dans un pays.
 * Type 2 : sortie en salle limitée, type 3 : sortie en salle.
 */
interface TmdbCountryReleases {
  iso_3166_1: string
  release_dates: { type: number; release_date: string }[]
}

export class TmdbService {
  #client: KyInstance

  constructor() {
    this.#client = ky.create({
      prefix: env.get('TMDB_BASE_URL'),
      headers: {
        Authorization: `Bearer ${env.get('TMDB_READ_ACCESS_TOKEN').release()}`,
        Accept: 'application/json',
      },
    })
  }

  /**
   * Récupère une page de films populaires (20 films par page).
   */
  async popular(page: number = 1): Promise<TmdbMovie[]> {
    const response = await this.#client
      .get('movie/popular', { searchParams: { page, language: 'fr-FR' } })
      .json<{ results: TmdbMovie[] }>()

    return response.results
  }

  /**
   * Récupère une page des prochaines sorties en salle en France.
   * https://developer.themoviedb.org/reference/movie-upcoming-list
   */
  async upcoming(page: number = 1) {
    return this.#client
      .get('movie/upcoming', { searchParams: { page, language: 'fr-FR', region: 'FR' } })
      .json<{ results: TmdbMovie[]; total_pages: number }>()
  }

  /**
   * Récupère le détail d'un film, avec sa date de sortie en salle en France.
   * https://developer.themoviedb.org/reference/movie-details
   */
  async find(tmdbId: number): Promise<TmdbMovie> {
    const movie = await this.#client
      .get(`movie/${tmdbId}`, {
        searchParams: { language: 'fr-FR', append_to_response: 'release_dates' },
      })
      .json<TmdbMovie & { release_dates: { results: TmdbCountryReleases[] } }>()

    const france = movie.release_dates.results.find((country) => country.iso_3166_1 === 'FR')
    const frenchDates = (france?.release_dates ?? [])
      .filter((release) => release.type === 2 || release.type === 3)
      .map((release) => release.release_date.slice(0, 10))
      .sort()

    // Sans sortie en salle en France, on garde la date donnée par TMDB
    return { ...movie, release_date: frenchDates[0] ?? movie.release_date }
  }
}

export default new TmdbService()
