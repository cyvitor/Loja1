import { useState } from 'react'
import { adminApi } from '../../api'
import { useAdmin } from '../AdminContext'

function formatMoney(v) {
  return 'R$ ' + Number(v).toFixed(2).replace('.', ',')
}

export default function BiProdutosPeriodoPage() {
  const { token } = useAdmin()
  const [dataInicio, setDataInicio] = useState('')
  const [dataFim, setDataFim] = useState('')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState(null)

  const buscar = () => {
    if (!dataInicio || !dataFim) {
      setErro('Informe a data de início e a data de fim.')
      return
    }
    if (dataInicio > dataFim) {
      setErro('Data de início deve ser anterior à data de fim.')
      return
    }
    setErro(null)
    setLoading(true)
    adminApi('admin_bi_produtos_periodo', { data_inicio: dataInicio, data_fim: dataFim }, token)
      .then(setData)
      .catch((e) => { setData(null); setErro(e.message) })
      .finally(() => setLoading(false))
  }

  const produtos = data?.produtos_mais_vendidos || []
  const maxQuant = Math.max(1, ...produtos.map((p) => p.quantidade))

  return (
    <div className="admin-page admin-bi">
      <h2>Produtos mais vendidos por período</h2>
      <p className="admin-bi-intro">Filtre por data de início e fim para ver os produtos mais vendidos no período.</p>

      <section className="admin-bi-card">
        <h3>Filtros</h3>
        <div className="admin-bi-filtros">
          <label>
            <span>Data início</span>
            <input type="date" value={dataInicio} onChange={(e) => setDataInicio(e.target.value)} className="admin-input" />
          </label>
          <label>
            <span>Data fim</span>
            <input type="date" value={dataFim} onChange={(e) => setDataFim(e.target.value)} className="admin-input" />
          </label>
          <button type="button" className="admin-btn-primary" onClick={buscar} disabled={loading}>
            {loading ? 'Buscando...' : 'Buscar'}
          </button>
        </div>
        {erro && <div className="admin-alert admin-alert-erro">{erro}</div>}
      </section>

      {data && (
        <section className="admin-bi-card">
          <h3>Produtos mais vendidos</h3>
          <p className="admin-bi-desc">De {dataInicio} a {dataFim} (até 20 produtos)</p>
          {produtos.length === 0 ? (
            <p className="admin-bi-empty">Nenhuma venda finalizada no período.</p>
          ) : (
            <div className="admin-bi-bars">
              {produtos.map((p) => (
                <div key={p.id} className="admin-bi-bar-row">
                  <span className="admin-bi-bar-label" title={p.nome}>{p.nome.length > 32 ? p.nome.slice(0, 31) + '…' : p.nome}</span>
                  <div className="admin-bi-bar-wrap">
                    <div className="admin-bi-bar-fill admin-bi-bar-fill-green" style={{ width: `${(p.quantidade / maxQuant) * 100}%` }} />
                  </div>
                  <span className="admin-bi-bar-value">{p.quantidade} un. · {formatMoney(p.valor_total)}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
