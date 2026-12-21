import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import queryClient from './lib/queryClient'
import { AuthProvider } from './context/AuthContext'
import { LandingPageCMSProvider } from './context/LandingPageCMSContext'
import { CartProvider } from './context/CartContext'
import './index.css'
import App from './App.jsx'

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || 'Unexpected rendering error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px', background: '#F8FAFC', color: '#0F172A', textAlign: 'center', fontFamily: 'Inter, sans-serif' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '8px' }}>Something went wrong loading this view</h2>
          <p style={{ fontSize: '13px', color: '#64748B', maxWidth: '340px', marginBottom: '16px' }}>{this.state.errorMessage}</p>
          <button
            type="button"
            onClick={() => {
              try {
                localStorage.removeItem('pams_current_view');
                sessionStorage.removeItem('pams_current_view');
                window.location.hash = '';
              } catch (e) {}
              window.location.reload();
            }}
            style={{ padding: '10px 20px', borderRadius: '9999px', background: '#059669', color: '#FFFFFF', fontWeight: 700, fontSize: '13px', border: 'none', cursor: 'pointer' }}
          >
            Reload Home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthProvider>
            <LandingPageCMSProvider>
              <CartProvider>
                <App />
              </CartProvider>
            </LandingPageCMSProvider>
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </AppErrorBoundary>
  </React.StrictMode>,
)
