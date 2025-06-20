import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PreguntaService } from 'src/app/services/preguntas/preguntas-service.service';
import { IonItem, IonButton } from "@ionic/angular/standalone";

@Component({
  selector: 'app-preguntas-mozo',
  templateUrl: './preguntas-mozo.page.html',
  styleUrls: ['./preguntas-mozo.page.scss'],
  imports: [IonButton, IonItem, CommonModule, FormsModule]

})
export class PreguntasMozoPage implements OnInit {
  preguntas: any[] = [];
  mozoNombre: string = 'Juan Pérez';

  constructor(private preguntaService: PreguntaService) { }

  async ngOnInit() {
    this.preguntas = await this.preguntaService.getPreguntasSinResponder();
    this.preguntas.forEach(p => p.respuestaTemp = '');
  }

  async responder(id: string) {
    const pregunta = this.preguntas.find(p => p.id === id);
    if (!pregunta || !pregunta.respuestaTemp?.trim()) return;

    const success = await this.preguntaService.responderPregunta(id, pregunta.respuestaTemp, this.mozoNombre);
    if (success) {
      this.preguntas = this.preguntas.filter(p => p.id !== id);
    }
  }
}