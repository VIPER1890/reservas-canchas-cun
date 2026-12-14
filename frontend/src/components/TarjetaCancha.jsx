import { Link } from 'react-router-dom';
import { idDe, infoDeporte, pesos } from '../utils/formato';

export default function TarjetaCancha({ cancha }) {
  const deporte = infoDeporte(cancha.deporte);
  const id = idDe(cancha);
  return (
    <article className="tarjeta flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex h-28 items-center justify-center bg-gradient-to-br from-emerald-600 to-teal-500 text-5xl" aria-hidden="true">
        {deporte.icono}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-slate-900">{cancha.nombre}</h3>
          {cancha.activa === false && (
            <span className="shrink-0 rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600">Inactiva</span>
          )}
        </div>
        <p className="text-sm text-emerald-700">{deporte.etiqueta}</p>
        <p className="text-sm text-slate-600">📍 {cancha.ubicacion}</p>
        <p className="text-sm text-slate-600">
          🕒 {cancha.horaApertura} – {cancha.horaCierre}
        </p>
        <p className="mt-auto pt-2 text-lg font-bold text-slate-900">
          {pesos(cancha.precioHora)} <span className="text-sm font-normal text-slate-500">/ hora</span>
        </p>
        <div className="flex gap-2">
          <Link to={`/canchas/${id}`} className="btn-secundario flex-1">
            Ver detalle
          </Link>
          {cancha.activa !== false && (
            <Link to={`/reservar?cancha=${id}`} className="btn-primario flex-1">
              Reservar
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
