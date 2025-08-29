export const isSuperAdmin = (session) => {
    return session && session.isSuperAdmin === true;
};