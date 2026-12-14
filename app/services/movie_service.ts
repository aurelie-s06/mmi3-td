import type Movie from '#models/movie'
import tmdb, { type TmdbMovie } from '#services/tmdb_service'
import { DateTime } from 'luxon'

export interface MovieChange {
  column: string
  before: unknown
  after: unknown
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
