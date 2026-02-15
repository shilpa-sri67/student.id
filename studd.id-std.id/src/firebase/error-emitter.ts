import { EventEmitter } from 'events';
import { FirestorePermissionError } from './errors';

// This is a global event emitter for Firestore permission errors.
// It should only be used in development environments to debug security rules.
// It is used by the <FirebaseErrorListener /> component.
type Events = {
  'permission-error': (error: FirestorePermissionError) => void;
};

// We are using a global event emitter to avoid having to pass it down through props.
// This is a common pattern for handling global events in React applications.
// The `events` package is a core Node.js module that is also available in the browser.
// This is a typed version of the EventEmitter class.
class TypedEventEmitter<T extends Record<string, (...args: any[]) => void>> {
  private emitter = new EventEmitter();

  on<K extends keyof T>(event: K, listener: T[K]) {
    this.emitter.on(event as string, listener);
  }

  off<K extends keyof T>(event: K, listener: T[K]) {
    this.emitter.off(event as string, listener);
  }

  emit<K extends keyof T>(event: K, ...args: Parameters<T[K]>) {
    this.emitter.emit(event as string, ...args);
  }
}

export const errorEmitter = new TypedEventEmitter<Events>();
