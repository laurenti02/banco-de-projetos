'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import type { Project, Status, Prioridade } from '@/lib/types';
import * as XLSX from 'xlsx';

const COLUMNS: { status: Status; title: string; colorVar: string }[] = [
  { status: 'nao_iniciado', title: 'Não iniciado', colorVar: '--text-faint' },
  { status: 'em_andamento', title: 'Em andamento', colorVar: '--cyan' },
  { status: 'pausado', title: 'Pausado', colorVar: '--amber' },
  { status: 'concluido', title: 'Concluído', colorVar: '--teal' },
];

const STATUS_LABEL: Record<Status, string> = {
  nao_iniciado: 'Não iniciado',
  em_andamento: 'Em andamento',
  pausado: 'Pausado',
  concluido: 'Concluído',
};

const PRIO_LABEL: Record<Prioridade, string> = { alta: 'Alta', media: 'Média', baixa: 'Baixa' };

function formatDate(iso: string) {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function isOverdue(prazo: string | null, status: Status) {
  if (!prazo || status === 'concluido') return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(prazo + 'T00:00:00') < today;
}

export default function DashboardPage() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState('');
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [form, setForm] = useState({
    nome: '',
    descricao: '',
    status: 'nao_iniciado' as Status,
    prioridade: 'media' as Prioridade,
    prazo: '',
  });

  const loadProjects = useCallback(async () => {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: true });
    if (!error && data) setProjects(data as Project[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        router.replace('/login');
        return;
      }
      setUserEmail(data.session.user.email ?? '');
      loadProjects();
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) router.replace('/login');
    });
    return () => sub.subscription.unsubscribe();
  }, [router, loadProjects]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace('/login');
  }

  function openNew() {
    setEditing(null);
    setForm({ nome: '', descricao: '', status: 'nao_iniciado', prioridade: 'media', prazo: '' });
    setModalOpen(true);
  }

  function openEdit(p: Project) {
    setEditing(p);
    setForm({
      nome: p.nome,
      descricao: p.descricao ?? '',
      status: p.status,
      prioridade: p.prioridade,
      prazo: p.prazo ?? '',
    });
    setModalOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!form.nome.trim()) return;

    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData.session?.user.id;
    if (!userId) return;

    if (editing) {
      await supabase
        .from('projects')
        .update({
          nome: form.nome.trim(),
          descricao: form.descricao.trim(),
          status: form.status,
          prioridade: form.prioridade,
          prazo: form.prazo || null,
        })
        .eq('id', editing.id);
    } else {
      await supabase.from('projects').insert({
        user_id: userId,
        nome: form.nome.trim(),
        descricao: form.descricao.trim(),
        status: form.status,
        prioridade: form.prioridade,
        prazo: form.prazo || null,
      });
    }
    setModalOpen(false);
    loadProjects();
  }

  async function handleDelete() {
    if (!editing) return;
    await supabase.from('projects').delete().eq('id', editing.id);
    setModalOpen(false);
    loadProjects();
  }

  function exportToExcel() {
    if (projects.length === 0) {
      alert('Ainda não há projetos para exportar.');
      return;
    }
    const rows = projects.map((p) => ({
      Nome: p.nome,
      Descrição: p.descricao || '',
      Status: STATUS_LABEL[p.status],
      Prioridade: PRIO_LABEL[p.prioridade],
      Prazo: p.prazo ? formatDate(p.prazo) : '',
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    ws['!cols'] = [{ wch: 28 }, { wch: 40 }, { wch: 16 }, { wch: 12 }, { wch: 12 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Projetos');
    XLSX.writeFile(wb, `banco-de-projetos-${new Date().toISOString().slice(0, 10)}.xlsx`);
  }

  const total = projects.length;
  const done = projects.filter((p) => p.status === 'concluido').length;
  const active = projects.filter((p) => p.status === 'em_andamento').length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);

  if (loading) return <div className="loading">&gt; carregando_projetos...</div>;

  return (
    <div className="wrap">
      <header>
        <div>
          <p className="prompt mono">{userEmail}@projetos:~$</p>
          <h1>Banco de Projetos</h1>
          <div className="stat-row">
            {total === 0 ? (
              <span className="stat-chip">
                status <b>--</b>
              </span>
            ) : (
              <>
                <span className="stat-chip">
                  total <b>{String(total).padStart(2, '0')}</b>
                </span>
                <span className="stat-chip">
                  ativos <b>{String(active).padStart(2, '0')}</b>
                </span>
                <span className="stat-chip">
                  concluído <b>{pct}%</b>
                </span>
              </>
            )}
          </div>
        </div>
        <div className="header-actions">
          <button className="secondary" onClick={exportToExcel}>
            Exportar Excel
          </button>
          <button className="secondary" onClick={handleLogout}>
            Sair
          </button>
          <button className="primary" onClick={openNew}>
            + Novo
          </button>
        </div>
      </header>

      <div className="progress-wrap">
        <div className="progress-shell">
          <div className="progress-fill" style={{ width: pct + '%' }} />
        </div>
        <span className="progress-label mono">{pct}%</span>
      </div>

      <div className="board">
        {COLUMNS.map((col) => {
          const items = projects
            .filter((p) => p.status === col.status)
            .sort((a, b) => (a.prazo || '9999').localeCompare(b.prazo || '9999'));
          return (
            <div className="col" key={col.status} style={{ ['--col-color' as string]: `var(${col.colorVar})` }}>
              <div className="col-head">
                <span className="col-dot" />
                <span className="col-title">{col.title}</span>
                <span className="col-count">{String(items.length).padStart(2, '0')}</span>
              </div>
              <div className="cards">
                {items.length === 0 ? (
                  <div className="empty">-- vazio --</div>
                ) : (
                  items.map((p) => {
                    const overdue = isOverdue(p.prazo, p.status);
                    return (
                      <div className="card" key={p.id} onClick={() => openEdit(p)}>
                        <p className="card-name">{p.nome}</p>
                        {p.descricao && <p className="card-desc">{p.descricao}</p>}
                        <div className="card-meta">
                          <span className={`deadline ${overdue ? 'overdue' : ''}`}>
                            {p.prazo ? (overdue ? 'ATRASADO · ' : '') + formatDate(p.prazo) : 'SEM PRAZO'}
                          </span>
                          <span className={`prio prio-${p.prioridade}`}>{PRIO_LABEL[p.prioridade]}</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <div
          className="overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="modal">
            <h2>{editing ? 'Editar projeto' : 'Novo projeto'}</h2>
            <form onSubmit={handleSave}>
              <div className="field">
                <label htmlFor="nome">Nome do projeto</label>
                <input
                  id="nome"
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  placeholder="Ex: Reforma do site"
                  required
                  autoFocus
                />
              </div>
              <div className="field">
                <label htmlFor="descricao">Descrição (opcional)</label>
                <textarea
                  id="descricao"
                  value={form.descricao}
                  onChange={(e) => setForm({ ...form, descricao: e.target.value })}
                  placeholder="Alguns detalhes sobre o projeto"
                />
              </div>
              <div className="row2">
                <div className="field">
                  <label htmlFor="status">Status</label>
                  <select
                    id="status"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as Status })}
                  >
                    <option value="nao_iniciado">Não iniciado</option>
                    <option value="em_andamento">Em andamento</option>
                    <option value="pausado">Pausado</option>
                    <option value="concluido">Concluído</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="prioridade">Prioridade</label>
                  <select
                    id="prioridade"
                    value={form.prioridade}
                    onChange={(e) => setForm({ ...form, prioridade: e.target.value as Prioridade })}
                  >
                    <option value="alta">Alta</option>
                    <option value="media">Média</option>
                    <option value="baixa">Baixa</option>
                  </select>
                </div>
              </div>
              <div className="field">
                <label htmlFor="prazo">Prazo (opcional)</label>
                <input
                  id="prazo"
                  type="date"
                  value={form.prazo}
                  onChange={(e) => setForm({ ...form, prazo: e.target.value })}
                />
              </div>
              <div className="modal-actions">
                {editing ? (
                  <button type="button" className="btn-ghost" onClick={handleDelete}>
                    Excluir projeto
                  </button>
                ) : (
                  <span />
                )}
                <div className="modal-right">
                  <button type="button" className="secondary" onClick={() => setModalOpen(false)}>
                    Cancelar
                  </button>
                  <button type="submit" className="primary">
                    Salvar
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
