import { useState } from 'react'
import { adminApi } from '../../api'
import { useAdmin } from '../AdminContext'

const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

function formatMoney(v) {
  return 'R$ ' + Number(v).toFixed(2).replace('.', ',')
}

export default function BiVendasPeriodoPage() {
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
    adminApi('admin_bi_vendas_periodo', { data_inicio: dataInicio, data_fim: dataFim }, token)
      .then(setData)
      .catch((e) => { setData(null); setErro(e.message) })
      .finally(() => setLoading(false))
  }

  const vendasPorMes = data?.vendas_por_mes || []
  const maxValor = Math.max(1, ...vendasPorMes.map((m) => m.valor_total))

  return (
    <div className="admin-page admin-bi">
      <h2>Vendas por período</h2>
      <p className="admin-bi-intro">Filtre por data de início e fim para ver vendas e faturamento por mês.</p>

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
        <>
          <section className="admin-bi-card">
            <h3>Totais do período</h3>
            <p className="admin-bi-desc">De {dataInicio} a {dataFim}</p>
            <div className="admin-bi-totais">
              <div className="admin-bi-total-item">
                <span className="admin-bi-total-label">Pedidos finalizados</span>
                <span className="admin-bi-total-value">{data.total_pedidos}</span>
              </div>
              <div className="admin-bi-total-item">
                <span className="admin-bi-total-label">Faturamento</span>
                <span className="admin-bi-total-value">{formatMoney(data.valor_total)}</span>
              </div>
            </div>
          </section>

          <section className="admin-bi-card">
            <h3>Vendas por mês</h3>
            {vendasPorMes.length === 0 ? (
              <p className="admin-bi-empty">Nenhum pedido finalizado no período.</p>
            ) : (
              <div className="admin-bi-bars">
                {vendasPorMes.map((m) => (
                  <div key={`${m.ano}-${m.mes}`} className="admin-bi-bar-row">
                    <span className="admin-bi-bar-label">{MESES[m.mes - 1]}/{m.ano}</span>
                    <div className="admin-bi-bar-wrap">
                      <div className="admin-bi-bar-fill" style={{ width: `${(m.valor_total / maxValor) * 100}%` }} />
                    </div>
                    <span className="admin-bi-bar-value">{formatMoney(m.valor_total)} ({m.total_pedidos} ped.)</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
