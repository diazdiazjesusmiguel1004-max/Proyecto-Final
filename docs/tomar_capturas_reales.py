import os
import time
import ctypes
import ctypes.wintypes
import subprocess
from PIL import ImageGrab
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls

try:
    ctypes.windll.shcore.SetProcessDpiAwareness(2)
except Exception:
    try:
        ctypes.windll.user32.SetProcessDPIAware()
    except Exception:
        pass

user32 = ctypes.windll.user32
ROOT = r"C:\Users\LENOVO\techstore-proyecto-final"
IMG_DIR = os.path.join(ROOT, "docs", "capturas_vscode")
os.makedirs(IMG_DIR, exist_ok=True)
CODE_CMD = os.path.join(os.environ.get("LOCALAPPDATA", ""), r"Programs\Microsoft VS Code\bin\code.cmd")

CAPTURAS = [
    ("01_nodejs_modulos_eventos.png", "backend/src/events/storeEvents.js", 1,
     "Node.js Asincrono, EventEmitter y Modulos Nativos",
     "Implementacion de arquitectura orientada a eventos en Node.js usando el modulo nativo events, fs/promises para escritura no bloqueante de auditoria y path.join para compatibilidad multiplataforma (Windows/Linux)."),
    ("02_streams_pipes_gzip.png", "backend/src/controllers/reportes.controller.js", 1,
     "Manejo de Archivos, Streams, pipeline() y Compresion Gzip",
     "Exportacion del catalogo en formato CSV y CSV comprimido (.csv.gz) utilizando Readable.from, stream/promises pipeline() y zlib.createGzip(), procesando datos por flujo sin saturar la memoria RAM."),
    ("03_express_middlewares.png", "backend/src/app.js", 1,
     "Servidor Web con Express.js, Middlewares y Rutas Modulares",
     "Configuracion de Express.js con helmet, cors, compression, express.json, morgan, express.static para archivos subidos, rutas versionadas con express.Router y manejo centralizado de errores."),
    ("04_api_restful_crud.png", "backend/src/controllers/productos.controller.js", 16,
     "API RESTful con CRUD Completo, Filtros y Paginacion",
     "Endpoint GET /api/v1/productos con soporte de paginacion (?page=&limit=), filtrado por categoria y busqueda textual, devolviendo codigos HTTP estandar (200, 201, 204, 400, 404)."),
    ("05_mongodb_atlas_mongoose.png", "backend/src/config/db.js", 1,
     "Base de Datos NoSQL con MongoDB Atlas y Mongoose",
     "Conexion segura a MongoDB Atlas mediante Mongoose leyendo process.env.MONGO_URI desde variables de entorno (.env), configurando pool de conexiones (maxPoolSize: 10) y manejo de errores."),
    ("06_jwt_seguridad_roles.png", "backend/src/middlewares/auth.js", 1,
     "Seguridad con JWT, bcrypt y Control de Acceso por Roles",
     "Middleware verificarToken que valida la firma del Bearer JWT en cada peticion protegida (401 Unauthorized), complementado con verificarRol (403 Forbidden) para proteger operaciones administrativas."),
    ("07_nextjs_isr_app_router.png", "frontend/app/page.js", 1,
     "Next.js 15 App Router y Estrategias de Renderizado (SSG, ISR, SSR y CSR)",
     "Server Component asincrono en app/page.js consumiendo la API REST con revalidacion incremental (ISR cada 60 segundos), combinado con rutas dinamicas [id] (SSR), pagina /nosotros (SSG) y /contacto."),
    ("08_componentes_tailwind_cssmodules.png", "frontend/components/BadgeEstado.module.css", 1,
     "Componentes Reutilizables, Tailwind CSS y CSS Modules",
     "Estilos encapsulados con CSS Modules en BadgeEstado.module.css para evitar colisiones de clases globales, combinados con Tailwind CSS y contenedores reutilizables (CardContainer con props.children)."),
    ("09_nextjs_api_integrada.png", "frontend/app/api/productos/[id]/route.js", 1,
     "APIs Integradas (Route Handlers en Next.js)",
     "Endpoint dinamico integrado en Next.js (/api/productos/[id]) usando NextResponse para gestionar respuestas HTTP 200, 404 y 502 directamente desde el proyecto frontend."),
    ("10_nextauth_google_github.png", "frontend/lib/authOptions.js", 1,
     "Autenticacion y Seguridad con NextAuth.js (GitHub OAuth y Cookies httpOnly)",
     "Configuracion de NextAuth.js con proveedores OAuth (GitHub/Google) y credenciales locales, cookies de sesion httpOnly, sincronizacion automatica de usuarios en MongoDB Atlas y proteccion de rutas en middleware.js."),
    ("11_seo_sitemap_googletagmanager.png", "frontend/app/sitemap.js", 1,
     "Optimizacion SEO, Meta Tags Dinamicos, Sitemap XML y Google Tag Manager",
     "Generacion dinamica de /sitemap.xml consultando los productos reales en MongoDB Atlas, acompanado de /robots.txt, generateMetadata con OpenGraph por producto e integracion de Google Tag Manager (GTM-NFZJDSKB)."),
    ("12_conexion_backend_frontend_crud.png", "frontend/app/(privado)/admin/page.js", 54,
     "Integracion Full-Stack Backend-Frontend (CRUD, Pedidos, Multer y Streams)",
     "Panel administrativo protegido por rol que ejecuta operaciones completas GET, POST, PUT, PATCH y DELETE contra la API Express en produccion, incluye gestion de pedidos, carga de imagenes con Multer y descarga de reportes CSV/Gzip."),
]

def find_vscode_hwnd():
    found = []
    EnumWindowsProc = ctypes.WINFUNCTYPE(ctypes.c_bool, ctypes.wintypes.HWND, ctypes.wintypes.LPARAM)

    def cb(hwnd, lparam):
        if user32.IsWindowVisible(hwnd):
            length = user32.GetWindowTextLengthW(hwnd)
            if length > 0:
                buf = ctypes.create_unicode_buffer(length + 1)
                user32.GetWindowTextW(hwnd, buf, length + 1)
                title = buf.value
                if "Visual Studio Code" in title and "techstore-proyecto-final" in title:
                    found.insert(0, hwnd)
                elif "Visual Studio Code" in title:
                    found.append(hwnd)
        return True

    user32.EnumWindows(EnumWindowsProc(cb), 0)
    return found[0] if found else None

def get_vscode_bbox(hwnd):
    rect = ctypes.wintypes.RECT()
    DWMWA_EXTENDED_FRAME_BOUNDS = 9
    res = ctypes.windll.dwmapi.DwmGetWindowAttribute(
        hwnd,
        DWMWA_EXTENDED_FRAME_BOUNDS,
        ctypes.byref(rect),
        ctypes.sizeof(rect),
    )
    if res != 0:
        user32.GetWindowRect(hwnd, ctypes.byref(rect))

    # Recortar exactamente dentro del area de trabajo (sin barra de tareas de Windows)
    work_area = ctypes.wintypes.RECT()
    SPI_GETWORKAREA = 48
    user32.SystemParametersInfoW(SPI_GETWORKAREA, 0, ctypes.byref(work_area), 0)

    left = max(work_area.left, rect.left)
    top = max(work_area.top, rect.top)
    right = min(work_area.right, rect.right)
    bottom = min(work_area.bottom, rect.bottom)

    if right - left > 200 and bottom - top > 200:
        return (left, top, right, bottom)
    return None

def focus_and_capture(out_path):
    hwnd = find_vscode_hwnd()
    bbox = None
    if hwnd:
        user32.ShowWindow(hwnd, 3)  # SW_MAXIMIZE
        user32.SetForegroundWindow(hwnd)
        time.sleep(0.7)
        bbox = get_vscode_bbox(hwnd)
    img = ImageGrab.grab(bbox=bbox)
    img.save(out_path, "PNG")
    print(f"  [OK] Captura real de VS Code guardada: {os.path.basename(out_path)} ({img.size[0]}x{img.size[1]})")

print("=== Abriendo TechStore en Visual Studio Code ===")
subprocess.run([CODE_CMD, "-n", ROOT], check=False)
print("Esperando 6 segundos a que cargue VS Code (no muevas la ventana)...")
time.sleep(6)

captured = []
for idx, (fname, rel, line_no, title, desc) in enumerate(CAPTURAS, 1):
    full_file = os.path.join(ROOT, rel)
    print(f"[{idx}/12] Abriendo {rel}...")
    subprocess.run([CODE_CMD, "-r", "--goto", f"{full_file}:{line_no}:1"], check=False)
    time.sleep(2.4)
    out_path = os.path.join(IMG_DIR, fname)
    focus_and_capture(out_path)
    captured.append((out_path, rel, title, desc))

print("\n=== Reconstruyendo INFORME_PROYECTO_FINAL_TECHSTORE.docx con capturas reales ===")
doc = Document()
for section in doc.sections:
    section.top_margin = Inches(0.85)
    section.bottom_margin = Inches(0.85)
    section.left_margin = Inches(0.9)
    section.right_margin = Inches(0.9)

style = doc.styles["Normal"]
style.font.name = "Calibri"
style.font.size = Pt(11)
style.font.color.rgb = RGBColor(30, 41, 59)

def set_cell_bg(cell, hex_color):
    shading = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{hex_color}"/>')
    cell._tc.get_or_add_tcPr().append(shading)

p_inst = doc.add_paragraph()
p_inst.alignment = WD_ALIGN_PARAGRAPH.CENTER
r_inst = p_inst.add_run("TECSUP — C24 DISEÑO Y DESARROLLO DE SOFTWARE\n")
r_inst.bold = True
r_inst.font.size = Pt(14)
r_inst.font.color.rgb = RGBColor(15, 118, 110)

r_course = p_inst.add_run("DESARROLLO DE APLICACIONES WEB AVANZADO\n")
r_course.bold = True
r_course.font.size = Pt(12)
r_course.font.color.rgb = RGBColor(51, 65, 85)

p_title = doc.add_paragraph()
p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_title.paragraph_format.space_before = Pt(18)
p_title.paragraph_format.space_after = Pt(10)
r_title = p_title.add_run("INFORME DE PROYECTO FINAL\nTECHSTORE — TIENDA ONLINE FULL-STACK")
r_title.bold = True
r_title.font.size = Pt(20)
r_title.font.color.rgb = RGBColor(15, 23, 42)

p_sub = doc.add_paragraph()
p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
r_sub = p_sub.add_run(
    "Integración de Node.js, Express.js, Streams, API RESTful, MongoDB Atlas, JWT, "
    "Next.js 15 App Router, NextAuth (GitHub OAuth), SEO, Google Tag Manager y Despliegue en Vercel"
)
r_sub.italic = True
r_sub.font.size = Pt(11)
r_sub.font.color.rgb = RGBColor(71, 85, 105)

meta_table = doc.add_table(rows=6, cols=2)
meta_table.alignment = WD_TABLE_ALIGNMENT.CENTER
meta_table.style = "Table Grid"
meta_rows = [
    ("Estudiante", "Jesus Miguel Diaz Diaz"),
    ("Grupo / Sección", "C24 — Grupo C"),
    ("Docentes", "Renato Usnayo Cáceres / Jeisson Daniel Paredes Cano"),
    ("Aplicación en Producción (Vercel)", "https://frontend-ashy-omega-xrkjafuru8.vercel.app"),
    ("API Backend en Producción (Vercel)", "https://techstore-api-wheat.vercel.app/api/v1/sistema/estado"),
    ("Repositorio GitHub", "https://github.com/diazdiazjesusmiguel1004-max/Proyecto-Final"),
]
for idx, (k, v) in enumerate(meta_rows):
    c0, c1 = meta_table.rows[idx].cells
    set_cell_bg(c0, "F1F5F9")
    c0.paragraphs[0].add_run(k).bold = True
    c1.paragraphs[0].add_run(v)

doc.add_paragraph()

h1 = doc.add_heading("1. Resumen Ejecutivo y Arquitectura", level=1)
h1.runs[0].font.color.rgb = RGBColor(15, 118, 110)
doc.add_paragraph(
    "TechStore es una aplicación web comercial full-stack orientada a la venta de hardware y periféricos "
    "de precisión (teclados mecánicos, monitores 4K, audio de estudio, componentes y accesorios). "
    "El sistema fue diseñado separando responsabilidades en dos servicios desplegados en producción sobre Vercel:"
)
for bullet in [
    "Backend (Node.js + Express.js + Mongoose): API RESTful versionada (/api/v1), persistencia en MongoDB Atlas, autenticación con bcrypt y JWT, control de acceso por roles (admin/usuario), subida de archivos con Multer y exportación de reportes CSV/Gzip por Streams.",
    "Frontend (Next.js 15 App Router + Tailwind CSS + CSS Modules): Interfaz responsiva con renderizado híbrido (SSG, ISR, SSR y CSR), carrito interactivo, panel privado y administrativo protegido con NextAuth.js (GitHub OAuth y credenciales), SEO técnico (meta tags dinámicos, sitemap XML, robots.txt) y analítica con Google Tag Manager (GTM-NFZJDSKB).",
]:
    doc.add_paragraph(bullet, style="List Bullet")

h2 = doc.add_heading("2. Stack Tecnológico Utilizado en el Proyecto", level=1)
h2.runs[0].font.color.rgb = RGBColor(15, 118, 110)

lab_table = doc.add_table(rows=16, cols=3)
lab_table.style = "Table Grid"
headers = ["Área / Capa", "Tecnologías Implementadas", "Ubicación en el Proyecto"]
for i, htext in enumerate(headers):
    cell = lab_table.rows[0].cells[i]
    set_cell_bg(cell, "0F766E")
    run = cell.paragraphs[0].add_run(htext)
    run.bold = True
    run.font.color.rgb = RGBColor(255, 255, 255)

lab_rows = [
    ("Entorno de Ejecución", "Node.js, programación asíncrona (async/await), fs/promises, EventEmitter", "backend/src/events/storeEvents.js"),
    ("Arquitectura Modular", "Módulos nativos (fs, path, os, crypto), CommonJS (backend) y ES Modules (frontend)", "backend/src/controllers/sistema.controller.js"),
    ("Archivos y Streams", "Streams (Readable.from, createReadStream), pipeline(), zlib.createGzip(), Multer", "backend/src/controllers/reportes.controller.js"),
    ("Framework Backend", "Express.js, middlewares (helmet, cors, morgan, compression), express.Router", "backend/src/app.js y backend/src/routes/"),
    ("Diseño de API", "API RESTful versionada (/api/v1), CRUD completo, paginación y códigos HTTP", "backend/src/controllers/productos.controller.js"),
    ("Base de Datos NoSQL", "MongoDB Atlas + Mongoose (Schemas, índices, timestamps, pool y .env)", "backend/src/config/db.js y backend/src/models/"),
    ("Seguridad Backend", "JWT (jsonwebtoken), hashing con bcrypt (10 rondas), middlewares de auth y roles", "backend/src/middlewares/auth.js y roles.js"),
    ("Control de Versiones y Nube", "Git, GitHub, .gitignore, variables de entorno y despliegue serverless en Vercel", "backend/vercel.json y Vercel Production"),
    ("Framework Frontend", "Next.js 15 App Router con renderizado híbrido (SSG, ISR, SSR y CSR)", "frontend/app/page.js, nosotros/, carrito/"),
    ("Enrutamiento y Layouts", "Rutas por carpetas, rutas dinámicas [id], grupo (privado), layout anidado, 404", "frontend/app/productos/ y app/not-found.js"),
    ("Interfaz y Estilos", "React 19, componentes reutilizables (props.children), Tailwind CSS v4 y CSS Modules", "frontend/components/BadgeEstado.module.css"),
    ("APIs Integradas", "Next.js Route Handlers (GET/POST y rutas dinámicas con NextResponse)", "frontend/app/api/health, newsletter, productos/[id]"),
    ("Autenticación Frontend", "NextAuth.js (GitHub OAuth, Google OAuth y Credenciales), cookies httpOnly, middleware.js", "frontend/lib/authOptions.js y middleware.js"),
    ("SEO y Analítica", "Meta tags dinámicos (OpenGraph), sitemap.xml, robots.txt y Google Tag Manager", "frontend/app/sitemap.js, robots.js, GoogleTags.js"),
    ("Integración Full-Stack", "Conexión Frontend-Backend con CRUD de productos, carrito y gestión de pedidos", "frontend/lib/api.js y app/(privado)/admin/page.js"),
]
for idx, (s, t, u) in enumerate(lab_rows, start=1):
    r = lab_table.rows[idx].cells
    if idx % 2 == 0:
        for c in r:
            set_cell_bg(c, "F8FAFC")
    r[0].paragraphs[0].add_run(s).bold = True
    r[1].paragraphs[0].add_run(t)
    r[2].paragraphs[0].add_run(u)

doc.add_page_break()

h3 = doc.add_heading("3. Documentación Técnica con Evidencias en Visual Studio Code", level=1)
h3.runs[0].font.color.rgb = RGBColor(15, 118, 110)

for idx, (img_path, rel_path, title, desc) in enumerate(captured, start=1):
    sub = doc.add_heading(f"3.{idx} {title}", level=2)
    sub.runs[0].font.color.rgb = RGBColor(15, 23, 42)
    p_file = doc.add_paragraph()
    p_file.add_run("Archivo fuente: ").bold = True
    r_path = p_file.add_run(rel_path)
    r_path.font.name = "Consolas"
    r_path.font.color.rgb = RGBColor(13, 148, 136)

    doc.add_paragraph(desc)

    p_img = doc.add_paragraph()
    p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_img.add_run().add_picture(img_path, width=Inches(6.5))

    p_cap = doc.add_paragraph()
    p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    rc = p_cap.add_run(f"Figura {idx}: Captura real de {rel_path} en Visual Studio Code.")
    rc.italic = True
    rc.font.size = Pt(9.5)
    rc.font.color.rgb = RGBColor(100, 116, 139)

h4 = doc.add_heading("4. Conclusiones y Verificación en Producción", level=1)
h4.runs[0].font.color.rgb = RGBColor(15, 118, 110)
for c_text in [
    "Se integró una arquitectura web moderna full-stack que combina Node.js, Express.js, Streams, API RESTful, MongoDB Atlas, JWT, Next.js 15 App Router, Tailwind CSS, CSS Modules, NextAuth.js y SEO técnico en una plataforma comercial operativa.",
    "La base de datos MongoDB Atlas se encuentra conectada en producción con auto-inicialización de catálogo, validación de stock y precios en servidor, y sincronización de usuarios autenticados mediante GitHub OAuth o credenciales locales.",
    "El despliegue en Vercel permite verificar en vivo la tienda pública, la API RESTful, el sitemap dinámico (/sitemap.xml), robots.txt, las rutas protegidas por roles y la medición de eventos con Google Tag Manager (GTM-NFZJDSKB).",
]:
    doc.add_paragraph(c_text, style="List Bullet")

docx_path = os.path.join(ROOT, "INFORME_PROYECTO_FINAL_TECHSTORE.docx")
doc.save(docx_path)
print("\n¡LISTO! Informe actualizado con tus 12 capturas REALES de VS Code:")
print(" ->", docx_path)
