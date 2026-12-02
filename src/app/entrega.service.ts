import { Injectable, inject } from '@angular/core';
import { addDoc, collection, getFirestore, serverTimestamp } from 'firebase/firestore';
import { AuthService } from './auth.service';
import { Entrega } from './models';

@Injectable({ providedIn: 'root' })
export class EntregaService {
  private auth = inject(AuthService);
  private db = getFirestore(this.auth.app);

  async gravar(entrega: Entrega) {
    const user = this.auth.usuario;
    if (!user) throw new Error('Faça login para registrar.');
    const envio = addDoc(collection(this.db, 'entregas'), {
      ...entrega,
      uid: user.uid,
      email: user.email,
      data: serverTimestamp(),
    });
    const limite = new Promise<never>((_, rejeitar) =>
      setTimeout(() => rejeitar(new Error('Tempo esgotado: confira o Firestore.')), 8000),
    );
    return Promise.race([envio, limite]);
  }
}
