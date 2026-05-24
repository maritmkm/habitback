import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';

@Injectable()
export class FirebaseService implements OnModuleInit {
  private firebaseApp: admin.app.App;

  constructor(private configService: ConfigService) {}

  onModuleInit() {
    const projectId = this.configService.get<string>('FIREBASE_PROJECT_ID');
    const clientEmail = this.configService.get<string>('FIREBASE_CLIENT_EMAIL');
    const privateKey = this.configService.get<string>('FIREBASE_PRIVATE_KEY');

    if (!projectId || !clientEmail || !privateKey) {
      console.warn('[FirebaseService] Firebase configuration is incomplete. Skipping initialization.');
      return;
    }

    // Check if the private key is a valid PEM key rather than a web API key or standard text
    if (!privateKey.includes('-----BEGIN PRIVATE KEY-----')) {
      console.warn(
        '[FirebaseService] FIREBASE_PRIVATE_KEY is not a valid PEM private key.\n' +
        'Please ensure you use a private key from a Firebase Service Account JSON file (starts with "-----BEGIN PRIVATE KEY-----").\n' +
        'Note: A Firebase Web API Key (starts with "AIzaSy") is NOT a valid private key for the Firebase Admin SDK.\n' +
        'Skipping Firebase Admin SDK initialization.'
      );
      return;
    }

    // Check if the client email is a valid email (must contain '@')
    if (!clientEmail.includes('@')) {
      console.warn(
        '[FirebaseService] FIREBASE_CLIENT_EMAIL is not a valid service account email.\n' +
        'Please ensure you use the "client_email" field from your Firebase Service Account JSON file.\n' +
        'Skipping Firebase Admin SDK initialization.'
      );
      return;
    }

    try {
      // Clean and format private key, handling quotes and literal newlines
      const formattedPrivateKey = privateKey
        .replace(/"/g, '')
        .replace(/'/g, '')
        .replace(/\\n/g, '\n');

      this.firebaseApp = admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail,
          privateKey: formattedPrivateKey,
        }),
      });
      console.log('[FirebaseService] Firebase Admin SDK initialized successfully.');
    } catch (error) {
      console.error('[FirebaseService] Failed to initialize Firebase Admin:', error);
    }
  }

  getApp(): admin.app.App {
    return this.firebaseApp;
  }
}
