import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth/auth.service';
import { Router, RouterModule } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { UiService } from '../../services/ui/ui.service';

@Component({
  standalone: true,
  selector: 'app-login',
  imports: [IonicModule, CommonModule, ReactiveFormsModule, RouterModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  loginForm: FormGroup;
  mensaje = '';

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router,private ui: UiService) {
    this.loginForm = this.fb.group({
      correo: ['', [Validators.required, Validators.email]],
      clave: ['', Validators.required],
    });
  }

async onLogin() {
  const { correo, clave } = this.loginForm.value;

  // Mostrar spinner
this.ui.showLoading('Iniciando sesion...');

// Espera que termine el login
const { error, user } = await this.auth.login(correo, clave);

// Cierra el spinner manualmente


if (error) {
  setTimeout(async () => {
  this.mensaje = 'Credenciales incorrectas o usuario no existente.';
  this.ui.showToast(this.mensaje, 'custom-toast-warning');
  await this.ui.hideLoading();
}, 1000);


  return;
} else {
  setTimeout(async () => {
  this.mensaje = 'Inicio sesión correctamente.';
  this.ui.showToast(this.mensaje, 'custom-toast-success');
  await this.ui.hideLoading();

  }, 1000);

}

  this.mensaje = '';
  this.loginForm.reset();

  // Redirigir según el rol del usuario
  console.log(user);
  switch (user.rol) {
    case 'cliente':
      this.router.navigate(['/home-cliente']);

      break;
    case 'mozo':
      this.router.navigate(['/mozo']);

      break;
    case 'supervisor':
      this.router.navigate(['/home-supervisor']);

      break;
  case 'maitre':
      this.router.navigate(['/home-maitre']);

  }
}



  cargarUsuarioRapido(correo: string, clave: string) {
    this.loginForm.patchValue({ correo, clave });
  }
}