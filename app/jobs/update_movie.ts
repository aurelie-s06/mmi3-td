import Movie from '#models/movie'
import { updateFromTmdb } from '#services/movie_service'
import logger from '@adonisjs/core/services/logger'
import { exponentialBackoff, Job } from '@adonisjs/queue'
import { HTTPError } from 'ky'

export default class UpdateMovie extends Job<{ movieId: number }> {
  static options = {
    queue: 'tmdb',
    maxRetries: 3,
    retry: { backoff: exponentialBackoff({ baseDelay: '10s' }) },
  }

  async execute() {
    const movie = await Movie.find(this.payload.movieId)

    // Film supprimé de la base entre-temps : rien à faire
    if (!movie) return

    try {
      await updateFromTmdb(movie)
    } catch (error) {
      // Film supprimé chez TMDB : inutile de réessayer
      if (error instanceof HTTPError && error.response.status === 404) {
        logger.warn(`Film ${movie.id} introuvable sur TMDB`)
        return
      }

      // Autre erreur : la file réessaiera plus tard
      throw error
    }
  }

  async failed(error: Error) {
    logger.error(`Échec de la mise à jour du film ${this.payload.movieId} : ${error.message}`)
  }
}
