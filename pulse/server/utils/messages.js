// Error copy is shown to end users in the UI, so production never leaks
// setup instructions. Local development keeps the actionable hints.

function isProduction() {
  return process.env.NODE_ENV === 'production'
}

export function databaseNotConfigured() {
  if (isProduction()) {
    return 'Accounts and activity tracking are unavailable right now because the data store is not connected yet.'
  }

  return 'The database is not configured yet. Copy .env.example to .env and add your MySQL credentials.'
}

export function databaseUnreachable() {
  if (isProduction()) {
    return 'Could not reach the database right now. Please try again shortly.'
  }

  return 'Could not connect to MySQL. Check the database settings in your .env file.'
}

export function authNotConfigured() {
  if (isProduction()) {
    return 'Sign in is unavailable right now. Please try again shortly.'
  }

  return 'Authentication is not configured yet. Add JWT_SECRET to .env.'
}
