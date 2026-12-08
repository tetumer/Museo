require('dotenv').config()
const express = require('express')
const cors = require('cors')
const { createClient } = require('@supabase/supabase-js')
const app = express()
app.set('trust proxy', 1)
const supabase = createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SECRET_KEY)
const multer = require('multer')
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } })
const sharp = require('sharp')
const rateLimit = require('express-rate-limit')
const crypto = require('crypto')
app.use(cors())
app.use(express.json())



function calcElo(winnerElo, loserElo) { 
  const expected = 1 / (1 + 10 ** ((loserElo - winnerElo) / 400))
  const change = 32 * (1 - expected) 
    return { newWinner: Math.round(winnerElo + change) , newLoser: Math.round(loserElo - change)}
 }

app.get('/images', async (req, res) => {
const { data, error } = await supabase.from('images').select('*')
if (error) return res.status(500).json({ error: error.message })
res.json(data)

 })


app.get('/match', async (req, res) => {
const {data, error} = await supabase.from('images').select("id, title, filename, elo")
if (error) return res.status(500).json({ error: error.message })
if(data.length<2) return res.status(400).json({error: 'Not enough arts'})
const first = data[Math.floor(Math.random() * data.length)]
let window = 100
let candidates = data.filter(art => art.id !== first.id && Math.abs(art.elo-first.elo) <= window)
while (candidates.length === 0) {
  window = window * 2
  candidates = data.filter(art => art.id !== first.id && Math.abs(art.elo - first.elo) <= window)
}
const second = candidates[Math.floor(Math.random() * candidates.length)]
res.json([first, second])
})
const voteLimiter = rateLimit({ windowMs: 60 * 1000, limit: 30 })
app.post('/vote', voteLimiter, async (req, res) => {
  const { winnerId, loserId } = req.body
  if (!winnerId || !loserId || winnerId === loserId) return res.status(400).json({ error: 'Bad vote' })
  const ipHash = crypto.createHash('sha256').update(req.ip).digest('hex')
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const { count } = await supabase.from('vote_log').select('*', { count: 'exact', head: true }).eq('ip_hash', ipHash).gte('created_at', since)
  if (count >= 20) return res.status(429).json({ error: 'Daily vote limit reached' })
  const { data, error } = await supabase.from('images').select('id, elo, times_rated').in('id', [winnerId, loserId])
  if (error) return res.status(500).json({ error: error.message })
  if (data.length !== 2) return res.status(404).json({ error: 'Art not found' })

  const winner = data.find(art => art.id === winnerId)
  const loser = data.find(art => art.id === loserId)
  const result = calcElo(winner.elo, loser.elo)

  await supabase.from('images').update({ elo: result.newWinner, times_rated: winner.times_rated + 1 }).eq('id', winnerId)
  await supabase.from('images').update({ elo: result.newLoser, times_rated: loser.times_rated + 1 }).eq('id', loserId)
  await supabase.from('vote_log').insert({ ip_hash: ipHash })
  res.json(result)
})

app.post('/upload', upload.single('image'), async (req, res) => { 
  const filename = Date.now() + '-' + req.file.originalname
  const name = (req.body.uploader || '').replace(/[^a-zA-Z0-9 ]/g, '').slice(0, 30)
  const svg = Buffer.from('<svg width="400" height="60"><text x="10" y="40" font-size="32" fill="white" fill-opacity="0.6">© ' + name + '</text></svg>')
  let cleaned
  try {
     cleaned = await sharp(req.file.buffer).rotate().resize({ width: 1000, withoutEnlargement: true }).composite([{ input: svg, gravity: 'southeast' }]).toBuffer()
   } catch { 
    return res.status(400).json({ error: 'Not a valid image' })
    }
  
  const { error } = await
  supabase.storage.from('arts').upload(filename, cleaned, { contentType: req.file.mimetype })
  if (error) return res.status(500).json({ error: error.message })
    const { error: dbError } = await supabase.from('images').insert({ title: req.body.title, filename, uploader: req.body.uploader })
  if (dbError) return res.status(500).json({ error: dbError.message })
  res.json({ ok: true, filename })
 })

app.get('/top', async (req, res) => { 
  const { data, error } = await supabase.from('images').select('*').order('elo', { ascending: false }).limit(10)
  if (error) return res.status(500).json({ error: error.message })
   res.json(data)
 })

app.listen(process.env.PORT || 3000, () => console.log('Server running'))
