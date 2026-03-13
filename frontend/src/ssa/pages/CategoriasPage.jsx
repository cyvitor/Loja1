import { useState, useEffect, useCallback } from 'react'
import { adminApi } from '../../api'
import { useAdmin } from '../AdminContext'

export default function CategoriasPage() {
  const { token } = useAdmin()
  const [categorias, setCategorias] = useState([])
  const [loading, setLoading] = useState(true)
  const [editando, setEditando] = useState(null)
  const [catName, setCatName] = useState('')

  const carregar = useCallback(() => {
    setLoading(true)
    adminApi('admin_categorias_list', {}, token)
      .then(setCategorias)
      .catch(() => setCategorias([]))
      .finally(() => setLoading(false))
  }, [token])

  useEffect(() => carregar(), [carregar])

  const salvar = (e) => {
    e.preventDefault()
    if (!catName.trim()) return
    const body = editando ? { id_cat: editando.id_cat, cat_name: catName.trim(), cat_pai: 0 } : { id_cat: 0, cat_name: catName.trim(), cat_pai: 0 }
    adminApi('admin_categorias_save', body, token)
      .then(() => { setEditando(null); setCatName(''); carregar() })
  }

  const editar = (c) => {
    setEditando(c)
    setCatName(c.cat_name || '')
  }

  return (
    <div className="admin-page">
      <h2>Categorias</h2>
      <form className="admin-form-inline" onSubmit={salvar}>
        <input type="text" placeholder="Nome da categoria" value={catName} onChange={(e) => setCatName(e.target.value)} className="admin-input" required />
        <button type="submit" className="admin-btn-primary">{editando ? 'Atualizar' : 'Adicionar'}</button>
        {editando && <button type="button" className="admin-btn-secondary" onClick={() => { setEditando(null); setCatName(''); }}>Cancelar</button>}
      </form>
      {loading ? <p>Carregando...</p> : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th></th><th>Nome</th></tr>
            </thead>
            <tbody>
              {categorias.map((c) => (
                <tr key={c.id_cat}>
                  <td><button type="button" className="admin-btn-sm" onClick={() => editar(c)}>Editar</button></td>
                  <td>{c.cat_name}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {categorias.length === 0 && <p className="admin-empty">Nenhuma categoria.</p>}
        </div>
      )}
    </div>
  )
}
