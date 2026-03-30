export const useAuth = () => {
  const token = localStorage.getItem("token");

  if (!token) return null;

  try {
    const decoded = JSON.parse(atob(token.split(".")[1]));
  } catch {
    return null;
  }

  const decoded = JSON.parse(atob(token.split(".")[1]));

  return {
    userId: decoded.id,
  };
};
