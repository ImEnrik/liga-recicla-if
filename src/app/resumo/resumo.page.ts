import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent,
  IonItem, IonLabel, IonNote, ToastController,
} from '@ionic/angular/standalone';
import { ReciclagemService } from '../reciclagem.service';

@Component({
  selector: 'app-resumo',
  templateUrl: './resumo.page.html',
  styleUrls: ['./resumo.page.scss'],
  standalone: true,
  imports: [
    IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent,
    IonItem, IonLabel, IonNote,
  ],
})
export class ResumoPage {
  readonly svc = inject(ReciclagemService);
  private router = inject(Router);
  private toast = inject(ToastController);

  voltar() {
    this.router.navigateByUrl('/home');
  }

  async registrar() {
    try {
      if (await this.svc.registrarEntrega()) {
        await this.avisar('Entrega registrada! ♻️');
        this.router.navigateByUrl('/home', { replaceUrl: true });
      }
    } catch (e) {
      console.error(e);
      await this.avisar('Não foi possível registrar. Verifique o login e as regras do Firestore.');
    }
  }

  private async avisar(message: string) {
    const t = await this.toast.create({ message, duration: 2500, position: 'top' });
    await t.present();
  }
}
