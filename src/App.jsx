import React, { useEffect, useMemo, useState } from 'react';
import {
  Shield,
  Camera,
  Video,
  Wrench,
  Wifi,
  PhoneCall,
  BookOpen,
  FolderKanban,
  Users,
  Lock,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Search,
  CheckCircle2,
  Menu,
  X,
} from 'lucide-react';
import { supabase } from './supabaseClient';

const WHATSAPP_NUMBER = '5493872103319';
const BUCKET_FOTOS = 'proyectos-fotos';
const BUCKET_VIDEOS = 'proyectos-videos';

const SERVICIOS = [
  'Instalación de cámaras de seguridad',
  'Instalación de cámaras IP y analógicas',
  'Instalación y configuración de DVR y NVR',
  'Configuración de visualización desde celulares',
  'Mantenimiento preventivo y correctivo',
  'Diagnóstico y solución de problemas',
  'Configuración de redes y conectividad',
  'Instalación y configuración de sistemas de vigilancia',
  'Asesoramiento en seguridad electrónica',
];

const CATEGORIAS_PROYECTOS = [
  'Cámaras de seguridad',
  'Instalaciones residenciales',
  'Instalaciones comerciales',
  'DVR y NVR',
  'Redes y cableado',
  'Mantenimiento técnico',
];

const CATEGORIAS_GUIA = [
  'A. PARTES DE UNA CÁMARA',
  'B. TIPOS DE CÁMARAS',
  'C. EQUIPOS DE GRABACIÓN',
  'D. CONECTIVIDAD Y REDES',
  'E. INSTALACIÓN Y MANTENIMIENTO',
  'F. MARCAS Y APLICACIONES',
];

const PROYECTO_VACIO = {
  titulo: '',
  descripcion: '',
  tipo_instalacion: '',
  equipos: '',
  fecha: new Date().toISOString().slice(0, 10),
  ubicacion: 'Salta Capital y alrededores',
  categoria: CATEGORIAS_PROYECTOS[0],
  video_url: '',
  publicado: true,
};

const ARTICULO_VACIO = {
  titulo: '',
  categoria: CATEGORIAS_GUIA[0],
  explicacion: '',
  ejemplos: '',
  ventajas_desventajas: '',
  recomendaciones: '',
  estado: 'publicado',
  foto_1: null,
  foto_2: null,
  foto_3: null,
  foto_4: null,
};

function getWaUrl(texto) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(texto)}`;
}

function getVideoEmbed(url) {
  if (!url) return null;
  const clean = url.trim();
  const yt = clean.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (yt) return { kind: 'iframe', src: `https://www.youtube.com/embed/${yt[1]}` };
  const vimeo = clean.match(/(?:vimeo\.com\/)(?:video\/)?(\d+)/);
  if (vimeo) return { kind: 'iframe', src: `https://player.vimeo.com/video/${vimeo[1]}` };
  return { kind: 'file', src: clean };
}

function LogoNBTech({ compact = false }) {
  return (
    <div className="flex items-center gap-3 text-left">
      <svg
        viewBox="0 0 120 120"
        className={compact ? 'w-10 h-10 shrink-0' : 'w-12 h-12 shrink-0'}
        aria-label="Logo NB Tech Security"
      >
        <defs>
          <linearGradient id="nbGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22e5ff" />
            <stop offset="55%" stopColor="#0095ff" />
            <stop offset="100%" stopColor="#1b5cff" />
          </linearGradient>
        </defs>
        <path
          d="M60 10 L102 26 V58 C102 85 83 103 60 112 C37 103 18 85 18 58 V26 Z"
          fill="#061224"
          stroke="url(#nbGrad)"
          strokeWidth="5"
        />
        <line x1="60" y1="13" x2="60" y2="109" stroke="#22e5ff" strokeOpacity="0.45" strokeWidth="1.5" />
        <path d="M66 34 A22 22 0 0 1 88 44" fill="none" stroke="url(#nbGrad)" strokeWidth="4" strokeLinecap="round" />
        <path d="M66 43 A13 13 0 0 1 80 50" fill="none" stroke="url(#nbGrad)" strokeWidth="4" strokeLinecap="round" />
        <path
          d="M27 78 V44 L45 68 V44"
          fill="none"
          stroke="#22e5ff"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M74 47 H88 A8 8 0 0 1 88 63 H74 H90 A8 8 0 0 1 90 79 H74 Z"
          fill="none"
          stroke="url(#nbGrad)"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <circle cx="60" cy="66" r="14" fill="#050b14" stroke="url(#nbGrad)" strokeWidth="3.5" />
        <circle cx="60" cy="66" r="5" fill="#22e5ff" />
      </svg>
      <div>
        <div className="font-extrabold tracking-wider text-sm sm:text-base text-white leading-tight">
          NB TECH SECURITY
        </div>
        <div className="text-[10px] sm:text-[11px] tracking-widest uppercase text-[#38d9ff]">
          VIDEOVIGILANCIA &amp; MONITOREO
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState('inicio');
  const [menuOpen, setMenuOpen] = useState(false);

  const [session, setSession] = useState(null);
  const [proyectos, setProyectos] = useState([]);
  const [articulos, setArticulos] = useState([]);
  const [consultas, setConsultas] = useState([]);
  const [statusMsg, setStatusMsg] = useState('');

  // Filtros públicos
  const [catProyecto, setCatProyecto] = useState('Todas');
  const [proyectoActivo, setProyectoActivo] = useState(null);
  const [videoError, setVideoError] = useState(false);
  const [imagenAmpliada, setImagenAmpliada] = useState(null);
  const [catGuia, setCatGuia] = useState('Todas');
  const [busquedaGuia, setBusquedaGuia] = useState('');

  // Formulario contacto público
  const [formConsulta, setFormConsulta] = useState({
    nombre: '',
    telefono: '',
    servicio: SERVICIOS[0],
    descripcion: '',
  });
  const [enviandoConsulta, setEnviandoConsulta] = useState(false);

  // Login admin
  const [emailAdmin, setEmailAdmin] = useState('');
  const [passwordAdmin, setPasswordAdmin] = useState('');

  // Form admin proyecto (crear / editar)
  const [editandoProyectoId, setEditandoProyectoId] = useState(null);
  const [nuevoProyecto, setNuevoProyecto] = useState(PROYECTO_VACIO);
  const [filesFotos, setFilesFotos] = useState([]);
  const [fileAntes, setFileAntes] = useState(null);
  const [fileDespues, setFileDespues] = useState(null);
  const [fileVideo, setFileVideo] = useState(null);
  const [guardandoProyecto, setGuardandoProyecto] = useState(false);

  // Form admin artículo (crear / editar)
  const [editandoArticuloId, setEditandoArticuloId] = useState(null);
  const [nuevoArticulo, setNuevoArticulo] = useState(ARTICULO_VACIO);
  const [filesArticulo, setFilesArticulo] = useState([null, null, null, null]);
  const [guardandoArticulo, setGuardandoArticulo] = useState(false);

  async function cargarPublicos() {
    if (!supabase) return;
    const [{ data: projs }, { data: arts }] = await Promise.all([
      supabase.from('proyectos').select('*').eq('publicado', true).order('created_at', { ascending: false }),
      supabase.from('articulos_guia').select('*').eq('estado', 'publicado').order('created_at', { ascending: false }),
    ]);
    setProyectos(projs || []);
    setArticulos(arts || []);
  }

  async function cargarAdminDatos() {
    if (!supabase) return;
    const [{ data: projs }, { data: arts }, { data: cons }] = await Promise.all([
      supabase.from('proyectos').select('*').order('created_at', { ascending: false }),
      supabase.from('articulos_guia').select('*').order('created_at', { ascending: false }),
      supabase.from('consultas').select('*').order('created_at', { ascending: false }),
    ]);
    setProyectos(projs || []);
    setArticulos(arts || []);
    setConsultas(cons || []);
  }

  useEffect(() => {
    cargarPublicos();
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session || null);
      if (data.session) cargarAdminDatos();
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      if (newSession) cargarAdminDatos();
      else cargarPublicos();
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    setVideoError(false);
    setImagenAmpliada(null);
  }, [proyectoActivo]);

  async function subirArchivo(bucket, file, carpeta) {
    if (!file || !supabase) return null;
    const ext = file.name.split('.').pop()?.toLowerCase() || 'bin';
    const path = `${carpeta}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from(bucket).upload(path, file, {
      upsert: false,
      contentType: file.type || undefined,
    });
    if (error) throw error;
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  }

  async function handleEnviarConsulta(e) {
    e.preventDefault();
    if (!supabase) {
      setStatusMsg('Falta configurar Supabase en el entorno.');
      return;
    }
    setEnviandoConsulta(true);
    setStatusMsg('');
    const { error } = await supabase.from('consultas').insert([formConsulta]);
    setEnviandoConsulta(false);
    if (error) {
      setStatusMsg(`Error al enviar consulta: ${error.message}`);
      return;
    }
    setFormConsulta({ nombre: '', telefono: '', servicio: SERVICIOS[0], descripcion: '' });
    setStatusMsg('Consulta técnica registrada correctamente. También podés escribirnos por WhatsApp.');
  }

  async function handleLogin(e) {
    e.preventDefault();
    if (!supabase) return;
    setStatusMsg('');
    const { error } = await supabase.auth.signInWithPassword({
      email: emailAdmin.trim(),
      password: passwordAdmin,
    });
    if (error) setStatusMsg(`Acceso denegado: ${error.message}`);
  }

  async function handleLogout() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setConsultas([]);
    setEditandoProyectoId(null);
    setEditandoArticuloId(null);
  }

  function cancelarEdicionProyecto() {
    setEditandoProyectoId(null);
    setNuevoProyecto(PROYECTO_VACIO);
    setFilesFotos([]);
    setFileAntes(null);
    setFileDespues(null);
    setFileVideo(null);
  }

  function handleIniciarEdicionProyecto(p) {
    setEditandoProyectoId(p.id);
    setNuevoProyecto({
      titulo: p.titulo || '',
      descripcion: p.descripcion || '',
      tipo_instalacion: p.tipo_instalacion || '',
      equipos: p.equipos || '',
      fecha: p.fecha || new Date().toISOString().slice(0, 10),
      ubicacion: p.ubicacion || 'Salta Capital y alrededores',
      categoria: p.categoria || CATEGORIAS_PROYECTOS[0],
      video_url: p.video_url || '',
      publicado: p.publicado ?? true,
    });
    setFilesFotos([]);
    setFileAntes(null);
    setFileDespues(null);
    setFileVideo(null);
    setStatusMsg(`Editando proyecto: "${p.titulo}"`);
  }

  async function handleGuardarProyecto(e) {
    e.preventDefault();
    if (!supabase || !session) return;
    setGuardandoProyecto(true);
    setStatusMsg(editandoProyectoId ? 'Actualizando proyecto...' : 'Subiendo archivos y guardando proyecto...');
    try {
      const urlsFotos = [];
      for (const f of filesFotos) {
        const url = await subirArchivo(BUCKET_FOTOS, f, 'galeria');
        if (url) urlsFotos.push(url);
      }
      const fotoAntesUrl = fileAntes ? await subirArchivo(BUCKET_FOTOS, fileAntes, 'antes-despues') : null;
      const fotoDespuesUrl = fileDespues ? await subirArchivo(BUCKET_FOTOS, fileDespues, 'antes-despues') : null;

      let videoFinalUrl = nuevoProyecto.video_url.trim() || null;
      if (fileVideo) {
        videoFinalUrl = await subirArchivo(BUCKET_VIDEOS, fileVideo, 'instalaciones');
      }

      if (editandoProyectoId) {
        const actual = proyectos.find((p) => p.id === editandoProyectoId);
        const payload = {
          ...nuevoProyecto,
          fotos: urlsFotos.length > 0 ? [...(actual?.fotos || []), ...urlsFotos] : actual?.fotos || [],
          foto_antes: fotoAntesUrl || actual?.foto_antes || null,
          foto_despues: fotoDespuesUrl || actual?.foto_despues || null,
          video_url: fileVideo ? videoFinalUrl : (nuevoProyecto.video_url.trim() || null),
        };
        const { error } = await supabase.from('proyectos').update(payload).eq('id', editandoProyectoId);
        if (error) throw error;
        cancelarEdicionProyecto();
        setStatusMsg('Proyecto actualizado correctamente.');
      } else {
        const { error } = await supabase.from('proyectos').insert([
          {
            ...nuevoProyecto,
            fotos: urlsFotos,
            foto_antes: fotoAntesUrl,
            foto_despues: fotoDespuesUrl,
            video_url: videoFinalUrl,
          },
        ]);
        if (error) throw error;
        cancelarEdicionProyecto();
        setStatusMsg('Proyecto guardado en Supabase.');
      }
      await cargarAdminDatos();
    } catch (err) {
      setStatusMsg(`Error al guardar proyecto: ${err.message}`);
    } finally {
      setGuardandoProyecto(false);
    }
  }

  async function handleEliminarProyecto(id) {
    if (!supabase || !session) return;
    const { error } = await supabase.from('proyectos').delete().eq('id', id);
    if (error) {
      setStatusMsg(`Error al eliminar proyecto: ${error.message}`);
      return;
    }
    if (editandoProyectoId === id) cancelarEdicionProyecto();
    setStatusMsg('Proyecto eliminado.');
    await cargarAdminDatos();
  }

  function cancelarEdicionArticulo() {
    setEditandoArticuloId(null);
    setNuevoArticulo(ARTICULO_VACIO);
    setFilesArticulo([null, null, null, null]);
  }

  function handleIniciarEdicionArticulo(a) {
    setEditandoArticuloId(a.id);
    setNuevoArticulo({
      titulo: a.titulo || '',
      categoria: a.categoria || CATEGORIAS_GUIA[0],
      explicacion: a.explicacion || '',
      ejemplos: a.ejemplos || '',
      ventajas_desventajas: a.ventajas_desventajas || '',
      recomendaciones: a.recomendaciones || '',
      estado: a.estado || 'publicado',
      foto_1: a.foto_1 || null,
      foto_2: a.foto_2 || null,
      foto_3: a.foto_3 || null,
      foto_4: a.foto_4 || null,
    });
    setFilesArticulo([null, null, null, null]);
    setStatusMsg(`Editando artículo: "${a.titulo}"`);
  }

  async function handleGuardarArticulo(e) {
    e.preventDefault();
    if (!supabase || !session) return;
    setGuardandoArticulo(true);
    setStatusMsg(editandoArticuloId ? 'Actualizando artículo...' : 'Subiendo imágenes y guardando artículo...');
    try {
      const actual = editandoArticuloId ? articulos.find((a) => a.id === editandoArticuloId) : null;
      const urls = await Promise.all(
        [0, 1, 2, 3].map(async (idx) => {
          const key = `foto_${idx + 1}`;
          if (filesArticulo[idx]) {
            return await subirArchivo(BUCKET_FOTOS, filesArticulo[idx], 'guia-articulos');
          }
          return nuevoArticulo[key] ?? actual?.[key] ?? null;
        })
      );

      const payload = {
        ...nuevoArticulo,
        foto_1: urls[0],
        foto_2: urls[1],
        foto_3: urls[2],
        foto_4: urls[3],
      };

      if (editandoArticuloId) {
        const { error } = await supabase
          .from('articulos_guia')
          .update(payload)
          .eq('id', editandoArticuloId);
        if (error) throw error;
        cancelarEdicionArticulo();
        setStatusMsg('Artículo actualizado correctamente.');
      } else {
        const { error } = await supabase.from('articulos_guia').insert([payload]);
        if (error) throw error;
        cancelarEdicionArticulo();
        setStatusMsg('Artículo guardado en la biblioteca.');
      }
      await cargarAdminDatos();
    } catch (err) {
      setStatusMsg(`Error al guardar artículo: ${err.message}`);
    } finally {
      setGuardandoArticulo(false);
    }
  }

  async function handleEliminarArticulo(id) {
    if (!supabase || !session) return;
    const { error } = await supabase.from('articulos_guia').delete().eq('id', id);
    if (error) {
      setStatusMsg(`Error al eliminar artículo: ${error.message}`);
      return;
    }
    if (editandoArticuloId === id) cancelarEdicionArticulo();
    setStatusMsg('Artículo eliminado.');
    await cargarAdminDatos();
  }

  async function handleEstadoConsulta(id, estado) {
    if (!supabase || !session) return;
    await supabase.from('consultas').update({ estado }).eq('id', id);
    await cargarAdminDatos();
  }

  const proyectosFiltrados = useMemo(
    () => (catProyecto === 'Todas' ? proyectos : proyectos.filter((p) => p.categoria === catProyecto)),
    [proyectos, catProyecto]
  );

  const articulosFiltrados = useMemo(() => {
    const q = busquedaGuia.trim().toLowerCase();
    return articulos.filter((a) => {
      const okCat = catGuia === 'Todas' || a.categoria === catGuia;
      const okText =
        !q ||
        a.titulo.toLowerCase().includes(q) ||
        a.explicacion.toLowerCase().includes(q) ||
        a.categoria.toLowerCase().includes(q);
      return okCat && okText;
    });
  }, [articulos, catGuia, busquedaGuia]);

  const navItems = [
    { id: 'inicio', label: 'Inicio' },
    { id: 'servicios', label: 'Servicios' },
    { id: 'proyectos', label: 'Nuestros proyectos' },
    { id: 'guia', label: 'Qué debes saber' },
    { id: 'nosotros', label: 'Nosotros' },
    { id: 'contacto', label: 'Contacto' },
  ];

  return (
    <div className="min-h-screen bg-[#050b14] text-white flex flex-col">
      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-[#0a1628]/95 backdrop-blur border-b border-[#0066ff]/30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <button onClick={() => setTab('inicio')} className="text-left">
            <LogoNBTech compact />
          </button>

          <nav className="hidden lg:flex items-center gap-5 text-sm">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`transition ${
                  tab === item.id ? 'text-[#00d4ff] font-semibold' : 'text-slate-200 hover:text-[#00d4ff]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="hidden sm:flex items-center gap-2">
            <a
              href={getWaUrl('Hola NB Tech Security, quiero solicitar un presupuesto en Salta Capital y alrededores.')}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 rounded-lg bg-[#0066ff] hover:bg-[#00d4ff] hover:text-[#050b14] text-sm font-semibold transition"
            >
              Solicitá tu presupuesto
            </a>
            <button
              onClick={() => setTab('admin')}
              className="p-2 rounded-lg border border-slate-700 hover:border-[#00d4ff] text-slate-300"
              title="Panel de administración"
            >
              <Lock className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="lg:hidden p-2 rounded-lg border border-slate-700"
            aria-label="Menú"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {menuOpen && (
          <div className="lg:hidden px-4 pb-4 space-y-2 border-t border-slate-800 bg-[#0a1628]">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setTab(item.id);
                  setMenuOpen(false);
                }}
                className="block w-full text-left py-2 text-sm text-slate-200"
              >
                {item.label}
              </button>
            ))}
            <button
              onClick={() => {
                setTab('admin');
                setMenuOpen(false);
              }}
              className="block w-full text-left py-2 text-sm text-[#00d4ff]"
            >
              Panel Admin
            </button>
          </div>
        )}
      </header>

      {statusMsg && (
        <div className="bg-[#0066ff]/20 border-b border-[#00d4ff]/40 px-4 py-2.5 text-center text-sm text-[#00d4ff] flex items-center justify-center gap-3">
          <span>{statusMsg}</span>
          <button onClick={() => setStatusMsg('')} className="text-xs underline">
            Cerrar
          </button>
        </div>
      )}

      {/* CONTENIDO PRINCIPAL */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-10 space-y-12">
        {tab === 'inicio' && (
          <section className="space-y-12">
            <div className="rounded-2xl bg-gradient-to-br from-[#0a1628] via-[#071122] to-[#050b14] border border-[#0066ff]/40 p-6 sm:p-10 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0066ff]/20 border border-[#00d4ff]/50 text-xs text-[#00d4ff]">
                Salta Capital y alrededores · Argentina
              </div>
              <h1 className="text-3xl sm:text-5xl font-bold leading-tight max-w-3xl">
                Protegemos lo que más importa. Soluciones en seguridad electrónica, videovigilancia y tecnología para tu hogar y negocio
              </h1>
              <p className="text-slate-300 max-w-2xl text-base sm:text-lg">
                Videovigilancia &amp; Monitoreo. Instalación, configuración, mantenimiento y asesoramiento técnico con enfoque profesional.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={getWaUrl('Hola NB Tech Security, quiero solicitar un presupuesto.')}
                  target="_blank"
                  rel="noreferrer"
                  className="px-6 py-3 rounded-xl bg-[#0066ff] hover:bg-[#00d4ff] hover:text-[#050b14] font-semibold transition"
                >
                  Solicitá tu presupuesto
                </a>
                <button
                  onClick={() => setTab('servicios')}
                  className="px-6 py-3 rounded-xl border border-[#00d4ff]/60 text-[#00d4ff] hover:bg-[#00d4ff]/10 font-semibold transition"
                >
                  Ver servicios
                </button>
                <button
                  onClick={() => setTab('proyectos')}
                  className="px-6 py-3 rounded-xl border border-slate-700 text-slate-200 hover:border-slate-500 font-semibold transition"
                >
                  Últimos proyectos
                </button>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-5">
              <div className="p-5 rounded-xl bg-[#0a1628] border border-slate-800 space-y-2">
                <Camera className="w-6 h-6 text-[#00d4ff]" />
                <h2 className="font-semibold text-lg">Videovigilancia a medida</h2>
                <p className="text-sm text-slate-300">Cámaras IP, analógicas, DVR/NVR y acceso remoto desde celulares.</p>
              </div>
              <div className="p-5 rounded-xl bg-[#0a1628] border border-slate-800 space-y-2">
                <Wifi className="w-6 h-6 text-[#00d4ff]" />
                <h2 className="font-semibold text-lg">Redes y conectividad</h2>
                <p className="text-sm text-slate-300">Cableado estructurado, switches, PoE y diagnóstico de fallas.</p>
              </div>
              <div className="p-5 rounded-xl bg-[#0a1628] border border-slate-800 space-y-2">
                <Wrench className="w-6 h-6 text-[#00d4ff]" />
                <h2 className="font-semibold text-lg">Soporte y mantenimiento</h2>
                <p className="text-sm text-slate-300">Mantenimiento preventivo, correctivo y asesoramiento honesto.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <FolderKanban className="w-6 h-6 text-[#00d4ff]" /> Últimos proyectos publicados
                </h2>
                <button onClick={() => setTab('proyectos')} className="text-sm text-[#00d4ff] hover:underline">
                  Ver todos
                </button>
              </div>
              {proyectos.length === 0 ? (
                <div className="p-6 rounded-xl bg-[#0a1628]/60 border border-slate-800 text-slate-400 text-sm">
                  Aún no hay proyectos publicados. Cargá tus trabajos reales desde el Panel de Administración.
                </div>
              ) : (
                <div className="grid md:grid-cols-3 gap-5">
                  {proyectos.slice(0, 3).map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        setProyectoActivo(p);
                        setTab('proyectos');
                      }}
                      className="text-left rounded-xl bg-[#0a1628] border border-slate-800 hover:border-[#00d4ff] overflow-hidden transition"
                    >
                      {p.foto_despues || p.fotos?.[0] ? (
                        <img
                          src={p.foto_despues || p.fotos[0]}
                          alt={p.titulo}
                          className="w-full h-44 object-cover"
                        />
                      ) : (
                        <div className="w-full h-44 bg-[#050b14] flex items-center justify-center text-slate-500 text-sm">
                          Sin fotografía
                        </div>
                      )}
                      <div className="p-4 space-y-1">
                        <div className="text-xs text-[#00d4ff]">{p.categoria}</div>
                        <div className="font-semibold">{p.titulo}</div>
                        <div className="text-xs text-slate-400">{p.ubicacion}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {tab === 'servicios' && (
          <section className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold">Servicios</h1>
              <p className="text-slate-300 mt-1">
                Soluciones en seguridad electrónica y redes para hogares, comercios y empresas en Salta Capital y alrededores.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {SERVICIOS.map((servicio) => (
                <div
                  key={servicio}
                  className="p-5 rounded-xl bg-[#0a1628] border border-slate-800 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="w-10 h-10 rounded-lg bg-[#0066ff]/20 flex items-center justify-center text-[#00d4ff]">
                      <Shield className="w-5 h-5" />
                    </div>
                    <h2 className="font-semibold text-lg">{servicio}</h2>
                    <p className="text-sm text-slate-300">
                      Evaluación técnica, montaje prolijo y pruebas de funcionamiento adaptadas a tu necesidad.
                    </p>
                  </div>
                  <a
                    href={getWaUrl(`Hola NB Tech Security, quiero consultar por: ${servicio}.`)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex justify-center px-4 py-2.5 rounded-lg bg-[#0066ff] hover:bg-[#00d4ff] hover:text-[#050b14] text-sm font-semibold transition"
                  >
                    Solicitar presupuesto
                  </a>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === 'proyectos' && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold">Nuestros proyectos</h1>
                <p className="text-slate-300 text-sm">Instalaciones reales con registro fotográfico y video.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {['Todas', ...CATEGORIAS_PROYECTOS].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCatProyecto(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                      catProyecto === cat
                        ? 'bg-[#0066ff] border-[#00d4ff] text-white'
                        : 'bg-[#0a1628] border-slate-700 text-slate-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {proyectosFiltrados.length === 0 ? (
              <div className="p-8 rounded-xl bg-[#0a1628] border border-slate-800 text-slate-400">
                No hay proyectos en esta categoría todavía.
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {proyectosFiltrados.map((p) => (
                  <article
                    key={p.id}
                    className="rounded-xl bg-[#0a1628] border border-slate-800 overflow-hidden flex flex-col"
                  >
                    {p.foto_despues || p.fotos?.[0] ? (
                      <img src={p.foto_despues || p.fotos[0]} alt={p.titulo} className="w-full h-48 object-cover" />
                    ) : (
                      <div className="w-full h-48 bg-[#050b14] flex items-center justify-center text-slate-500 text-sm">
                        Sin fotografía
                      </div>
                    )}
                    <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                      <div className="space-y-1.5">
                        <div className="text-xs text-[#00d4ff]">{p.categoria}</div>
                        <h2 className="font-bold text-lg">{p.titulo}</h2>
                        <p className="text-sm text-slate-300">{p.descripcion}</p>
                        {p.equipos && <p className="text-xs text-slate-400">Equipos: {p.equipos}</p>}
                        <p className="text-xs text-slate-400">
                          {p.ubicacion} {p.fecha ? `· ${p.fecha}` : ''}
                        </p>
                      </div>
                      <button
                        onClick={() => setProyectoActivo(p)}
                        className="mt-3 w-full py-2 rounded-lg border border-[#00d4ff]/60 text-[#00d4ff] hover:bg-[#00d4ff]/10 text-sm font-medium"
                      >
                        Ver detalle, antes/después y video
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {proyectoActivo && (
              <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
                <div className="max-w-3xl w-full rounded-2xl bg-[#0a1628] border border-[#0066ff]/50 p-6 space-y-5 max-h-[90vh] overflow-y-auto">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-xs text-[#00d4ff]">{proyectoActivo.categoria}</div>
                      <h3 className="text-2xl font-bold">{proyectoActivo.titulo}</h3>
                    </div>
                    <button onClick={() => setProyectoActivo(null)} className="p-1.5 rounded-lg border border-slate-700">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <p className="text-slate-300 text-sm">{proyectoActivo.descripcion}</p>

                  {(proyectoActivo.foto_antes || proyectoActivo.foto_despues) && (
                    <div className="grid sm:grid-cols-2 gap-4">
                      {proyectoActivo.foto_antes && (
                        <div>
                          <div className="text-xs text-slate-400 mb-1">Antes · Tocá para ampliar</div>
                          <button
                            type="button"
                            onClick={() =>
                              setImagenAmpliada({
                                src: proyectoActivo.foto_antes,
                                titulo: `${proyectoActivo.titulo} — Antes`,
                              })
                            }
                            className="block w-full group"
                          >
                            <img
                              src={proyectoActivo.foto_antes}
                              alt="Antes"
                              className="w-full h-48 object-cover rounded-lg border border-slate-700 group-hover:border-[#00d4ff] transition cursor-zoom-in"
                            />
                          </button>
                        </div>
                      )}
                      {proyectoActivo.foto_despues && (
                        <div>
                          <div className="text-xs text-[#00d4ff] mb-1">Después · Tocá para ampliar</div>
                          <button
                            type="button"
                            onClick={() =>
                              setImagenAmpliada({
                                src: proyectoActivo.foto_despues,
                                titulo: `${proyectoActivo.titulo} — Después`,
                              })
                            }
                            className="block w-full group"
                          >
                            <img
                              src={proyectoActivo.foto_despues}
                              alt="Después"
                              className="w-full h-48 object-cover rounded-lg border border-slate-700 group-hover:border-[#00d4ff] transition cursor-zoom-in"
                            />
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {proyectoActivo.fotos?.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {proyectoActivo.fotos.map((url, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() =>
                            setImagenAmpliada({
                              src: url,
                              titulo: `${proyectoActivo.titulo} — Foto ${idx + 1}`,
                            })
                          }
                          className="block w-full group"
                        >
                          <img
                            src={url}
                            alt={`Foto ${idx + 1}`}
                            className="w-full h-32 object-cover rounded-lg border border-slate-700 group-hover:border-[#00d4ff] transition cursor-zoom-in"
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  {proyectoActivo.video_url && (() => {
                    const emb = getVideoEmbed(proyectoActivo.video_url);
                    if (!emb) return null;
                    return (
                      <div className="space-y-2">
                        <div className="text-sm font-semibold flex items-center gap-2 text-[#00d4ff]">
                          <Video className="w-4 h-4" /> Video de la instalación
                        </div>
                        {emb.kind === 'iframe' ? (
                          <div className="aspect-video rounded-xl overflow-hidden border border-slate-700">
                            <iframe
                              src={emb.src}
                              title={proyectoActivo.titulo}
                              className="w-full h-full"
                              allowFullScreen
                            />
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <video
                              controls
                              playsInline
                              preload="metadata"
                              onError={() => setVideoError(true)}
                              className="w-full rounded-xl border border-slate-700 bg-black"
                            >
                              <source src={emb.src} type="video/mp4" />
                            </video>
                            {videoError && (
                              <div className="p-3 rounded-lg bg-amber-950/50 border border-amber-500/40 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2">
                                <span>
                                  El navegador no pudo decodificar este MP4 (frecuente en videos reenviados de WhatsApp).
                                </span>
                                <a
                                  href={emb.src}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="underline font-semibold text-white"
                                >
                                  Abrir / descargar video
                                </a>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}
          </section>
        )}

        {tab === 'guia' && (
          <section className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-2">
                <BookOpen className="w-7 h-7 text-[#00d4ff]" /> Qué debes saber
              </h1>
              <p className="text-slate-300 text-sm mt-1">
                Biblioteca técnica sobre cámaras, grabación, redes, mantenimiento y aplicaciones.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-3">
              <div className="md:col-span-2 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  value={busquedaGuia}
                  onChange={(e) => setBusquedaGuia(e.target.value)}
                  placeholder="Buscar artículos (IP, PoE, DVR, Dahua, Hikvision...)"
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#0a1628] border border-slate-700 text-sm"
                />
              </div>
              <select
                value={catGuia}
                onChange={(e) => setCatGuia(e.target.value)}
                className="px-3 py-2.5 rounded-lg bg-[#0a1628] border border-slate-700 text-sm"
              >
                <option value="Todas">Todas las categorías</option>
                {CATEGORIAS_GUIA.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {articulosFiltrados.length === 0 ? (
              <div className="p-8 rounded-xl bg-[#0a1628] border border-slate-800 text-slate-400">
                No hay artículos publicados que coincidan con la búsqueda.
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-5">
                {articulosFiltrados.map((a) => {
                  const fotosArt = [a.foto_1, a.foto_2, a.foto_3, a.foto_4].filter(Boolean);
                  return (
                    <article key={a.id} className="p-5 rounded-xl bg-[#0a1628] border border-slate-800 space-y-2.5">
                      <div className="text-xs text-[#00d4ff]">{a.categoria}</div>
                      <h2 className="text-xl font-bold">{a.titulo}</h2>
                      <p className="text-sm text-slate-300">{a.explicacion}</p>
                      {fotosArt.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                          {fotosArt.map((url, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => setImagenAmpliada({ src: url, titulo: `${a.titulo} — Imagen ${i + 1}` })}
                              className="group block w-full"
                            >
                              <img
                                src={url}
                                alt={`${a.titulo} ${i + 1}`}
                                className="w-full h-24 object-cover rounded-lg border border-slate-700 group-hover:border-[#00d4ff] transition cursor-zoom-in"
                              />
                            </button>
                          ))}
                        </div>
                      )}
                      {a.ejemplos && <p className="text-xs text-slate-400">Ejemplos: {a.ejemplos}</p>}
                      {a.ventajas_desventajas && (
                        <p className="text-xs text-slate-400">Ventajas y desventajas: {a.ventajas_desventajas}</p>
                      )}
                      {a.recomendaciones && <p className="text-xs text-slate-300">Recomendaciones: {a.recomendaciones}</p>}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {tab === 'nosotros' && (
          <section className="max-w-3xl space-y-4 rounded-2xl bg-[#0a1628] border border-slate-800 p-7">
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Users className="w-7 h-7 text-[#00d4ff]" /> Nosotros
            </h1>
            <p className="text-slate-200 leading-relaxed text-lg">
              En NB Tech Security trabajamos para brindar soluciones tecnológicas que ayuden a proteger hogares, comercios y espacios de trabajo. Nos enfocamos en la instalación, configuración, mantenimiento y asesoramiento en sistemas de videovigilancia, priorizando la atención personalizada y el compromiso con cada proyecto.
            </p>
            <p className="text-sm text-[#00d4ff]">Zona de atención: Salta Capital y alrededores, Argentina.</p>
          </section>
        )}

        {tab === 'contacto' && (
          <section className="grid lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h1 className="text-3xl font-bold">Contacto</h1>
              <p className="text-slate-300">
                Completá el formulario técnico para dejar tu consulta registrada o escribinos directo por WhatsApp.
              </p>
              <a
                href={getWaUrl('Hola NB Tech Security, quiero realizar una consulta técnica.')}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0066ff] hover:bg-[#00d4ff] hover:text-[#050b14] font-semibold transition"
              >
                <PhoneCall className="w-4 h-4" /> WhatsApp: 3872103319
              </a>
            </div>

            <form onSubmit={handleEnviarConsulta} className="p-6 rounded-2xl bg-[#0a1628] border border-slate-800 space-y-4">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Nombre del cliente</label>
                <input
                  required
                  value={formConsulta.nombre}
                  onChange={(e) => setFormConsulta({ ...formConsulta, nombre: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg bg-[#050b14] border border-slate-700 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Teléfono</label>
                <input
                  required
                  value={formConsulta.telefono}
                  onChange={(e) => setFormConsulta({ ...formConsulta, telefono: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg bg-[#050b14] border border-slate-700 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Servicio solicitado</label>
                <select
                  value={formConsulta.servicio}
                  onChange={(e) => setFormConsulta({ ...formConsulta, servicio: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg bg-[#050b14] border border-slate-700 text-sm"
                >
                  {SERVICIOS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Descripción del problema o necesidad</label>
                <textarea
                  required
                  rows={4}
                  value={formConsulta.descripcion}
                  onChange={(e) => setFormConsulta({ ...formConsulta, descripcion: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg bg-[#050b14] border border-slate-700 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={enviandoConsulta}
                className="w-full py-3 rounded-xl bg-[#0066ff] hover:bg-[#00d4ff] hover:text-[#050b14] font-semibold transition disabled:opacity-50"
              >
                {enviandoConsulta ? 'Enviando...' : 'Enviar consulta técnica'}
              </button>
            </form>
          </section>
        )}

        {tab === 'admin' && (
          <section className="space-y-8">
            {!session ? (
              <form
                onSubmit={handleLogin}
                className="max-w-md mx-auto p-6 rounded-2xl bg-[#0a1628] border border-slate-800 space-y-4"
              >
                <h1 className="text-2xl font-bold flex items-center gap-2">
                  <Lock className="w-5 h-5 text-[#00d4ff]" /> Acceso Administrador
                </h1>
                <p className="text-xs text-slate-400">
                  Ingresá con el usuario y contraseña creados en Supabase Authentication.
                </p>
                <input
                  type="email"
                  required
                  placeholder="Correo administrador"
                  value={emailAdmin}
                  onChange={(e) => setEmailAdmin(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-[#050b14] border border-slate-700 text-sm"
                />
                <input
                  type="password"
                  required
                  placeholder="Contraseña"
                  value={passwordAdmin}
                  onChange={(e) => setPasswordAdmin(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-[#050b14] border border-slate-700 text-sm"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-[#0066ff] hover:bg-[#00d4ff] hover:text-[#050b14] font-semibold"
                >
                  Iniciar sesión
                </button>
              </form>
            ) : (
              <div className="space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="text-2xl font-bold">Panel de Administración — NB Tech Security</h1>
                    <p className="text-xs text-slate-400">Sesión activa: {session.user.email}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 hover:border-red-400 text-sm"
                  >
                    <LogOut className="w-4 h-4" /> Cerrar sesión
                  </button>
                </div>

                {/* CONSULTAS RECIBIDAS */}
                <div className="p-5 rounded-xl bg-[#0a1628] border border-slate-800 space-y-3">
                  <h2 className="text-xl font-bold">Consultas recibidas ({consultas.length})</h2>
                  {consultas.length === 0 ? (
                    <p className="text-sm text-slate-400">No hay consultas registradas todavía.</p>
                  ) : (
                    <div className="space-y-3">
                      {consultas.map((c) => (
                        <div key={c.id} className="p-4 rounded-lg bg-[#050b14] border border-slate-800 flex flex-wrap justify-between gap-3">
                          <div className="space-y-1 text-sm">
                            <div className="font-semibold">
                              {c.nombre} · {c.telefono}
                            </div>
                            <div className="text-xs text-[#00d4ff]">{c.servicio}</div>
                            <p className="text-slate-300">{c.descripcion}</p>
                          </div>
                          <select
                            value={c.estado}
                            onChange={(e) => handleEstadoConsulta(c.id, e.target.value)}
                            className="h-9 px-3 rounded-lg bg-[#0a1628] border border-slate-700 text-xs"
                          >
                            <option value="nueva">nueva</option>
                            <option value="en revisión">en revisión</option>
                            <option value="presupuestada">presupuestada</option>
                          </select>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* PROYECTOS: CREAR / EDITAR / ELIMINAR */}
                <form onSubmit={handleGuardarProyecto} className="p-5 rounded-xl bg-[#0a1628] border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                      <Plus className="w-5 h-5 text-[#00d4ff]" />{' '}
                      {editandoProyectoId ? 'Editar proyecto' : 'Publicar proyecto'}
                    </h2>
                    {editandoProyectoId && (
                      <button
                        type="button"
                        onClick={cancelarEdicionProyecto}
                        className="text-xs px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300 hover:border-white"
                      >
                        Cancelar edición
                      </button>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      required
                      placeholder="Título del proyecto"
                      value={nuevoProyecto.titulo}
                      onChange={(e) => setNuevoProyecto({ ...nuevoProyecto, titulo: e.target.value })}
                      className="px-3 py-2 rounded-lg bg-[#050b14] border border-slate-700 text-sm"
                    />
                    <select
                      value={nuevoProyecto.categoria}
                      onChange={(e) => setNuevoProyecto({ ...nuevoProyecto, categoria: e.target.value })}
                      className="px-3 py-2 rounded-lg bg-[#050b14] border border-slate-700 text-sm"
                    >
                      {CATEGORIAS_PROYECTOS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <input
                      placeholder="Tipo de instalación"
                      value={nuevoProyecto.tipo_instalacion}
                      onChange={(e) => setNuevoProyecto({ ...nuevoProyecto, tipo_instalacion: e.target.value })}
                      className="px-3 py-2 rounded-lg bg-[#050b14] border border-slate-700 text-sm"
                    />
                    <input
                      placeholder="Equipos utilizados"
                      value={nuevoProyecto.equipos}
                      onChange={(e) => setNuevoProyecto({ ...nuevoProyecto, equipos: e.target.value })}
                      className="px-3 py-2 rounded-lg bg-[#050b14] border border-slate-700 text-sm"
                    />
                    <input
                      placeholder="Ubicación"
                      value={nuevoProyecto.ubicacion}
                      onChange={(e) => setNuevoProyecto({ ...nuevoProyecto, ubicacion: e.target.value })}
                      className="px-3 py-2 rounded-lg bg-[#050b14] border border-slate-700 text-sm"
                    />
                    <input
                      placeholder="URL de video (YouTube, Vimeo o .mp4)"
                      value={nuevoProyecto.video_url}
                      onChange={(e) => setNuevoProyecto({ ...nuevoProyecto, video_url: e.target.value })}
                      className="px-3 py-2 rounded-lg bg-[#050b14] border border-slate-700 text-sm"
                    />
                  </div>
                  <textarea
                    required
                    placeholder="Descripción del proyecto"
                    value={nuevoProyecto.descripcion}
                    onChange={(e) => setNuevoProyecto({ ...nuevoProyecto, descripcion: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#050b14] border border-slate-700 text-sm"
                  />
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    <label className="space-y-1">
                      <span>Fotos galería</span>
                      <input type="file" accept="image/*" multiple onChange={(e) => setFilesFotos(Array.from(e.target.files || []))} />
                    </label>
                    <label className="space-y-1">
                      <span>Foto Antes</span>
                      <input type="file" accept="image/*" onChange={(e) => setFileAntes(e.target.files?.[0] || null)} />
                    </label>
                    <label className="space-y-1">
                      <span>Foto Después</span>
                      <input type="file" accept="image/*" onChange={(e) => setFileDespues(e.target.files?.[0] || null)} />
                    </label>
                    <label className="space-y-1">
                      <span>Video corto (.mp4/.webm)</span>
                      <input type="file" accept="video/mp4,video/webm" onChange={(e) => setFileVideo(e.target.files?.[0] || null)} />
                    </label>
                  </div>
                  <button
                    type="submit"
                    disabled={guardandoProyecto}
                    className="px-5 py-2.5 rounded-lg bg-[#0066ff] hover:bg-[#00d4ff] hover:text-[#050b14] font-semibold text-sm disabled:opacity-50"
                  >
                    {guardandoProyecto
                      ? 'Guardando...'
                      : editandoProyectoId
                        ? 'Guardar cambios del proyecto'
                        : 'Guardar proyecto'}
                  </button>

                  <div className="pt-3 space-y-2">
                    {proyectos.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#050b14] border border-slate-800 text-sm"
                      >
                        <span>
                          {p.titulo} ({p.categoria})
                        </span>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleIniciarEdicionProyecto(p)}
                            className="text-[#00d4ff] hover:text-white"
                            title="Editar proyecto"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEliminarProyecto(p.id)}
                            className="text-red-400 hover:text-red-300"
                            title="Eliminar proyecto"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </form>

                {/* ARTÍCULOS: CREAR / EDITAR / ELIMINAR */}
                <form onSubmit={handleGuardarArticulo} className="p-5 rounded-xl bg-[#0a1628] border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-[#00d4ff]" />{' '}
                      {editandoArticuloId ? 'Editar artículo' : 'Publicar artículo en "Qué debes saber"'}
                    </h2>
                    {editandoArticuloId && (
                      <button
                        type="button"
                        onClick={cancelarEdicionArticulo}
                        className="text-xs px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300 hover:border-white"
                      >
                        Cancelar edición
                      </button>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-3 gap-3">
                    <input
                      required
                      placeholder="Título del artículo"
                      value={nuevoArticulo.titulo}
                      onChange={(e) => setNuevoArticulo({ ...nuevoArticulo, titulo: e.target.value })}
                      className="px-3 py-2 rounded-lg bg-[#050b14] border border-slate-700 text-sm"
                    />
                    <select
                      value={nuevoArticulo.categoria}
                      onChange={(e) => setNuevoArticulo({ ...nuevoArticulo, categoria: e.target.value })}
                      className="px-3 py-2 rounded-lg bg-[#050b14] border border-slate-700 text-sm"
                    >
                      {CATEGORIAS_GUIA.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <select
                      value={nuevoArticulo.estado}
                      onChange={(e) => setNuevoArticulo({ ...nuevoArticulo, estado: e.target.value })}
                      className="px-3 py-2 rounded-lg bg-[#050b14] border border-slate-700 text-sm"
                    >
                      <option value="publicado">publicado</option>
                      <option value="borrador">borrador</option>
                    </select>
                  </div>
                  <textarea
                    required
                    placeholder="Explicación sencilla"
                    value={nuevoArticulo.explicacion}
                    onChange={(e) => setNuevoArticulo({ ...nuevoArticulo, explicacion: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#050b14] border border-slate-700 text-sm"
                  />
                  <div className="grid sm:grid-cols-3 gap-3">
                    <input
                      placeholder="Ejemplos prácticos"
                      value={nuevoArticulo.ejemplos}
                      onChange={(e) => setNuevoArticulo({ ...nuevoArticulo, ejemplos: e.target.value })}
                      className="px-3 py-2 rounded-lg bg-[#050b14] border border-slate-700 text-sm"
                    />
                    <input
                      placeholder="Ventajas y desventajas"
                      value={nuevoArticulo.ventajas_desventajas}
                      onChange={(e) => setNuevoArticulo({ ...nuevoArticulo, ventajas_desventajas: e.target.value })}
                      className="px-3 py-2 rounded-lg bg-[#050b14] border border-slate-700 text-sm"
                    />
                    <input
                      placeholder="Recomendaciones"
                      value={nuevoArticulo.recomendaciones}
                      onChange={(e) => setNuevoArticulo({ ...nuevoArticulo, recomendaciones: e.target.value })}
                      className="px-3 py-2 rounded-lg bg-[#050b14] border border-slate-700 text-sm"
                    />
                  </div>

                  {/* 4 CAMPOS DE FOTOS PARA EL ARTÍCULO */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    {[0, 1, 2, 3].map((idx) => {
                      const key = `foto_${idx + 1}`;
                      const previewActual = nuevoArticulo[key];
                      return (
                        <div key={key} className="p-3 rounded-lg bg-[#050b14] border border-slate-700 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-slate-300 font-medium">Foto {idx + 1}</span>
                            {previewActual && (
                              <button
                                type="button"
                                onClick={() => setNuevoArticulo((prev) => ({ ...prev, [key]: null }))}
                                className="text-[11px] text-red-400 hover:underline"
                              >
                                Quitar
                              </button>
                            )}
                          </div>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0] || null;
                              setFilesArticulo((prev) => {
                                const copia = [...prev];
                                copia[idx] = file;
                                return copia;
                              });
                            }}
                            className="w-full text-[11px] text-slate-300"
                          />
                          {previewActual && (
                            <img
                              src={previewActual}
                              alt={`Vista previa ${idx + 1}`}
                              className="w-full h-20 object-cover rounded border border-slate-800"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="submit"
                    disabled={guardandoArticulo}
                    className="px-5 py-2.5 rounded-lg bg-[#0066ff] hover:bg-[#00d4ff] hover:text-[#050b14] font-semibold text-sm disabled:opacity-50"
                  >
                    {guardandoArticulo
                      ? 'Guardando...'
                      : editandoArticuloId
                        ? 'Guardar cambios del artículo'
                        : 'Guardar artículo'}
                  </button>

                  <div className="pt-3 space-y-2">
                    {articulos.map((a) => (
                      <div
                        key={a.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#050b14] border border-slate-800 text-sm"
                      >
                        <span>
                          {a.titulo} · <em className="text-[#00d4ff]">{a.estado}</em>
                        </span>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleIniciarEdicionArticulo(a)}
                            className="text-[#00d4ff] hover:text-white"
                            title="Editar artículo"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEliminarArticulo(a.id)}
                            className="text-red-400 hover:text-red-300"
                            title="Eliminar artículo"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </form>
              </div>
            )}
          </section>
        )}

        {/* LIGHTBOX GLOBAL (PROYECTOS + QUÉ DEBES SABER) */}
        {imagenAmpliada && (
          <div
            onClick={() => setImagenAmpliada(null)}
            className="fixed inset-0 z-[60] bg-black/95 flex flex-col items-center justify-center p-4"
          >
            <div onClick={(e) => e.stopPropagation()} className="max-w-5xl w-full space-y-3">
              <div className="flex items-center justify-between gap-4 text-sm">
                <span className="text-[#00d4ff] font-medium truncate">{imagenAmpliada.titulo}</span>
                <button
                  type="button"
                  onClick={() => setImagenAmpliada(null)}
                  className="px-3 py-1.5 rounded-lg bg-[#0a1628] border border-slate-700 hover:border-[#00d4ff] flex items-center gap-1.5"
                >
                  <X className="w-4 h-4" /> Cerrar
                </button>
              </div>
              <div className="flex items-center justify-center max-h-[82vh] overflow-auto rounded-xl border border-[#0066ff]/40 bg-[#050b14]">
                <img
                  src={imagenAmpliada.src}
                  alt={imagenAmpliada.titulo}
                  className="max-h-[80vh] w-auto max-w-full object-contain"
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-800 bg-[#0a1628] py-6 px-4 text-center text-xs text-slate-400">
        NB Tech Security · Videovigilancia &amp; Monitoreo · Salta Capital y alrededores, Argentina
      </footer>

      {/* BOTÓN FLOTANTE WHATSAPP */}
      <a
        href={getWaUrl('Hola NB Tech Security, necesito asistencia técnica.')}
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-5 right-5 z-40 px-4 py-3 rounded-full bg-[#0066ff] hover:bg-[#00d4ff] hover:text-[#050b14] text-white font-semibold text-sm shadow-lg flex items-center gap-2 transition"
      >
        <PhoneCall className="w-4 h-4" /> WhatsApp
      </a>
    </div>
  );
}
