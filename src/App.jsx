import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Transaction from './pages/Transaction'
import Statistics from './pages/Statistics'
import Category from './pages/Category'
import Profile from './pages/Profile'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/transactions" element={<Transaction />} />
      <Route path="/statistics" element={<Statistics />} />
      <Route path="/categories" element={<Category />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App
