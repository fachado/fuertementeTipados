import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonButton, IonIcon, IonContent } from '@ionic/angular/standalone';
import { AuthService } from 'src/app/services/auth/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home-cliente',
  templateUrl: './home-cliente.page.html',
  styleUrls: ['./home-cliente.page.scss'],
  standalone: true,
  imports: [IonIcon, IonButton, CommonModule, FormsModule]
})
export class HomeClientePage implements OnInit {

  showEncuesta!: boolean;
  estaEnListaDeEspera!: boolean;
  showMenu!: boolean;
  isLoading = false;

  constructor(private authService: AuthService, private router: Router) { }

  async ngOnInit() {
    this.authService.getSession().then(async (user) => {
      this.showEncuesta = await this.authService.estaEnListaDeEspera(user!.user.id);
      this.showMenu = await this.authService.estaSentadoEnMesa(user!.user.id);
      this.estaEnListaDeEspera = await this.authService.estaEnListaDeEspera(user!.user.id);

      console.log(this.showEncuesta);
      console.log(this.showMenu);
      console.log(this.estaEnListaDeEspera);
      console.log(await this.authService.getMesaAsginada())
    });

  }

  //Metodo a ejecutar para sentar al usuario en la mesa
  SentarCliente() {
    localStorage.getItem('qrScannedData');
  }

  CerrarCesion() {
    this.authService.logout();
    this.navTo('/login')
  }

  navTo(path: string) {
    this.router.navigate([path]);
  }
}