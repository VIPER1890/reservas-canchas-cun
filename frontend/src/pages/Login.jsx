import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertaError } from '../components/Alerta';
import Campo from '../components/Campo';
import { useAuth } from '../context/AuthContext';
import { validarLogin } from '../utils/validaciones';

export default function Login() {
  const { usuario, iniciarSesion } = useAuth();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState(null);
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to={ubicacion.state?.desde ?? '/'} replace />;

  const enviar = async (e) => {
    e.preventDefault();
    setErrorApi(null);
    const encontrados = validarLogin(form);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;
    setEnviando(true);
    try {
      await iniciarSesion(form.email.trim(), form.password);
      navegar(ubicacion.state?.desde ?? '/', { replace: true });
    } catch (error) {
      setErrorApi(error); // 401 credenciales inválidas
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="mx-auto max-w-sm space-y-6 py-6">
      <div className="text-center">
        <img src="/favicon.svg" alt="" className="mx-auto h-12 w-12" />
        <h1 className="mt-3 text-2xl font-bold text-slate-900">Acceso de administrador</h1>
        <p className="text-sm text-slate-500">Gestiona canchas y reservas.</p>
      </div>
      <AlertaError error={errorApi} />
      <form noValidate onSubmit={enviar} className="tarjeta space-y-4 p-6">
        <Campo etiqueta="Correo electrónico" error={errores.email}>
          {(p) => <input {...p} type="email" autoComplete="username" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />}
        </Campo>
        <Campo etiqueta="Contraseña" error={errores.password}>
          {(p) => <input {...p} type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />}
        </Campo>
        <button type="submit" className="btn-primario w-full" disabled={enviando}>
          {enviando ? 'Ingresando…' : 'Iniciar sesión'}
        </button>
      </form>
    </div>
  );
}
