import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth/auth.service';
import { Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';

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

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.loginForm = this.fb.group({
      correo: ['', [Validators.required, Validators.email]],
      clave: ['', Validators.required],
    });
  }

async onLogin() {
  const { correo, clave } = this.loginForm.value;
  const { error } = await this.auth.login(correo, clave);

  if (error) {
    if (error.message === 'alta_false') {
      this.mensaje = 'El usuario debe ser dado de alta por un supervisor.';
    } else {
      this.mensaje = 'Credenciales incorrectas o usuario no existente.';
    }
  } else {
    this.mensaje = '';
    this.loginForm.reset();
    this.router.navigate(['/home']);
  }
}

  cargarUsuarioRapido(correo: string, clave: string) {
    this.loginForm.patchValue({ correo, clave });
  }
}