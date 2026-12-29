import * as authModel from "../models/auth.model";
import * as tokenModel from "../models/token.model";

export async function register(data: { name?: string; email?: string; password?: string }) {
    const user = await authModel.register(data);
    const token = await tokenModel.createToken(user.id);

    return { user, token };
}

export async function login(data: { email?: string; password?: string }) {
    const user = await authModel.login(data);
    const token = await tokenModel.createToken(user.id);

    return { user, token };
}


export function logout(token: string) {
    return tokenModel.deleteToken(token);
}