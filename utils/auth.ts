import path from 'path';

// Where tests/auth.setup.ts saves the signed-in browser session.
export const AUTH_FILE = path.join(__dirname, '..', 'playwright', '.auth', 'standard-user.json');
