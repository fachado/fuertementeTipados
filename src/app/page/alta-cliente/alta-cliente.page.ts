import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { IonDatetime, IonInput, IonLabel, IonItem, IonSegmentButton, IonToggle } from "@ionic/angular/standalone";
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { IonicModule } from '@ionic/angular';
import { AuthService } from 'src/app/services/auth/auth.service';
import { Router } from '@angular/router';
import { UiService } from '../../services/ui/ui.service';

@Component({
  selector: 'app-alta-cliente',
  imports: [IonToggle, IonLabel, CommonModule, ReactiveFormsModule, RouterModule, FormsModule],
  templateUrl: './alta-cliente.page.html',
  styleUrls: ['./alta-cliente.page.scss'],
})
export class AltaClientePage {
  registroForm: FormGroup;
  esAnonimo = false;
  mensaje = '';
  fotoPreview: string | null = null;

  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router,private ui: UiService) {
    this.registroForm = this.fb.group({
      nombre: ['', Validators.required],
      apellido: [''],
      email: ['', [Validators.email]],                 // Agregado email con validación
      contraseña: [''],                                // Contraseña sin validación por ahora
      repetirContraseña: [''],                         // Repetir contraseña
      dni: [''],
      edad: [''],
      fechaNacimiento: [''],
      foto: [''],
    });
  }

  async tomarFoto() {
    const image = await Camera.getPhoto({
      quality: 90,
      allowEditing: false,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Camera,
    });

    this.fotoPreview = image.dataUrl ?? null;
    console.log(this.fotoPreview)
    this.registroForm.patchValue({ foto: image.dataUrl });
  }

async onRegistrar() {
  if (this.esAnonimo) {
    this.registroForm.patchValue({
      apellido: '',
      email: '',
      contraseña: '',
      repetirContraseña: '',
      dni: '',
      fechaNacimiento: '',
      edad: '',
    });
  }

  if (this.registroForm.invalid) {
    this.mensaje = 'Por favor completá todos los campos obligatorios.';
    this.ui.showToast(this.mensaje, 'custom-toast-warning', 1500);
    return;
  }

  if (!this.esAnonimo) {
    const pass = this.registroForm.get('contraseña')?.value;
    const repeatPass = this.registroForm.get('repetirContraseña')?.value;
    if (pass !== repeatPass) {
      this.mensaje = 'Las contraseñas no coinciden.';
      this.ui.showToast(this.mensaje, 'custom-toast-warning', 1500);
      return;
    }
  }

  const datosCliente = this.registroForm.value;
  const { nombre, email, contraseña, foto } = datosCliente;

  try {
    // Mostrar spinner
    this.ui.showLoading('Registrando usuario...');

    // 1. Crear usuario en Supabase Auth
    const resultado = await this.authService.register(email, contraseña, nombre);

    if (resultado.error) {
      console.error('Error al registrar usuario:', resultado.error.message);
      this.ui.showToast('No se pudo registrar el usuario.', 'custom-toast-warning', 1500);

      // Ocultar spinner con delay
      setTimeout(() => this.ui.hideLoading(), 1500);
      return;
    }

    const uid = resultado.data.user?.id;

    // 2. Subir imagen de perfil (si existe)
    let imageUrl: string | null = null;
    if (foto) {
      try {
        const blobFoto = this.dataURLtoBlob(foto);
        imageUrl = await this.authService.uploadUserImage(blobFoto, uid);
      } catch (imgErr) {
        console.warn('No se pudo subir la imagen:', imgErr);
      }
    }

    // 3. Crear cliente en la base de datos con el mismo UID
    const cliente = {
      id: uid,
      nombre: datosCliente.nombre,
      apellido: datosCliente.apellido,
      email: datosCliente.email,
      dni: datosCliente.dni,
      edad: datosCliente.edad,
      foto: imageUrl ?? undefined,
      alta: 0,
      rol: 'cliente'
    };

    await this.authService.createCliente(cliente);

    this.registroForm.reset();

    this.ui.showToast('Usuario registrado correctamente.', 'custom-toast-success', 1500);

    // Ocultar spinner con delay y luego navegar
    setTimeout(() => {
      this.ui.hideLoading();
      this.router.navigate(['/login']);
    }, 1500);

  } catch (err) {
    console.error('Error general durante el registro:', err);
    this.ui.showToast('Ocurrió un error durante el registro.', 'custom-toast-warning', 1500);

    setTimeout(() => this.ui.hideLoading(), 1500);
  }
}

  dataURLtoBlob(dataUrl: string): Blob {
    const arr = dataUrl.split(',');
    const mime = arr[0].match(/:(.*?);/)![1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  }

}
