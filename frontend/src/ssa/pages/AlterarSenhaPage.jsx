import { useState } from 'react'
import { adminApi } from '../../api'
import { useAdmin } from '../AdminContext'

export default function AlterarSenhaPage() {
  const { token } = useAdmin()
  const [senhaAtual, setSenhaAtual] = useState('')
  const [senhaNova, setSenhaNova] = useState('')
  const [senhaConf, setSenhaConf] = useState('')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  const salvar = (e) => {
    e.preventDefault()
    if (senhaNova !== senhaConf) {
      setMsg('Nova senha e confirmação não conferem.')
      return
    }
    setLoading(true)
    setMsg('')
    adminApi('admin_alterar_senha', {
      senha_atual: senhaAtual,
      senha_nova: senhaNova,
      senha_confirmar: senhaConf,
    }, token)
      .then(() => { setMsg('Senha alterada com sucesso.'); setSenhaAtual(''); setSenhaNova(''); setSenhaConf(''); })
      .catch((err) => setMsg(err.message))
      .finally(() => setLoading(false))
  }

  return (
    <div className="admin-page">
      <h2>Alterar senha</h2>
      {msg && <div className={`admin-alert ${msg.includes('sucesso') ? 'admin-alert-ok' : 'admin-alert-erro'}`}>{msg}</div>}
      <form onSubmit={salvar} className="admin-form">
        <label>Senha atual <input type="password" value={senhaAtual} onChange={(e) => setSenhaAtual(e.target.value)} className="admin-input" required /></label>
        <label>Nova senha <input type="password" value={senhaNova} onChange={(e) => setSenhaNova(e.target.value)} className="admin-input" required /></label>
        <label>Confirmar nova senha <input type="password" value={senhaConf} onChange={(e) => setSenhaConf(e.target.value)} className="admin-input" required /></label>
        <button type="submit" className="admin-btn-primary" disabled={loading}>{loading ? 'Alterando...' : 'Alterar senha'}</button>
      </form>
    </div>
  )
}
