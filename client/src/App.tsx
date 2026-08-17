import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Navigate to="/" replace />} />
        <Route path='/login' element={} />
        <Route path='/user/:id' element={} />
        <Route path='/recipes' element={} />
        <Route path='/list' element={} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
