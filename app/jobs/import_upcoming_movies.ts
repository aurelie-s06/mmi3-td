import { importUpcoming } from '#services/movie_service'
import logger from '@adonisjs/core/services/logger'
import { exponentialBackoff, Job } from '@adonisjs/queue'

export default class ImportUpcomingMovies extends Job {
  static options = {
    queue: 'tmdb',
    maxRetries: 3,
    retry: { backoff: exponentialBackoff({ baseDelay: '10s' }) },
  }

  async execute() {
    const { added, updated } = await importUpcoming()
    logger.info(`Prochaines sorties : ${added} ajoutés, ${updated} mis à jour`)
  }

  async failed(error: Error) {
    logger.error(`Échec de l'import des prochaines sorties : ${error.message}`)
  }
}
