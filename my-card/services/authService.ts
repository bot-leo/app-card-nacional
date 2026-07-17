// services/authService.ts
import api from './api';

type LoginPayload = {
    email: string;
    senha: string;
};

type RegisterPayload = {
    nomeCompleto: string;
    dataNascimento: string; // formato ISO: YYYY-MM-DD
    cpf: string;
    email: string;
    senha: string;
};

export const login = async (payload: LoginPayload) => {
    const response = await api.post('/auth/login', payload);
    return response.data;
};

export const register = async (payload: RegisterPayload) => {
    const response = await api.post('/auth/register', payload);
    return response.data;
};
