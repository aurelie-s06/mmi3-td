import ImportUpcomingMovies from '#jobs/import_upcoming_movies'
import { importUpcoming } from '#services/movie_service'
import { BaseCommand, flags } from '@adonisjs/core/ace'

export default class MoviesUpcoming extends BaseCommand {
  static commandName = 'movies:upcoming'
  static description = 'Importe les prochaines sorties en France depuis TMDB'
  static options = { startApp: true }

  @flags.boolean({ description: "Confie l'import au worker" })
  declare queue: boolean

  async run() {
    if (this.queue) {
      await ImportUpcomingMovies.dispatch({})
      this.logger.success('Import des prochaines sorties ajouté à la file')
      return
    }

    const { added, updated } = await importUpcoming()
    this.logger.success(`${added} films ajoutés, ${updated} films mis à jour`)
  }
}
