import { useState, useEffect, useCallback } from 'react'
import { adminApi } from '../../api'
import { useAdmin } from '../AdminContext'

/** id_status: 1 = Carrinho, 2 = Fechado (em andamento), 3 = Finalizado */
function rowStatusClass(idStatus) {
  const s = Number(idStatus)
  if (s === 1) return 'admin-pedido-status-carrinho'
  if (s === 2) return 'admin-pedido-status-andamento'
  if (s === 3) return 'admin-pedido-status-finalizado'
  return ''
}

export default function PedidosPage() {
  const { token } = useAdmin()
  const [pedidos, setPedidos] = useState([])
  const [pedidoDetalhe, setPedidoDetalhe] = useState(null)
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState(null)

  const carregar = useCallback(() => {
    setLoading(true)
    adminApi('admin_pedidos_list', { limit: 100 }, token)
      .then(setPedidos)
      .catch(() => setPedidos([]))
      .finally(() => setLoading(false))
  }, [token])

  useEffect(() => carregar(), [carregar])

  const verPedido = (idPedido) => {
    setErro(null)
    adminApi('admin_pedidos_get', { id: idPedido }, token)
      .then((d) => {
        if (d && (d.id || d.id === idPedido)) setPedidoDetalhe(d)
        else setPedidoDetalhe({ ...d, id: idPedido })
      })
      .catch((e) => { setPedidoDetalhe(null); setErro(e.message) })
  }

  const finalizar = (idPedido) => {
    adminApi('admin_pedidos_finalizar', { id: idPedido }, token)
      .then(() => { setPedidoDetalhe(null); setErro(null); carregar() })
      .catch((e) => setErro(e.message))
  }

  const fecharModal = () => setPedidoDetalhe(null)

  return (
    <div className="admin-page">
      <h2>Pedidos</h2>
      {erro && <div className="admin-alert admin-alert-erro">{erro}</div>}
      {loading ? <p>Carregando...</p> : (
        <>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th></th>
                  <th>Código</th>
                  <th>Status</th>
                  <th>Data</th>
                </tr>
              </thead>
              <tbody>
                {pedidos.map((p) => (
                  <tr key={p.id} className={rowStatusClass(p.id_status)}>
                    <td className="admin-pedidos-actions">
                      <button type="button" className="admin-btn-sm" onClick={() => verPedido(p.id)}>Visualizar</button>
                      {Number(p.id_status) === 2 && (
                        <button type="button" className="admin-btn-sm admin-btn-finalizar" onClick={() => finalizar(p.id)}>Finalizar</button>
                      )}
                    </td>
                    <td><b>{p.id}</b></td>
                    <td>{p.status_nome}</td>
                    <td>{p.datahora ? new Date(p.datahora).toLocaleString('pt-BR') : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {pedidos.length === 0 && <p className="admin-empty">Nenhum pedido.</p>}
          </div>

          {pedidoDetalhe && (
            <div className="admin-modal-overlay" onClick={fecharModal} role="presentation">
              <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
                <div className="admin-modal-header">
                  <h3>Pedido #{pedidoDetalhe.id}</h3>
                  <button type="button" className="admin-modal-close" onClick={fecharModal} aria-label="Fechar">&times;</button>
                </div>
                <div className="admin-modal-body">
                  {pedidoDetalhe.nome && <p><strong>Cliente:</strong> {pedidoDetalhe.nome}</p>}
                  {pedidoDetalhe.cnpj && <p><strong>CNPJ:</strong> {pedidoDetalhe.cnpj}</p>}
                  {(pedidoDetalhe.tel || pedidoDetalhe.email || pedidoDetalhe.end) && (
                    <p><strong>Contato:</strong> {[pedidoDetalhe.tel, pedidoDetalhe.email, pedidoDetalhe.end].filter(Boolean).join(' · ')}</p>
                  )}
                  <table className="admin-table">
                    <thead>
                      <tr><th>Produto</th><th>Qtd</th><th>Valor</th></tr>
                    </thead>
                    <tbody>
                      {(pedidoDetalhe.itens || []).map((i, idx) => (
                        <tr key={idx}>
                          <td>{i.nome}</td>
                          <td>{i.quant}</td>
                          <td>R$ {Number(i.subtotal || 0).toFixed(2).replace('.', ',')}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr><td colSpan="2">Total</td><td><strong>R$ {Number(pedidoDetalhe.total || 0).toFixed(2).replace('.', ',')}</strong></td></tr>
                    </tfoot>
                  </table>
                </div>
                <div className="admin-modal-footer">
                  {Number(pedidoDetalhe.id_status) === 2 && (
                    <button type="button" className="admin-btn-primary" onClick={() => finalizar(pedidoDetalhe.id)}>Finalizar pedido</button>
                  )}
                  <button type="button" className="admin-btn-secondary" onClick={fecharModal}>Fechar</button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
