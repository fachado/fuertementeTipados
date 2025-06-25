import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonButton, IonIcon, IonContent } from '@ionic/angular/standalone';
import { AuthService } from 'src/app/services/auth/auth.service';
import { Router } from '@angular/router';
import { Pedido } from 'src/app/models';

@Component({
  selector: 'app-home-cliente',
  templateUrl: './home-cliente.page.html',
  styleUrls: ['./home-cliente.page.scss'],
  standalone: true,
  imports: [IonIcon, IonButton, CommonModule, FormsModule]
})
export class HomeClientePage implements OnInit {

  showCompletarEncuesta!: boolean;
  showEncuesta!: boolean;
  estaEnListaDeEspera!: boolean;
  showMenu!: boolean;
  isLoading = false;
  pedido!: Pedido;
  estadoPedido = "";

  constructor(private authService: AuthService, private router: Router) { }

async ngOnInit() {
  this.isLoading = true;

  setTimeout(async () => {
    const user = await this.authService.getSession();

    this.showEncuesta = await this.authService.estaEnListaDeEspera();
    this.showMenu = await this.authService.estaSentadoEnMesa(user!.user.id);
    this.estaEnListaDeEspera = await this.authService.estaEnListaDeEspera();
    this.showCompletarEncuesta = await this.authService.clienteTienePedidoAceptado();

    // Esperar correctamente el pedido
    const pedido = await this.authService.getPedidoAsignadoAlCliente();
    if (pedido) {
      this.pedido = pedido;
      this.formatEstadoPedido();
    }

    this.isLoading = false;
  }, 1000);
}

formatEstadoPedido() {
  switch (this.pedido?.estado) {
    case 1:
      this.estadoPedido = "PEDIDO EN PROCESO";
      break;
    case 2:
      this.estadoPedido = "PEDIDO LISTO PARA SERVIRSE";
      break;
    case 3:
      this.estadoPedido = "¡PEDIDO ENTREGADO! BUEN PROVECHO";
      break;
    default:
      this.estadoPedido = "";
      break;
  }
}



  CerrarCesion() {
    this.authService.logout();
    this.navTo('/login')
  }

  navTo(path: string) {
    this.router.navigate([path]);
  }
}