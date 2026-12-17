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
import Market from './pages/Market'
import Browse from './pages/Browse'
import Listing from './pages/Listing'
import Messages from './pages/Messages'
import Impact from './pages/Impact'
import Orders from './pages/Orders'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="guide" element={<Guide />} />
          <Route path="browse" element={<Browse />} />
          <Route path="listing/:side/:id" element={<Listing />} />
          <Route path="messages" element={<Messages />} />
          <Route path="messages/:id" element={<Messages />} />
          <Route path="orders" element={<Orders />} />
          <Route path="market" element={<Market />} />
          <Route path="impact" element={<Impact />} />
          <Route path="news" element={<News />} />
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
