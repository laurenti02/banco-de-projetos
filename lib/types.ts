export type Status = 'nao_iniciado' | 'em_andamento' | 'pausado' | 'concluido';
export type Prioridade = 'alta' | 'media' | 'baixa';

export interface Project {
  id: string;
  user_id: string;
  nome: string;
  descricao: string | null;
  status: Status;
  prioridade: Prioridade;
  prazo: string | null;
  created_at: string;
}
