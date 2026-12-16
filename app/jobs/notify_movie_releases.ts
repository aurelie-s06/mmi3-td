import SendReleaseAlert from '#jobs/send_release_alert'
import { findPendingAlerts } from '#services/movie_service'
import { Job } from '@adonisjs/queue'

export default class NotifyMovieReleases extends Job {
  static options = { queue: 'mails' }

  async execute() {
    const follows = await findPendingAlerts()

    for (const follow of follows) {
      // dedup : pas de deuxième job si celui de ce suivi est déjà en file
      await SendReleaseAlert.dispatch({ followId: follow.id }).dedup({ id: `alert-${follow.id}` })
    }
  }
}
