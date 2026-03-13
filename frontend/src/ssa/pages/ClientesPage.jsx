import { useState, useEffect, useCallback } from 'react'
import { adminApi } from '../../api'
import { useAdmin } from '../AdminContext'

export default function ClientesPage() {
  const { token } = useAdmin()
  const [clientes, setClientes] = useState([])
  const [loading, setLoading] = useState(true)
  const [busca, setBusca] = useState('')
  const [erro, setErro] = useState(null)
  const [resetando, setResetando] = useState(null)

  const carregar = useCallback(() => {
    setLoading(true)
    adminApi('admin_clientes_list', { busca: busca || undefined, limit: 100 }, token)
      .then(setClientes)
      .catch(() => setClientes([]))
      .finally(() => setLoading(false))
  }, [token, busca])

  useEffect(() => carregar(), [carregar])

  const alterarSenha = (idCliente) => {
    if (!confirm('Alterar senha deste cliente para fanaticosbahia?')) return
    setResetando(idCliente)
    setErro(null)
    adminApi('admin_clientes_reset_senha', { id_cliente: idCliente }, token)
      .then(() => { setResetando(null); alert('Senha alterada para: fanaticosbahia') })
      .catch((e) => { setResetando(null); setErro(e.message) })
  }

  return (
    <div className="admin-page">
      <h2>Clientes</h2>
      {erro && <div className="admin-alert admin-alert-erro">{erro}</div>}
      <div className="admin-toolbar">
        <input type="text" placeholder="Buscar..." value={busca} onChange={(e) => setBusca(e.target.value)} className="admin-input" />
      </div>
      {loading ? <p>Carregando...</p> : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nome</th>
                <th>CNPJ</th>
                <th>E-mail</th>
                <th>Tel</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {clientes.map((c) => (
                <tr key={c.id}>
                  <td>{c.id}</td>
                  <td>{c.nome}</td>
                  <td>{c.cnpj}</td>
                  <td>{c.email}</td>
                  <td>{c.tel}</td>
                  <td>
                    <button
                      type="button"
                      className="admin-btn-sm"
                      onClick={() => alterarSenha(c.id)}
                      disabled={resetando === c.id}
                    >
                      {resetando === c.id ? '...' : 'Alterar senha'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {clientes.length === 0 && <p className="admin-empty">Nenhum cliente.</p>}
        </div>
      )}
    </div>
  )
}
