import { Injectable, computed, inject, signal } from '@angular/core';
import { ItemReciclavel, ResumoSemanal } from './models';
import { EntregaService } from './entrega.service';

export type Faixa = 'todos' | 'ate8' | 'mais8';

@Injectable({ providedIn: 'root' })
export class ReciclagemService {
  private entregas = inject(EntregaService);

  private readonly _itens = signal<ItemReciclavel[]>([
    { id: '1', nome: 'Garrafas PET', pontos: 10 },
    { id: '2', nome: 'Papel/papelão', pontos: 5 },
    { id: '3', nome: 'Latinhas', pontos: 8 },
    { id: '4', nome: 'Eletrônicos', pontos: 20 },
    { id: '5', nome: 'Orgânico', pontos: 3 },
  ]);
  private readonly _resumo = signal<ResumoSemanal>({ pontosSemana: 18, metaSemanal: 30 });
  private readonly _busca = signal('');
  private readonly _faixa = signal<Faixa>('todos');
  private readonly _selecionado = signal<ItemReciclavel | null>(null);
  private readonly _salvando = signal(false);

  readonly busca = this._busca.asReadonly();
  readonly faixa = this._faixa.asReadonly();
  readonly selecionado = this._selecionado.asReadonly();
  readonly resumo = this._resumo.asReadonly();
  readonly salvando = this._salvando.asReadonly();

  readonly itensFiltrados = computed(() => {
    const termo = this.normalizar(this._busca());
    const faixa = this._faixa();
    return this._itens().filter((i) => {
      const nomeOk = this.normalizar(i.nome).includes(termo);
      const faixaOk = faixa === 'todos' || (faixa === 'ate8' ? i.pontos <= 8 : i.pontos > 8);
      return nomeOk && faixaOk;
    });
  });

  readonly pontosSelecionado = computed(() => this._selecionado()?.pontos ?? 0);
  readonly metaAtingida = computed(() => this._resumo().pontosSemana >= this._resumo().metaSemanal);
  readonly mensagemMeta = computed(() =>
    this.metaAtingida() ? 'Meta atingida!' : 'Meta ainda não atingida',
  );
  readonly totalAposEntrega = computed(() => this._resumo().pontosSemana + this.pontosSelecionado());
  readonly previsao = computed(() => {
    const falta = this._resumo().metaSemanal - this.totalAposEntrega();
    return falta <= 0 ? 'Com esta entrega você bate a meta! 🎉' : `Faltam ${falta} pts para a meta`;
  });
  /** Botão "Registrar entrega" fica bloqueado sem item ou durante o envio. */
  readonly podeRegistrar = computed(() => this._selecionado() !== null && !this._salvando());

  filtrar(termo: string) { this._busca.set(termo ?? ''); }
  definirFaixa(f: Faixa) { this._faixa.set(f); }
  limparFiltros() { this._busca.set(''); this._faixa.set('todos'); }
  selecionar(item: ItemReciclavel) { this._selecionado.set(item); }
  estaSelecionado(item: ItemReciclavel) { return this._selecionado()?.id === item.id; }

  /** Grava no Firestore e, só se der certo, soma os pontos. */
  async registrarEntrega(): Promise<boolean> {
    const item = this._selecionado();
    if (!item || this._salvando()) return false;
    this._salvando.set(true);
    try {
      const total = this.totalAposEntrega();
      const meta = this._resumo().metaSemanal;
      await this.entregas.gravar({
        itemId: item.id,
        itemNome: item.nome,
        pontos: item.pontos,
        totalSemana: total,
        metaSemanal: meta,
        status: total >= meta ? 'meta_atingida' : 'registrada',
      });
      this._resumo.update((r) => ({ ...r, pontosSemana: total }));
      this._selecionado.set(null);
      this.limparFiltros();
      return true;
    } finally {
      this._salvando.set(false);
    }
  }

  private normalizar(texto: string) {
    return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }
}
