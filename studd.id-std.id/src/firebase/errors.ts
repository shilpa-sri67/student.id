export type SecurityRuleContext = {
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete' | 'write';
  requestResourceData?: any;
};

// This is a custom error class for Firestore permission errors.
// It is used to provide more context to the user when a permission error occurs.
// It is used by the `errorEmitter` and the `<FirebaseErrorListener />` component.
export class FirestorePermissionError extends Error {
  public readonly context: SecurityRuleContext;
  constructor(context: SecurityRuleContext) {
    const { path, operation } = context;
    const message = `Firestore permission denied on ${operation} at ${path}.`;
    super(message);
    this.name = 'FirestorePermissionError';
    this.context = context;
  }
}
