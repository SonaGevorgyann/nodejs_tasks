import * as userModel from "../models/user.model";

export function getUsers() {
    return userModel.readAll();
}

export function getUserById(id: number | string) {
    return userModel.readById(id);
}

export function createUser(name: string) {
    return userModel.create(name);
}

export function replaceUser(id: number | string, data: { name: string; picture?: string | null }) {
    return userModel.replace(id, data);
}

export function patchUser(id: number | string, data: { name?: string; picture?: string | null }) {
    return userModel.patch(id, data);
}

export function updateUserPicture(id: number | string, picture: string) {
    return userModel.patch(id, { picture });
}

export function deleteUserPicture(id: number | string) {
    return userModel.patch(id, { picture: null });
}

export function deleteUser(id: number | string) {
    return userModel.remove(id);
}