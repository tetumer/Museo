import { useState, useEffect } from 'react'
import { API } from '../config.js'
const IMG_URL = 'https://dlnusibbbhawniagkcyc.supabase.co/storage/v1/object/public/arts/'
function Top(){
    const [top, setTop] = useState(null)
    
  useEffect(() => {
    fetch(`${API}/top`)
    .then(res => res.json())
    .then(data => setTop(data))
  }, [])
      return (
        <div className="top">
            {top && top.map((art, i) => (
            <div className="top-row" key={art.id}>
                {i + 1}.
                <img src={IMG_URL + art.filename} />
                {art.title} {art.elo}
            </div>
            ))}
        </div>
    )
}
export default Top