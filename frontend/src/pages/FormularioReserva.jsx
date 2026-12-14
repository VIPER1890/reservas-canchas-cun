import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import Alerta, { AlertaError } from '../components/Alerta';
import Campo from '../components/Campo';
import Cargando from '../components/Cargando';
import SelectorHorario from '../components/SelectorHorario';
import { canchasApi, reservasApi } from '../services/api';
import { aHora, aMinutos, fechaLarga, hoyISO, idDe, infoDeporte, pesos, soloFecha } from '../utils/formato';
import { useApi } from '../utils/useApi';
import { validarReserva } from '../utils/validaciones';

const VACIA = { cancha: '', clienteNombre: '', clienteTelefono: '', fecha: hoyISO(), horaInicio: '', horaFin: '' };

/** Formulario para crear (/reservar) o editar (/reservas/:id/editar) una reserva. */
export default function FormularioReserva() {
  const { id } = useParams();
  const editando = Boolean(id);
  const [params] = useSearchParams();

  const [form, setForm] = useState(() => {
    const inicio = params.get('inicio') ?? '';
    return {
      ...VACIA,
      cancha: params.get('cancha') ?? '',
      fecha: params.get('fecha') ?? VACIA.fecha,
      horaInicio: inicio,
      horaFin: inicio ? aHora(aMinutos(inicio) + 60) : '',
    };
  });
  const [errores, setErrores] = useState({});
  const [tocado, setTocado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errorApi, setErrorApi] = useState(null);
  const [resultado, setResultado] = useState(null);

  const canchas = useApi(() => canchasApi.listar({ activa: true }), []);
  const original = useApi(() => (editando ? reservasApi.obtener(id) : Promise.resolve(null)), [id]);

  // Al editar, se precarga el formulario con la reserva existente.
  useEffect(() => {
    const r = original.datos;
    if (!r) return;
    setForm({
      cancha: idDe(r.cancha) ?? r.cancha,
      clienteNombre: r.clienteNombre ?? '',
      clienteTelefono: r.clienteTelefono ?? '',
      fecha: soloFecha(r.fecha),
      horaInicio: r.horaInicio ?? '',
      horaFin: r.horaFin ?? '',
    });
  }, [original.datos]);

  const cancha = useMemo(() => {
    const lista = canchas.datos ?? [];
    const encontrada = lista.find((c) => idDe(c) === form.cancha);
    // Si la reserva viene con la cancha poblada (populate), también sirve.
    return encontrada ?? (typeof original.datos?.cancha === 'object' ? original.datos.cancha : null);
  }, [canchas.datos, form.cancha, original.datos]);

  const disponibilidad = useApi(
    () => (form.cancha && form.fecha ? canchasApi.disponibilidad(form.cancha, form.fecha) : Promise.resolve([])),
    [form.cancha, form.fecha],
  );

  // Al editar, la reserva propia no debe contarse como horario ocupado.
  const ocupados = useMemo(() => {
    const lista = disponibilidad.datos ?? [];
    const r = original.datos;
    if (!r) return lista;
    return lista.filter((o) =>
      idDe(o) ? idDe(o) !== idDe(r) : !(soloFecha(r.fecha) === form.fecha && o.horaInicio === r.horaInicio && o.horaFin === r.horaFin),
    );
  }, [disponibilidad.datos, original.datos, form.fecha]);

  const cruce =
    form.horaInicio && form.horaFin
      ? ocupados.find((o) => aMinutos(o.horaInicio) < aMinutos(form.horaFin) && aMinutos(o.horaFin) > aMinutos(form.horaInicio))
      : null;

  const horas = form.horaInicio && form.horaFin ? Math.max(0, (aMinutos(form.horaFin) - aMinutos(form.horaInicio)) / 60) : 0;
  const total = cancha ? horas * Number(cancha.precioHora) : 0;

  const opcionesHora = useMemo(() => {
    if (!cancha) return [];
    const lista = [];
    for (let t = aMinutos(cancha.horaApertura); t <= aMinutos(cancha.horaCierre); t += 60) lista.push(aHora(t));
    return lista;
  }, [cancha]);

  const actualizar = (campo, valor) => {
    const siguiente = { ...form, [campo]: valor };
    if (campo === 'cancha') Object.assign(siguiente, { horaInicio: '', horaFin: '' });
    setForm(siguiente);
    if (tocado) setErrores(validarReserva(siguiente, cancha));
  };

  const elegirBloque = (b) => {
    // Si ya hay un inicio elegido y el bloque está después, se extiende la reserva hasta ese bloque.
    if (form.horaInicio && form.horaFin === b.horaInicio) {
      setForm({ ...form, horaFin: b.horaFin });
    } else {
      setForm({ ...form, horaInicio: b.horaInicio, horaFin: b.horaFin });
    }
  };

  const enviar = async (e) => {
    e.preventDefault();
    setTocado(true);
    setErrorApi(null);
    const encontrados = validarReserva(form, cancha);
    if (cruce) encontrados.horaInicio = `El horario se cruza con una reserva de ${cruce.horaInicio} a ${cruce.horaFin}.`;
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    const cuerpo = { ...form, clienteNombre: form.clienteNombre.trim(), clienteTelefono: form.clienteTelefono.trim() };
    setEnviando(true);
    try {
      const guardada = editando ? await reservasApi.actualizar(id, cuerpo) : await reservasApi.crear(cuerpo);
      setResultado({ ...cuerpo, ...guardada });
    } catch (error) {
      setErrorApi(error); // 400 validación, 404 cancha inexistente, 409 horario ocupado, 500...
      if (error.estado === 409) disponibilidad.recargar();
    } finally {
      setEnviando(false);
    }
  };

  if (editando && original.cargando) return <Cargando texto="Cargando reserva…" />;
  if (editando && original.error) return <AlertaError error={original.error} onReintentar={original.recargar} />;

  if (resultado) {
    const idReserva = idDe(resultado);
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <Alerta tipo="exito" titulo={editando ? '¡Reserva actualizada!' : '¡Reserva confirmada!'}>
          Guarda el código de tu reserva para modificarla o cancelarla.
        </Alerta>
        <div className="tarjeta space-y-2 p-6 text-sm">
          {idReserva && <p><span className="text-slate-500">Código:</span> <span className="font-mono font-semibold">{idReserva}</span></p>}
          <p><span className="text-slate-500">Cancha:</span> {cancha?.nombre}</p>
          <p className="capitalize"><span className="normal-case text-slate-500">Fecha:</span> {fechaLarga(resultado.fecha)}</p>
          <p><span className="text-slate-500">Horario:</span> {resultado.horaInicio} – {resultado.horaFin}</p>
          <p><span className="text-slate-500">A nombre de:</span> {resultado.clienteNombre}</p>
          <p className="pt-2 text-lg font-bold">Total: {pesos(resultado.valorTotal ?? total)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {idReserva && <Link to={`/reservas/${idReserva}/editar`} className="btn-secundario">Modificar reserva</Link>}
          <Link to={`/canchas/${form.cancha}`} className="btn-secundario">Ver la cancha</Link>
          <Link to="/" className="btn-primario">Ir al inicio</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{editando ? 'Modificar reserva' : 'Reservar una cancha'}</h1>
        <p className="text-sm text-slate-500">Todos los campos son obligatorios. Validamos la disponibilidad antes de confirmar.</p>
      </div>

      <AlertaError error={errorApi} />
      <AlertaError error={canchas.error} onReintentar={canchas.recargar} />

      <form noValidate onSubmit={enviar} className="grid gap-6 lg:grid-cols-5">
        <div className="tarjeta space-y-4 p-5 sm:p-6 lg:col-span-3">
          <Campo etiqueta="Cancha" error={errores.cancha}>
            {(p) => (
              <select {...p} value={form.cancha} onChange={(e) => actualizar('cancha', e.target.value)} disabled={canchas.cargando}>
                <option value="">{canchas.cargando ? 'Cargando canchas…' : 'Selecciona una cancha'}</option>
                {(canchas.datos ?? []).map((c) => (
                  <option key={idDe(c)} value={idDe(c)}>
                    {infoDeporte(c.deporte).icono} {c.nombre} · {pesos(c.precioHora)}/h
                  </option>
                ))}
              </select>
            )}
          </Campo>

          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Nombre de quien reserva" error={errores.clienteNombre}>
              {(p) => <input {...p} type="text" autoComplete="name" maxLength={80} value={form.clienteNombre} onChange={(e) => actualizar('clienteNombre', e.target.value)} placeholder="Ej. Andrés Gómez" />}
            </Campo>
            <Campo etiqueta="Celular" error={errores.clienteTelefono} ayuda="10 dígitos, sin espacios.">
              {(p) => <input {...p} type="tel" inputMode="numeric" autoComplete="tel" maxLength={10} value={form.clienteTelefono} onChange={(e) => actualizar('clienteTelefono', e.target.value.replace(/\D/g, ''))} placeholder="3001234567" />}
            </Campo>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Campo etiqueta="Fecha" error={errores.fecha}>
              {(p) => <input {...p} type="date" min={hoyISO()} value={form.fecha} onChange={(e) => actualizar('fecha', e.target.value)} />}
            </Campo>
            <Campo etiqueta="Hora de inicio" error={errores.horaInicio}>
              {(p) => (
                <select {...p} value={form.horaInicio} onChange={(e) => actualizar('horaInicio', e.target.value)} disabled={!cancha}>
                  <option value="">--:--</option>
                  {opcionesHora.slice(0, -1).map((h) => <option key={h} value={h}>{h}</option>)}
                </select>
              )}
            </Campo>
            <Campo etiqueta="Hora de fin" error={errores.horaFin}>
              {(p) => (
                <select {...p} value={form.horaFin} onChange={(e) => actualizar('horaFin', e.target.value)} disabled={!cancha}>
                  <option value="">--:--</option>
                  {opcionesHora.slice(1).map((h) => <option key={h} value={h}>{h}</option>)}
                </select>
              )}
            </Campo>
          </div>

          {cruce && !errores.horaInicio && (
            <Alerta tipo="aviso">El horario elegido se cruza con una reserva de {cruce.horaInicio} a {cruce.horaFin}.</Alerta>
          )}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Link to={editando ? `/canchas/${form.cancha}` : '/canchas'} className="btn-secundario">Cancelar</Link>
            <button type="submit" className="btn-primario" disabled={enviando}>
              {enviando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Confirmar reserva'}
            </button>
          </div>
        </div>

        <aside className="space-y-4 lg:col-span-2">
          <div className="tarjeta p-5">
            <h2 className="font-semibold text-slate-900">Horarios del día</h2>
            <p className="mb-3 text-xs text-slate-500">Toca un bloque libre para elegirlo; toca el siguiente para extender la reserva.</p>
            {!cancha ? (
              <p className="text-sm text-slate-500">Selecciona una cancha para ver su disponibilidad.</p>
            ) : disponibilidad.cargando ? (
              <Cargando texto="Consultando…" />
            ) : disponibilidad.error ? (
              <AlertaError error={disponibilidad.error} onReintentar={disponibilidad.recargar} />
            ) : (
              <SelectorHorario cancha={cancha} ocupados={ocupados} seleccion={form.horaInicio && form.horaFin ? form : null} onSeleccionar={elegirBloque} />
            )}
          </div>
          <div className="tarjeta p-5 text-sm">
            <h2 className="font-semibold text-slate-900">Resumen</h2>
            <dl className="mt-2 space-y-1">
              <div className="flex justify-between"><dt className="text-slate-500">Precio por hora</dt><dd>{cancha ? pesos(cancha.precioHora) : '—'}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Horas</dt><dd>{horas || '—'}</dd></div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold"><dt>Total</dt><dd>{pesos(total)}</dd></div>
            </dl>
          </div>
        </aside>
      </form>
    </div>
  );
}
