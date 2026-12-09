import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './index.css'
import './i18n'
import Layout from './components/Layout'
import Home from './pages/Home'
import Guide from './pages/Guide'
import { About } from './pages/Simple'
import { Account, Login, Signup } from './pages/Auth'
import { AuthProvider } from './lib/auth'
import Admin from './pages/Admin'
import News from './pages/News'
import Business from './pages/Business'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="guide" element={<Guide />} />
          <Route path="news" element={<News />} />
          <Route path="business" element={<Business />} />
          <Route path="about" element={<About />} />
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Signup />} />
          <Route path="account" element={<Account />} />
          <Route path="admin" element={<Admin />} />
        </Route>
      </Routes>
    </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
)
