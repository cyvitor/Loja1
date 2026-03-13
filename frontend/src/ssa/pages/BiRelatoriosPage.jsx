import { useState, useEffect } from 'react'
import { adminApi } from '../../api'
import { useAdmin } from '../AdminContext'

function formatMoney(v) {
  return 'R$ ' + Number(v).toFixed(2).replace('.', ',')
}

export default function BiRelatoriosPage() {
  const { token } = useAdmin()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState(null)

  useEffect(() => {
    setLoading(true)
    setErro(null)
    adminApi('admin_bi_relatorios', {}, token)
      .then(setData)
      .catch((e) => setErro(e.message))
      .finally(() => setLoading(false))
  }, [token])

  if (loading) return <div className="admin-page"><p>Carregando relatórios...</p></div>
  if (erro) return <div className="admin-page"><div className="admin-alert admin-alert-erro">{erro}</div></div>
  if (!data) return null

  const pedidosPorStatus = data.pedidos_por_status || []
  const produtosMaisVendidos = data.produtos_mais_vendidos || []

  const maxQuant = Math.max(1, ...(produtosMaisVendidos.map((p) => p.quantidade) || [0]))
  const totalStatus = pedidosPorStatus.reduce((s, x) => s + x.quantidade, 0)

  return (
    <div className="admin-page admin-bi">
      <h2>Relatórios BI</h2>
      <p className="admin-bi-intro">Visão geral do negócio. Vendas = pedidos Fechados ou Finalizados.</p>

      <section className="admin-bi-card">
        <h3>1. Pedidos por status</h3>
        <p className="admin-bi-desc">Quantidade de pedidos em cada etapa (Carrinho, Fechado, Finalizado).</p>
        {pedidosPorStatus.length === 0 ? (
          <p className="admin-bi-empty">Nenhum pedido cadastrado.</p>
        ) : (
          <div className="admin-bi-status">
            {pedidosPorStatus.map((s) => {
              const pct = totalStatus ? (s.quantidade / totalStatus) * 100 : 0
              const statusClass = s.id_status === 1 ? 'carrinho' : s.id_status === 2 ? 'andamento' : 'finalizado'
              return (
                <div key={s.id_status} className={`admin-bi-status-item admin-bi-status-${statusClass}`}>
                  <span className="admin-bi-status-name">{s.nome}</span>
                  <div className="admin-bi-status-bar-wrap">
                    <div className="admin-bi-status-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="admin-bi-status-value">{s.quantidade} ({pct.toFixed(0)}%)</span>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section className="admin-bi-card">
        <h3>2. Produtos mais vendidos</h3>
        <p className="admin-bi-desc">Top 10 produtos em quantidade vendida (pedidos finalizados).</p>
        {produtosMaisVendidos.length === 0 ? (
          <p className="admin-bi-empty">Nenhuma venda finalizada ainda.</p>
        ) : (
          <div className="admin-bi-bars">
            {produtosMaisVendidos.map((p) => (
              <div key={p.id} className="admin-bi-bar-row">
                <span className="admin-bi-bar-label" title={p.nome}>{p.nome.length > 28 ? p.nome.slice(0, 27) + '…' : p.nome}</span>
                <div className="admin-bi-bar-wrap">
                  <div
                    className="admin-bi-bar-fill admin-bi-bar-fill-green"
                    style={{ width: `${(p.quantidade / maxQuant) * 100}%` }}
                  />
                </div>
                <span className="admin-bi-bar-value">{p.quantidade} un. · {formatMoney(p.valor_total)}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
