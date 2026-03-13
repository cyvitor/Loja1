import { useState, useEffect, useCallback } from 'react'
import {
  getProdutos,
  getMenuAtivo,
  getLancamentos,
  getDadosEmpresa,
  getCarrinho,
  addCarrinho,
  removeCarrinhoItem,
  updateCarrinhoItem,
  finalizarPedido,
  clienteLogin,
  clienteCadastrar,
  clientePerfil,
  clientePedidosList,
  clientePedidoGet,
} from './api'
import { CART_ID_KEY, CLIENTE_TOKEN_KEY, CLIENTE_STORAGE_KEY, getAssetPath } from './config/settings.js'
import './App.css'

/** Gera ou recupera id_externo do carrinho (como cookie no legado: ddmmyyyyHis) */
function getOrCreateIdExterno() {
  let id = localStorage.getItem(CART_ID_KEY)
  if (!id || id === '0') {
    const d = new Date()
    id =
      String(d.getDate()).padStart(2, '0') +
      String(d.getMonth() + 1).padStart(2, '0') +
      d.getFullYear() +
      String(d.getHours()).padStart(2, '0') +
      String(d.getMinutes()).padStart(2, '0') +
      String(d.getSeconds()).padStart(2, '0')
    localStorage.setItem(CART_ID_KEY, id)
  }
  return id
}

// Imagens do carrossel (legado: pic11.jpg, bunner_fanaticos_presentes.JPG)
const CARROSSEL_IMGS = [
  { src: getAssetPath('/images/pic11.jpg'), alt: 'Fanáticos Licenciados' },
  { src: getAssetPath('/images/bunner_fanaticos_presentes.JPG'), alt: 'Fanáticos Presentes' },
]

function App() {
  const [produtos, setProdutos] = useState([])
  const [lancamentos, setLancamentos] = useState([])
  const [menuAtivo, setMenuAtivo] = useState([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState(null)
  const [titulo, setTitulo] = useState('Lançamentos Recentes')
  const [filtroTime, setFiltroTime] = useState(0)
  const [filtroCat, setFiltroCat] = useState(0)
  const [busca, setBusca] = useState('')
  const [mostrarHomepage, setMostrarHomepage] = useState(true)
  const [carrosselIdx, setCarrosselIdx] = useState(0)
  const [dadosEmpresa, setDadosEmpresa] = useState({ nome: '', email: '', tel: '', end: '' })

  // Navegação: loja | carrinho | login | area-cliente
  const [tela, setTela] = useState('loja')
  const [idExterno, setIdExterno] = useState(() => getOrCreateIdExterno())
  const [carrinho, setCarrinho] = useState({ itens: [], total_itens: 0, total_valor: 0 })
  const [cliente, setCliente] = useState(null)
  const [carrinhoLoading, setCarrinhoLoading] = useState(false)
  const [pedidoFinalizado, setPedidoFinalizado] = useState(null)
  const [checkoutLoading, setCheckoutLoading] = useState(false)
  const [checkoutErro, setCheckoutErro] = useState(null)
  const [loginErro, setLoginErro] = useState(null)
  const [cadastroErro, setCadastroErro] = useState(null)
  const [pedidos, setPedidos] = useState([])
  const [pedidoDetalhe, setPedidoDetalhe] = useState(null)
  const [areaLoading, setAreaLoading] = useState(false)
  const [modalAdd, setModalAdd] = useState(null)
  const [quantModal, setQuantModal] = useState(1)
  const [atualizandoQuant, setAtualizandoQuant] = useState(null)
  const [editQuant, setEditQuant] = useState({})
  const [menuAberto, setMenuAberto] = useState(false)

  const refreshCarrinho = useCallback(() => {
    setCarrinhoLoading(true)
    getCarrinho(idExterno)
      .then((data) => setCarrinho({ itens: data.itens || [], total_itens: data.total_itens || 0, total_valor: data.total_valor || 0 }))
      .catch(() => setCarrinho({ itens: [], total_itens: 0, total_valor: 0 }))
      .finally(() => setCarrinhoLoading(false))
  }, [idExterno])

  useEffect(() => {
    if (tela === 'carrinho') refreshCarrinho()
  }, [tela, idExterno, refreshCarrinho])

  useEffect(() => {
    const token = localStorage.getItem(CLIENTE_TOKEN_KEY)
    const dados = localStorage.getItem(CLIENTE_STORAGE_KEY)
    if (token && dados) {
      try {
        setCliente({ token, ...JSON.parse(dados) })
      } catch {
        setCliente(null)
      }
    } else setCliente(null)
  }, [])

  const abrirModalAdicionar = useCallback((produto) => {
    setModalAdd(produto)
    setQuantModal(1)
  }, [])

  const adicionarAoCarrinhoComQuant = useCallback(
    (idItem, quant) => {
      setCarrinhoLoading(true)
      addCarrinho(idExterno, idItem, quant)
        .then(() => {
          refreshCarrinho()
          setModalAdd(null)
        })
        .catch(() => {})
        .finally(() => setCarrinhoLoading(false))
    },
    [idExterno, refreshCarrinho]
  )

  const alterarQuantidadeCarrinho = useCallback(
    (idPedidoItem, novaQuant) => {
      const q = Math.max(0, parseInt(novaQuant, 10) || 0)
      setAtualizandoQuant(idPedidoItem)
      updateCarrinhoItem(idExterno, idPedidoItem, q)
        .then(() => refreshCarrinho())
        .catch(() => {})
        .finally(() => setAtualizandoQuant(null))
    },
    [idExterno, refreshCarrinho]
  )

  const removerDoCarrinho = useCallback(
    (idPedidoItem) => {
      removeCarrinhoItem(idExterno, null, idPedidoItem)
        .then(() => refreshCarrinho())
        .catch(() => refreshCarrinho())
    },
    [idExterno, refreshCarrinho]
  )

  const handleFinalizarPedido = useCallback(
    (e) => {
      e.preventDefault()
      let nome, cnpj, email, tel, end
      if (cliente) {
        nome = cliente.nome || ''
        cnpj = String(cliente.cnpj || '').replace(/\D/g, '')
        email = cliente.email || ''
        tel = cliente.tel || ''
        end = cliente.end || ''
      } else {
        const form = e.target
        nome = form.nome?.value?.trim()
        cnpj = form.cnpj?.value?.replace(/\D/g, '')
        email = form.email?.value?.trim() || ''
        tel = form.tel?.value?.trim() || ''
        end = form.end?.value?.trim() || ''
      }
      if (!nome || !cnpj || cnpj.length !== 14) {
        setCheckoutErro('Nome e CNPJ (14 dígitos) são obrigatórios.')
        return
      }
      setCheckoutLoading(true)
      setCheckoutErro(null)
      finalizarPedido(idExterno, { nome, cnpj, email, tel, end })
        .then((data) => {
          setPedidoFinalizado(data.id_pedido)
          localStorage.setItem(CART_ID_KEY, '0')
          setIdExterno(getOrCreateIdExterno())
          setCarrinho({ itens: [], total_itens: 0, total_valor: 0 })
        })
        .catch((err) => setCheckoutErro(err.message))
        .finally(() => setCheckoutLoading(false))
    },
    [idExterno, cliente]
  )

  const handleLogin = useCallback((e) => {
    e.preventDefault()
    const form = e.target
    const cnpj = form.cnpj?.value?.replace(/\D/g, '')
    const senha = form.senha?.value || ''
    setLoginErro(null)
    if (!cnpj || !senha) {
      setLoginErro('CNPJ e senha são obrigatórios.')
      return
    }
    clienteLogin(cnpj, senha)
      .then((data) => {
        localStorage.setItem(CLIENTE_TOKEN_KEY, data.token)
        localStorage.setItem(CLIENTE_STORAGE_KEY, JSON.stringify(data.cliente))
        setCliente({ token: data.token, ...data.cliente })
        setTela('area-cliente')
      })
      .catch((err) => setLoginErro(err.message))
  }, [])

  const handleCadastro = useCallback((e) => {
    e.preventDefault()
    const form = e.target
    const nome = form.nome?.value?.trim()
    const cnpj = form.cnpj?.value?.replace(/\D/g, '')
    const email = form.email?.value?.trim() || ''
    const tel = form.tel?.value?.trim() || ''
    const end = form.end?.value?.trim() || ''
    const senha = form.senha?.value || 'fanaticosbahia'
    setCadastroErro(null)
    if (!nome || !cnpj || cnpj.length !== 14) {
      setCadastroErro('Nome e CNPJ (14 dígitos) são obrigatórios.')
      return
    }
    clienteCadastrar({ nome, cnpj, email, tel, end, senha })
      .then(() => {
        setCadastroErro(null)
        setLoginErro('Cadastro realizado. Utilize o CNPJ e a senha para entrar.')
      })
      .catch((err) => setCadastroErro(err.message))
  }, [])

  const sairCliente = useCallback(() => {
    localStorage.removeItem(CLIENTE_TOKEN_KEY)
    localStorage.removeItem(CLIENTE_STORAGE_KEY)
    setCliente(null)
    setPedidos([])
    setPedidoDetalhe(null)
    setTela('loja')
  }, [])

  const carregarPedidos = useCallback(() => {
    if (!cliente?.token) return
    setAreaLoading(true)
    clientePedidosList(cliente.token)
      .then(setPedidos)
      .catch(() => setPedidos([]))
      .finally(() => setAreaLoading(false))
  }, [cliente?.token])

  const verPedido = useCallback(
    (idPedido) => {
      if (!cliente?.token) return
      clientePedidoGet(cliente.token, idPedido).then(setPedidoDetalhe).catch(() => setPedidoDetalhe(null))
    },
    [cliente?.token]
  )

  useEffect(() => {
    if (tela === 'area-cliente') {
      carregarPedidos()
      setPedidoDetalhe(null)
    }
  }, [tela, carregarPedidos])

  useEffect(() => {
    getMenuAtivo()
      .then(setMenuAtivo)
      .catch(() => setMenuAtivo([]))
    getDadosEmpresa()
      .then((d) => setDadosEmpresa({
        nome: d.nome || '',
        email: d.email || '',
        tel: d.tel || '',
        end: d.end || '',
      }))
      .catch(() => setDadosEmpresa({ nome: '', email: '', tel: '', end: '' }))
  }, [])

  useEffect(() => {
    if (mostrarHomepage) {
      setLoading(true)
      getLancamentos()
        .then(setLancamentos)
        .catch(() => setLancamentos([]))
        .finally(() => setLoading(false))
      setProdutos([])
    } else {
      setLoading(true)
      setErro(null)
      getProdutos({
        id_time: filtroTime || undefined,
        id_cat: filtroCat || undefined,
        busca: busca || undefined,
        limit: 60,
      })
        .then(setProdutos)
        .catch((e) => {
          setErro(e.message)
          setProdutos([])
        })
        .finally(() => setLoading(false))
      setLancamentos([])
    }
  }, [filtroTime, filtroCat, busca, mostrarHomepage])

  useEffect(() => {
    if (!mostrarHomepage) return
    const t = setInterval(() => {
      setCarrosselIdx((i) => (i + 1) % CARROSSEL_IMGS.length)
    }, 5000)
    return () => clearInterval(t)
  }, [mostrarHomepage])

  const listarProdutos = useCallback((idTime, idCat, nome) => {
    setFiltroTime(idTime)
    setFiltroCat(idCat)
    setTitulo(nome)
    setMostrarHomepage(false)
    setMenuAberto(false)
  }, [])

  const irHomepage = useCallback(() => {
    setFiltroTime(0)
    setFiltroCat(0)
    setBusca('')
    setTitulo('Lançamentos Recentes')
    setMostrarHomepage(true)
    setMenuAberto(false)
  }, [])

  const irTodosProdutos = useCallback(() => {
    setFiltroTime(0)
    setFiltroCat(0)
    setTitulo('Todos os produtos')
    setMostrarHomepage(false)
    setMenuAberto(false)
  }, [])

  const listagemProdutos = mostrarHomepage ? lancamentos : produtos
  const nomeLoja = dadosEmpresa.nome && dadosEmpresa.nome.trim() !== '' ? dadosEmpresa.nome.trim() : 'loja1'

  return (
    <div className="app">
      {menuAberto && <div className="sidebar-backdrop" onClick={() => setMenuAberto(false)} />}
      <aside className={`sidebar ${menuAberto ? 'sidebar-open' : ''}`}>
        <div className="sidebar-inner">
          <section className="logo-section">
            <img src={getAssetPath('/images/logo.png')} alt={nomeLoja} className="logo" />
            <div className="search-box">
              <input
                type="text"
                placeholder="Pesquisar produtos..."
                value={busca}
                onChange={(e) => {
                  setBusca(e.target.value)
                  if (e.target.value) setMostrarHomepage(false)
                }}
                className="search-input"
              />
            </div>
          </section>

          <nav className="menu">
            <h2 className="menu-title">Menu</h2>
            <ul>
              <li>
                <a href="#" onClick={(e) => { e.preventDefault(); setTela('loja'); irHomepage(); }} className={mostrarHomepage && tela === 'loja' ? 'active' : ''}>
                  Homepage
                </a>
              </li>
              {menuAtivo.map((t) => (
                <li key={t.id_time} className="menu-time-item">
                  <button
                    type="button"
                    className={`menu-time ${filtroTime === t.id_time && tela === 'loja' ? 'active' : ''}`}
                    onClick={() => { setTela('loja'); listarProdutos(t.id_time, 0, t.nome); }}
                  >
                    {t.nome}
                  </button>
                  {t.categorias && t.categorias.length > 0 && (
                    <ul className="menu-sub">
                      {t.categorias.map((c) => (
                        <li key={`${t.id_time}-${c.id_cat}`}>
                          <a
                            href="#"
                            onClick={(e) => {
                              e.preventDefault()
                              setTela('loja')
                              listarProdutos(t.id_time, c.id_cat || 0, `${t.nome}: ${c.cat_name || ''}`)
                            }}
                            className={filtroTime === t.id_time && filtroCat === c.id_cat && tela === 'loja' ? 'active' : ''}
                          >
                            {c.cat_name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
              <li>
                <a
                  href="#"
                  onClick={(e) => { e.preventDefault(); setTela('loja'); irTodosProdutos(); }}
                  className={!mostrarHomepage && filtroTime === 0 && tela === 'loja' ? 'active' : ''}
                >
                  Todos os produtos
                </a>
              </li>
            </ul>
          </nav>

          {/* Rodapé da barra lateral: contatos da empresa vindo do banco (igual index.php + dados_empresa.php do legado) */}
          {(dadosEmpresa.email || dadosEmpresa.tel || dadosEmpresa.end) ? (
            <section className="contato">
              <h2 className="menu-title">Contatos</h2>
              <ul className="contato-lista">
                {dadosEmpresa.email && <li className="contato-item">✉️ {dadosEmpresa.email}</li>}
                {dadosEmpresa.tel && <li className="contato-item">📞 {dadosEmpresa.tel}</li>}
                {dadosEmpresa.end && <li className="contato-item">📍 {dadosEmpresa.end}</li>}
              </ul>
            </section>
          ) : null}
        </div>
      </aside>

      <main className="main">
        <header className="main-header">
          <button
            type="button"
            className="menu-toggle"
            onClick={() => setMenuAberto((v) => !v)}
            aria-label="Abrir menu"
          >
            ☰
          </button>
          <h1 className="main-title">
            {tela === 'loja' ? titulo : tela === 'carrinho' ? 'Carrinho' : tela === 'login' ? 'Área de cliente' : 'Área logada'}
          </h1>
          <div className="header-actions">
            <button type="button" className="carrinho-link" onClick={() => setTela('carrinho')}>
              🛒 Meu Carrinho {carrinho.total_itens > 0 && <span className="carrinho-badge">{carrinho.total_itens}</span>}
            </button>
            {cliente ? (
              <button type="button" className="btn-area-link" onClick={() => setTela('area-cliente')}>
                Área do cliente
              </button>
            ) : (
              <button type="button" className="btn-area-link" onClick={() => { setTela('login'); setLoginErro(null); setCadastroErro(null); }}>
                Área de cliente
              </button>
            )}
          </div>
        </header>

        {tela === 'carrinho' && (
          <section className="carrinho-page">
            <p className="carrinho-nav">
              <button type="button" className="btn-link" onClick={() => setTela('loja')}>← Continuar comprando</button>
            </p>
            {pedidoFinalizado ? (
              <div className="alert alert-success">
                <strong>Sucesso!</strong> Pedido realizado. Código do pedido: <b>{pedidoFinalizado}</b>
                <button type="button" className="btn-link" onClick={() => { setPedidoFinalizado(null); setTela('loja'); }}>Continuar comprando</button>
              </div>
            ) : (
              <>
                {carrinhoLoading && <p className="loading-text">Carregando carrinho...</p>}
                {!carrinhoLoading && carrinho.itens.length === 0 && (
                  <p className="empty-cart">Nenhum item no carrinho.</p>
                )}
                {!carrinhoLoading && carrinho.itens.length > 0 && (
                  <>
                    <div className="table-wrapper">
                      <table className="tabela-carrinho">
                        <thead>
                          <tr>
                            <th></th>
                            <th>Produto</th>
                            <th>Quant.</th>
                            <th>Valor un.</th>
                            <th>Subtotal</th>
                          </tr>
                        </thead>
                        <tbody>
                          {carrinho.itens.map((item) => (
                            <tr key={item.id}>
                              <td>
                                <button type="button" className="btn-excluir-item" onClick={() => removerDoCarrinho(item.id)}>Excluir</button>
                              </td>
                              <td>{item.nome}</td>
                              <td>
                                <input
                                  type="number"
                                  min={1}
                                  max={999}
                                  value={editQuant[item.id] !== undefined ? editQuant[item.id] : item.quant}
                                  onChange={(e) => {
                                    const v = e.target.value
                                    if (v === '' || /^\d+$/.test(v)) setEditQuant((q) => ({ ...q, [item.id]: v }))
                                  }}
                                  onBlur={() => {
                                    const v = parseInt(editQuant[item.id] !== undefined ? editQuant[item.id] : item.quant, 10)
                                    const n = isNaN(v) || v < 1 ? 1 : Math.min(999, v)
                                    setEditQuant((q) => {
                                      const next = { ...q }
                                      delete next[item.id]
                                      return next
                                    })
                                    if (n !== item.quant) alterarQuantidadeCarrinho(item.id, n)
                                  }}
                                  disabled={atualizandoQuant === item.id}
                                  className="input-quant"
                                />
                              </td>
                              <td>R$ {Number(item.valor).toFixed(2).replace('.', ',')}</td>
                              <td>R$ {Number(item.subtotal).toFixed(2).replace('.', ',')}</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr>
                            <td colSpan="4">Total</td>
                            <td><strong>R$ {Number(carrinho.total_valor).toFixed(2).replace('.', ',')}</strong></td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                    <form className="form-checkout" onSubmit={handleFinalizarPedido}>
                      <h3>Finalizar pedido</h3>
                      {checkoutErro && <div className="alert alert-erro">{checkoutErro}</div>}
                      {cliente ? (
                        <>
                          <p className="checkout-cliente-logado">Finalizando como <strong>{cliente.nome}</strong> (CNPJ: {cliente.cnpj})</p>
                          <button type="submit" className="btn-finalizar" disabled={checkoutLoading}>
                            {checkoutLoading ? 'Finalizando...' : 'Finalizar pedido'}
                          </button>
                        </>
                      ) : (
                        <>
                          <input type="text" name="nome" placeholder="Nome / Razão social" required />
                          <input type="text" name="cnpj" placeholder="CNPJ (apenas números)" required maxLength={18} />
                          <input type="text" name="tel" placeholder="Telefone" />
                          <input type="email" name="email" placeholder="E-mail" />
                          <input type="text" name="end" placeholder="Endereço" />
                          <button type="submit" className="btn-finalizar" disabled={checkoutLoading}>
                            {checkoutLoading ? 'Finalizando...' : 'Finalizar pedido'}
                          </button>
                        </>
                      )}
                    </form>
                  </>
                )}
              </>
            )}
          </section>
        )}

        {tela === 'login' && (
          <section className="login-page">
            <div className="login-grid">
              <div className="login-box">
                <h3>Acessar</h3>
                {loginErro && <div className="alert alert-erro">{loginErro}</div>}
                <form onSubmit={handleLogin}>
                  <input type="text" name="cnpj" placeholder="CNPJ" required />
                  <input type="password" name="senha" placeholder="Senha" required />
                  <button type="submit" className="btn-primary">Entrar</button>
                </form>
              </div>
              <div className="login-box">
                <h3>Cadastrar</h3>
                {cadastroErro && <div className="alert alert-erro">{cadastroErro}</div>}
                <form onSubmit={handleCadastro}>
                  <input type="text" name="nome" placeholder="Nome / Razão social" required />
                  <input type="text" name="cnpj" placeholder="CNPJ" required />
                  <input type="text" name="tel" placeholder="Telefone" />
                  <input type="email" name="email" placeholder="E-mail" />
                  <input type="text" name="end" placeholder="Endereço" />
                  <input type="password" name="senha" placeholder="Senha (padrão: fanaticosbahia)" />
                  <button type="submit" className="btn-primary">Cadastrar</button>
                </form>
              </div>
            </div>
          </section>
        )}

        {tela === 'area-cliente' && (
          <section className="area-cliente-page">
            <p className="area-titulo">Área logada: <strong>{cliente?.nome || ''}</strong></p>
            <button type="button" className="btn-sair" onClick={sairCliente}>Sair</button>
            <hr className="major" />
            <h3>Pedidos</h3>
            {areaLoading ? (
              <p>Carregando pedidos...</p>
            ) : (
              <div className="table-wrapper">
                <table className="tabela-pedidos">
                  <thead>
                    <tr>
                      <th></th>
                      <th>Código</th>
                      <th>Status</th>
                      <th>Data</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pedidos.length === 0 && <tr><td colSpan="4">Nenhum pedido.</td></tr>}
                    {pedidos.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <button type="button" className="btn-ver" onClick={() => verPedido(p.id)}>Visualizar</button>
                        </td>
                        <td><b>{p.id}</b></td>
                        <td><b>{p.status_nome}</b></td>
                        <td><b>{p.datahora ? new Date(p.datahora).toLocaleString('pt-BR') : '-'}</b></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {pedidoDetalhe && (
              <div className="pedido-detalhe">
                <h4>Itens do pedido: {pedidoDetalhe.id}</h4>
                <div className="table-wrapper">
                  <table className="tabela-carrinho">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>Nome</th>
                        <th>Quant.</th>
                        <th>Valor</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(pedidoDetalhe.itens || []).map((item, idx) => (
                        <tr key={idx}>
                          <td>{idx + 1}</td>
                          <td>{item.nome}</td>
                          <td>{item.quant}</td>
                          <td>R$ {Number(item.subtotal).toFixed(2).replace('.', ',')}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan="3">Total</td>
                        <td><strong>R$ {Number(pedidoDetalhe.total || 0).toFixed(2).replace('.', ',')}</strong></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            )}
          </section>
        )}

        {tela === 'loja' && (
          <>
        {mostrarHomepage && (
          <section className="carrossel-section">
            <div className="carrossel">
              {CARROSSEL_IMGS.map((img, i) => (
                <div
                  key={i}
                  className={`carrossel-slide ${i === carrosselIdx ? 'active' : ''}`}
                  style={{ backgroundImage: `url(${img.src})` }}
                  role="img"
                  aria-label={img.alt}
                />
              ))}
              <div className="carrossel-indicators">
                {CARROSSEL_IMGS.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    className={i === carrosselIdx ? 'active' : ''}
                    onClick={() => setCarrosselIdx(i)}
                    aria-label={`Slide ${i + 1}`}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {erro && (
          <div className="alert alert-erro">
            Não foi possível carregar os produtos. Verifique se o backend está rodando.
          </div>
        )}

        {loading ? (
          <div className="loading">
            <div className="spinner" />
            <p>Carregando produtos...</p>
          </div>
        ) : (
          <section className="produtos-grid">
            {listagemProdutos.length === 0 && !erro ? (
              <div className="empty">
                <p>Nenhum produto encontrado para esta seleção.</p>
              </div>
            ) : (
              listagemProdutos.map((p) => (
                <article key={p.id} className="produto-card">
                  <div className="produto-img-wrap">
                    <img
                      src={getAssetPath(`/produtos_img/${p.foto || 'placeholder.png'}`)}
                      alt={p.nome}
                      className="produto-img"
                      loading="lazy"
                      onError={(e) => { e.target.src = getAssetPath('/images/logo.png') }}
                    />
                  </div>
                  <div className="produto-info">
                    <h3 className="produto-nome">{p.nome}</h3>
                    {p.desc && <p className="produto-desc">{p.desc}</p>}
                    {p.valor > 0 && (
                      <p className="produto-preco">R$ {Number(p.valor).toFixed(2).replace('.', ',')}</p>
                    )}
                    <button
                      type="button"
                      className="btn-adicionar"
                      disabled={p.disponivel === 0 || p.disponivel === false || carrinhoLoading}
                      onClick={() => abrirModalAdicionar({ id: p.id, nome: p.nome })}
                    >
                      {p.disponivel === 0 || p.disponivel === false ? 'Indisponível' : 'Adicionar ao carrinho'}
                    </button>
                  </div>
                </article>
              ))
            )}
          </section>
        )}

        <footer className="main-footer">
          <p>© {nomeLoja} - Materiais Esportivos</p>
        </footer>
          </>
        )}

        {tela !== 'loja' && (
          <footer className="main-footer">
            <p>© {nomeLoja} - Materiais Esportivos</p>
          </footer>
        )}
      </main>

      {modalAdd && (
        <div className="modal-overlay" onClick={() => setModalAdd(null)} role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 id="modal-titulo">Adicionar ao carrinho</h3>
            <p className="modal-produto">{modalAdd.nome}</p>
            <label className="modal-label">
              Quantidade
              <input
                type="number"
                min={1}
                max={99}
                value={quantModal}
                onChange={(e) => {
                  const v = parseInt(e.target.value, 10)
                  if (!isNaN(v) && v >= 1 && v <= 99) setQuantModal(v)
                }}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), adicionarAoCarrinhoComQuant(modalAdd.id, quantModal))}
              />
            </label>
            <div className="modal-actions">
              <button type="button" className="btn-primary" onClick={() => adicionarAoCarrinhoComQuant(modalAdd.id, quantModal)} disabled={carrinhoLoading}>
                {carrinhoLoading ? 'Adicionando...' : 'Adicionar'}
              </button>
              <button type="button" className="btn-modal-cancel" onClick={() => setModalAdd(null)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
