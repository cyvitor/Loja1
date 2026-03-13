import { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { adminLogin, getDadosEmpresa } from '../api'
import { ADMIN_TOKEN_KEY, ADMIN_USER_KEY } from '../config/settings.js'
import AdminLogin from './AdminLogin.jsx'
import AdminLayout from './AdminLayout.jsx'
import ProdutosPage from './pages/ProdutosPage.jsx'
import ProdutoFormPage from './pages/ProdutoFormPage.jsx'
import PedidosPage from './pages/PedidosPage.jsx'
import ClientesPage from './pages/ClientesPage.jsx'
import TimesPage from './pages/TimesPage.jsx'
import CategoriasPage from './pages/CategoriasPage.jsx'
import DadosEmpresaPage from './pages/DadosEmpresaPage.jsx'
import AlterarSenhaPage from './pages/AlterarSenhaPage.jsx'
import BiRelatoriosPage from './pages/BiRelatoriosPage.jsx'
import BiVendasPeriodoPage from './pages/BiVendasPeriodoPage.jsx'
import BiProdutosPeriodoPage from './pages/BiProdutosPeriodoPage.jsx'
import BiComparativoPage from './pages/BiComparativoPage.jsx'
import './Admin.css'

export default function AdminApp() {
  const [admin, setAdmin] = useState(null)
  const [nomeLoja, setNomeLoja] = useState('loja1')
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem(ADMIN_TOKEN_KEY)
    const userStr = localStorage.getItem(ADMIN_USER_KEY)
    if (token && userStr) {
      try {
        setAdmin({ token, user: JSON.parse(userStr) })
      } catch {
        setAdmin(null)
      }
    } else setAdmin(null)
  }, [])

  useEffect(() => {
    getDadosEmpresa()
      .then((d) => {
        const nome = (d.nome || '').trim()
        setNomeLoja(nome !== '' ? nome : 'loja1')
      })
      .catch(() => setNomeLoja('loja1'))
  }, [])

  const handleLogin = async (login, senha) => {
    const data = await adminLogin(login, senha)
    localStorage.setItem(ADMIN_TOKEN_KEY, data.token)
    localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(data.user))
    setAdmin({ token: data.token, user: data.user })
    navigate('/ssa/produtos')
  }

  const handleLogout = () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY)
    localStorage.removeItem(ADMIN_USER_KEY)
    setAdmin(null)
    navigate('/ssa/login')
  }

  return (
    <div className="admin-app">
      <Routes>
        <Route path="login" element={
          admin ? <Navigate to="/ssa/produtos" replace /> : <AdminLogin onLogin={handleLogin} nomeLoja={nomeLoja} />
        } />
        <Route path="" element={
          admin ? <AdminLayout admin={admin} onLogout={handleLogout} nomeLoja={nomeLoja} /> : <Navigate to="/ssa/login" replace />
        }>
          <Route index element={<Navigate to="produtos" replace />} />
          <Route path="produtos" element={<ProdutosPage />} />
          <Route path="produtos/novo" element={<ProdutoFormPage />} />
          <Route path="produtos/editar/:id" element={<ProdutoFormPage />} />
          <Route path="pedidos" element={<PedidosPage />} />
          <Route path="clientes" element={<ClientesPage />} />
          <Route path="times" element={<TimesPage />} />
          <Route path="categorias" element={<CategoriasPage />} />
          <Route path="bi/relatorios" element={<BiRelatoriosPage />} />
          <Route path="bi/vendas-periodo" element={<BiVendasPeriodoPage />} />
          <Route path="bi/produtos-periodo" element={<BiProdutosPeriodoPage />} />
          <Route path="bi/comparativo" element={<BiComparativoPage />} />
          <Route path="empresa" element={<DadosEmpresaPage />} />
          <Route path="senha" element={<AlterarSenhaPage />} />
        </Route>
      </Routes>
    </div>
  )
}
