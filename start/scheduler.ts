import ImportUpcomingMovies from '#jobs/import_upcoming_movies'
import NotifyMovieReleases from '#jobs/notify_movie_releases'
import UpdateAllMovies from '#jobs/update_all_movies'

// Import des prochaines sorties à 1h, avant la mise à jour du catalogue
await ImportUpcomingMovies.schedule({})
  .id('import-upcoming-movies')
  .cron('0 1 * * *')
  .timezone('Europe/Paris')
  .run()

// Mise à jour du catalogue chaque nuit à 3h, heure de Paris
await UpdateAllMovies.schedule({})
  .id('update-all-movies')
  .cron('0 3 * * *')
  .timezone('Europe/Paris')
  .run()

// Alertes de sortie à 8h, après la mise à jour du catalogue
await NotifyMovieReleases.schedule({})
  .id('notify-movie-releases')
  .cron('0 8 * * *')
  .timezone('Europe/Paris')
  .run()
