
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  LockKeyhole,
  Mail,
  ShieldCheck,
  ArrowLeft,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../../../lib/supabase'

function LoginPage() {
  const navigate = useNavigate()
  const { signIn } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [recoveryMode, setRecoveryMode] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!email.trim() || !password) {
      setError('Ingresa tu correo electrónico y contraseña.')
      return
    }

    setLoading(true)

    try {
      const result = await signIn(email.trim(), password)

      if (!result.success) {
        setError(result.error?.message || 'No fue posible iniciar sesión.')
        return
      }

      navigate('/admin', { replace: true })
    } catch (err) {
      console.error('Error al iniciar sesión:', err)
      setError('Ocurrió un error inesperado. Inténtalo nuevamente.')
    } finally {
      setLoading(false)
    }
  }

  async function handleRecovery(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!email.trim()) {
      setError('Ingresa tu correo electrónico.')
      return
    }

    setLoading(true)

    try {
      const redirectUrl = new URL(
        'update-password',
        `${window.location.origin}${import.meta.env.BASE_URL}`
      ).toString()

      const { error: recoveryError } =
        await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: redirectUrl,
        })

      if (recoveryError) {
        setError(recoveryError.message)
        return
      }

      setSuccess(
        'Si existe una cuenta asociada a este correo, recibirás un enlace para actualizar tu contraseña.'
      )
    } catch (err) {
      console.error('Error al solicitar recuperación:', err)
      setError('No fue posible enviar el correo. Inténtalo nuevamente.')
    } finally {
      setLoading(false)
    }
  }

  function changeMode() {
    setRecoveryMode(!recoveryMode)
    setError('')
    setSuccess('')
    setPassword('')
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <section className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-secondary shadow-lg">
            <ShieldCheck size={34} />
          </div>

          <h1 className="mt-5 text-3xl font-bold text-primary">
            Migrabot
          </h1>

          <p className="mt-2 text-sm text-text-muted">
            Panel de administración
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-8 shadow-sm">
          <div className="mb-7">
            <h2 className="text-xl font-semibold text-primary">
              {recoveryMode ? 'Recuperar contraseña' : 'Iniciar sesión'}
            </h2>

            <p className="mt-2 text-sm text-text-muted">
              {recoveryMode
                ? 'Te enviaremos un enlace para establecer una nueva contraseña.'
                : 'Ingresa tus credenciales para acceder al sistema.'}
            </p>
          </div>

          <form
            onSubmit={recoveryMode ? handleRecovery : handleSubmit}
            className="space-y-5"
          >
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-text"
              >
                Correo electrónico
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
                />

                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="nombre@institucion.cl"
                  required
                  className="w-full rounded-lg border border-border bg-white py-3 pl-10 pr-4 text-sm text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                />
              </div>
            </div>

            {!recoveryMode && (
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-text"
                >
                  Contraseña
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
                  />

                  <input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Ingresa tu contraseña"
                    required
                    className="w-full rounded-lg border border-border bg-white py-3 pl-10 pr-4 text-sm text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                  />
                </div>

                <div className="mt-3 text-right">
                  <button
                    type="button"
                    onClick={changeMode}
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
              >
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || Boolean(success)}
              className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-light disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? 'Procesando...'
                : recoveryMode
                  ? 'Enviar enlace de recuperación'
                  : 'Ingresar'}
            </button>
          </form>

          {recoveryMode && (
            <button
              type="button"
              onClick={changeMode}
              className="mt-5 flex w-full items-center justify-center gap-2 text-sm font-medium text-text-muted transition hover:text-primary"
            >
              <ArrowLeft size={16} />
              Volver al inicio de sesión
            </button>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-text-muted">
          Acceso exclusivo para personal autorizado.
        </p>
      </section>
    </main>
  )
}

export default LoginPage
