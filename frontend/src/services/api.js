const API_URL = import.meta.env.VITE_API_URL;

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("token");

  // Identifica se a requisição está enviando arquivos.
  const isFormData =
    typeof FormData !== "undefined" &&
    options.body instanceof FormData;

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      // Para FormData, o navegador configura o Content-Type automaticamente.
      ...(!isFormData && {
        "Content-Type": "application/json"
      }),
      ...(token && {
        Authorization: `Bearer ${token}`
      }),
      ...options.headers
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.mensagem ||
      data.message ||
      `Erro na requisição (${response.status}).`
    );
  }

  return data;
}