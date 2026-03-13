import { useState, useEffect } from 'react'
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { AdminProvider } from './AdminContext'
import './Admin.css'

export default function AdminLayout({ admin, onLogout, nomeLoja = 'loja1' }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [biOpen, setBiOpen] = useState(false)
  const isBiActive = location.pathname.startsWith('/ssa/bi')

  useEffect(() => {
    setBiOpen(false)
  }, [location.pathname])

  return (
    <div className="admin-layout">
      <header className="admin-header">
        <div className="admin-header-inner">
          <h1 className="admin-brand">Administração {nomeLoja}</h1>
          <nav className="admin-nav">
            <NavLink to="/ssa" end className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}>
              Início
            </NavLink>
            <NavLink to="/ssa/produtos" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}>
              Produtos
            </NavLink>
            <NavLink to="/ssa/pedidos" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}>
              Pedidos
            </NavLink>
            <NavLink to="/ssa/clientes" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}>
              Clientes
            </NavLink>
            <NavLink to="/ssa/times" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}>
              Times
            </NavLink>
            <NavLink to="/ssa/categorias" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}>
              Categorias
            </NavLink>
            <div className="admin-nav-dropdown">
              <button
                type="button"
                className={`admin-nav-link ${isBiActive ? 'active' : ''}`}
                onClick={() => setBiOpen((o) => !o)}
                aria-expanded={biOpen}
                aria-haspopup="true"
              >
                BI
              </button>
              {biOpen && (
                <>
                  <div className="admin-nav-dropdown-backdrop" onClick={() => setBiOpen(false)} role="presentation" />
                  <div className="admin-nav-dropdown-menu">
                    <NavLink to="/ssa/bi/relatorios" className="admin-nav-dropdown-item" onClick={() => setBiOpen(false)}>
                      Relatórios
                    </NavLink>
                    <NavLink to="/ssa/bi/vendas-periodo" className="admin-nav-dropdown-item" onClick={() => setBiOpen(false)}>
                      Vendas por período
                    </NavLink>
                    <NavLink to="/ssa/bi/produtos-periodo" className="admin-nav-dropdown-item" onClick={() => setBiOpen(false)}>
                      Produtos por período
                    </NavLink>
                    <NavLink to="/ssa/bi/comparativo" className="admin-nav-dropdown-item" onClick={() => setBiOpen(false)}>
                      Comparativo
                    </NavLink>
                  </div>
                </>
              )}
            </div>
            <NavLink to="/ssa/empresa" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}>
              Dados da empresa
            </NavLink>
            <NavLink to="/ssa/senha" className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}>
              Alterar senha
            </NavLink>
          </nav>
          <div className="admin-header-right">
            <span className="admin-user">Usuário: {admin?.user?.login || ''}</span>
            <button type="button" className="admin-btn-logout" onClick={() => { onLogout(); navigate('/ssa/login'); }}>
              Sair
            </button>
          </div>
        </div>
      </header>
      <main className="admin-main">
        <AdminProvider admin={admin}>
          <Outlet />
        </AdminProvider>
      </main>
    </div>
  )
}
