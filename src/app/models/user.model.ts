export interface User {
  id: number;
  email: string;
  name: string;
  picture?: string;
  provider: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  name: string;       // nombre completo
  firstName: string;  // nuevo
  lastName: string;   // nuevo
  password: string;
  confirmPassword: string; // opcional para validar
  clientId: string;
}


export interface AuthResponse {
  token: string;
}