import SendFollowConfirmation from '#jobs/send_follow_confirmation'
import Movie from '#models/movie'
import MovieFollow from '#models/movie_follow'
import { isUpcoming } from '#services/movie_service'
import type { HttpContext } from '@adonisjs/core/http'

export default class MovieFollowsController {
  async store({ params, auth, session, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const movie = await Movie.findOrFail(params.movie_id)

    if (!isUpcoming(movie)) {
      session.flash('error', 'Ce film est déjà sorti')
      return response.redirect().back()
    }

    const follow = await MovieFollow.firstOrCreate({ userId: user.id, movieId: movie.id })

    // $isLocal : le suivi vient d'être créé, il n'existait pas avant
    if (follow.$isLocal) {
      await SendFollowConfirmation.dispatch({ followId: follow.id })
    }

    return response.redirect().back()
  }

  async destroy({ params, auth, response }: HttpContext) {
    const user = auth.getUserOrFail()

    await MovieFollow.query().where({ userId: user.id, movieId: params.movie_id }).delete()

    return response.redirect().back()
  }
}
