import { useState, useEffect } from 'react'
import { adminApi } from '../../api'
import { useAdmin } from '../AdminContext'

export default function DadosEmpresaPage() {
  const { token } = useAdmin()
  const [dados, setDados] = useState({ nome: '', email: '', tel: '', end: '' })
  const [loading, setLoading] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    adminApi('admin_dados_empresa_get', {}, token)
      .then((r) => setDados({
        nome: r.nome || '',
        email: r.email || '',
        tel: r.tel || '',
        end: r.end || '',
      }))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [token])

  const salvar = (e) => {
    e.preventDefault()
    const form = e.target
    setSalvando(true)
    setMsg('')
    adminApi('admin_dados_empresa_save', {
      nome: form.nome?.value?.trim() || '',
      email: form.email?.value?.trim() || '',
      tel: form.tel?.value?.trim() || '',
      end: form.end?.value?.trim() || '',
    }, token)
      .then(() => setMsg('Dados atualizados com sucesso.'))
      .catch((err) => setMsg(err.message))
      .finally(() => setSalvando(false))
  }

  if (loading) return <div className="admin-page"><p>Carregando...</p></div>

  return (
    <div className="admin-page">
      <h2>Dados da empresa</h2>
      {msg && <div className={`admin-alert ${msg.includes('sucesso') ? 'admin-alert-ok' : 'admin-alert-erro'}`}>{msg}</div>}
      <form onSubmit={salvar} className="admin-form">
        <label>Nome / Marca <input type="text" name="nome" defaultValue={dados.nome} className="admin-input" placeholder="Ex.: Fanaticos Licenciados" /></label>
        <label>E-mail <input type="email" name="email" defaultValue={dados.email} className="admin-input" /></label>
        <label>Telefone <input type="text" name="tel" defaultValue={dados.tel} className="admin-input" /></label>
        <label>Endereço <input type="text" name="end" defaultValue={dados.end} className="admin-input" /></label>
        <button type="submit" className="admin-btn-primary" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar'}</button>
      </form>
    </div>
  )
}
