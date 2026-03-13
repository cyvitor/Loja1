import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '../../api'
import { useAdmin } from '../AdminContext'
import { getAssetPath } from '../../config/settings'

export default function ProdutosPage() {
  const { token } = useAdmin()
  const [produtos, setProdutos] = useState([])
  const [loading, setLoading] = useState(true)
  const [busca, setBusca] = useState('')
  const [erro, setErro] = useState(null)

  const carregar = useCallback(() => {
    setLoading(true)
    adminApi('admin_produtos_list', { busca: busca || undefined, limit: 100 }, token)
      .then(setProdutos)
      .catch((e) => { setErro(e.message); setProdutos([]) })
      .finally(() => setLoading(false))
  }, [token, busca])

  useEffect(() => carregar(), [carregar])

  const toggleStatus = (id) => {
    setErro(null)
    adminApi('admin_produtos_toggle_status', { id }, token)
      .then((res) => {
        const newVal = res.status !== undefined ? Number(res.status) : null
        if (newVal !== null) {
          setProdutos((prev) => prev.map((p) => (p.id === id ? { ...p, status: newVal } : p)))
        } else {
          carregar()
        }
      })
      .catch((e) => { setErro(e.message); carregar() })
  }

  const toggleDisp = (id) => {
    setErro(null)
    adminApi('admin_produtos_toggle_disponivel', { id }, token)
      .then((res) => {
        const newVal = res.disponivel !== undefined ? Number(res.disponivel) : null
        if (newVal !== null) {
          setProdutos((prev) => prev.map((p) => (p.id === id ? { ...p, disponivel: newVal } : p)))
        } else {
          carregar()
        }
      })
      .catch((e) => { setErro(e.message); carregar() })
  }

  return (
    <div className="admin-page">
      <h2>Produtos</h2>
      {erro && <div className="admin-alert admin-alert-erro">{erro}</div>}
      <div className="admin-toolbar">
        <input type="text" placeholder="Buscar..." value={busca} onChange={(e) => setBusca(e.target.value)} className="admin-input" />
        <Link to="/ssa/produtos/novo" className="admin-btn-primary">Adicionar produto</Link>
      </div>
      {loading ? <p>Carregando...</p> : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Foto</th>
                <th>Nome</th>
                <th>Valor</th>
                <th>Status</th>
                <th>Disponível</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {produtos.map((p) => (
                <tr key={p.id}>
                  <td><img src={getAssetPath(`/produtos_img/${p.nome_file_2 || p.foto || 'placeholder.png'}`)} alt="" className="admin-thumb" onError={(e) => e.target.src = getAssetPath('/images/logo.png')} /></td>
                  <td>{p.nome}</td>
                  <td>R$ {Number(p.valor || 0).toFixed(2).replace('.', ',')}</td>
                  <td><button type="button" className={`admin-badge ${Number(p.status) === 1 ? 'ok' : 'off'}`} onClick={() => toggleStatus(p.id)} title="Alternar visibilidade">{Number(p.status) === 1 ? 'Visível' : 'Oculto'}</button></td>
                  <td><button type="button" className={`admin-badge ${Number(p.disponivel) === 1 ? 'ok' : 'off'}`} onClick={() => toggleDisp(p.id)} title="Alternar disponível para venda">{Number(p.disponivel) === 1 ? 'Sim' : 'Não'}</button></td>
                  <td><Link to={`/ssa/produtos/editar/${p.id}`} className="admin-btn-sm">Editar</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
          {produtos.length === 0 && <p className="admin-empty">Nenhum produto.</p>}
        </div>
      )}
    </div>
  )
}
