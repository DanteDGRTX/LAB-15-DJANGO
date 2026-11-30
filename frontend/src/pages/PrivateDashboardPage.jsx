import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  ShieldCheck,
  LogOut,
  RefreshCw,
  Copy,
  Check,
  Globe,
  Lock,
  UserCheck,
  KeyRound,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  fetchPrivateEndpoint,
  fetchPublicEndpoint,
  getStoredTokens,
} from '../services/auth';

export default function PrivateDashboardPage() {
  const { accessToken, refreshToken, username, logout, refreshAccessToken, syncFromStorage } =
    useAuth();
  const navigate = useNavigate();

  const [privateData, setPrivateData] = useState(null);
  const [privateStatus, setPrivateStatus] = useState(null);
  const [loadingPrivate, setLoadingPrivate] = useState(true);
  const [errorPrivate, setErrorPrivate] = useState('');

  const [publicResult, setPublicResult] = useState(null);
  const [loadingPublic, setLoadingPublic] = useState(false);

  const [refreshing, setRefreshing] = useState(false);
  const [refreshSuccessMsg, setRefreshSuccessMsg] = useState('');
  const [copiedAccess, setCopiedAccess] = useState(false);

  const consultarEndpointPrivado = useCallback(async () => {
    setLoadingPrivate(true);
    setErrorPrivate('');
    try {
      const result = await fetchPrivateEndpoint();
      setPrivateData(result.data);
      setPrivateStatus(result.status);
      syncFromStorage();
    } catch (err) {
      setErrorPrivate(err.message || 'No se pudo acceder a /api/privado');
      if (err.status === 401) {
        logout();
        navigate('/login', { replace: true });
      }
    } finally {
      setLoadingPrivate(false);
    }
  }, [logout, navigate, syncFromStorage]);

  useEffect(() => {
    consultarEndpointPrivado();
  }, [consultarEndpointPrivado]);

  const handleProbarPublico = async () => {
    setLoadingPublic(true);
    try {
      const res = await fetchPublicEndpoint();
      setPublicResult(res);
    } catch (err) {
      setPublicResult({
        status: 500,
        data: { error: 'No se pudo conectar con /api/publico' },
      });
    } finally {
      setLoadingPublic(false);
    }
  };

  const handleRefreshToken = async () => {
    setRefreshing(true);
    setRefreshSuccessMsg('');
    try {
      await refreshAccessToken();
      setRefreshSuccessMsg('¡Nuevo access token generado con POST /api/token/refresh/!');
      await consultarEndpointPrivado();
    } catch (err) {
      logout();
      navigate('/login', { replace: true });
    } finally {
      setRefreshing(false);
    }
  };

  const handleCopyAccess = async () => {
    const currentAccess = accessToken || getStoredTokens().access;
    if (!currentAccess) return;
    await navigator.clipboard.writeText(currentAccess);
    setCopiedAccess(true);
    setTimeout(() => setCopiedAccess(false), 2000);
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const activeAccess = accessToken || getStoredTokens().access || '';
  const activeRefresh = refreshToken || getStoredTokens().refresh || '';
  const previewAccess =
    activeAccess.length > 48
      ? `${activeAccess.slice(0, 26)}...${activeAccess.slice(-18)}`
      : activeAccess;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between">
      {/* Barra superior SHOPY-DG */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg text-white">SHOPY-DG</span>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Sesión JWT Activa
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Panel Administrativo de Seguridad E-Commerce • Laboratorio 15
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/90 border border-slate-700 text-xs">
              <UserCheck className="w-4 h-4 text-emerald-400" />
              <span className="text-slate-400">Usuario:</span>
              <span className="font-semibold text-white">
                {privateData?.usuario || username || 'dante'}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-semibold transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="max-w-6xl w-full mx-auto px-6 py-8 flex-1 space-y-6">
        {/* Banner principal del recurso privado */}
        <div className="rounded-2xl bg-gradient-to-r from-indigo-950/80 via-slate-900 to-emerald-950/60 border border-indigo-500/30 p-6 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
                Ruta Protegida (/panel) • Verificada con Bearer Token
              </div>
              <h1 className="text-2xl font-bold text-white">
                Estado de Autenticación en Tiempo Real
              </h1>
              <p className="text-xs text-slate-300">
                Esta vista consume automáticamente{' '}
                <code className="text-indigo-300">GET http://127.0.0.1:8000/api/privado</code>{' '}
                enviando la cabecera{' '}
                <code className="text-emerald-300">Authorization: Bearer &lt;token&gt;</code>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={consultarEndpointPrivado}
                disabled={loadingPrivate}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                {loadingPrivate ? 'Verificando...' : 'Revalidar /api/privado'}
              </button>

              <button
                type="button"
                onClick={handleProbarPublico}
                disabled={loadingPublic}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-emerald-400" />
                {loadingPublic ? 'Consultando...' : 'Probar /api/publico'}
              </button>

              <button
                type="button"
                onClick={handleRefreshToken}
                disabled={refreshing}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-semibold transition cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                {refreshing ? 'Refrescando...' : 'Refrescar Token'}
              </button>
            </div>
          </div>
        </div>

        {refreshSuccessMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{refreshSuccessMsg}</span>
          </div>
        )}

        {errorPrivate && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorPrivate}</span>
          </div>
        )}

        {/* Grid de tarjetas */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Tarjeta 1: Respuesta real de GET /api/privado */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                  <Lock className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white">
                    Respuesta del Endpoint Privado
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    GET http://127.0.0.1:8000/api/privado
                  </p>
                </div>
              </div>
              {privateStatus && (
                <span className="px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  HTTP {privateStatus} OK
                </span>
              )}
            </div>

            {loadingPrivate ? (
              <div className="py-8 text-center text-xs text-slate-400">
                Consultando endpoint protegido con JWT...
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-[11px] text-slate-400 block">Mensaje Backend</span>
                    <span className="text-sm font-bold text-emerald-400 mt-0.5 block">
                      {privateData?.mensaje || 'acceso privado'}
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-[11px] text-slate-400 block">
                      Usuario Autenticado
                    </span>
                    <span className="text-sm font-bold text-indigo-300 mt-0.5 block">
                      {privateData?.usuario || username}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] text-slate-400 block mb-1">
                    Payload JSON recibido de Django:
                  </span>
                  <pre className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-emerald-300 overflow-x-auto">
                    {JSON.stringify(privateData, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </div>

          {/* Tarjeta 2: Inspector del Token JWT en localStorage */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center">
                  <KeyRound className="w-4 h-4 text-indigo-400" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white">
                    Token JWT Almacenado (localStorage)
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Cabecera Authorization: Bearer &lt;access_token&gt;
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyAccess}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition cursor-pointer"
              >
                {copiedAccess ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300">Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Copiar Access Token</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                  <span>Access Token (vista recortada)</span>
                  <span className="text-indigo-400 font-mono">Vigencia: 30 min</span>
                </div>
                <code className="text-xs font-mono text-indigo-300 break-all block">
                  {previewAccess || 'Sin token'}
                </code>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                  <span>Refresh Token activo</span>
                  <span className="text-amber-400 font-mono">Vigencia: 1 día</span>
                </div>
                <code className="text-xs font-mono text-amber-300/90 break-all block">
                  {activeRefresh
                    ? `${activeRefresh.slice(0, 26)}...${activeRefresh.slice(-18)}`
                    : 'Sin refresh token'}
                </code>
              </div>
            </div>

            {publicResult && (
              <div className="p-3.5 rounded-xl bg-slate-950 border border-emerald-500/30 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300 font-medium">
                    Resultado de GET /api/publico:
                  </span>
                  <span className="text-emerald-400 font-mono">
                    HTTP {publicResult.status}
                  </span>
                </div>
                <pre className="font-mono text-slate-300">
                  {JSON.stringify(publicResult.data, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-900 py-4 text-center text-xs text-slate-500">
        SHOPY-DG E-Commerce • Laboratorio 15: Seguridad con JSON Web Tokens
      </footer>
    </div>
  );
}
