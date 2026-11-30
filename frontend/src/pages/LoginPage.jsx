import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import {
  ShoppingBag,
  ShieldCheck,
  Lock,
  User,
  KeyRound,
  AlertCircle,
  ArrowRight,
  Globe,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchPublicEndpoint, getStoredTokens } from '../services/auth';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('dante');
  const [password, setPassword] = useState('Shopy2026!');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [publicResponse, setPublicResponse] = useState(null);
  const [testingPublic, setTestingPublic] = useState(false);

  // Si ya tiene sesión activa en localStorage, redirige al panel privado
  if (isAuthenticated && getStoredTokens().access) {
    return <Navigate to="/panel" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Por favor ingresa tu usuario y contraseña.');
      return;
    }

    setLoading(true);
    try {
      await login(username.trim(), password);
      navigate('/panel', { replace: true });
    } catch (err) {
      setError(err.message || 'No se pudo autenticar con el servidor JWT.');
    } finally {
      setLoading(false);
    }
  };

  const handleTestPublic = async () => {
    setTestingPublic(true);
    setPublicResponse(null);
    try {
      const result = await fetchPublicEndpoint();
      setPublicResponse(result);
    } catch (err) {
      setPublicResponse({
        status: 500,
        ok: false,
        data: { error: 'Servidor Django no disponible en http://127.0.0.1:8000' },
      });
    } finally {
      setTestingPublic(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between relative overflow-hidden">
      {/* Efectos de iluminación estilo SHOPY-DG */}
      <div className="pointer-events-none absolute -top-32 -left-32 w-96 h-96 rounded-full bg-indigo-600/20 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -right-32 w-96 h-96 rounded-full bg-emerald-500/15 blur-3xl" />

      {/* Header SHOPY-DG */}
      <header className="border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight text-white">
                  SHOPY-DG
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Lab 15 • JWT Security
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Comercio Electrónico Protegido con JSON Web Tokens
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleTestPublic}
            disabled={testingPublic}
            className="inline-flex items-center gap-2 text-xs font-medium px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            {testingPublic ? 'Consultando...' : 'Probar GET /api/publico'}
          </button>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="flex-1 flex items-center justify-center px-6 py-10 z-10">
        <div className="w-full max-w-4xl grid md:grid-cols-5 gap-8 items-center">
          {/* Columna izquierda informativa */}
          <div className="md:col-span-2 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
              <ShieldCheck className="w-4 h-4" />
              SimpleJWT + Django REST Framework
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white leading-tight">
              Pasarela de Acceso Seguro{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-emerald-400">
                SHOPY-DG
              </span>
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Autentícate contra <code className="text-indigo-300">/api/token/</code> para
              obtener tu par de tokens (<code className="text-emerald-300">access</code> y{' '}
              <code className="text-amber-300">refresh</code>) y desbloquear los recursos
              privados de la tienda.
            </p>

            <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2 text-xs">
              <div className="font-semibold text-slate-300 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-indigo-400" />
                Credenciales de prueba precargadas:
              </div>
              <div className="flex items-center justify-between text-slate-400 pt-1">
                <span>Usuario:</span>
                <code className="px-2 py-0.5 rounded bg-slate-800 text-indigo-300 font-mono">
                  dante
                </code>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Contraseña:</span>
                <code className="px-2 py-0.5 rounded bg-slate-800 text-emerald-300 font-mono">
                  Shopy2026!
                </code>
              </div>
            </div>

            {publicResponse && (
              <div className="p-3.5 rounded-xl bg-slate-900/90 border border-emerald-500/30 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Respuesta de /api/publico
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                    HTTP {publicResponse.status}
                  </span>
                </div>
                <pre className="text-slate-300 font-mono overflow-x-auto bg-slate-950/80 p-2 rounded-lg">
                  {JSON.stringify(publicResponse.data, null, 2)}
                </pre>
              </div>
            )}
          </div>

          {/* Tarjeta de formulario Login */}
          <div className="md:col-span-3 bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl p-8 shadow-2xl shadow-black/50">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-white">Iniciar Sesión</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  POST http://127.0.0.1:8000/api/token/
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center">
                <Lock className="w-5 h-5 text-indigo-400" />
              </div>
            </div>

            {error && (
              <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-2.5 text-rose-300 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                <div>
                  <span className="font-semibold block">Error de autenticación</span>
                  <span>{error}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="username"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Nombre de usuario
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Ej. dante"
                    autoComplete="username"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Contraseña
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <span>Generando token JWT...</span>
                ) : (
                  <>
                    <span>Autenticar con JWT y entrar al Panel</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-4 text-center text-xs text-slate-500 z-10">
        SHOPY-DG E-Commerce • Laboratorio 15: Seguridad con JSON Web Tokens (Django + React)
      </footer>
    </div>
  );
}
