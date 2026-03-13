import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { adminApi } from '../../api'
import { useAdmin } from '../AdminContext'
import { getAssetPath } from '../../config/settings'

export default function ProdutoFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { token } = useAdmin()
  const isEdit = !!id && id !== 'novo'
  const [loading, setLoading] = useState(isEdit)
  const [erro, setErro] = useState(null)
  const [times, setTimes] = useState([])
  const [categorias, setCategorias] = useState([])
  const [form, setForm] = useState({
    nome: '',
    desc: '',
    tags: '',
    valor: '',
    id_time: 1,
    id_cat: 0,
  })
  const [fotoFile, setFotoFile] = useState(null)
  const [fotoPreview, setFotoPreview] = useState(null)

  const carregarProduto = useCallback(() => {
    if (!isEdit) return
    setLoading(true)
    adminApi('admin_produtos_get', { id: parseInt(id, 10) }, token)
      .then((p) => {
        setForm({
          nome: p.nome || '',
          desc: p.desc || '',
          tags: p.tags || '',
          valor: p.valor ? String(p.valor).replace('.', ',') : '',
          id_time: p.id_time || 1,
          id_cat: p.id_cat || 0,
        })
        if (p.nome_file_2) setFotoPreview(getAssetPath(`/produtos_img/${p.nome_file_2}`))
      })
      .catch((e) => setErro(e.message))
      .finally(() => setLoading(false))
  }, [id, isEdit, token])

  useEffect(() => {
    if (!token) return
    
    adminApi('admin_times_list', {}, token)
      .then((data) => {
        console.log('Times carregados:', data)
        setTimes(data || [])
      })
      .catch((e) => {
        console.error('Erro ao carregar times:', e)
        setErro('Erro ao carregar times: ' + e.message)
      })
    
    adminApi('admin_categorias_list', {}, token)
      .then((cats) => {
        console.log('Categorias recebidas do backend:', cats)
        if (!Array.isArray(cats)) {
          console.error('Categorias não é um array:', typeof cats, cats)
          setCategorias([])
          return
        }
        // Filtrar categorias com nome vazio e garantir que são categorias principais
        const categoriasValidas = cats.filter((c) => {
          // Verificar se é categoria principal (cat_pai pode ser 0, "0", null, undefined)
          const catPai = c.cat_pai
          const isMainCategory = !catPai || catPai === 0 || catPai === '0' || String(catPai) === '0'
          
          // Verificar se tem nome válido
          const catName = c.cat_name
          const hasName = catName && String(catName).trim() !== ''
          
          const isValid = isMainCategory && hasName
          if (!isValid) {
            console.log('Categoria filtrada:', c, 'isMainCategory:', isMainCategory, 'hasName:', hasName)
          }
          return isValid
        })
        console.log('Categorias filtradas (válidas):', categoriasValidas)
        console.log('Total de categorias válidas:', categoriasValidas.length)
        setCategorias(categoriasValidas)
      })
      .catch((e) => {
        console.error('Erro ao carregar categorias:', e)
        setErro('Erro ao carregar categorias: ' + e.message)
        setCategorias([])
      })
  }, [token])

  useEffect(() => { carregarProduto() }, [carregarProduto])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
  }

  const handleFileChange = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    setFotoFile(f)
    const r = new FileReader()
    r.onload = () => setFotoPreview(r.result)
    r.readAsDataURL(f)
  }

  const salvar = async (e) => {
    e.preventDefault()
    setErro(null)
    const valorNum = parseFloat(String(form.valor).replace(',', '.')) || 0
    const payload = {
      ...form,
      valor: valorNum,
      id_time: parseInt(form.id_time, 10) || 1,
      id_cat: parseInt(form.id_cat, 10) || 0,
    }
    if (isEdit) payload.id = parseInt(id, 10)

    if (fotoFile) {
      const base64 = await new Promise((resolve, reject) => {
        const r = new FileReader()
        r.onload = () => resolve(r.result)
        r.onerror = reject
        r.readAsDataURL(fotoFile)
      })
      const ext = fotoFile.name.split('.').pop()?.toLowerCase() || 'jpg'
      if (['jpg', 'jpeg', 'png', 'bmp'].includes(ext)) {
        payload.foto_base64 = base64
        payload.foto_ext = ext
      }
    }

    try {
      await adminApi('admin_produtos_save', payload, token)
      navigate('/ssa/produtos')
    } catch (err) {
      setErro(err.message)
    }
  }

  if (loading) return <div className="admin-page"><p>Carregando...</p></div>

  // Debug: log do estado atual
  console.log('Render - categorias no estado:', categorias)
  console.log('Render - times no estado:', times)

  return (
    <div className="admin-page">
      <h2>{isEdit ? 'Editar produto' : 'Adicionar produto'}</h2>
      {erro && <div className="admin-alert admin-alert-erro">{erro}</div>}
      <form onSubmit={salvar} className="admin-form">
        <div className="admin-form-row">
          <label>Nome</label>
          <input type="text" name="nome" value={form.nome} onChange={handleChange} required className="admin-input" />
        </div>
        <div className="admin-form-row">
          <label>Descrição</label>
          <input type="text" name="desc" value={form.desc} onChange={handleChange} className="admin-input" />
        </div>
        <div className="admin-form-row">
          <label>Tags</label>
          <input type="text" name="tags" value={form.tags} onChange={handleChange} className="admin-input" />
        </div>
        <div className="admin-form-row">
          <label>Valor (R$)</label>
          <input type="text" name="valor" value={form.valor} onChange={handleChange} placeholder="0,00" className="admin-input" />
        </div>
        <div className="admin-form-row">
          <label>Time</label>
          <select name="id_time" value={form.id_time} onChange={handleChange} className="admin-input">
            {times.map((t) => (
              <option key={t.id_time} value={t.id_time}>{t.nome}</option>
            ))}
          </select>
        </div>
        <div className="admin-form-row">
          <label>Categoria</label>
          <select name="id_cat" value={form.id_cat} onChange={handleChange} className="admin-input">
            <option value="0">Nenhuma</option>
            {categorias.length === 0 ? (
              <option disabled>Carregando categorias...</option>
            ) : (
              categorias.map((c) => (
                <option key={c.id_cat} value={c.id_cat}>{c.cat_name || `Categoria ${c.id_cat}`}</option>
              ))
            )}
          </select>
          {categorias.length === 0 && <p className="admin-hint">Nenhuma categoria disponível</p>}
        </div>
        <div className="admin-form-row">
          <label>Foto</label>
          <input type="file" accept="image/jpeg,image/png,image/bmp" onChange={handleFileChange} className="admin-input" />
          {fotoPreview && (
            <p><img src={fotoPreview} alt="Preview" className="admin-thumb" style={{ marginTop: 8 }} /></p>
          )}
          <p className="admin-hint">Para melhor visualização: 471x257 pixels. Formatos: jpg, png, bmp.</p>
        </div>
        <div className="admin-form-actions">
          <button type="submit" className="admin-btn-primary">Salvar</button>
          <button type="button" className="admin-btn-secondary" onClick={() => navigate('/ssa/produtos')}>Cancelar</button>
        </div>
      </form>
    </div>
  )
}
