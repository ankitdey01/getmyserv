import express from 'express'
import providers from './providers.json' with { type: 'json' }

export const app = express()
app.get('/api/providers', (req, res) => res.json(providers))
app.use(express.static('dist'))

if (import.meta.main) {
  const port = process.env.PORT || 3000
  app.listen(port, () => console.log(`GetMyServ is running at http://localhost:${port}`))
}
