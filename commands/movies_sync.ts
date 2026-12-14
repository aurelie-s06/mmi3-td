import UpdateAllMovies from '#jobs/update_all_movies'
import UpdateMovie from '#jobs/update_movie'
import Movie from '#models/movie'
import { updateFromTmdb } from '#services/movie_service'
import { args, BaseCommand, flags } from '@adonisjs/core/ace'
import { HTTPError } from 'ky'
import { DateTime } from 'luxon'

export default class MoviesSync extends BaseCommand {
  static commandName = 'movies:sync'
  static description = 'Met à jour un film ou tout le catalogue depuis TMDB'
  static options = { startApp: true }

  @args.string({ description: 'Identifiant du film en base', required: false })
  declare id?: string

  @flags.boolean({ description: 'Confie la mise à jour du film au worker' })
  declare queue: boolean

  @flags.boolean({ description: 'Met à jour tous les films' })
  declare all: boolean

  async run() {
    if (this.all) {
      await UpdateAllMovies.dispatch({})
      this.logger.success('Mise à jour complète ajoutée à la file')
      return
    }

    if (!this.id) {
      return this.fail("Indiquez l'identifiant d'un film ou l'option --all")
    }

    const movie = await Movie.find(this.id)
    if (!movie) {
      return this.fail(`Aucun film avec l'identifiant ${this.id}`)
    }

    if (this.queue) {
      await UpdateMovie.dispatch({ movieId: movie.id })
      this.logger.success(`Mise à jour de « ${movie.title} » ajoutée à la file`)
      return
    }

    await this.updateNow(movie)
  }

  /**
   * Met à jour le film tout de suite et affiche les changements.
   */
  private async updateNow(movie: Movie) {
    try {
      const changes = await updateFromTmdb(movie)

      if (changes.length === 0) {
        this.logger.info(`« ${movie.title} » est déjà à jour`)
        return
      }

      const table = this.ui.table().head(['Colonne', 'Avant', 'Après'])
      for (const change of changes) {
        table.row([change.column, this.format(change.before), this.format(change.after)])
      }
      table.render()
    } catch (error) {
      if (error instanceof HTTPError && error.response.status === 404) {
        return this.fail(`« ${movie.title} » est introuvable sur TMDB`)
      }
      throw error
    }
  }

  /**
   * Prépare une valeur pour le tableau : dates lisibles, textes longs tronqués.
   */
  private format(value: unknown) {
    const text = value instanceof DateTime ? value.toISODate()! : String(value ?? '-')
    return text.length > 50 ? `${text.slice(0, 50)}…` : text
  }

  /**
   * Affiche une erreur et termine avec un code de sortie non nul.
   */
  private fail(message: string) {
    this.logger.error(message)
    this.exitCode = 1
  }
}
