import { Routes, Route, Link } from 'react-router-dom'
import  Vote from './pages/Vote.jsx'
import Top from './pages/Top.jsx'
import Upload from './pages/Upload.jsx'
function App() {
  return(
    <div>
      <nav>
        <Link to="/">Vote</Link>
        <Link to="/top">Top 10</Link> 
        <Link to="/upload">Upload</Link>

      </nav>
      <Routes> 
        <Route path="/" element={<Vote />} />
        <Route path="/top" element={<Top />} />
        <Route path="/upload" element={<Upload />} />
      </Routes>
    </div>

  )
}
export default App