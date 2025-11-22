import { Injectable } from '@angular/core';
import { loadGapiInsideDOM } from 'gapi-script';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class GmailService {

  private CLIENT_ID = environment.gmailGoogleClienteId;
  private DISCOVERY_DOCS = ["https://www.googleapis.com/discovery/v1/apis/gmail/v1/rest"];
  private SCOPES = 'https://www.googleapis.com/auth/gmail.compose'; // Permiso para enviar
  
  constructor() { }

  public async signIn(): Promise<any> {
    try {
      await loadGapiInsideDOM();
      await new Promise<void>((resolve) => (window as any).gapi.load('client:auth2', resolve));

      await (window as any).gapi.client.init({
        apiKey: '', // Las aplicaciones web no necesitan clave de API
        clientId: this.CLIENT_ID,
        discoveryDocs: this.DISCOVERY_DOCS,
        scope: this.SCOPES
      });

      const authInstance = (window as any).gapi.auth2.getAuthInstance();
      if (!authInstance.isSignedIn.get()) {
        return authInstance.signIn();
      }
      return authInstance.currentUser.get();
    } catch (error) {
      console.error('Error durante la autenticación de Google:', error);
      return Promise.reject(error);
    }
  }

  public async sendEmail(to: string, subject: string, body: string): Promise<any> {
    const emailContent = [
      `To: ${to}`,
      `Subject: ${subject}`,
      `Content-Type: text/plain; charset="UTF-8"`,
      `MIME-Version: 1.0`,
      `Content-Transfer-Encoding: 7bit`,
      ``,
      `${body}`
    ].join('\n');

    const base64EncodedEmail = btoa(emailContent)
      .replace(/\+/g, '-')
      .replace(/\//g, '_');

    const request = (window as any).gapi.client.gmail.users.messages.send({
      'userId': 'me',
      'resource': {
        'raw': base64EncodedEmail
      }
    });

    return request;
  }
}