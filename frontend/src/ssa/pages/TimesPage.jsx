import { useState, useEffect, useCallback } from 'react'
import { adminApi } from '../../api'
import { useAdmin } from '../AdminContext'

export default function TimesPage() {
  const { token } = useAdmin()
  const [times, setTimes] = useState([])
  const [loading, setLoading] = useState(true)
  const [editando, setEditando] = useState(null)
  const [nome, setNome] = useState('')

  const carregar = useCallback(() => {
    setLoading(true)
    adminApi('admin_times_list', {}, token)
      .then(setTimes)
      .catch(() => setTimes([]))
      .finally(() => setLoading(false))
  }, [token])

  useEffect(() => carregar(), [carregar])

  const salvar = (e) => {
    e.preventDefault()
    if (!nome.trim()) return
    const body = editando ? { id_time: editando.id_time, nome: nome.trim() } : { id_time: 0, nome: nome.trim() }
    adminApi('admin_times_save', body, token)
      .then(() => { setEditando(null); setNome(''); carregar() })
  }

  const editar = (t) => {
    setEditando(t)
    setNome(t.nome || '')
  }

  return (
    <div className="admin-page">
      <h2>Times</h2>
      <form className="admin-form-inline" onSubmit={salvar}>
        <input type="text" placeholder="Nome do time" value={nome} onChange={(e) => setNome(e.target.value)} className="admin-input" required />
        <button type="submit" className="admin-btn-primary">{editando ? 'Atualizar' : 'Adicionar'}</button>
        {editando && <button type="button" className="admin-btn-secondary" onClick={() => { setEditando(null); setNome(''); }}>Cancelar</button>}
      </form>
      {loading ? <p>Carregando...</p> : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th></th><th>Nome</th></tr>
            </thead>
            <tbody>
              {times.map((t) => (
                <tr key={t.id_time}>
                  <td><button type="button" className="admin-btn-sm" onClick={() => editar(t)}>Editar</button></td>
                  <td>{t.nome}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {times.length === 0 && <p className="admin-empty">Nenhum time.</p>}
        </div>
      )}
    </div>
  )
}
