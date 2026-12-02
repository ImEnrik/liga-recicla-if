export interface Entrega {
  itemId: string;
  itemNome: string;
  pontos: number;
  totalSemana: number;
  metaSemanal: number;
  status: 'registrada' | 'meta_atingida';
}
