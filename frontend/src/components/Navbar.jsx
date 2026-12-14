import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const enlaces = [
  { a: '/', texto: 'Inicio', fin: true },
  { a: '/canchas', texto: 'Canchas' },
  { a: '/reservar', texto: 'Reservar' },
];

const claseEnlace = ({ isActive }) =>
  `block rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-emerald-800 text-white' : 'text-emerald-50 hover:bg-emerald-600'
  }`;

export default function Navbar() {
  const [abierto, setAbierto] = useState(false);
  const { usuario, esAdmin, cerrarSesion } = useAuth();
  const navegar = useNavigate();
  const cerrar = () => setAbierto(false);

  const salir = () => {
    cerrarSesion();
    cerrar();
    navegar('/');
  };

  const todos = esAdmin ? [...enlaces, { a: '/admin/canchas/nueva', texto: 'Nueva cancha' }] : enlaces;

  return (
    <header className="sticky top-0 z-20 bg-emerald-700 shadow">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3" aria-label="Principal">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold text-white" onClick={cerrar}>
          <img src="/favicon.svg" alt="" className="h-8 w-8" />
          CanchaYa
        </Link>

        <button
          type="button"
          className="rounded-lg p-2 text-white hover:bg-emerald-600 md:hidden"
          aria-expanded={abierto}
          aria-controls="menu-principal"
          aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setAbierto((v) => !v)}
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
            {abierto ? <path d="M6 18 18 6M6 6l12 12" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
        </button>

        <div className="hidden items-center gap-1 md:flex">
          {todos.map((e) => (
            <NavLink key={e.a} to={e.a} end={e.fin} className={claseEnlace}>
              {e.texto}
            </NavLink>
          ))}
          {usuario ? (
            <button type="button" onClick={salir} className="ml-2 rounded-lg border border-emerald-400 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-600">
              Cerrar sesión
            </button>
          ) : (
            <NavLink to="/login" className={claseEnlace}>
              Administrador
            </NavLink>
          )}
        </div>
      </nav>

      {abierto && (
        <div id="menu-principal" className="space-y-1 border-t border-emerald-600 px-4 pb-4 pt-2 md:hidden">
          {todos.map((e) => (
            <NavLink key={e.a} to={e.a} end={e.fin} className={claseEnlace} onClick={cerrar}>
              {e.texto}
            </NavLink>
          ))}
          {usuario ? (
            <button type="button" onClick={salir} className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-emerald-50 hover:bg-emerald-600">
              Cerrar sesión
            </button>
          ) : (
            <NavLink to="/login" className={claseEnlace} onClick={cerrar}>
              Administrador
            </NavLink>
          )}
        </div>
      )}
    </header>
  );
}
