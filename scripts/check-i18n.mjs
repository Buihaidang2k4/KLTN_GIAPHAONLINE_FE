// Kiểm tra i18n: (1) còn chuỗi tiếng Việt viết cứng, (2) lệch khoá vi/en,
// (3) khoá được gọi mà không tồn tại.   node scripts/check-i18n.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = path.join(root, 'src')
const require = createRequire(path.join(root, 'package.json'))
const { parse } = require('@vue/compiler-sfc')
const ts = require('typescript')

const VN = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i

// Dữ liệu lưu trong DB hoặc nội dung mẫu: cố ý giữ tiếng Việt.
const DATA_FILES = [
  'entities/ceremony/model/ceremony-types.ts',
  'pages/family/ui/FamilyCustomsPage.vue',
  'widgets/family-customs/ui/CeremonyCard.vue',
]

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) return walk(p)
    return /\.(vue|ts)$/.test(e.name) && !e.name.endsWith('.d.ts') ? [p] : []
  })

const problems = []

function scanTs(code, file, allowKeys) {
  const sf = ts.createSourceFile('x.ts', code, ts.ScriptTarget.Latest, true)
  const visit = (node) => {
    if (ts.isLiteralTypeNode(node)) return
    const text = ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node) ? node.text : null
    if (text && VN.test(text)) {
      const p = node.parent
      const isKey = p && ts.isPropertyAssignment(p) && p.name === node
      let isLog = false
      for (let a = p; a; a = a.parent)
        if (ts.isCallExpression(a) && /^console\./.test(a.expression.getText(sf))) isLog = true
      if (!isLog && !(isKey && allowKeys)) problems.push(`hardcoded  ${file}: ${text.slice(0, 80)}`)
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
}

function scanTemplate(node, file) {
  if (node.type === 2 && VN.test(node.content)) problems.push(`hardcoded  ${file}: ${node.content.trim().slice(0, 80)}`)
  if (node.type === 1)
    for (const prop of node.props) {
      if (prop.type === 6 && prop.value && VN.test(prop.value.content))
        problems.push(`hardcoded  ${file}: ${prop.name}="${prop.value.content}"`)
      if (prop.type === 7 && prop.exp && VN.test(prop.exp.loc.source))
        problems.push(`hardcoded  ${file}: ${prop.exp.loc.source.slice(0, 80)}`)
    }
  if (node.type === 5 && VN.test(node.content.loc.source))
    problems.push(`hardcoded  ${file}: {{ ${node.content.loc.source.slice(0, 80)} }}`)
  for (const child of node.children && Array.isArray(node.children) ? node.children : []) scanTemplate(child, file)
}

const used = new Map()
for (const file of walk(src)) {
  const rel = path.relative(src, file).replace(/\\/g, '/')
  if (rel.startsWith('shared/i18n/')) continue
  const code = fs.readFileSync(file, 'utf8')
  for (const m of code.matchAll(/(?<![\w.])(?:t|translate)\(\s*'([\w.-]+)'/g)) used.set(m[1], rel)
  for (const m of code.matchAll(/'((?:errors|ceremonyType)\.[\w.]+)'/g)) used.set(m[1], rel)
  if (rel === 'entities/ceremony/model/ceremony-types.ts') continue
  const allowKeys = DATA_FILES.includes(rel)
  if (file.endsWith('.ts')) scanTs(code, rel, allowKeys)
  else {
    const { descriptor } = parse(code, { filename: file })
    if (descriptor.template) scanTemplate(descriptor.template.ast, rel)
    for (const block of [descriptor.script, descriptor.scriptSetup])
      if (block) scanTs(block.content, rel, allowKeys)
  }
}

const flatten = (obj, prefix = '') =>
  Object.entries(obj).flatMap(([k, v]) => (typeof v === 'object' ? flatten(v, `${prefix}${k}.`) : [`${prefix}${k}`]))
const keysOf = (locale) =>
  new Set(flatten(JSON.parse(fs.readFileSync(path.join(src, 'shared/i18n/locales', `${locale}.json`), 'utf8'))))
const vi = keysOf('vi')
const en = keysOf('en')
for (const key of vi) if (!en.has(key)) problems.push(`thiếu en    ${key}`)
for (const key of en) if (!vi.has(key)) problems.push(`thiếu vi    ${key}`)
for (const [key, file] of used) if (!vi.has(key)) problems.push(`khoá lạ     ${key}  (${file})`)

if (problems.length) {
  console.error(problems.join('\n'))
  console.error(`\n${problems.length} vấn đề i18n`)
  process.exit(1)
}
console.log(`i18n ok: ${vi.size} khoá, vi/en khớp nhau, không còn chuỗi viết cứng`)
