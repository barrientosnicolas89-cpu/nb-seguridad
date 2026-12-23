import React, { useState } from 'react';

function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#050b14] text-white flex flex-col items-center justify-center p-6 text-center">
      <span className="text-xs uppercase tracking-widest text-[#00d4ff] mb-2">
        Salta Capital y alrededores
      </span>
      <h1 className="text-4xl font-bold mb-3">NB Seguridad</h1>
      <p className="text-slate-300 max-w-xl mb-6">
        Tu seguridad, nuestra prioridad. Protegemos lo que más importa con soluciones en
        videovigilancia, redes y seguridad electrónica.
      </p>
      <a
        href="https://wa.me/5493872103319?text=Hola%20NB%20Seguridad%2C%20solicit%C3%A1%20tu%20presupuesto."
        target="_blank"
        rel="noreferrer"
        className="px-6 py-3 rounded-lg bg-[#0066ff] hover:bg-[#00d4ff] hover:text-[#050b14] font-semibold transition"
      >
        Solicitá tu presupuesto
      </a>
      <button
        onClick={() => setMenuOpen(!menuOpen)}
        className="mt-6 text-sm text-slate-400 underline"
      >
        {menuOpen ? 'Ocultar nota técnica' : 'Ver estado del despliegue'}
      </button>
      {menuOpen && (
        <p className="mt-3 text-xs text-slate-400">
          Build listo para conectar Supabase y cargar proyectos/artículos desde el panel.
        </p>
      )}
    </div>
  );
}

export default App;
