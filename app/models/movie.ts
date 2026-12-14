import env from '#start/env'
import { MovieSchema } from '#database/schema'

export default class Movie extends MovieSchema {
  get posterUrl(): string | null {
    return this.posterPath ? `${env.get('TMDB_IMAGE_BASE_URL')}/w500${this.posterPath}` : null
  }

  get backdropUrl(): string | null {
    return this.backdropPath ? `${env.get('TMDB_IMAGE_BASE_URL')}/w1280${this.backdropPath}` : null
  }

  get releaseYear(): number | null {
    return this.releaseDate ? this.releaseDate.year : null
  }

  /**
   * Date de sortie en toutes lettres, par exemple « 9 décembre 2026 ».
   */
  get releaseDateText(): string | null {
    if (!this.releaseDate) return null
    return this.releaseDate.setLocale('fr').toFormat('d MMMM yyyy').replace(/^1 /, '1er ')
  }
}
