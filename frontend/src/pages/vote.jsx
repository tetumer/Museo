import { useState, useEffect } from 'react'
const IMG_URL = 'https://dlnusibbbhawniagkcyc.supabase.co/storage/v1/object/public/arts/'
function Vote() {
  const [pair, setPair] = useState(null)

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
  
  useEffect(() => {
    loadPair()
  }, [])

  if (!pair) return <p>Loading...</p>
  return (
    <div>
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
    </div>
  )
}
export default Vote