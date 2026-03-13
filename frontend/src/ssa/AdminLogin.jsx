import { useState } from 'react'
import './Admin.css'

export default function AdminLogin({ onLogin, nomeLoja = 'loja1' }) {
  const [login, setLogin] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErro('')
    if (!login.trim() || !senha) {
      setErro('Login e senha são obrigatórios.')
      return
    }
    setLoading(true)
    try {
      await onLogin(login.trim(), senha)
    } catch (err) {
      setErro(err.message || 'Usuário ou senha inválidos.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-login">
      <div className="admin-login-box">
        <h1>Administração {nomeLoja}</h1>
        <p className="admin-login-sub">Entre com suas credenciais</p>
        <form onSubmit={handleSubmit}>
          {erro && <div className="admin-alert admin-alert-erro">{erro}</div>}
          <label>
            Login
            <input type="text" value={login} onChange={(e) => setLogin(e.target.value)} placeholder="Login" autoFocus />
          </label>
          <label>
            Senha
            <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Senha" />
          </label>
          <button type="submit" className="admin-btn-primary" disabled={loading}>
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
        <p className="admin-login-link">
          <a href="/">← Voltar para a loja</a>
        </p>
      </div>
    </div>
  )
}
