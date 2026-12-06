export type Callback<T> = (error: Error | null, result?: T) => void;

export function toCallback<T>(promise: Promise<T>, callback: Callback<T>): void {
    promise.then(
        (result) => callback(null, result),
        (error) => callback(error as Error)
    );
}