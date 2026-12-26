// Démarrage du backend sur Render (plan gratuit, voir docs/RENDER.md).
//
// Avec 0,1 CPU, Medusa met plusieurs minutes à démarrer et la première mise en
// place dépasse les 15 minutes que Render accorde. Ce lanceur ouvre donc le port
// tout de suite, prépare la base (migrations, compte admin, clé publique) une fois
// par version déployée, lance Medusa sur un port interne et lui transmet les requêtes.
import { spawn } from "node:child_process"
import http from "node:http"

const MEDUSA = "/app/node_modules/.bin/medusa"
const SETUP = "/app/apps/backend/render/setup.mjs"
const PORT = Number(process.env.PORT || 10000)
const MEDUSA_PORT = 9000
const MAX_ATTEMPTS = 3
const KEEP_AWAKE_MS = 5 * 60 * 1000

const url = process.env.MEDUSA_BACKEND_URL || process.env.RENDER_EXTERNAL_URL
const { ADMIN_EMAIL, ADMIN_PASSWORD, ...baseEnv } = process.env
const env = {
  ...baseEnv,
  MEDUSA_BACKEND_URL: url,
  ADMIN_CORS: process.env.ADMIN_CORS || url,
  STORE_CORS: process.env.STORE_CORS || url,
  AUTH_CORS: process.env.AUTH_CORS || process.env.STORE_CORS || url,
}

let ready = false
let step = "Démarrage"
let child = null

const waitingPage = () => `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width"><meta http-equiv="refresh" content="15"><title>Infusette</title></head>
<body style="font-family:sans-serif;text-align:center;padding:20vh 1rem;background:#fffbea;color:#0b4f5c">
<h1>Infusette démarre…</h1><p>${step}. La page se recharge toute seule.</p></body></html>`

const agent = new http.Agent({ keepAlive: true, maxSockets: 50 })

const server = http.createServer((req, res) => {
  // Contrôle de Render : le lanceur répond toujours, il s'arrête si Medusa s'arrête.
  if (req.url === "/render-health") return res.end("OK")
  if (!ready) {
    res.writeHead(503, { "content-type": "text/html; charset=utf-8", "retry-after": "15" })
    return res.end(waitingPage())
  }
  const upstream = http.request(
    { host: "127.0.0.1", port: MEDUSA_PORT, method: req.method, path: req.url, headers: req.headers, agent },
    (reply) => {
      res.writeHead(reply.statusCode, reply.rawHeaders)
      reply.pipe(res)
    }
  )
  upstream.on("error", () => {
    if (res.headersSent) return res.destroy()
    res.writeHead(502).end()
  })
  res.on("close", () => upstream.destroy())
  req.pipe(upstream)
})

/** Lance une commande ; `quiet` masque sa sortie (données du compte admin). */
const run = (command, args, { quiet = false, extraEnv = {} } = {}) =>
  new Promise((resolve) => {
    child = spawn(command, args, {
      env: { ...env, ...extraEnv },
      stdio: ["ignore", quiet ? "ignore" : "inherit", quiet ? "ignore" : "inherit"],
    })
    child.on("error", () => resolve(1))
    child.on("exit", (code) => resolve(code ?? 1))
  })

const must = async (label, command, args, options) => {
  step = label
  console.log(`Infusette : ${label}…`)
  // Les étapes peuvent être relancées sans risque ; un délai dépassé est fréquent sur 0,1 CPU.
  for (let attempt = 1; ; attempt++) {
    const code = await run(command, args, options)
    if (code === 0) return
    if (attempt === MAX_ATTEMPTS) throw new Error(`échec de l'étape « ${label} » (code ${code})`)
    console.error(`Infusette : « ${label} » a échoué (code ${code}), nouvel essai…`)
  }
}

const setup = (command) => run("node", [SETUP, command], { extraEnv: { ADMIN_EMAIL: ADMIN_EMAIL ?? "" } })

for (const signal of ["SIGTERM", "SIGINT"]) {
  process.on(signal, () => {
    child?.kill(signal)
    setTimeout(() => process.exit(0), 10_000).unref()
    child ? child.once("exit", () => process.exit(0)) : process.exit(0)
  })
}

server.listen(PORT, "0.0.0.0", () => console.log(`Infusette : port ${PORT} ouvert`))

// Une mise en veille au milieu des migrations les interromprait : rester éveillé jusqu'au démarrage.
const keepAwake = setInterval(() => fetch(`${url}/render-health`).catch(() => {}), KEEP_AWAKE_MS)

try {
  // Code 1 : version à préparer. Autre code : base injoignable.
  const state = await setup("is-ready")
  if (state > 1) throw new Error("base de données injoignable")
  if (state === 1) {
    await must("Préparation de la base (plusieurs minutes la première fois)", MEDUSA, ["db:migrate"])
    if (ADMIN_EMAIL && ADMIN_PASSWORD && (await setup("has-admin")) === 1) {
      await must("Création du compte administrateur", MEDUSA, ["user", "-e", ADMIN_EMAIL, "-p", ADMIN_PASSWORD], {
        quiet: true,
      })
    }
    await must("Finalisation", "node", [SETUP, "finish"])
  }

  step = "Lancement de Medusa"
  console.log(`Infusette : ${step}…`)
  const stopped = run(MEDUSA, ["start"], { extraEnv: { PORT: String(MEDUSA_PORT) } })
  stopped.then((code) => {
    console.error(`Infusette : Medusa s'est arrêté (code ${code})`)
    process.exit(code || 1)
  })
  while (!ready) {
    await new Promise((r) => setTimeout(r, 1000))
    ready = await fetch(`http://127.0.0.1:${MEDUSA_PORT}/health`).then((r) => r.ok, () => false)
  }
  clearInterval(keepAwake)
  console.log("Infusette : prêt")
} catch (error) {
  console.error(`Infusette : ${error.message}`)
  process.exit(1)
}
