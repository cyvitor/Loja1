#!/usr/bin/env node
/**
 * Copia images e produtos_img para public/ (necessário para Vite servir os arquivos)
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const root = path.resolve(__dirname, '..')
const dirs = ['images', 'produtos_img']

dirs.forEach(dir => {
  const src = path.join(root, dir)
  const dest = path.join(root, 'public', dir)
  if (fs.existsSync(src)) {
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.cpSync(src, dest, { recursive: true })
    console.log(`✓ Copiado ${dir}/ para public/`)
  }
})
