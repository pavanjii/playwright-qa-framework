// Restful-Booker is a public practice API. These admin credentials are the ones
// published in its own documentation; override them with environment variables.
export const ADMIN = {
  username: process.env.BOOKER_USER ?? 'admin',
  password: process.env.BOOKER_PASS ?? 'password123',
};
