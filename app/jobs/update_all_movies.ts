import UpdateMovie from '#jobs/update_movie'
import Movie from '#models/movie'
import { Job } from '@adonisjs/queue'

export default class UpdateAllMovies extends Job {
  static options = { queue: 'tmdb' }

  async execute() {
    const movies = await Movie.query().select('id')

    await UpdateMovie.dispatchMany(movies.map((movie) => ({ movieId: movie.id })))
  }
}
