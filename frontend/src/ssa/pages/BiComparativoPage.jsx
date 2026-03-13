import { useState } from 'react'
import { adminApi } from '../../api'
import { useAdmin } from '../AdminContext'

function formatMoney(v) {
  return 'R$ ' + Number(v).toFixed(2).replace('.', ',')
}

export default function BiComparativoPage() {
  const { token } = useAdmin()
  const [di1, setDi1] = useState('')
  const [df1, setDf1] = useState('')
  const [di2, setDi2] = useState('')
  const [df2, setDf2] = useState('')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState(null)

  const buscar = () => {
    if (!di1 || !df1 || !di2 || !df2) {
      setErro('Preencha as quatro datas.')
      return
    }
    if (di1 > df1 || di2 > df2) {
      setErro('Data de início deve ser anterior à data de fim em cada período.')
      return
    }
    setErro(null)
    setLoading(true)
    adminApi('admin_bi_comparativo', {
      data_inicio_1: di1,
      data_fim_1: df1,
      data_inicio_2: di2,
      data_fim_2: df2,
    }, token)
      .then(setData)
      .catch((e) => { setData(null); setErro(e.message) })
      .finally(() => setLoading(false))
  }

  const p1 = data?.periodo_1
  const p2 = data?.periodo_2
  const diffPedidos = p1 && p2 ? p2.total_pedidos - p1.total_pedidos : 0
  const diffValor = p1 && p2 ? p2.valor_total - p1.valor_total : 0

  return (
    <div className="admin-page admin-bi">
      <h2>Comparativo de vendas</h2>
      <p className="admin-bi-intro">Selecione dois períodos para comparar vendas, faturamento e produtos mais vendidos.</p>

      <section className="admin-bi-card">
        <h3>Períodos</h3>
        <div className="admin-bi-comparativo-filtros">
          <div className="admin-bi-periodo-block">
            <h4>Período 1</h4>
            <label><span>Data início</span><input type="date" value={di1} onChange={(e) => setDi1(e.target.value)} className="admin-input" /></label>
            <label><span>Data fim</span><input type="date" value={df1} onChange={(e) => setDf1(e.target.value)} className="admin-input" /></label>
          </div>
          <div className="admin-bi-periodo-block">
            <h4>Período 2</h4>
            <label><span>Data início</span><input type="date" value={di2} onChange={(e) => setDi2(e.target.value)} className="admin-input" /></label>
            <label><span>Data fim</span><input type="date" value={df2} onChange={(e) => setDf2(e.target.value)} className="admin-input" /></label>
          </div>
        </div>
        <div className="admin-bi-filtros">
          <button type="button" className="admin-btn-primary" onClick={buscar} disabled={loading}>
            {loading ? 'Buscando...' : 'Comparar'}
          </button>
        </div>
        {erro && <div className="admin-alert admin-alert-erro">{erro}</div>}
      </section>

      {data && (
        <>
          <section className="admin-bi-card">
            <h3>Gráficos comparativos</h3>
            <div className="admin-bi-graficos-comp">
              <div className="admin-bi-grafico-comp-item">
                <h4>Faturamento</h4>
                <div className="admin-bi-bars">
                  <div className="admin-bi-bar-row">
                    <span className="admin-bi-bar-label">Período 1</span>
                    <div className="admin-bi-bar-wrap">
                      <div className="admin-bi-bar-fill" style={{ width: `${Math.max(0, (p1.valor_total / Math.max(p1.valor_total, p2.valor_total, 1)) * 100)}%` }} />
                    </div>
                    <span className="admin-bi-bar-value">{formatMoney(p1.valor_total)}</span>
                  </div>
                  <div className="admin-bi-bar-row">
                    <span className="admin-bi-bar-label">Período 2</span>
                    <div className="admin-bi-bar-wrap">
                      <div className="admin-bi-bar-fill admin-bi-bar-fill-green" style={{ width: `${Math.max(0, (p2.valor_total / Math.max(p1.valor_total, p2.valor_total, 1)) * 100)}%` }} />
                    </div>
                    <span className="admin-bi-bar-value">{formatMoney(p2.valor_total)}</span>
                  </div>
                </div>
              </div>
              <div className="admin-bi-grafico-comp-item">
                <h4>Quantidade de pedidos</h4>
                <div className="admin-bi-bars">
                  <div className="admin-bi-bar-row">
                    <span className="admin-bi-bar-label">Período 1</span>
                    <div className="admin-bi-bar-wrap">
                      <div className="admin-bi-bar-fill" style={{ width: `${Math.max(0, (p1.total_pedidos / Math.max(p1.total_pedidos, p2.total_pedidos, 1)) * 100)}%` }} />
                    </div>
                    <span className="admin-bi-bar-value">{p1.total_pedidos} ped.</span>
                  </div>
                  <div className="admin-bi-bar-row">
                    <span className="admin-bi-bar-label">Período 2</span>
                    <div className="admin-bi-bar-wrap">
                      <div className="admin-bi-bar-fill admin-bi-bar-fill-green" style={{ width: `${Math.max(0, (p2.total_pedidos / Math.max(p1.total_pedidos, p2.total_pedidos, 1)) * 100)}%` }} />
                    </div>
                    <span className="admin-bi-bar-value">{p2.total_pedidos} ped.</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="admin-bi-card">
            <h3>Resumo comparativo</h3>
            <div className="admin-bi-comparativo-grid">
              <div className="admin-bi-comp-col">
                <h4>Período 1 ({di1} a {df1})</h4>
                <div className="admin-bi-totais">
                  <div className="admin-bi-total-item">
                    <span className="admin-bi-total-label">Pedidos</span>
                    <span className="admin-bi-total-value">{p1.total_pedidos}</span>
                  </div>
                  <div className="admin-bi-total-item">
                    <span className="admin-bi-total-label">Faturamento</span>
                    <span className="admin-bi-total-value">{formatMoney(p1.valor_total)}</span>
                  </div>
                </div>
              </div>
              <div className="admin-bi-comp-col admin-bi-comp-diff">
                <h4>Variação (P2 − P1)</h4>
                <div className="admin-bi-totais">
                  <div className="admin-bi-total-item">
                    <span className="admin-bi-total-label">Pedidos</span>
                    <span className={`admin-bi-total-value ${diffPedidos >= 0 ? 'positive' : 'negative'}`}>
                      {diffPedidos >= 0 ? '+' : ''}{diffPedidos}
                    </span>
                  </div>
                  <div className="admin-bi-total-item">
                    <span className="admin-bi-total-label">Faturamento</span>
                    <span className={`admin-bi-total-value ${diffValor >= 0 ? 'positive' : 'negative'}`}>
                      {diffValor >= 0 ? '+' : ''}{formatMoney(diffValor)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="admin-bi-comp-col">
                <h4>Período 2 ({di2} a {df2})</h4>
                <div className="admin-bi-totais">
                  <div className="admin-bi-total-item">
                    <span className="admin-bi-total-label">Pedidos</span>
                    <span className="admin-bi-total-value">{p2.total_pedidos}</span>
                  </div>
                  <div className="admin-bi-total-item">
                    <span className="admin-bi-total-label">Faturamento</span>
                    <span className="admin-bi-total-value">{formatMoney(p2.valor_total)}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="admin-bi-card">
            <h3>Produtos mais vendidos por período</h3>
            <div className="admin-bi-comparativo-grid">
              <div className="admin-bi-comp-col">
                <h4>Período 1</h4>
                {(p1.produtos_mais_vendidos || []).length === 0 ? (
                  <p className="admin-bi-empty">Nenhuma venda.</p>
                ) : (
                  <ul className="admin-bi-lista-produtos">
                    {(p1.produtos_mais_vendidos || []).map((p) => (
                      <li key={p.id}><span className="nome">{p.nome.length > 25 ? p.nome.slice(0, 24) + '…' : p.nome}</span> <span className="val">{p.quantidade} un. · {formatMoney(p.valor_total)}</span></li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="admin-bi-comp-col">
                <h4>Período 2</h4>
                {(p2.produtos_mais_vendidos || []).length === 0 ? (
                  <p className="admin-bi-empty">Nenhuma venda.</p>
                ) : (
                  <ul className="admin-bi-lista-produtos">
                    {(p2.produtos_mais_vendidos || []).map((p) => (
                      <li key={p.id}><span className="nome">{p.nome.length > 25 ? p.nome.slice(0, 24) + '…' : p.nome}</span> <span className="val">{p.quantidade} un. · {formatMoney(p.valor_total)}</span></li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
