import Movie from '#models/movie'
import MovieFollow from '#models/movie_follow'
import tmdb, { type TmdbMovie } from '#services/tmdb_service'
import { DateTime } from 'luxon'

const MAX_UPCOMING_PAGES = 5

export interface MovieChange {
  column: string
  before: unknown
  after: unknown
}

/**
 * Date du jour à Paris, au format AAAA-MM-JJ (le serveur tourne en UTC).
 */
export function todayInParis() {
  return DateTime.now().setZone('Europe/Paris').toISODate()!
}

/**
 * Le film n'est pas encore sorti.
 */
export function isUpcoming(movie: Movie) {
  return movie.releaseDate !== null && movie.releaseDate.toISODate()! > todayInParis()
}

/**
 * Suivis dont le film est sorti (aujourd'hui ou avant) et dont l'alerte n'est pas envoyée.
 */
export function findPendingAlerts() {
  return MovieFollow.query()
    .whereNull('notifiedAt')
    .whereHas('movie', (movies) => movies.where('releaseDate', '<=', todayInParis()))
    .preload('user')
    .preload('movie')
}

/**
 * Convertit un film TMDB en attributs du modèle Movie.
 */
export function toMovieAttributes(movie: TmdbMovie) {
  return {
    tmdbId: movie.id,
    title: movie.title,
    originalTitle: movie.original_title,
    overview: movie.overview || null,
    posterPath: movie.poster_path,
    backdropPath: movie.backdrop_path,
    releaseDate: movie.release_date ? DateTime.fromISO(movie.release_date) : null,
    voteAverage: movie.vote_average,
    voteCount: movie.vote_count,
    popularity: movie.popularity,
    originalLanguage: movie.original_language,
  }
}

/**
 * Met à jour un film depuis TMDB et renvoie les colonnes modifiées.
 */
export async function updateFromTmdb(movie: Movie): Promise<MovieChange[]> {
  const tmdbMovie = await tmdb.find(movie.tmdbId)
  movie.merge(toMovieAttributes(tmdbMovie))

  // À lire avant save() : ensuite, Lucid considère que plus rien n'a changé
  const changes = Object.keys(movie.$dirty).map((column) => ({
    column,
    before: movie.$original[column],
    after: movie.$dirty[column],
  }))

  if (changes.length > 0) {
    await movie.save()
  }

  return changes
}

/**
 * Importe les prochaines sorties en France et compte les films ajoutés et modifiés.
 */
export async function importUpcoming() {
  const today = todayInParis()
  let added = 0
  let updated = 0

  for (let page = 1; page <= MAX_UPCOMING_PAGES; page++) {
    const { results, total_pages: totalPages } = await tmdb.upcoming(page)

    for (const tmdbMovie of results) {
      // Les dates AAAA-MM-JJ se comparent comme du texte
      if (tmdbMovie.release_date < today) continue

      const movie = await Movie.firstOrNew({ tmdbId: tmdbMovie.id })
      movie.merge(toMovieAttributes(tmdbMovie))

      if (!movie.$isPersisted) added++
      else if (movie.$isDirty) updated++

      await movie.save()
    }

    if (page >= totalPages) break
  }

  return { added, updated }
}
