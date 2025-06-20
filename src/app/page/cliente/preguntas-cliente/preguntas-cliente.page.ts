import { Component, OnInit } from '@angular/core';
import { PreguntaService } from 'src/app/services/preguntas/preguntas-service.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonButton, IonItem, IonContent, IonList, IonLabel, IonInput, IonIcon, IonFooter, IonHeader, IonTitle, IonToolbar } from "@ionic/angular/standalone";
import { AuthService } from 'src/app/services/auth/auth.service';
import { Router } from '@angular/router';
import { VolverComponent } from "../../../components/volver/volver.component";

@Component({
  selector: 'app-preguntas-cliente',
  standalone: true,
  templateUrl: './preguntas-cliente.page.html',
  styleUrls: ['./preguntas-cliente.page.scss'],
  imports: [IonToolbar, IonTitle, IonHeader, IonContent, IonItem, IonInput, IonButton, CommonModule, FormsModule, VolverComponent]
})
export class PreguntasClientePage implements OnInit {
  preguntas: any[] = [];
  nuevaPregunta: string = '';
  mesa = "";

  constructor(
    private preguntaService: PreguntaService,
    private auth: AuthService,
    private router: Router
  ) { }

  async ngOnInit() {
    this.preguntas = await this.preguntaService.getPreguntasDelCliente();
    this.mesa = await this.auth.getMesaAsginada()
  }

  async enviarPregunta() {
    if (!this.nuevaPregunta.trim()) return;

    const success = await this.preguntaService.crearPregunta(this.nuevaPregunta, this.mesa);
    if (success) {
      this.nuevaPregunta = '';
      this.preguntas = await this.preguntaService.getPreguntasDelCliente();
    }
  }

  CerrarCesion() {
    this.auth.logout();
    this.navTo('/login')
  }

  navTo(path: string) {
    this.router.navigate([path]);
  }
}