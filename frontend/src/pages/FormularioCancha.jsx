import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertaError } from '../components/Alerta';
import Campo from '../components/Campo';
import Cargando from '../components/Cargando';
import { canchasApi } from '../services/api';
import { DEPORTES, idDe } from '../utils/formato';
import { useApi } from '../utils/useApi';
import { validarCancha } from '../utils/validaciones';

const VACIA = { nombre: '', deporte: '', ubicacion: '', precioHora: '', horaApertura: '06:00', horaCierre: '22:00', activa: true };

/** Formulario de administración para crear (/admin/canchas/nueva) o editar una cancha. */
export default function FormularioCancha() {
  const { id } = useParams();
  const editando = Boolean(id);
  const navegar = useNavigate();
  const [form, setForm] = useState(VACIA);
  const [errores, setErrores] = useState({});
  const [tocado, setTocado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errorApi, setErrorApi] = useState(null);

  const original = useApi(() => (editando ? canchasApi.obtener(id) : Promise.resolve(null)), [id]);

  useEffect(() => {
    const c = original.datos;
    if (c) setForm({ ...VACIA, ...c, precioHora: String(c.precioHora ?? ''), activa: c.activa !== false });
  }, [original.datos]);

  const actualizar = (campo, valor) => {
    const siguiente = { ...form, [campo]: valor };
    setForm(siguiente);
    if (tocado) setErrores(validarCancha(siguiente));
  };

  const enviar = async (e) => {
    e.preventDefault();
    setTocado(true);
    setErrorApi(null);
    const encontrados = validarCancha(form);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    const cuerpo = {
      nombre: form.nombre.trim(),
      deporte: form.deporte,
      ubicacion: form.ubicacion.trim(),
      precioHora: Number(form.precioHora),
      horaApertura: form.horaApertura,
      horaCierre: form.horaCierre,
      activa: form.activa,
    };
    setEnviando(true);
    try {
      const guardada = editando ? await canchasApi.actualizar(id, cuerpo) : await canchasApi.crear(cuerpo);
      navegar(`/canchas/${idDe(guardada) ?? id}`);
    } catch (error) {
      setErrorApi(error); // 400 validación, 401/403 sin permisos, 409 nombre repetido
    } finally {
      setEnviando(false);
    }
  };

  if (editando && original.cargando) return <Cargando texto="Cargando cancha…" />;
  if (editando && original.error) return <AlertaError error={original.error} onReintentar={original.recargar} />;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{editando ? 'Editar cancha' : 'Registrar cancha'}</h1>
        <p className="text-sm text-slate-500">Solo el administrador puede crear y modificar canchas.</p>
      </div>

      <AlertaError error={errorApi} />

      <form noValidate onSubmit={enviar} className="tarjeta space-y-4 p-5 sm:p-6">
        <Campo etiqueta="Nombre de la cancha" error={errores.nombre}>
          {(p) => <input {...p} type="text" maxLength={80} value={form.nombre} onChange={(e) => actualizar('nombre', e.target.value)} placeholder="Ej. Cancha Sintética La 80" />}
        </Campo>

        <div className="grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Deporte" error={errores.deporte}>
            {(p) => (
              <select {...p} value={form.deporte} onChange={(e) => actualizar('deporte', e.target.value)}>
                <option value="">Selecciona…</option>
                {DEPORTES.map((d) => <option key={d.valor} value={d.valor}>{d.etiqueta}</option>)}
              </select>
            )}
          </Campo>
          <Campo etiqueta="Precio por hora (COP)" error={errores.precioHora}>
            {(p) => <input {...p} type="number" inputMode="numeric" min="1" step="1000" value={form.precioHora} onChange={(e) => actualizar('precioHora', e.target.value)} placeholder="90000" />}
          </Campo>
        </div>

        <Campo etiqueta="Ubicación" error={errores.ubicacion}>
          {(p) => <input {...p} type="text" maxLength={150} value={form.ubicacion} onChange={(e) => actualizar('ubicacion', e.target.value)} placeholder="Cra. 80 # 45-12, Bogotá" />}
        </Campo>

        <div className="grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Hora de apertura" error={errores.horaApertura}>
            {(p) => <input {...p} type="time" step="3600" value={form.horaApertura} onChange={(e) => actualizar('horaApertura', e.target.value)} />}
          </Campo>
          <Campo etiqueta="Hora de cierre" error={errores.horaCierre}>
            {(p) => <input {...p} type="time" step="3600" value={form.horaCierre} onChange={(e) => actualizar('horaCierre', e.target.value)} />}
          </Campo>
        </div>

        <label className="flex items-center gap-3 text-sm text-slate-700">
          <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600" checked={form.activa} onChange={(e) => actualizar('activa', e.target.checked)} />
          Cancha activa (visible para reservas)
        </label>

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Link to={editando ? `/canchas/${id}` : '/canchas'} className="btn-secundario">Cancelar</Link>
          <button type="submit" className="btn-primario" disabled={enviando}>
            {enviando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Registrar cancha'}
          </button>
        </div>
      </form>
    </div>
  );
}
