import { useState, useEffect } from 'react'
const IMG_URL = 'https://dlnusibbbhawniagkcyc.supabase.co/storage/v1/object/public/arts/'
function App() {
  const [pair, setPair] = useState(null)
  const [uploader, setUploader] = useState('')
  const [title, setTitle] = useState('')
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [top, setTop] = useState(null)
  const [showTop, setShowTop] = useState(false)

  function loadPair() {
    fetch('http://localhost:3000/match')
      .then(res => res.json())
      .then(data => setPair(data))
  }

  function vote(winnerId, loserId) {
    fetch('http://localhost:3000/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ winnerId, loserId })
    }).then(() => loadPair())
  }
  function loadTop() { 
    fetch('http://localhost:3000/top')
    .then(res => res.json())  
    .then(data => setTop(data))
  }

  function upload() {
    if (!file || uploading) return
    setUploading(true)
    const form = new FormData()
    form.append('image', file)
    form.append('uploader', uploader)
    form.append('title', title)

    fetch('http://localhost:3000/upload', { method: 'POST', body: form })
      .then(() => {
        loadPair()
        setUploader('')
        setTitle('')
        setFile(null)
        setUploading(false)
      })
  }
  

  useEffect(() => {
    loadPair()
  }, [])

  if (!pair) return <p>Loading...</p>
if (showTop) return (
  <div className="top">
    <button onClick={() => setShowTop(false)}>Back to voting</button>
    {top && top.map((art, i) => (
      <div className="top-row" key={art.id}>
        {i + 1}.
        <img src={IMG_URL + art.filename} />
        {art.title} {art.elo}
      </div>
    ))}
  </div>
)
  return (
    <div>
      <button onClick={() => { loadTop(); setShowTop(!showTop) }}>{showTop ? 'Back to voting' : 'Top 10'}</button>
      <div className="pair">
        <button onClick={() => vote(pair[0].id, pair[1].id)}>
          <img src={IMG_URL + pair[0].filename}  />
          {pair[0].title} {pair[0].elo}
        </button>
        <button onClick={() => vote(pair[1].id, pair[0].id)}>
          <img src={IMG_URL + pair[1].filename}  />
          {pair[1].title} {pair[1].elo}
        </button>
      </div>
      <div className="upload"> 
          <input value={uploader} onChange={e => setUploader(e.target.value)} placeholder="Your name" />
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Art title" />
          <input key={uploading} type="file" onChange={e => setFile(e.target.files[0])} />
          <button onClick={upload}>Upload</button>
          <small>You keep all rights to your art. By uploading, you only allow it to be shown on this site.</small>
      </div>
    </div>
  )
}
export default App