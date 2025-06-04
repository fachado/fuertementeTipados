import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment.prod';
import { createClient } from '@supabase/supabase-js';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  supabase = createClient(environment.apiUrl, environment.publicAnonKey);
  constructor() { }

  async login(email: string, password: string) {
    // 1. Intentar login con email y password
    const { data: authData, error: authError } = await this.supabase.auth.signInWithPassword({
      email,
      password
    });

    if (authError) {
      return { error: authError, user: null };
    }

    const userId = authData.user?.id;

    console.log(userId);
    if (!userId) {
      return { error: new Error("No se pudo obtener el ID del usuario."), user: null };
    }
    const { data: usuarioData, error: usuarioError } = await this.supabase
      .from("clientes")
      .select("alta")
      .eq("id", userId)
      .single();


    console.log("usuarioData:", usuarioData);

    if (usuarioError) {
      return { error: usuarioError, user: null };
    }

    if (!usuarioData || usuarioData.alta !== true) {
      return { error: new Error("alta_false"), user: null };
    }


    // 3. Todo OK
    return { error: null, user: authData.user };
  }

  async register(email: string, password: string, username: string) {
    return await this.supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username: username
        }
      }
    });
  }

  async uploadUserImage(file: Blob, userId: string | undefined): Promise<string | null> {
    const filePath = `usuarios/${userId}.jpg`;

    const { error } = await this.supabase.storage
      .from('usuarios')
      .upload(filePath, file, {
        contentType: file.type,
        upsert: true,
      });

    if (error) {
      console.error('Error al subir la imagen:', error);
      return null;
    }

    const { data } = this.supabase.storage.from('usuarios').getPublicUrl(filePath);
    return data.publicUrl;
  }



  async createCliente(clienteData: {
    id: string | undefined,
    nombre: string;
    apellido?: string;
    email?: string;
    dni?: string;
    edad?: number;
    foto?: string;
    alta: boolean;
    rol: string;
  }) {
    const { data, error } = await this.supabase
      .from('clientes')
      .insert([clienteData]);

    if (error) {
      console.error('Error al crear cliente:', error.message);
      throw error;
    }

    return data;
  }

  async logout() {
    return await this.supabase.auth.signOut();
  }

  async getSession() {
    const { data } = await this.supabase.auth.getSession();
    return data.session;
  }

  async getSessionUser() {
    const { data } = await this.supabase.auth.getUser();
    console.log('Usuario completo:', data.user);
    return data.user?.user_metadata?.['username'] || null;
  }
}
