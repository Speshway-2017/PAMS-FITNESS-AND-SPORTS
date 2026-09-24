import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { LandingPageCMSProvider } from './context/LandingPageCMSContext'
import { CartProvider } from './context/CartContext'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <LandingPageCMSProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </LandingPageCMSProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
