import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonIcon } from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth/auth.service';
import { Pedido } from 'src/app/models';

@Component({
  selector: 'app-estado-pedido-cliente',
  templateUrl: './estado-pedido-cliente.page.html',
  styleUrls: ['./estado-pedido-cliente.page.scss'],
  standalone: true,
  imports: [IonIcon, IonButton, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule]
})

export class EstadoPedidoClientePage implements OnInit {

  showCompletarEncuesta!: boolean;
  showEncuesta!: boolean;
  estaEnListaDeEspera!: boolean;
  showMenu!: boolean;
  isLoading = false;
  estadoPedido = "";
  pedido!: Pedido;
  puedeLlenarEncuesta!: boolean;

  constructor(private router: Router, private authService: AuthService) { }

  async ngOnInit() {
    this.isLoading = true;

    setTimeout(async () => {

      this.puedeLlenarEncuesta = await this.authService.puedeEnviarEncuesta(); 

      console.log(this.puedeLlenarEncuesta)

      // Esperar correctamente el pedido
      const pedido = await this.authService.getPedidoAsignadoAlCliente();
      if (pedido) {
        this.pedido = pedido;
        this.formatEstadoPedido();
      }

      this.isLoading = false;
    }, 1000);
  }

  navTo(path: string) {
    this.router.navigate([path]);
  }

  formatEstadoPedido() {
    switch (this.pedido?.estado) {
      case 0:
        this.estadoPedido = "ESPERANDO CONFIRMACIÓN DEL MOZO";
        break;
      case 1:
        this.estadoPedido = "¡TU PEDIDO ESTA SIENDO PREPARADO!";
        break;
      case 2:
        this.estadoPedido = "¡TU PEDIDO LISTO PARA SERVIRSE!";
        break;
      case 3:
        this.estadoPedido = "¡PEDIDO ENTREGADO! BUEN PROVECHO";
        break;
    }
  }
}
