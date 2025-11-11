export const BaseRoutes = {
  Dashboard: '/dashboard',
  Atendimentos: '/atendimentos',
  tutor: '/tutores',
  pet: '/pets',
  procedimento: '/procedimentos',
  agendamento: '/agendamentos',
  empresa: '/empresa',
  financeiro: '/financeiro',
};

const ROUTES = {
  NO_AUTH: {
    SIGN_IN: '/login',
    FORGOT_PASSWORD: '/lembrar-senha',
  },

  AUTHENTICATED: {
    DASHBOARD: '/dashboard',
    ATENDIMENTOS: '/atendimentos',
    TUTOR: '/tutores',
    PET: '/pets',
    PROCEDIMENTO: '/procedimentos',
    AGENDAMENTO: '/agendamentos',
    FINANCIAL: '/financeiro',
    COMPANY: '/empresa',
  },
};

const KEYS = {
  COOKIES: {
    USER_SESSIONS: 'saude_animal_session',
  },
};

const FIREBASE = {
  COLLECTIONS: {
    COMPANIES: 'companies',
    PRODUCTS: (companyId: string) => `companies/${companyId}/products`,
    ORDERS: (companyId: string) => `companies/${companyId}/orders`,
    PETS: (companyId: string) => `companies/${companyId}/pets`,
    USERS: 'users',
    COMPANY_CUSTOMERS: (companyId: string) => `companies/${companyId}/customers`,
    DELIVERY_REQUESTS: (companyId: string) => `companies/${companyId}/deliveryRequests`,
  },
};

const authenticatedRoutes = Object.values(ROUTES.AUTHENTICATED);
const withoutAuthenticatedRoutes = Object.values(ROUTES.NO_AUTH);

export { ROUTES, FIREBASE, KEYS, authenticatedRoutes, withoutAuthenticatedRoutes };
