import { useState, type FormEvent } from 'react'
import { Alert, Button, TextField } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { api, session } from '../api'

type LoginResult = { accessToken: string; fullName: string; role: string }

export function LoginPage() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    try {
      const result = await api<LoginResult>('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: data.get('email'), password: data.get('password') }) })
      session.save(result.accessToken, result.fullName, result.role)
      navigate('/dashboard')
    } catch (e) {
      setError((e as Error).message)
    }
  }
  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <section className="w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/70 bg-white/80 shadow-2xl shadow-slate-200 backdrop-blur">
        <div className="grid md:grid-cols-[1.1fr_0.9fr]">
          <div className="hidden bg-slate-950 p-10 text-white md:block">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-blue-300">Gestion Sénégal</p>
            <h1 className="mt-6 text-4xl font-black leading-tight">Pilotez vos loyers, baux et quittances depuis un cockpit clair.</h1>
            <p className="mt-5 max-w-md text-slate-300">Un espace professionnel pour suivre votre patrimoine, vos locataires, vos contrats et vos encaissements.</p>
            <div className="mt-10 grid grid-cols-3 gap-3 text-sm">
              {['Loyers', 'Contrats', 'Relances'].map(item => <div key={item} className="rounded-2xl bg-white/10 p-4 font-semibold">{item}</div>)}
            </div>
          </div>
          <div className="p-8 md:p-10">
            <p className="text-sm font-semibold text-blue-700">Espace gestion immobilière</p>
            <h2 className="mt-2 text-3xl font-black text-slate-950">Connexion</h2>
            <p className="mt-2 text-slate-500">Accédez à l’espace gestionnaire de votre organisation.</p>
            {error && <Alert severity="error" className="mt-6">{error}</Alert>}
            <form onSubmit={submit} className="mt-8 space-y-5">
              <TextField name="email" label="Email" autoComplete="username" required fullWidth />
              <TextField name="password" label="Mot de passe" type="password" autoComplete="current-password" required fullWidth />
              <Button type="submit" variant="contained" size="large" fullWidth>Se connecter</Button>
            </form>
            <Button className="mt-4" variant="outlined" fullWidth onClick={() => navigate('/public')}>Voir le portail public</Button>
          </div>
        </div>
      </section>
    </main>
  )
}
