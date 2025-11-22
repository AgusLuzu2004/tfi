import { Injectable } from '@angular/core';
import { AuthChangeEvent, createClient, Session, SupabaseClient } from '@supabase/supabase-js';
import { environment } from 'src/environments/environment';
import { SupabaseService } from './supabase.service';

@Injectable({
  providedIn: 'root'
})
export class Auth {
  private supabase: SupabaseClient;
  private supabaseAdmin: SupabaseClient;

  constructor() {
    this.supabase = SupabaseService.supabaseClient;
    this.supabaseAdmin = SupabaseService.supabaseAdminClient;
  }


  async getUser() {
    return await this.supabase.auth.getUser();
  }

  async getSesion() {
    return await this.supabase.auth.getSession();
  }

  async authChanges(callback: (event: AuthChangeEvent, session: Session | null) => void) {
    return await this.supabase.auth.onAuthStateChange(callback);
  }

  async signIn(email: string,password: string)
  {
    return await this.supabase.auth.signInWithPassword({ email:email, password: password});
  }

  async signUp(email: string,password: string)
  {
    return await this.supabase.auth.signUp({ email:email, password: password});
  }


  async CreateUser(email: string,password: string) {
    const { data, error } = await this.supabaseAdmin.auth.admin.createUser({
      email: email,
      password: password,
      email_confirm: true  // Para que no requiera confirmar el correo
    });

    if(error)
      {
        throw new Error(error.message);
      }

    return data;
  }


  async signOut() {
    return await this.supabase.auth.signOut();
  }

  async loginWithGoogle() {
    const { data, error } = await this.supabase.auth.signInWithOAuth({
      provider: 'google' as any,
      options: {
        redirectTo: window.location.origin + '/dashboard'
      }
    });
    if (error) console.error('Error al ingresar con Google:', error.message);
    return data;
  }

  async logout() {
    await this.supabase.auth.signOut();
  }

  async getCurrentUser() {
    const { data } = await this.supabase.auth.getUser();
    return data.user;
  }
}
