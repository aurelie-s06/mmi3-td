import UpdateAllMovies from '#jobs/update_all_movies'

// Mise à jour du catalogue chaque nuit à 3h, heure de Paris
await UpdateAllMovies.schedule({})
  .id('update-all-movies')
  .cron('0 3 * * *')
  .timezone('Europe/Paris')
  .run()
