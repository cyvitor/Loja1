import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import App from './App.jsx'
import AdminApp from './ssa/AdminApp.jsx'
import './index.css'

// Base path: se VITE_BASE_PATH estiver definido, usa ele; senão usa / (raiz)
// Em produção em subdiretório: definir VITE_BASE_PATH=/fanaticos/fanaticos_frontend/ no build
const BASE_PATH = import.meta.env.VITE_BASE_PATH || '/'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter basename={BASE_PATH}>
      <Routes>
        <Route path="/ssa/*" element={<AdminApp />} />
        <Route path="*" element={<App />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
)
