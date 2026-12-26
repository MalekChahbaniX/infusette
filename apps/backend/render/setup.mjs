// Petites opérations SQL du démarrage sur Render (voir start.mjs).
// En SQL direct : relancer la CLI Medusa pour chacune prendrait plus d'une minute sur 0,1 CPU.
import pg from "pg"

const VERSION = process.env.RENDER_GIT_COMMIT || "local"
const KEY = process.env.MEDUSA_PUBLISHABLE_KEY

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : false,
})

const commands = {
  /** Code 0 si cette version a déjà été préparée sur cette base. */
  async "is-ready"() {
    const { rows } = await client.query("select to_regclass('public.infusette_render_setup') as t")
    if (!rows[0].t) return false
    const done = await client.query("select 1 from infusette_render_setup where version = $1", [VERSION])
    return done.rowCount > 0
  },

  /** Code 0 si le compte ADMIN_EMAIL existe déjà. */
  async "has-admin"() {
    const { rowCount } = await client.query(
      'select 1 from "user" where lower(email) = lower($1) and deleted_at is null',
      [process.env.ADMIN_EMAIL]
    )
    return rowCount > 0
  },

  /** Donne à la clé publique la valeur connue de la boutique, puis marque la version comme prête. */
  async finish() {
    if (KEY) {
      const { rowCount } = await client.query(
        `update api_key set token = $1, redacted = $2, updated_at = now()
         where id = (select id from api_key
                     where type = 'publishable' and revoked_at is null and deleted_at is null
                     order by created_at limit 1)`,
        [KEY, `${KEY.slice(0, 6)}***${KEY.slice(-3)}`]
      )
      if (!rowCount) throw new Error("Aucune clé publique dans la base")
    }
    await client.query(
      "create table if not exists infusette_render_setup (version text primary key, done_at timestamptz default now())"
    )
    await client.query("insert into infusette_render_setup (version) values ($1) on conflict do nothing", [VERSION])
    return true
  },
}

// Codes de sortie : 0 oui / fait, 1 non, 2 erreur.
let code = 2
try {
  await client.connect()
  code = (await commands[process.argv[2]]()) ? 0 : 1
} catch (error) {
  console.error(`Infusette setup (${process.argv[2]}) : ${error.message}`)
} finally {
  await client.end().catch(() => {})
}
process.exitCode = code
