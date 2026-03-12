import { Routes, Route } from 'react-router'
import { HomePage } from './pages/Homepage'


import './App.css'

function App() {
  

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="checkout" element={<HomePage />} />
    </Routes>
  )
}

export default App
