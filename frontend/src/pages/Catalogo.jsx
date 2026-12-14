import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Cargando from '../components/Cargando';
import TarjetaCancha from '../components/TarjetaCancha';
import { AlertaError } from '../components/Alerta';
import { useAuth } from '../context/AuthContext';
import { canchasApi } from '../services/api';
import { DEPORTES, idDe } from '../utils/formato';
import { useApi } from '../utils/useApi';

export default function Catalogo() {
  const [params, setParams] = useSearchParams();
  const deporte = params.get('deporte') ?? '';
  const [busqueda, setBusqueda] = useState('');
  const { esAdmin } = useAuth();

  // El filtro por deporte lo resuelve la API (GET /canchas?deporte=...). El público solo ve canchas activas.
  const { datos: canchas, cargando, error, recargar } = useApi(
    () => canchasApi.listar({ deporte, activa: esAdmin ? undefined : true }),
    [deporte, esAdmin],
  );

  const texto = busqueda.trim().toLowerCase();
  const visibles = (canchas ?? []).filter(
    (c) => !texto || c.nombre?.toLowerCase().includes(texto) || c.ubicacion?.toLowerCase().includes(texto),
  );

  const cambiarDeporte = (valor) => setParams(valor ? { deporte: valor } : {});

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Catálogo de canchas</h1>
          <p className="text-sm text-slate-500">Elige una cancha para ver su disponibilidad y reservar.</p>
        </div>
        {esAdmin && (
          <Link to="/admin/canchas/nueva" className="btn-primario">
            + Nueva cancha
          </Link>
        )}
      </div>

      <div className="tarjeta flex flex-col gap-3 p-4 md:flex-row md:items-center">
        <label className="sr-only" htmlFor="buscar">Buscar cancha</label>
        <input
          id="buscar"
          type="search"
          className="campo mt-0 md:max-w-xs"
          placeholder="Buscar por nombre o ubicación…"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por deporte">
          {[{ valor: '', etiqueta: 'Todos' }, ...DEPORTES].map((d) => (
            <button
              key={d.valor}
              type="button"
              onClick={() => cambiarDeporte(d.valor)}
              aria-pressed={deporte === d.valor}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                deporte === d.valor ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {d.etiqueta}
            </button>
          ))}
        </div>
      </div>

      {cargando && <Cargando texto="Cargando canchas…" />}
      <AlertaError error={error} onReintentar={recargar} />

      {!cargando && !error && (
        visibles.length === 0 ? (
          <p className="tarjeta px-4 py-12 text-center text-slate-500">No encontramos canchas con esos filtros.</p>
        ) : (
          <>
            <p className="text-sm text-slate-500">{visibles.length} cancha(s) encontradas</p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibles.map((c) => (
                <TarjetaCancha key={idDe(c)} cancha={c} />
              ))}
            </div>
          </>
        )
      )}
    </div>
  );
}
