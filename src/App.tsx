import { useEffect, useRef, useState, type FormEvent } from 'react'
import { PDFDocument, StandardFonts, rgb, degrees } from 'pdf-lib'
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import './App.css'

type PdfFile = {
  id: string
  file: File
}

const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const toolCategories = [
  {
    name: 'ORGANIZE PDF',
    tools: ['Merge PDF', 'Split PDF', 'Remove pages', 'Extract pages', 'Organize PDF', 'Scan to PDF'],
  },
  {
    name: 'OPTIMIZE PDF',
    tools: ['Compress PDF', 'Repair PDF', 'OCR PDF'],
  },
  {
    name: 'CONVERT TO PDF',
    tools: ['JPG to PDF', 'WORD to PDF', 'POWERPOINT to PDF', 'EXCEL to PDF', 'HTML to PDF'],
  },
  {
    name: 'CONVERT FROM PDF',
    tools: ['PDF to JPG', 'PDF to WORD', 'PDF to POWERPOINT', 'PDF to EXCEL', 'PDF to PDF/A'],
  },
  {
    name: 'EDIT PDF',
    tools: ['Rotate PDF', 'Add page numbers', 'Add watermark', 'Crop PDF', 'Edit PDF', 'PDF Forms'],
  },
  {
    name: 'PDF SECURITY',
    tools: ['Unlock PDF', 'Protect PDF', 'Sign PDF', 'Redact PDF', 'Compare PDF'],
  },
  {
    name: 'PDF INTELLIGENCE',
    tools: ['AI Summarizer', 'Translate PDF', 'PDF to Markdown'],
  },
]

const getMegaToolIcon = (tool: string) => {
  if (tool.includes('Merge')) return '⇄'
  if (tool.includes('Split')) return '⤨'
  if (tool.includes('Remove')) return '×'
  if (tool.includes('Extract')) return '↗'
  if (tool.includes('Scan')) return '▣'
  if (tool.includes('Compress')) return '↙'
  if (tool.includes('Repair')) return '⌁'
  if (tool.includes('OCR')) return 'OCR'
  if (tool.includes('JPG')) return '▧'
  if (tool.includes('WORD')) return 'W'
  if (tool.includes('POWERPOINT')) return 'P'
  if (tool.includes('EXCEL')) return 'X'
  if (tool.includes('HTML')) return '◎'
  if (tool.includes('PDF')) return '▤'
  return '·'
}

const translations: Record<string, Record<string, string>> = {
  English: {},
  Español: {
    'Merge PDF': 'Unir PDF', 'Split PDF': 'Dividir PDF', 'Compress PDF': 'Comprimir PDF',
    'Remove pages': 'Eliminar páginas', 'Extract pages': 'Extraer páginas', 'Organize PDF': 'Organizar PDF', 'Scan to PDF': 'Escanear a PDF',
    'Repair PDF': 'Reparar PDF', 'OCR PDF': 'OCR PDF', 'JPG to PDF': 'JPG a PDF', 'WORD to PDF': 'WORD a PDF',
    'POWERPOINT to PDF': 'POWERPOINT a PDF', 'EXCEL to PDF': 'EXCEL a PDF', 'HTML to PDF': 'HTML a PDF',
    'PDF to JPG': 'PDF a JPG', 'PDF to WORD': 'PDF a WORD', 'PDF to POWERPOINT': 'PDF a POWERPOINT',
    'PDF to EXCEL': 'PDF a EXCEL', 'PDF to PDF/A': 'PDF a PDF/A', 'Rotate PDF': 'Girar PDF',
    'Add page numbers': 'Agregar números de página', 'Add watermark': 'Agregar marca de agua', 'Crop PDF': 'Recortar PDF',
    'Edit PDF': 'Editar PDF', 'PDF Forms': 'Formularios PDF', 'Unlock PDF': 'Desbloquear PDF',
    'Protect PDF': 'Proteger PDF', 'Sign PDF': 'Firmar PDF', 'Redact PDF': 'Redactar PDF',
    'Compare PDF': 'Comparar PDF', 'AI Summarizer': 'Resumidor IA', 'Translate PDF': 'Traducir PDF', 'PDF to Markdown': 'PDF a Markdown',
    'Convert PDF': 'Convertir PDF', 'All PDF Tools': 'Todas las herramientas PDF',
    'Login': 'Iniciar sesión', 'Sign up': 'Registrarse',
    'ORGANIZE PDF': 'ORGANIZAR PDF', 'OPTIMIZE PDF': 'OPTIMIZAR PDF',
    'CONVERT TO PDF': 'CONVERTIR A PDF', 'CONVERT FROM PDF': 'CONVERTIR DESDE PDF',
    'EDIT PDF': 'EDITAR PDF', 'PDF SECURITY': 'SEGURIDAD PDF', 'PDF INTELLIGENCE': 'INTELIGENCIA PDF',
    'Every tool you need to work with PDFs': 'Todas las herramientas que necesitas para trabajar con PDFs',
    'in one place': 'en un solo lugar',
    'Every tool you need to use PDFs, at your fingertips. All are 100% FREE and easy to use! Merge, split, compress, convert, rotate, unlock and watermark PDFs with just a few clicks.':
      'Todas las herramientas PDF que necesitas al alcance de tu mano. ¡Todo es 100% GRATIS y fácil de usar! Une, divide, comprime, convierte, gira, desbloquea y marca PDFs con unos clics.',
    'Select PDF files': 'Seleccionar archivos PDF', 'or drop PDFs here': 'o arrastra PDFs aquí',
    '100% private & browser-based': '100% privado y en el navegador',
    'Zero uploads': 'Sin subir archivos', 'Files stay on your device': 'Los archivos permanecen en tu dispositivo',
    'Zero file limits': 'Sin límites de archivos', 'Merge as much as you need': 'Une todos los archivos que necesites',
    'Zero server storage': 'Sin almacenamiento en servidor', 'Nothing is stored online': 'Nada se guarda en línea',
    'Explore the toolkit': 'Explora las herramientas', 'Everything you need to work with PDFs': 'Todo lo que necesitas para trabajar con PDFs',
    'Popular tools': 'Herramientas populares', 'Why We Love PDF': 'Por qué nos encanta PDF',
    '100% browser-based': '100% en el navegador', 'Private and secure': 'Privado y seguro', 'Explore all tools': 'Explorar todas las herramientas',
    'Simple tools for big PDF moments.': 'Herramientas sencillas para grandes proyectos PDF.',
    'Made with ♥ for PDF lovers': 'Hecho con ♥ para amantes de PDF',
    'Process your PDF securely in your browser.': 'Procesa tu PDF de forma segura en tu navegador.',
    'Select PDF file': 'Seleccionar archivo PDF', 'Clear all': 'Eliminar todo', 'Add PDF': 'Agregar PDF',
    'Add more files': 'Agregar más archivos', 'Merging…': 'Uniendo…', 'Processing…': 'Procesando…',
    'Combine PDFs in the order you want': 'Une PDFs en el orden que prefieras',
    'Separate pages into independent PDF files': 'Separa páginas en archivos PDF independientes',
    'Reduce file size while preserving quality': 'Reduce el tamaño conservando la calidad',
    'Convert images into a PDF document': 'Convierte imágenes en un documento PDF',
    'fast and secure': 'rápido y seguro',
  },
  Français: {
    'Merge PDF': 'Fusionner PDF', 'Split PDF': 'Diviser PDF', 'Compress PDF': 'Compresser PDF',
    'Convert PDF': 'Convertir PDF', 'All PDF Tools': 'Tous les outils PDF',
    'Login': 'Connexion', 'Sign up': 'Inscription',
    'ORGANIZE PDF': 'ORGANISER PDF', 'OPTIMIZE PDF': 'OPTIMISER PDF',
    'CONVERT TO PDF': 'CONVERTIR EN PDF', 'CONVERT FROM PDF': 'CONVERTIR DEPUIS PDF',
    'EDIT PDF': 'MODIFIER PDF', 'PDF SECURITY': 'SÉCURITÉ PDF', 'PDF INTELLIGENCE': 'INTELLIGENCE PDF',
    'in one place': 'en un seul endroit', 'Select PDF files': 'Sélectionner les PDF',
    'or drop PDFs here': 'ou déposez des PDF ici', '100% private & browser-based': '100 % privé et dans le navigateur',
    'Zero uploads': 'Aucun téléversement', 'Files stay on your device': 'Vos fichiers restent sur votre appareil',
    'Explore the toolkit': 'Explorer les outils', 'Everything you need to work with PDFs': 'Tout ce qu’il faut pour travailler avec les PDF',
  },
  Deutsch: {
    'Merge PDF': 'PDF zusammenführen', 'Split PDF': 'PDF teilen', 'Compress PDF': 'PDF komprimieren',
    'Convert PDF': 'PDF konvertieren', 'All PDF Tools': 'Alle PDF-Werkzeuge',
    'Login': 'Anmelden', 'Sign up': 'Registrieren',
    'ORGANIZE PDF': 'PDF ORGANISIEREN', 'OPTIMIZE PDF': 'PDF OPTIMIEREN',
    'CONVERT TO PDF': 'IN PDF KONVERTIEREN', 'CONVERT FROM PDF': 'AUS PDF KONVERTIEREN',
    'EDIT PDF': 'PDF BEARBEITEN', 'PDF SECURITY': 'PDF-SICHERHEIT', 'PDF INTELLIGENCE': 'PDF-INTELLIGENZ',
    'in one place': 'an einem Ort', 'Select PDF files': 'PDF-Dateien auswählen',
    'or drop PDFs here': 'oder PDFs hier ablegen', '100% private & browser-based': '100 % privat und browserbasiert',
  },
  Italiano: {
    'Merge PDF': 'Unisci PDF', 'Split PDF': 'Dividi PDF', 'Compress PDF': 'Comprimi PDF',
    'Convert PDF': 'Converti PDF', 'All PDF Tools': 'Tutti gli strumenti PDF',
    'Login': 'Accedi', 'Sign up': 'Iscriviti',
  },
  Português: {
    'Merge PDF': 'Juntar PDF', 'Split PDF': 'Dividir PDF', 'Compress PDF': 'Comprimir PDF',
    'Convert PDF': 'Converter PDF', 'All PDF Tools': 'Todas as ferramentas PDF',
    'Login': 'Entrar', 'Sign up': 'Criar conta',
  },
  हिन्दी: {
    'Merge PDF': 'PDF जोड़ें', 'Split PDF': 'PDF विभाजित करें', 'Compress PDF': 'PDF संपीड़ित करें',
    'Convert PDF': 'PDF बदलें', 'All PDF Tools': 'सभी PDF टूल', 'Login': 'लॉगिन', 'Sign up': 'साइन अप',
    'in one place': 'एक ही जगह', 'Select PDF files': 'PDF फ़ाइलें चुनें', 'or drop PDFs here': 'या PDF यहाँ छोड़ें',
  },
  العربية: {
    'Merge PDF': 'دمج PDF', 'Split PDF': 'تقسيم PDF', 'Compress PDF': 'ضغط PDF',
    'Convert PDF': 'تحويل PDF', 'All PDF Tools': 'جميع أدوات PDF', 'Login': 'تسجيل الدخول', 'Sign up': 'إنشاء حساب',
  },
}

function App() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [activeTool, setActiveTool] = useState('Merge PDF')
  const [toolWorkspaceOpen, setToolWorkspaceOpen] = useState(false)
  const [recentTools, setRecentTools] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('we-love-pdf-recent-tools')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })
  const [toolFilter, setToolFilter] = useState('All')
  const [pdfs, setPdfs] = useState<PdfFile[]>([])
  const [dragging, setDragging] = useState(false)
  const [merging, setMerging] = useState(false)
  const [error, setError] = useState('')
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false)
  const [convertMenuOpen, setConvertMenuOpen] = useState(false)
  const [mergeMenuOpen, setMergeMenuOpen] = useState(false)
  const [language, setLanguage] = useState(() => localStorage.getItem('we-love-pdf-language') || 'English')
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false)
  const [infoPage, setInfoPage] = useState<'privacy' | 'terms' | 'about' | 'faq' | 'contact' | null>(null)
  const [pageRange, setPageRange] = useState('')
  const [editText, setEditText] = useState('')
  const [editPage, setEditPage] = useState('1')
  const [editSize, setEditSize] = useState('14')
  const [compressionQuality, setCompressionQuality] = useState<'balanced' | 'small' | 'extreme'>('balanced')
  const [authModal, setAuthModal] = useState<'login' | 'signup' | null>(null)
  const [authName, setAuthName] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authMessage, setAuthMessage] = useState('')
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string } | null>(
    () => {
      try {
        const saved = localStorage.getItem('we-love-pdf-user')
        return saved ? JSON.parse(saved) : null
      } catch {
        return null
      }
    },
  )
  const t = (text: string) => translations[language]?.[text] ?? text
  const languages = [
    'English', 'Español', 'Français', 'Deutsch', 'Italiano', 'Português', '日本語', 'Русский', '한국어',
    '中文 (简体)', '中文 (繁體)', 'العربية', 'Български', 'Català', 'Nederlands', 'Ελληνικά',
    'हिन्दी', 'Bahasa Indonesia', 'Bahasa Melayu', 'Polski', 'Svenska', 'ภาษาไทย', 'Türkçe', 'Українська',
    'Tiếng Việt', 'Kiswahili',
  ]

  const addFiles = (files: FileList | File[]) => {
    setError('')
    const incoming = Array.from(files)
    const accepted = incoming.filter((file) => {
      if (activeTool === 'JPG to PDF') {
        return file.type.startsWith('image/') || /\.(jpg|jpeg|png)$/i.test(file.name)
      }
      if (activeTool === 'HTML to PDF') {
        return file.type === 'text/html' || /\.html?$/i.test(file.name)
      }
      return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
    })

    if (accepted.length !== incoming.length) {
      setError(activeTool === 'JPG to PDF'
        ? 'Some files were skipped because they are not images.'
        : activeTool === 'HTML to PDF'
          ? 'Some files were skipped because they are not HTML files.'
          : 'Some files were skipped because they are not PDFs.')
    }

    setPdfs((current) => {
      const existing = new Set(current.map((item) => `${item.file.name}-${item.file.size}-${item.file.lastModified}`))
      const unique = accepted.filter((file) => !existing.has(`${file.name}-${file.size}-${file.lastModified}`))
      return [
        ...current,
        ...unique.map((file) => ({ id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`, file })),
      ]
    })
  }

  const moveFile = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction
    if (nextIndex < 0 || nextIndex >= pdfs.length) return
    setPdfs((current) => {
      const next = [...current]
      ;[next[index], next[nextIndex]] = [next[nextIndex], next[index]]
      return next
    })
  }

  const clearProcessedFiles = () => {
    setPdfs([])
    setError('')
    if (inputRef.current) inputRef.current.value = ''
  }

  const mergePdfs = async () => {
    if (pdfs.length < 2) {
      setError('Add at least two PDF files to merge.')
      return
    }

    setMerging(true)
    setError('')

    try {
      const merged = await PDFDocument.create()
      for (const item of pdfs) {
        const bytes = await item.file.arrayBuffer()
        const source = await PDFDocument.load(bytes)
        const pages = await merged.copyPages(source, source.getPageIndices())
        pages.forEach((page) => merged.addPage(page))
      }

      const output = await merged.save()
      const blob = new Blob([output as BlobPart], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = 'merged-document.pdf'
      anchor.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      clearProcessedFiles()
    } catch {
      setError('One of these PDFs could not be opened. It may be damaged or password protected.')
    } finally {
      setMerging(false)
    }
  }

  const splitPdfs = async () => {
    if (pdfs.length === 0) {
      setError('Select at least one PDF to split.')
      return
    }

    setMerging(true)
    setError('')

    try {
      const { default: JSZip } = await import('jszip')
      const zip = new JSZip()
      for (const item of pdfs) {
        const bytes = await item.file.arrayBuffer()
        const source = await PDFDocument.load(bytes)
        const baseName = item.file.name.replace(/\.pdf$/i, '') || 'document'

        for (const [index, pageIndex] of source.getPageIndices().entries()) {
          const output = await PDFDocument.create()
          const [page] = await output.copyPages(source, [pageIndex])
          output.addPage(page)

          const outputBytes = await output.save()
          zip.file(`${baseName}-page-${index + 1}.pdf`, outputBytes)
        }
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' })
      downloadBlob(zipBlob, 'split-pdfs.zip')
    } catch {
      setError('One of these PDFs could not be opened. It may be damaged or password protected.')
    } finally {
      setMerging(false)
    }
  }

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = filename
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    window.setTimeout(clearProcessedFiles, 100)
  }

  const parsePageRange = (range: string, pageCount: number) => {
    if (!range.trim()) return Array.from({ length: pageCount }, (_, index) => index)

    const selected = new Set<number>()
    for (const part of range.split(',')) {
      const match = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/)
      if (!match) continue
      const start = Number(match[1])
      const end = match[2] ? Number(match[2]) : start
      for (let page = Math.max(1, start); page <= Math.min(pageCount, end); page++) {
        selected.add(page - 1)
      }
    }
    return [...selected].sort((a, b) => a - b)
  }

  const runBrowserPdfTool = async () => {
    if (pdfs.length === 0) {
      setError('Select a file to continue.')
      return
    }

    setMerging(true)
    setError('')

    try {
      if (activeTool === 'JPG to PDF') {
        const output = await PDFDocument.create()
        for (const item of pdfs) {
          const bytes = await item.file.arrayBuffer()
          const image = item.file.type === 'image/png' || /\.png$/i.test(item.file.name)
            ? await output.embedPng(bytes)
            : await output.embedJpg(bytes)
          const page = output.addPage([image.width, image.height])
          page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height })
        }
        const data = await output.save()
        downloadBlob(new Blob([data as BlobPart], { type: 'application/pdf' }), 'images-document.pdf')
        return
      }

      if (activeTool === 'HTML to PDF') {
        const item = pdfs[0]
        const html = await item.file.text()
        const text = html
          .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
          .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/&nbsp;/gi, ' ')
          .replace(/&amp;/gi, '&')
          .replace(/\s+/g, ' ')
          .trim()
        const output = await PDFDocument.create()
        const font = await output.embedFont(StandardFonts.Helvetica)
        output.addPage([595, 842])
        const lines = text.match(/.{1,90}(?:\s|$)/g) ?? [text]
        lines.slice(0, 500).forEach((line, index) => {
          if (index > 0 && index % 48 === 0) output.addPage([595, 842])
          const target = output.getPages()[Math.floor(index / 48)]
          target.drawText(line.trim(), { x: 40, y: 800 - (index % 48) * 16, size: 10, font, color: rgb(0.1, 0.1, 0.12) })
        })
        const data = await output.save()
        downloadBlob(new Blob([data as BlobPart], { type: 'application/pdf' }), 'converted-document.pdf')
        return
      }

      for (const item of pdfs) {
        const bytes = await item.file.arrayBuffer()
        const source = await PDFDocument.load(bytes)
        const baseName = item.file.name.replace(/\.pdf$/i, '') || 'document'

        if (activeTool === 'Remove pages' || activeTool === 'Extract pages') {
          const selected = parsePageRange(pageRange, source.getPageCount())
          if (selected.length === 0) throw new Error('Enter valid page numbers, such as 1,3,5-7.')
          const keep = activeTool === 'Remove pages'
            ? source.getPageIndices().filter((index) => !selected.includes(index))
            : selected
          if (keep.length === 0) throw new Error('The result cannot have zero pages.')
          const output = await PDFDocument.create()
          const pages = await output.copyPages(source, keep)
          pages.forEach((page) => output.addPage(page))
          const data = await output.save()
          downloadBlob(new Blob([data as BlobPart], { type: 'application/pdf' }), `${baseName}-${activeTool === 'Remove pages' ? 'pages-removed' : 'pages-extracted'}.pdf`)
          continue
        }

        if (activeTool === 'Rotate PDF') {
          source.getPages().forEach((page) => page.setRotation(degrees((page.getRotation().angle + 90) % 360)))
          const data = await source.save()
          downloadBlob(new Blob([data as BlobPart], { type: 'application/pdf' }), `${baseName}-rotated.pdf`)
          continue
        }

        if (activeTool === 'Compress PDF') {
          const pdfjs = await import('pdfjs-dist')
          pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker
          const document = await pdfjs.getDocument({ data: bytes.slice(0) }).promise
          const compressed = await PDFDocument.create()
          const quality = compressionQuality === 'extreme' ? 0.42 : compressionQuality === 'small' ? 0.55 : 0.68
          const scale = compressionQuality === 'extreme' ? 0.72 : compressionQuality === 'small' ? 0.88 : 1

          for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber++) {
            const sourcePage = await document.getPage(pageNumber)
            const originalViewport = sourcePage.getViewport({ scale: 1 })
            const renderViewport = sourcePage.getViewport({ scale })
            const canvas = window.document.createElement('canvas')
            canvas.width = Math.ceil(renderViewport.width)
            canvas.height = Math.ceil(renderViewport.height)
            const context = canvas.getContext('2d', { alpha: false })
            if (!context) throw new Error('This browser cannot create compressed PDF pages.')
            context.fillStyle = '#fff'
            context.fillRect(0, 0, canvas.width, canvas.height)
            await sourcePage.render({ canvasContext: context, viewport: renderViewport, canvas }).promise

            const imageBlob = await new Promise<Blob>((resolve, reject) => {
              canvas.toBlob(
                (value) => value ? resolve(value) : reject(new Error('The compressed page could not be created.')),
                'image/jpeg',
                quality,
              )
            })
            const image = await compressed.embedJpg(await imageBlob.arrayBuffer())
            const page = compressed.addPage([originalViewport.width, originalViewport.height])
            page.drawImage(image, {
              x: 0,
              y: 0,
              width: originalViewport.width,
              height: originalViewport.height,
            })
          }

          const rasterData = await compressed.save({ useObjectStreams: true })
          let finalData: Uint8Array = rasterData

          if (rasterData.length >= bytes.byteLength) {
            const rebuilt = await source.save({ useObjectStreams: true })
            if (rebuilt.length < bytes.byteLength && rebuilt.length < rasterData.length) {
              finalData = rebuilt
            } else if (bytes.byteLength <= rasterData.length) {
              finalData = new Uint8Array(bytes)
            }
          }

          downloadBlob(new Blob([finalData as BlobPart], { type: 'application/pdf' }), `${baseName}-compressed.pdf`)
          continue
        }

        if (activeTool === 'Repair PDF') {
          const data = await source.save({ useObjectStreams: true })
          downloadBlob(new Blob([data as BlobPart], { type: 'application/pdf' }), `${baseName}-repaired.pdf`)
          continue
        }

        if (activeTool === 'Add page numbers') {
          const font = await source.embedFont(StandardFonts.Helvetica)
          source.getPages().forEach((page, index) => {
            const { width } = page.getSize()
            page.drawText(String(index + 1), { x: width / 2 - 5, y: 24, size: 10, font, color: rgb(0.25, 0.25, 0.25) })
          })
          const data = await source.save()
          downloadBlob(new Blob([data as BlobPart], { type: 'application/pdf' }), `${baseName}-page-numbers.pdf`)
          continue
        }

        if (activeTool === 'Add watermark') {
          const font = await source.embedFont(StandardFonts.HelveticaBold)
          source.getPages().forEach((page) => {
            const { width, height } = page.getSize()
            page.drawText('CONFIDENTIAL', {
              x: width / 2 - 180,
              y: height / 2,
              size: 42,
              font,
              color: rgb(0.75, 0.75, 0.75),
              rotate: degrees(35),
              opacity: 0.35,
            })
          })
          const data = await source.save()
          downloadBlob(new Blob([data as BlobPart], { type: 'application/pdf' }), `${baseName}-watermarked.pdf`)
          continue
        }

        if (activeTool === 'Crop PDF') {
          source.getPages().forEach((page) => {
            const { width, height } = page.getSize()
            const inset = Math.min(width, height) * 0.05
            page.setCropBox(inset, inset, width - inset * 2, height - inset * 2)
          })
          const data = await source.save()
          downloadBlob(new Blob([data as BlobPart], { type: 'application/pdf' }), `${baseName}-cropped.pdf`)
          continue
        }

        if (activeTool === 'Edit PDF') {
          if (!editText.trim()) throw new Error('Enter text to add to the PDF.')
          const targetPage = Number(editPage)
          if (!Number.isInteger(targetPage) || targetPage < 1 || targetPage > source.getPageCount()) {
            throw new Error(`Enter a page number from 1 to ${source.getPageCount()}.`)
          }
          const size = Number(editSize)
          if (!Number.isFinite(size) || size < 6 || size > 72) {
            throw new Error('Enter a font size from 6 to 72.')
          }
          const font = await source.embedFont(StandardFonts.Helvetica)
          const page = source.getPage(targetPage - 1)
          const { width } = page.getSize()
          const safeText = editText.trim()
          const maxWidth = Math.max(40, width - 80)
          const words = safeText.split(/\s+/)
          const lines: string[] = []
          let line = ''
          words.forEach((word) => {
            const candidate = line ? `${line} ${word}` : word
            if (candidate.length * size * 0.58 <= maxWidth) {
              line = candidate
            } else {
              if (line) lines.push(line)
              line = word
            }
          })
          if (line) lines.push(line)
          lines.slice(0, 20).forEach((textLine, index) => {
            page.drawText(textLine, { x: 40, y: 60 + index * (size + 4), size, font, color: rgb(0.12, 0.12, 0.12) })
          })
          const data = await source.save()
          downloadBlob(new Blob([data as BlobPart], { type: 'application/pdf' }), `${baseName}-edited.pdf`)
          continue
        }

        if (activeTool === 'PDF Forms' || activeTool === 'PDF to PDF/A') {
          const data = await source.save({ useObjectStreams: true, addDefaultPage: false })
          downloadBlob(new Blob([data as BlobPart], { type: 'application/pdf' }), `${baseName}-${activeTool === 'PDF Forms' ? 'forms' : 'pdfa'}.pdf`)
          continue
        }

        if (activeTool === 'PDF to JPG') {
          const pdfjs = await import('pdfjs-dist')
          pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker
          const document = await pdfjs.getDocument({ data: bytes.slice(0) }).promise
          for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber++) {
            const page = await document.getPage(pageNumber)
            const viewport = page.getViewport({ scale: 1.5 })
            const canvas = window.document.createElement('canvas')
            canvas.width = Math.ceil(viewport.width)
            canvas.height = Math.ceil(viewport.height)
            const context = canvas.getContext('2d')
            if (!context) continue
            await page.render({ canvasContext: context, viewport, canvas }).promise
            const blob = await new Promise<Blob>((resolve) => canvas.toBlob((value) => resolve(value ?? new Blob()), 'image/jpeg', 0.92))
            downloadBlob(blob, `${baseName}-page-${pageNumber}.jpg`)
          }
          continue
        }

        if (activeTool === 'PDF to WORD' || activeTool === 'PDF to Markdown') {
          const pdfjs = await import('pdfjs-dist')
          pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker
          const document = await pdfjs.getDocument({ data: bytes.slice(0) }).promise
          let text = ''
          for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber++) {
            const page = await document.getPage(pageNumber)
            const content = await page.getTextContent()
            text += content.items.map((item) => ('str' in item ? item.str : '')).join(' ') + '\n\n'
          }

          if (activeTool === 'PDF to WORD') {
            const { Document, Packer, Paragraph } = await import('docx')
            const doc = new Document({ sections: [{ children: text.split(/\n+/).filter(Boolean).map((line) => new Paragraph(line)) }] })
            const wordBlob = await Packer.toBlob(doc)
            downloadBlob(wordBlob, `${baseName}.docx`)
          } else {
            downloadBlob(new Blob([`# ${baseName}\n\n${text.trim()}`], { type: 'text/markdown' }), `${baseName}.md`)
          }
          continue
        }

        if (activeTool === 'PDF to EXCEL') {
          const pdfjs = await import('pdfjs-dist')
          pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker
          const document = await pdfjs.getDocument({ data: bytes.slice(0) }).promise
          let rows = ''
          for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber++) {
            const page = await document.getPage(pageNumber)
            const content = await page.getTextContent()
            const line = content.items.map((item) => ('str' in item ? item.str : '')).join(' ').replace(/"/g, '""')
            rows += `"${line}"\n`
          }
          downloadBlob(new Blob([rows], { type: 'text/csv;charset=utf-8' }), `${baseName}.csv`)
          continue
        }

        if (activeTool === 'PDF to POWERPOINT') {
          const pdfjs = await import('pdfjs-dist')
          pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker
          const document = await pdfjs.getDocument({ data: bytes.slice(0) }).promise
          let slides = ''
          for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber++) {
            const page = await document.getPage(pageNumber)
            const content = await page.getTextContent()
            const text = content.items.map((item) => ('str' in item ? item.str : '')).join(' ')
            slides += `<div><h1>Page ${pageNumber}</h1><p>${text.replace(/</g, '&lt;')}</p></div>\n`
          }
          downloadBlob(new Blob([slides], { type: 'application/vnd.ms-powerpoint' }), `${baseName}-slides.html`)
          continue
        }

        throw new Error(`${activeTool} needs an advanced service and is not available in this browser-only build.`)
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The file could not be processed.')
    } finally {
      setMerging(false)
    }
  }

  const runOtherToolAction = () => {
    if (activeTool === 'Split PDF') {
      void splitPdfs()
      return
    }

    void runBrowserPdfTool()
  }

  const openTool = (tool: string) => {
    setRecentTools((current) => {
      const next = [tool, ...current.filter((item) => item !== tool)].slice(0, 6)
      localStorage.setItem('we-love-pdf-recent-tools', JSON.stringify(next))
      return next
    })
    setPdfs([])
    setError('')
    setDragging(false)
    setMerging(false)
    setPageRange('')
    setEditText('')
    setEditPage('1')
    setEditSize('14')
    setCompressionQuality('balanced')
    setInfoPage(null)
    setActiveTool(tool)
    setToolWorkspaceOpen(true)
    setToolsMenuOpen(false)
    setConvertMenuOpen(false)
    setMergeMenuOpen(false)
    if (tool === 'Merge PDF') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      document.getElementById('active-tool')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const openAuth = (mode: 'login' | 'signup') => {
    setAuthModal(mode)
    setAuthMessage('')
    setAuthPassword('')
  }

  const closeAuth = () => {
    setAuthModal(null)
    setAuthMessage('')
    setAuthPassword('')
  }

  const hashPassword = async (password: string) => {
    const bytes = new TextEncoder().encode(password)
    const digest = await crypto.subtle.digest('SHA-256', bytes)
    return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
  }

  const submitAuth = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAuthMessage('')

    const email = authEmail.trim().toLowerCase()
    if (!email || !authPassword) {
      setAuthMessage('Enter your email and password.')
      return
    }

    if (authModal === 'signup' && !authName.trim()) {
      setAuthMessage('Enter your name.')
      return
    }
    if (authPassword.length < 6) {
      setAuthMessage('Password must be at least 6 characters.')
      return
    }

    try {
      const passwordHash = await hashPassword(authPassword)
      const stored = JSON.parse(localStorage.getItem('we-love-pdf-accounts') || '[]') as Array<{
        name: string
        email: string
        passwordHash: string
      }>

      if (authModal === 'signup') {
        if (stored.some((account) => account.email === email)) {
          setAuthMessage('An account with this email already exists.')
          return
        }
        const account = { name: authName.trim(), email, passwordHash }
        localStorage.setItem('we-love-pdf-accounts', JSON.stringify([...stored, account]))
        const user = { name: account.name, email: account.email }
        localStorage.setItem('we-love-pdf-user', JSON.stringify(user))
        setCurrentUser(user)
        closeAuth()
        return
      }

      const account = stored.find((item) => item.email === email && item.passwordHash === passwordHash)
      if (!account) {
        setAuthMessage('Email or password is incorrect.')
        return
      }
      const user = { name: account.name, email: account.email }
      localStorage.setItem('we-love-pdf-user', JSON.stringify(user))
      setCurrentUser(user)
      closeAuth()
    } catch {
      setAuthMessage('Could not access browser account storage.')
    }
  }

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setToolsMenuOpen(false)
        setConvertMenuOpen(false)
        setLanguageMenuOpen(false)
        setAuthModal(null)
        setMergeMenuOpen(false)
      }
    }

    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [])

  useEffect(() => {
    const closeLanguageMenu = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      if (!target.closest('.language-selector')) {
        setLanguageMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', closeLanguageMenu)
    return () => document.removeEventListener('mousedown', closeLanguageMenu)
  }, [])

  useEffect(() => {
    const languageCode: Record<string, string> = {
      English: 'en',
      Español: 'es',
      Français: 'fr',
      Deutsch: 'de',
      Italiano: 'it',
      Português: 'pt',
      العربية: 'ar',
      हिन्दी: 'hi',
      日本語: 'ja',
      한국어: 'ko',
      中文: 'zh',
    }
    const code = languageCode[language] ?? 'en'
    document.documentElement.lang = code
    document.documentElement.dir = language === 'العربية' ? 'rtl' : 'ltr'
    localStorage.setItem('we-love-pdf-language', language)
  }, [language])

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to PDF tools</a>
      <header className="topbar">
        <button
          type="button"
          className="menu-button"
          aria-label="Open all PDF tools"
          aria-expanded={toolsMenuOpen}
          aria-controls="mobile-pdf-menu"
          onClick={() => {
            setToolsMenuOpen((open) => !open)
            setConvertMenuOpen(false)
          }}
        >
          <span />
          <span />
          <span />
        </button>
        <button className="brand" type="button" aria-label="Go to home" onClick={() => openTool('Merge PDF')}>
          <span className="brand-mark">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h7l4 4v14H7V3Zm7 1v4h4M10 12h5M10 15h5" /></svg>
          </span>
          <span><strong>We Love</strong> PDF</span>
        </button>
        <nav id="mobile-pdf-menu" aria-label="Main navigation" className={toolsMenuOpen ? 'is-open' : ''}>
          <div className="merge-dropdown">
            <button
              type="button"
              className={`dropdown-trigger merge-trigger ${activeTool === 'Merge PDF' ? 'nav-primary' : ''}`}
              aria-expanded={mergeMenuOpen}
              aria-controls="merge-pdf-menu"
              onClick={() => {
                setMergeMenuOpen((open) => !open)
                setConvertMenuOpen(false)
                setToolsMenuOpen(false)
              }}
            >
              {t('Merge PDF')}
              <span className="dropdown-chevron" aria-hidden="true">{mergeMenuOpen ? '⌃' : '⌄'}</span>
            </button>
            {mergeMenuOpen && (
              <>
                <div className="dropdown-backdrop" aria-hidden="true" onClick={() => setMergeMenuOpen(false)} />
                <div className="merge-panel" id="merge-pdf-menu">
                  <button
                    type="button"
                    className="dropdown-close merge-close"
                    aria-label="Close Merge PDF"
                    onClick={() => setMergeMenuOpen(false)}
                  >
                    ×
                  </button>
                  <p className="merge-panel-kicker">MERGE PDF</p>
                  <h2>Combine PDFs in the order you want</h2>
                  <p>Select two or more PDF files from your device.</p>
                  <button
                    type="button"
                    className="merge-panel-button"
                    onClick={() => {
                      openTool('Merge PDF')
                      window.setTimeout(() => inputRef.current?.click(), 180)
                    }}
                  >
                    Select PDF files
                  </button>
                </div>
              </>
            )}
          </div>
          <button type="button" className={activeTool === 'Split PDF' ? 'nav-primary' : ''} onClick={() => openTool('Split PDF')}>{t('Split PDF')}</button>
          <button type="button" className={activeTool === 'Compress PDF' ? 'nav-primary' : ''} onClick={() => openTool('Compress PDF')}>{t('Compress PDF')}</button>
          <div className="convert-dropdown">
            <button
              type="button"
              className={`dropdown-trigger convert-trigger ${convertMenuOpen ? 'is-open' : ''}`}
              aria-expanded={convertMenuOpen}
              aria-controls="convert-pdf-menu"
              onClick={() => {
                setConvertMenuOpen((open) => !open)
                setToolsMenuOpen(false)
              }}
            >
              {t('Convert PDF')}
              <span className="dropdown-chevron" aria-hidden="true">
                {convertMenuOpen ? '⌃' : '⌄'}
              </span>
            </button>
            {convertMenuOpen && (
              <>
                <div className="dropdown-backdrop" aria-hidden="true" onClick={() => setConvertMenuOpen(false)} />
                <div className="convert-panel" id="convert-pdf-menu">
                  <button
                    type="button"
                    className="dropdown-close convert-close"
                    aria-label="Close Convert PDF"
                    onClick={() => setConvertMenuOpen(false)}
                  >
                    ×
                  </button>
                  <div className="dropdown-category">
                    <h3>{t('CONVERT TO PDF')}</h3>
                    {['JPG to PDF', 'WORD to PDF', 'POWERPOINT to PDF', 'EXCEL to PDF', 'HTML to PDF'].map((tool) => (
                      <button type="button" key={tool} onClick={() => openTool(tool)}>
                        <span className="tool-icon" aria-hidden="true">{tool.startsWith('JPG') ? 'J' : tool.charAt(0)}</span>{t(tool)}
                      </button>
                    ))}
                  </div>
                  <div className="dropdown-category">
                    <h3>{t('CONVERT FROM PDF')}</h3>
                    {['PDF to JPG', 'PDF to WORD', 'PDF to POWERPOINT', 'PDF to EXCEL', 'PDF to PDF/A'].map((tool) => (
                      <button type="button" key={tool} onClick={() => openTool(tool)}>
                        <span className="tool-icon" aria-hidden="true">▾</span>{t(tool)}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
          <button
            type="button"
            className={`dropdown-trigger ${toolsMenuOpen ? 'is-open nav-primary' : ''}`}
            aria-expanded={toolsMenuOpen}
            aria-controls="pdf-tools-menu"
            onClick={() => {
              setToolsMenuOpen((open) => !open)
              setConvertMenuOpen(false)
            }}
          >
            {t('All PDF Tools')}
            <span className="dropdown-chevron" aria-hidden="true">
              {toolsMenuOpen ? '⌃' : '⌄'}
            </span>
          </button>
        </nav>
        {toolsMenuOpen && (
          <>
            <div className="dropdown-backdrop" aria-hidden="true" onClick={() => setToolsMenuOpen(false)} />
            <div className="dropdown-panel tools-mega-panel" id="pdf-tools-menu">
              <button
                type="button"
                className="dropdown-close"
                aria-label="Close All PDF Tools"
                onClick={() => setToolsMenuOpen(false)}
              >
                ×
              </button>
              <div className="mobile-account-actions">
                {currentUser ? (
                  <>
                    <strong>{currentUser.name}</strong>
                    <button type="button" onClick={() => {
                      localStorage.removeItem('we-love-pdf-user')
                      setCurrentUser(null)
                      setToolsMenuOpen(false)
                    }}>Logout</button>
                  </>
                ) : (
                  <>
                    <button type="button" onClick={() => { setToolsMenuOpen(false); openAuth('login') }}>Login</button>
                    <button type="button" className="mobile-signup" onClick={() => { setToolsMenuOpen(false); openAuth('signup') }}>Sign up</button>
                  </>
                )}
              </div>
              {toolCategories.map((category, categoryIndex) => (
                <div className="dropdown-category" data-category={categoryIndex} key={category.name}>
                  <h3>{t(category.name)}</h3>
                  {category.tools.map((tool) => (
                    <button
                      type="button"
                      key={tool}
                      onClick={() => openTool(tool)}
                    >
                      <span className="mega-tool-icon" aria-hidden="true">{getMegaToolIcon(tool)}</span>
                      {t(tool)}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </>
        )}
        <div className="account-actions" aria-label="Account actions">
          {currentUser ? (
            <>
              <button type="button" className="logged-in-name" onClick={() => openAuth('login')}>{currentUser.name}</button>
              <button
                type="button"
                className="signup-button"
                onClick={() => {
                  localStorage.removeItem('we-love-pdf-user')
                  setCurrentUser(null)
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button type="button" className="login-button" onClick={() => openAuth('login')}>{t('Login')}</button>
              <button type="button" className="signup-button" onClick={() => openAuth('signup')}>{t('Sign up')}</button>
            </>
          )}
          <button
            type="button"
            className="apps-button"
            aria-label="Open all PDF tools"
            aria-expanded={toolsMenuOpen}
            onClick={() => setToolsMenuOpen((open) => !open)}
          ><span /><span /><span /><span /><span /><span /><span /><span /><span /></button>
        </div>
      </header>

      {authModal && (
        <div className="auth-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeAuth()
        }}>
          <section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
            <button type="button" className="auth-close" aria-label="Close" onClick={closeAuth}>×</button>
            <p className="section-kicker">{authModal === 'signup' ? 'Create an account' : 'Welcome back'}</p>
            <h2 id="auth-title">{authModal === 'signup' ? 'Sign up' : 'Login'}</h2>
            <form onSubmit={submitAuth}>
              {authModal === 'signup' && (
                <label>
                  <span>Name</span>
                  <input
                    type="text"
                    autoComplete="name"
                    value={authName}
                    onChange={(event) => setAuthName(event.target.value)}
                    placeholder="Your name"
                  />
                </label>
              )}
              <label>
                <span>Email</span>
                <input
                  type="email"
                  autoComplete="email"
                  value={authEmail}
                  onChange={(event) => setAuthEmail(event.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </label>
              <label>
                <span>Password</span>
                <input
                  type="password"
                  autoComplete={authModal === 'signup' ? 'new-password' : 'current-password'}
                  value={authPassword}
                  onChange={(event) => setAuthPassword(event.target.value)}
                  placeholder="At least 6 characters"
                  required
                />
              </label>
              {authMessage && <p className="auth-message" role="alert">{authMessage}</p>}
              <button type="submit" className="auth-submit">
                {authModal === 'signup' ? 'Create account' : 'Login'}
              </button>
            </form>
            <button type="button" className="auth-switch" onClick={() => openAuth(authModal === 'signup' ? 'login' : 'signup')}>
              {authModal === 'signup' ? 'Already have an account? Login' : 'New here? Create an account'}
            </button>
          </section>
        </div>
      )}

      <main id="main-content">
        {infoPage ? (
          <section className="info-page">
            <button type="button" className="info-back" onClick={() => setInfoPage(null)}>
              ← Back to PDF tools
            </button>
            {infoPage === 'privacy' && (
              <article>
                <p className="section-kicker">Your privacy</p>
                <h1>Privacy Policy</h1>
                <p>We Love PDF processes PDF files locally in your browser. Uploaded files are not sent to a server for conversion or merging.</p>
                <h2>How file processing works</h2>
                <p>Your files remain on your device while the PDF tools run. We do not store file contents, account for document history, or sell file data.</p>
                <h2>Website data</h2>
                <p>Basic browser storage may be used to remember preferences such as language selection. This data does not include the contents of your PDFs.</p>
              </article>
            )}
            {infoPage === 'terms' && (
              <article>
                <p className="section-kicker">Website terms</p>
                <h1>Terms of Use</h1>
                <p>By using We Love PDF, you agree to use the tools lawfully and only with files you own or have permission to process.</p>
                <h2>Availability</h2>
                <p>Tools are provided as-is for browser-based convenience. Users remain responsible for keeping backups of source documents.</p>
              </article>
            )}
            {infoPage === 'about' && (
              <article>
                <p className="section-kicker">About us</p>
                <h1>Our Story</h1>
                <p>The We Love PDF team is here to make managing documents effortless. From firsthand experience, we know that dealing with PDF files can be very time-consuming. Wouldn't it be better if your time was well spent instead of stressing over PDFs?</p>
                <p>Started in 2026, our goal has always been to offer a <strong>free</strong>, <strong>accessible</strong>, and <strong>top-quality</strong> service that is <strong>easy</strong> to use. Our project started as a personal need, but it has grown with a vision to become a helpful global community for PDF users.</p>
                <p>You showed us that many PDF problems are worth solving, and that is why we are focused on creating a simple, private, and enjoyable document experience.</p>
                <h2>The Team</h2>
                <p>We are few, yet passionate people who enjoy creating solutions to help people around the world with their document needs.</p>
                <div className="team-grid">
                  <article className="team-card">
                    <img src="/avik-sarkar.jpg" alt="Avik Sarkar" />
                    <h3>Avik Sarkar</h3>
                    <p>Project Manager</p>
                  </article>
                </div>
              </article>
            )}
            {infoPage === 'faq' && (
              <article>
                <p className="section-kicker">Answers</p>
                <h1>Frequently Asked Questions</h1>
                <h2>Are my PDFs uploaded?</h2>
                <p>No. Supported PDF operations process files locally on your device.</p>
                <h2>Do I need to create an account?</h2>
                <p>No account is required to use the PDF tools.</p>
              </article>
            )}
            {infoPage === 'contact' && (
              <article>
                <p className="section-kicker">Get in touch</p>
                <h1>Contact Us</h1>
                <p>Send questions, feedback, or support requests to:</p>
                <a className="contact-email" href="mailto:info.libarystore@gmail.com">info.libarystore@gmail.com</a>
              </article>
            )}
          </section>
        ) : (
          <>
        <section className={`hero-section ${activeTool === 'Merge PDF' ? 'reference-home' : ''}`} id="active-tool">
          <div className="hero-copy">
            <p className="eyebrow"><span /> {t('100% private & browser-based')}</p>
            {activeTool === 'Merge PDF' ? (
              <>
                <h1>{t('Every tool you need to work with PDFs')}<br /><span>{t('in one place')}</span></h1>
                <p className="subtitle">{t('Every tool you need to use PDFs, at your fingertips. All are 100% FREE and easy to use! Merge, split, compress, convert, rotate, unlock and watermark PDFs with just a few clicks.')}</p>
              </>
            ) : (
              <>
                <h1><span>{t(activeTool)}</span></h1>
                <p className="subtitle">{t('Process your PDF securely in your browser.')}</p>
              </>
            )}
          </div>

          {!toolWorkspaceOpen && activeTool === 'Merge PDF' ? null : activeTool !== 'Merge PDF' ? (
            <div
              className={`other-tool-workspace ${dragging ? 'is-dragging' : ''}`}
              onDragEnter={(event) => { event.preventDefault(); setDragging(true) }}
              onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => { event.preventDefault(); setDragging(false); addFiles(event.dataTransfer.files) }}
              onClick={(event) => {
                if (pdfs.length === 0 && !(event.target as HTMLElement).closest('button')) {
                  inputRef.current?.click()
                }
              }}
              role={pdfs.length === 0 ? 'button' : undefined}
              tabIndex={pdfs.length === 0 ? 0 : undefined}
              onKeyDown={(event) => {
                if (pdfs.length === 0 && (event.key === 'Enter' || event.key === ' ')) {
                  event.preventDefault()
                  inputRef.current?.click()
                }
              }}
            >
              {pdfs.length === 0 ? (
                <>
                  <div className="upload-icon">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14v5h14v-5" /></svg>
                  </div>
                  <button className="select-button" type="button" onClick={() => inputRef.current?.click()}>
                    {t('Select PDF file')}
                  </button>
                  <p>{t('or drop PDFs here')}</p>
                </>
              ) : (
                <>
                  <div className="file-toolbar other-file-toolbar">
                    <button type="button" onClick={() => inputRef.current?.click()}>
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                      {t('Add PDF')}
                    </button>
                    <button type="button" className="clear-button" onClick={() => setPdfs([])}>{t('Clear all')}</button>
                  </div>
                  <div className="file-grid other-file-grid">
                    {pdfs.map((item) => (
                      <article className="file-card" key={item.id}>
                        <div className="file-preview">
                          <span>PDF</span>
                          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h7l4 4v14H7V3Zm7 1v4h4M10 12h5M10 15h5" /></svg>
                        </div>
                        <div className="file-info">
                          <strong title={item.file.name}>{item.file.name}</strong>
                          <span>{formatBytes(item.file.size)}</span>
                        </div>
                        <div className="file-actions">
                          <button type="button" aria-label="Remove file" onClick={() => setPdfs((current) => current.filter((file) => file.id !== item.id))}>×</button>
                        </div>
                      </article>
                    ))}
                  </div>
                  {(activeTool === 'Remove pages' || activeTool === 'Extract pages') && (
                    <label className="page-range-control">
                      <span>Pages</span>
                      <input
                        type="text"
                        value={pageRange}
                        onChange={(event) => setPageRange(event.target.value)}
                        placeholder="Example: 1,3,5-7"
                      />
                    </label>
                  )}
                  {activeTool === 'Compress PDF' && (
                    <fieldset className="compression-options">
                      <legend>Compression level</legend>
                      <div>
                        {([
                          ['balanced', 'Balanced'],
                          ['small', 'Small'],
                          ['extreme', 'Extreme'],
                        ] as const).map(([value, label]) => (
                          <label key={value}>
                            <input
                              type="radio"
                              name="compression-quality"
                              value={value}
                              checked={compressionQuality === value}
                              onChange={() => setCompressionQuality(value)}
                            />
                            <span>{label}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  )}
                  {activeTool === 'Edit PDF' && (
                    <div className="edit-pdf-controls">
                      <label>
                        <span>Text to add</span>
                        <input
                          type="text"
                          value={editText}
                          onChange={(event) => setEditText(event.target.value)}
                          placeholder="Enter text"
                        />
                      </label>
                      <label>
                        <span>Page</span>
                        <input
                          type="number"
                          min="1"
                          value={editPage}
                          onChange={(event) => setEditPage(event.target.value)}
                        />
                      </label>
                      <label>
                        <span>Size</span>
                        <input
                          type="number"
                          min="6"
                          max="72"
                          value={editSize}
                          onChange={(event) => setEditSize(event.target.value)}
                        />
                      </label>
                    </div>
                  )}
                  {error && <p className="error-message" role="alert">{error}</p>}
                  <button
                    className="merge-button other-tool-action"
                    type="button"
                    disabled={pdfs.length === 0 || merging}
                    onClick={runOtherToolAction}
                  >
                    {merging ? t('Processing…') : t(activeTool)}
                    <span>→</span>
                  </button>
                </>
              )}
            </div>
          ) : pdfs.length === 0 ? (
            <div
              className={`dropzone ${dragging ? 'is-dragging' : ''}`}
              onDragEnter={(event) => { event.preventDefault(); setDragging(true) }}
              onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => { event.preventDefault(); setDragging(false); addFiles(event.dataTransfer.files) }}
              onClick={() => inputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') inputRef.current?.click() }}
            >
              <div className="upload-icon">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14v5h14v-5" /></svg>
              </div>
              <button className="select-button" type="button" onClick={(event) => { event.stopPropagation(); inputRef.current?.click() }}>{t('Select PDF files')}</button>
              <p>{t('or drop PDFs here')}</p>
              <button className="merge-button empty-merge-button" type="button" onClick={(event) => { event.stopPropagation(); inputRef.current?.click() }}>
                {t('Merge PDF')}
                <span>→</span>
              </button>
            </div>
          ) : pdfs.length === 1 ? (
            <div className="file-workspace">
              <div className="file-toolbar">
                <button type="button" onClick={() => inputRef.current?.click()}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                  {t('Add more files')}
                </button>
                <button type="button" className="clear-button" onClick={() => setPdfs([])}>{t('Clear all')}</button>
              </div>
              <div className="file-grid">
                {pdfs.map((item) => (
                  <article className="file-card" key={item.id}>
                    <div className="file-preview"><span>PDF</span></div>
                    <div className="file-info">
                      <strong title={item.file.name}>{item.file.name}</strong>
                      <span>{formatBytes(item.file.size)}</span>
                    </div>
                  </article>
                ))}
              </div>
              {error && <p className="error-message" role="alert">{error}</p>}
              <button className="merge-button" type="button" onClick={() => inputRef.current?.click()}>
                {t('Merge PDF')}
                <span>→</span>
              </button>
            </div>
          ) : (
            <div className="file-workspace">
              <div className="file-toolbar">
                <button type="button" onClick={() => inputRef.current?.click()}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                  {t('Add more files')}
                </button>
                <button type="button" className="clear-button" onClick={() => setPdfs([])}>{t('Clear all')}</button>
              </div>

              <div className="file-grid">
                {pdfs.map((item, index) => (
                  <article className="file-card" key={item.id}>
                    <div className="file-preview">
                      <span>PDF</span>
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h7l4 4v14H7V3Zm7 1v4h4M10 12h5M10 15h5" /></svg>
                    </div>
                    <div className="file-info">
                      <strong title={item.file.name}>{item.file.name}</strong>
                      <span>{formatBytes(item.file.size)}</span>
                    </div>
                    <div className="file-actions">
                      <button type="button" aria-label="Move file up" disabled={index === 0} onClick={() => moveFile(index, -1)}>↑</button>
                      <button type="button" aria-label="Move file down" disabled={index === pdfs.length - 1} onClick={() => moveFile(index, 1)}>↓</button>
                      <button type="button" aria-label="Remove file" onClick={() => setPdfs((current) => current.filter((file) => file.id !== item.id))}>×</button>
                    </div>
                  </article>
                ))}
              </div>

              {error && <p className="error-message" role="alert">{error}</p>}

              <button className="merge-button" type="button" onClick={mergePdfs} disabled={merging || pdfs.length < 2}>
                {merging ? t('Merging…') : t('Merge PDF')}
                <span>→</span>
              </button>
            </div>
          )}

          {pdfs.length === 0 && error && <p className="error-message" role="alert">{error}</p>}

          <input
            ref={inputRef}
            className="visually-hidden"
            type="file"
            accept={activeTool === 'JPG to PDF'
              ? 'image/jpeg,image/png,.jpg,.jpeg,.png'
              : activeTool === 'HTML to PDF'
                ? 'text/html,.html,.htm'
                : 'application/pdf,.pdf'}
            multiple={activeTool === 'JPG to PDF' || activeTool === 'Merge PDF'}
            onChange={(event) => event.target.files && addFiles(event.target.files)}
          />
        </section>

        {activeTool === 'Merge PDF' && (
          <section className="reference-tools" aria-label="PDF tools">
            <div className="reference-filters" role="tablist" aria-label="Filter PDF tools">
              {['All', 'Organize PDF', 'Optimize PDF', 'Convert PDF', 'Edit PDF', 'PDF Security', 'PDF Intelligence'].map((filter) => (
                <button
                  type="button"
                  role="tab"
                  aria-selected={toolFilter === filter}
                  className={toolFilter === filter ? 'reference-filter active' : 'reference-filter'}
                  key={filter}
                  onClick={() => setToolFilter(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>
            {recentTools.length > 0 && (
              <div className="recent-tools" aria-label="Recently used PDF tools">
                <div className="recent-tools-heading">
                  <strong>Recently used</strong>
                  <button type="button" onClick={() => {
                    setRecentTools([])
                    localStorage.removeItem('we-love-pdf-recent-tools')
                  }}>
                    Clear
                  </button>
                </div>
                <div className="recent-tools-grid">
                  {recentTools.map((tool) => (
                    <button type="button" key={tool} onClick={() => openTool(tool)}>
                      <span className="recent-tool-icon" aria-hidden="true">{getMegaToolIcon(tool)}</span>
                      <span>{t(tool)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="reference-tool-grid">
              {toolCategories
                .filter((category) => toolFilter === 'All' || (
                  toolFilter === 'Convert PDF'
                    ? category.name.includes('CONVERT')
                    : category.name.toLowerCase().includes(toolFilter.toLowerCase().replace(' PDF', ''))
                ))
                .flatMap((category) => category.tools)
                .slice(0, toolFilter === 'All' ? 24 : 12)
                .map((tool) => (
                  <button
                    type="button"
                    className="reference-tool-card"
                    key={tool}
                    onClick={() => openTool(tool)}
                  >
                    <span className="reference-tool-icon" aria-hidden="true">{getMegaToolIcon(tool)}</span>
                    <strong>{t(tool)}</strong>
                    <small>
                      {tool === 'Merge PDF' && t('Combine PDFs in the order you want')}
                      {tool === 'Split PDF' && t('Separate pages into independent PDF files')}
                      {tool === 'Compress PDF' && t('Reduce file size while preserving quality')}
                      {tool === 'JPG to PDF' && t('Convert images into a PDF document')}
                      {!['Merge PDF', 'Split PDF', 'Compress PDF', 'JPG to PDF'].includes(tool) && `${t(tool)} — ${t('fast and secure')}`}
                    </small>
                  </button>
                ))}
            </div>
          </section>
        )}

        <section className="trust-row" aria-label="Privacy benefits">
          <div><span className="trust-icon">✓</span><p><strong>{t('Zero uploads')}</strong><small>{t('Files stay on your device')}</small></p></div>
          <div><span className="trust-icon">∞</span><p><strong>{t('Zero file limits')}</strong><small>{t('Merge as much as you need')}</small></p></div>
          <div><span className="trust-icon">◈</span><p><strong>{t('Zero server storage')}</strong><small>{t('Nothing is stored online')}</small></p></div>
        </section>

        <section className="tools-section" id="pdf-tools">
          <div className="tools-heading">
            <p className="section-kicker">{t('Explore the toolkit')}</p>
            <h2>{t('Everything you need to work with PDFs')}</h2>
          </div>
          <div className="tool-categories">
            {toolCategories.map((category) => (
              <article className="tool-category" key={category.name}>
                <h3>{t(category.name)}</h3>
                <div className="tool-list">
                  {category.tools.map((tool, index) => (
                    <button
                      type="button"
                      className={`tool-card ${tool === activeTool ? 'tool-card-active' : ''}`}
                      key={tool}
                      onClick={() => openTool(tool)}
                    >
                      <span className="tool-number">{String(index + 1).padStart(2, '0')}</span>
                      <span className="tool-name">{t(tool)}</span>
                      <span className="tool-arrow">→</span>
                    </button>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
          </>
        )}
      </main>
      <footer className="site-footer">
        <div className="footer-glow" aria-hidden="true" />
        <div className="footer-inner">
          <div className="footer-brand">
            <div className="footer-logo">
              <span className="footer-heart" aria-hidden="true">♥</span>
              <span><strong>We Love</strong> PDF</span>
            </div>
            <p>{t('Simple tools for big PDF moments.')}</p>
            <p className="footer-owner">
              <strong>Avik Sarkar</strong>
              <a href="mailto:info.libarystore@gmail.com">info.libarystore@gmail.com</a>
            </p>
          </div>
          <nav className="footer-links" aria-label="Popular PDF tools">
            <strong>{t('Popular tools')}</strong>
            <button type="button" onClick={() => openTool('Merge PDF')}>{t('Merge PDF')}</button>
            <button type="button" onClick={() => openTool('Compress PDF')}>{t('Compress PDF')}</button>
            <button type="button" onClick={() => openTool('Split PDF')}>{t('Split PDF')}</button>
          </nav>
          <nav className="footer-links" aria-label="Support links">
            <strong>{t('Why We Love PDF')}</strong>
            <a href="#active-tool">{t('100% browser-based')}</a>
            <a href="#active-tool">{t('Private and secure')}</a>
            <button
              type="button"
              onClick={() => {
                setInfoPage(null)
                setActiveTool('Merge PDF')
                window.setTimeout(() => {
                  document.getElementById('pdf-tools')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }, 0)
              }}
            >
              {t('Explore all tools')}
            </button>
          </nav>
          <nav className="footer-links footer-trust-links" aria-label="Trust and support">
            <strong>Legal & support</strong>
            <button type="button" onClick={() => setInfoPage('privacy')}>Privacy Policy</button>
            <button type="button" onClick={() => setInfoPage('terms')}>Terms</button>
            <button type="button" onClick={() => setInfoPage('about')}>About</button>
            <button type="button" onClick={() => setInfoPage('faq')}>FAQ</button>
            <button type="button" onClick={() => setInfoPage('contact')}>Contact</button>
          </nav>
          <div className="footer-actions">
            <button
              type="button"
              className="back-to-top"
              aria-label="Back to top"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              ↑
            </button>
            <div className="language-selector">
              <button
                type="button"
                className="language-trigger"
                aria-expanded={languageMenuOpen}
                aria-controls="language-menu"
                onClick={() => setLanguageMenuOpen((open) => !open)}
              >
                <span aria-hidden="true">🌐</span>
                <span>{language}</span>
                <span className="language-chevron">{languageMenuOpen ? '⌃' : '⌄'}</span>
              </button>
              {languageMenuOpen && (
                <div className="language-menu" id="language-menu" role="menu" aria-label="Choose language">
                  {languages.map((item) => (
                    <button
                      type="button"
                      role="menuitem"
                      key={item}
                      className={language === item ? 'language-active' : ''}
                      onClick={() => {
                        setLanguage(item)
                        setLanguageMenuOpen(false)
                      }}
                    >
                      {language === item && <span aria-hidden="true">✓</span>}
                      {item}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>{t('Made with ♥ for PDF lovers')}</span>
          <span>© 2026 We Love PDF</span>
        </div>
      </footer>
    </div>
  )
}

export default App
