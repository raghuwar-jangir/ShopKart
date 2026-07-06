// Fake API — mimics real backend responses
// Replace each function with real fetch() when backend is ready

import { LoginResponse } from '@app-types/index';

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

// Fake login — mimics POST /auth/login
// Hardcoded credentials for now
export const login = async (email: string, password: string): Promise<LoginResponse> => {
  await delay(1500); // feels like real network call

  // Simulate wrong credentials
  if (password !== 'password123') {
    throw new Error('Invalid email or password');
  }

  return {
    token: 'fake_jwt_token_raghuwar_12345',
    user: {
      id: 'user_1',
      name: 'Raghuwar Jangir',
      email,
    },
  };
};
