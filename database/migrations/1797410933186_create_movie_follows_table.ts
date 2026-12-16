import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'movie_follows'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.integer('user_id').notNullable().references('users.id').onDelete('CASCADE')
      table.integer('movie_id').notNullable().references('movies.id').onDelete('CASCADE')
      table.timestamp('notified_at').nullable() //Permet de savoir quandl'alerte a été envoyé
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
      table.unique(['user_id', 'movie_id']) //Empêche de suivre deux fois le même film
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
