export const last = <T>(array: T[]): T | undefined => {
    if (!array || array.length === 0) return undefined;
    return array[array.length - 1];
};
