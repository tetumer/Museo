import { useState } from 'react'
import { API } from '../config.js'
function Upload() { 
    const [uploader, setUploader] = useState('')
    const [title, setTitle] = useState('')
    const [file, setFile] = useState(null)
    const [uploading, setUploading] = useState(false)
      
    function upload() {
    if (!file || uploading) return
    setUploading(true)
    const form = new FormData()
    form.append('image', file)
    form.append('uploader', uploader)
    form.append('title', title)

    fetch(`${API}/upload`, { method: 'POST', body: form })
      .then(() => {
        setUploader('')
        setTitle('')
        setFile(null)
        setUploading(false)
      })
  }
  return (
      <div className="upload"> 
          <input value={uploader} onChange={e => setUploader(e.target.value)} placeholder="Your name" />
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Art title" />
          <input key={uploading} type="file" onChange={e => setFile(e.target.files[0])} />
          <button onClick={upload}>Upload</button>
          <small>You keep all rights to your art. By uploading, you only allow it to be shown on this site.</small>
      </div>
  )
} 
export default Upload