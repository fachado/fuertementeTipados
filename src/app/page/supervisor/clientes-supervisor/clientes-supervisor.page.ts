import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonCardTitle, IonCardContent, IonIcon, IonCard, IonCardHeader } from '@ionic/angular/standalone';
import { AuthService } from 'src/app/services/auth/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-clientes-supervisor',
  templateUrl: './clientes-supervisor.page.html',
  styleUrls: ['./clientes-supervisor.page.scss'],
  standalone: true,
  imports: [IonCardHeader, IonCard, IonButton, IonCardContent, IonCardTitle, CommonModule, FormsModule]
})
export class ClientesSupervisorPage implements OnInit {

  clientesPendientes: any[] = [];

  constructor(private authService: AuthService, private router: Router) { }

  async ngOnInit() {
    this.clientesPendientes = await this.authService.getClientesPendientesDeAlta();
    console.log(this.clientesPendientes);
  }

  navTo(path: string) {
    this.router.navigate([path]);
  }

  async aceptarCliente(cliente: any) {
    // Llamar spinner
    this.authService.aceptarCliente(cliente['id']);
    await this.recargarClientesPendientes()
  }

  async rechazarCliente(cliente: any) {
    // Llamar spinner
    this.authService.rechazarCliente(cliente['id']);
    await this.recargarClientesPendientes()
  }

  private async recargarClientesPendientes() {
    this.clientesPendientes = await this.authService.getClientesPendientesDeAlta();
  }

}
