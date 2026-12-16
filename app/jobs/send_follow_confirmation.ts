import MovieFollow from '#models/movie_follow'
import logger from '@adonisjs/core/services/logger'
import mail from '@adonisjs/mail/services/main'
import { exponentialBackoff, Job } from '@adonisjs/queue'

export default class SendFollowConfirmation extends Job<{ followId: number }> {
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

    // Suivi annulé entre-temps : rien à envoyer
    if (!follow) return

    const { user, movie } = follow

    await mail.send((message) => {
      message
        .to(user.email)
        .subject(`Vous suivez « ${movie.title} »`)
        .text(
          `Bonjour,\n\nVous recevrez un email à la sortie de « ${movie.title} », le ${movie.releaseDateText}.\n\nCiné-club`
        )
    })
  }

  async failed(error: Error) {
    logger.error(`Échec de la confirmation du suivi ${this.payload.followId} : ${error.message}`)
  }
}
