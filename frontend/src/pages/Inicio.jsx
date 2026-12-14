import { Link } from 'react-router-dom';
import Cargando from '../components/Cargando';
import EstadoReserva from '../components/EstadoReserva';
import { AlertaError } from '../components/Alerta';
import { useAuth } from '../context/AuthContext';
import { canchasApi, reservasApi } from '../services/api';
import { aMinutos, DEPORTES, fechaLarga, hoyISO, idDe, infoDeporte, pesos } from '../utils/formato';
import { useApi } from '../utils/useApi';

function Indicador({ titulo, valor, detalle }) {
  return (
    <div className="tarjeta p-4 sm:p-5">
      <p className="text-sm text-slate-500">{titulo}</p>
      <p className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">{valor}</p>
      {detalle && <p className="mt-1 text-xs text-slate-500">{detalle}</p>}
    </div>
  );
}

export default function Inicio() {
  const hoy = hoyISO();
  const { esAdmin } = useAuth();
  const { datos, cargando, error, recargar } = useApi(
    () => Promise.all([canchasApi.listar(), reservasApi.listar({ fecha: hoy })]),
    [hoy],
  );

  const [canchas = [], reservas = []] = datos ?? [];
  const activas = canchas.filter((c) => c.activa !== false);
  const confirmadas = reservas
    .filter((r) => r.estado !== 'cancelada')
    .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio));
  const horasReservadas = confirmadas.reduce((t, r) => t + (aMinutos(r.horaFin) - aMinutos(r.horaInicio)) / 60, 0);
  const ingresos = confirmadas.reduce((total, r) => total + (Number(r.valorTotal) || 0), 0);
  const nombreCancha = (r) => r.cancha?.nombre ?? canchas.find((c) => idDe(c) === r.cancha)?.nombre ?? 'Cancha';

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-700 to-teal-600 px-6 py-10 text-white sm:px-10 sm:py-14">
        <h1 className="max-w-2xl text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">Reserva tu cancha en segundos, sin cruces de horario.</h1>
        <p className="mt-4 max-w-xl text-emerald-50 sm:text-lg">
          Consulta qué canchas están libres, elige tu horario y confirma tu reserva desde el celular.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link to="/reservar" className="btn bg-white text-emerald-800 hover:bg-emerald-50">
            Reservar ahora
          </Link>
          <Link to="/canchas" className="btn border border-white/60 text-white hover:bg-white/10">
            Ver canchas
          </Link>
        </div>
      </section>

      <section aria-labelledby="titulo-resumen">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="titulo-resumen" className="text-xl font-bold text-slate-900">Resumen del día</h2>
            <p className="text-sm capitalize text-slate-500">{fechaLarga(hoy)}</p>
          </div>
          <button type="button" onClick={recargar} className="btn-secundario">
            Actualizar
          </button>
        </div>

        {cargando && <Cargando texto="Cargando resumen…" />}
        <AlertaError error={error} onReintentar={recargar} />

        {!cargando && !error && (
          <>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              <Indicador titulo="Canchas disponibles" valor={activas.length} detalle={`${canchas.length} registradas`} />
              <Indicador titulo="Reservas de hoy" valor={confirmadas.length} detalle="confirmadas" />
              <Indicador titulo="Horas reservadas" valor={horasReservadas} detalle="hoy" />
              <Indicador titulo="Ingresos estimados" valor={pesos(ingresos)} detalle="reservas de hoy" />
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
              <div className="tarjeta lg:col-span-2">
                <h3 className="border-b border-slate-200 px-4 py-3 font-semibold text-slate-900">Agenda de hoy</h3>
                {confirmadas.length === 0 ? (
                  <p className="px-4 py-8 text-center text-sm text-slate-500">No hay reservas para hoy todavía.</p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {confirmadas.map((r) => (
                      <li key={idDe(r)} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                        <div>
                          <p className="font-medium text-slate-900">
                            {r.horaInicio} – {r.horaFin} · {nombreCancha(r)}
                          </p>
                          <p className="text-sm text-slate-500">{esAdmin ? `${r.clienteNombre} · ${r.clienteTelefono}` : 'Horario reservado'}</p>
                        </div>
                        <EstadoReserva estado={r.estado} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="tarjeta p-4">
                <h3 className="font-semibold text-slate-900">Canchas por deporte</h3>
                <ul className="mt-3 space-y-2">
                  {DEPORTES.map((d) => {
                    const total = activas.filter((c) => c.deporte === d.valor).length;
                    return (
                      <li key={d.valor}>
                        <Link to={`/canchas?deporte=${d.valor}`} className="flex items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-slate-50">
                          <span>
                            {infoDeporte(d.valor).icono} {d.etiqueta}
                          </span>
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">{total}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
