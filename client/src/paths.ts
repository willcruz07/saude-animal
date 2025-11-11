const KEYS = {
  COOKIES: {
    USER_SESSIONS: 'saude_animal_client_auth_session',
  },
};

const FIREBASE = {
  COLLECTIONS: {
    USERS: 'users',
    USER_PETS: (userId: string) => `users/${userId}/pets`,
    COMPANIES: 'companies',
  },
};

export { FIREBASE, KEYS };
