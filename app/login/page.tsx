'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

function traduzErro(msg: string): string {
  if (msg.includes('Invalid login credentials')) return 'E-mail ou senha incorretos.';
  if (msg.includes('User already registered')) return 'Este e-mail já tem uma conta. Tente entrar.';
  if (msg.includes('Password should be at least')) return 'A senha precisa ter pelo menos 6 caracteres.';
  if (msg.includes('Unable to validate email address')) return 'Digite um e-mail válido.';
  return msg;
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
        if (error) throw error;
        router.replace('/dashboard');
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password: senha });
        if (error) throw error;
        if (data.session) {
          router.replace('/dashboard');
        } else {
          setInfo('Conta criada! Verifique seu e-mail para confirmar antes de entrar.');
        }
      }
    } catch (err) {
      setError(traduzErro(err instanceof Error ? err.message : 'Algo deu errado.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="gate">
      <div className="gate-box">
        <p className="prompt mono">sys/auth ~ {mode === 'login' ? 'login' : 'cadastro'}</p>
        <h1>Banco de Projetos</h1>
        <p className="gate-sub">
          {mode === 'login'
            ? 'Entre com seu e-mail e senha para continuar.'
            : 'Crie sua conta para começar a organizar seus projetos.'}
        </p>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="senha">Senha</label>
            <input
              id="senha"
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              minLength={6}
              required
            />
          </div>
          {error && <p className="gate-error">{error}</p>}
          {info && <p className="gate-error" style={{ color: 'var(--teal)' }}>{info}</p>}
          <div className="gate-actions">
            <button className="primary" type="submit" disabled={loading}>
              {loading ? 'Aguarde...' : mode === 'login' ? 'Entrar' : 'Criar conta'}
            </button>
          </div>
        </form>
        <p className="gate-switch">
          {mode === 'login' ? (
            <>
              Ainda não tem conta?{' '}
              <a onClick={() => { setMode('signup'); setError(''); setInfo(''); }}>Criar conta</a>
            </>
          ) : (
            <>
              Já tem conta?{' '}
              <a onClick={() => { setMode('login'); setError(''); setInfo(''); }}>Entrar</a>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
