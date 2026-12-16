import MovieFollow from '#models/movie_follow'
import { isUpcoming } from '#services/movie_service'
import logger from '@adonisjs/core/services/logger'
import mail from '@adonisjs/mail/services/main'
import { exponentialBackoff, Job } from '@adonisjs/queue'
import { DateTime } from 'luxon'

export default class SendReleaseAlert extends Job<{ followId: number }> {
  static options = {
    queue: 'mails',
    maxRetries: 3,
    retry: { backoff: exponentialBackoff({ baseDelay: '10s' }) },
  }

  async execute() {
    const follow = await MovieFollow.query()
      .where('id', this.payload.followId)
      .preload('user')
      .preload('movie')
      .first()

    // Suivi annulé, alerte déjà envoyée ou sortie repoussée : rien à envoyer
    if (!follow || follow.notifiedAt || isUpcoming(follow.movie)) return

    const { user, movie } = follow

    await mail.send((message) => {
      message
        .to(user.email)
        .subject(`« ${movie.title} » est au cinéma`)
        .text(
          `Bonjour,\n\n« ${movie.title} » est au cinéma depuis le ${movie.releaseDateText}.\n\nCiné-club`
        )
    })

    // Après l'envoi : si l'email échoue, l'alerte n'est pas marquée comme envoyée
    follow.notifiedAt = DateTime.now()
    await follow.save()
  }

  async failed(error: Error) {
    logger.error(`Échec de l'alerte du suivi ${this.payload.followId} : ${error.message}`)
  }
}
