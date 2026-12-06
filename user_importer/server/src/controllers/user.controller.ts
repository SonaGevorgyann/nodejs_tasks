import * as userModel from "../models/user.model";

type ReadAllCallback = Parameters<typeof userModel.readAll>[0];
type UserCallback = Parameters<typeof userModel.readById>[1];
type DeleteCallback = Parameters<typeof userModel.deleteById>[1];

export function getUsers(callback: ReadAllCallback): void {
    userModel.readAll(callback);
}

export function getUserById(id: number | string, callback: UserCallback): void {
    userModel.readById(id, callback);
}

export function deleteUser(id: number | string, callback: DeleteCallback): void {
    userModel.deleteById(id, callback);
}

export function updateUser(
    id: number | string,
    name: string,
    callback: UserCallback
): void {
    userModel.updateById(id, name, callback);
}

export function updateUserPicture(
    id: number | string,
    picture: string,
    callback: UserCallback
): void {
    userModel.updatePictureById(id, picture, callback);
}

export function deleteUserPicture(id: number | string, callback: UserCallback): void {
    userModel.deletePictureById(id, callback);
}

export function createUser(name: string, callback: UserCallback): void {
    userModel.create(name, callback);
}