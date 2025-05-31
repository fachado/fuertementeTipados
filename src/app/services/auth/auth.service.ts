import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment.prod';
import { createClient } from '@supabase/supabase-js';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  supabase = createClient(environment.apiUrl, environment.publicAnonKey);
  constructor() {}

  async login(email: string, password: string) {
    return await this.supabase.auth.signInWithPassword({
      email,
      password
    });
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
