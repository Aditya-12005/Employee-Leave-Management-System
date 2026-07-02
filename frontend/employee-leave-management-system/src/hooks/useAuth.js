async function login(email, password) {
  const res = await authApi.login(email, password);
  const { token, role, name } = res.data;
  localStorage.setItem("token", token);
  setUser({ role, name });
  return { role, name };
}