import Movie from '#models/movie'
import { todayInParis } from '#services/movie_service'
import MovieTransformer from '#transformers/movie_transformer'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * Minimum amount of TMDB votes required for a movie to show up in the
 * "top rated" rail, so a single enthusiastic voter cannot push a movie
 * to the top of the list.
 */
const MIN_VOTES_FOR_TOP_RATED = 500

export default class HomeController {
  async index({ inertia }: HttpContext) {
    const today = todayInParis()

    // La bannière ne montre que des films déjà sortis
    const featured = await Movie.query()
      .whereNotNull('backdropPath')
      .where('releaseDate', '<=', today)
      .orderBy('popularity', 'desc')
      .first()

    const [popular, upcoming, newest, topRated] = await Promise.all([
      // Le film de la bannière n'est pas répété dans ce rail
      Movie.query()
        .whereNot('id', featured?.id ?? 0)
        .orderBy('popularity', 'desc')
        .limit(6),

      Movie.query()
        .where('releaseDate', '>', today)
        .orderBy('releaseDate', 'asc')
        .orderBy('popularity', 'desc')
        .limit(6),

      Movie.query()
        .whereNotNull('releaseDate')
        .where('releaseDate', '<=', today)
        .orderBy('releaseDate', 'desc')
        .limit(6),

      Movie.query()
        .where('voteCount', '>=', MIN_VOTES_FOR_TOP_RATED)
        .orderBy('voteAverage', 'desc')
        .limit(6),
    ])

    return inertia.render('home', {
      featured: MovieTransformer.transform(featured),
      popular: MovieTransformer.transform(popular).useVariant('toSummary'),
      upcoming: MovieTransformer.transform(upcoming).useVariant('toSummary'),
      newest: MovieTransformer.transform(newest).useVariant('toSummary'),
      topRated: MovieTransformer.transform(topRated).useVariant('toSummary'),
    })
  }
}
