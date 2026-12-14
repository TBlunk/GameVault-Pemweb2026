const BASE_URL = 'https://api.rawg.io/api';
const API_KEY = import.meta.env.VITE_RAWG_API_KEY;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, params = {}) {
  if (!API_KEY || API_KEY.includes('isi_api_key')) {
    throw new ApiError('API key belum diisi. Buat file .env lalu isi VITE_RAWG_API_KEY.', 0);
  }

  const url = new URL(`${BASE_URL}${path}`);
  url.searchParams.set('key', API_KEY);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
  });

  let res;
  try {
    res = await fetch(url);
  } catch {
    throw new ApiError('Tidak bisa terhubung ke server. Periksa koneksi internet kamu.', 0);
  }
  if (!res.ok) {
    const msg =
      res.status === 401 ? 'API key tidak valid.' :
      res.status === 404 ? 'Data tidak ditemukan.' :
      res.status === 429 ? 'Batas request tercapai, coba lagi nanti.' :
      `Terjadi kesalahan (${res.status}).`;
    throw new ApiError(msg, res.status);
  }
  return res.json();
}

export const getGames = ({ page = 1, pageSize = 20, ordering, genres, search } = {}) =>
  request('/games', {
    page,
    page_size: pageSize,
    ordering,
    genres,
    search,
    search_precise: search ? 'true' : undefined,
  });

export const getGenres = () => request('/genres');
export const getGame = (id) => request(`/games/${id}`);
export const getScreenshots = (id) => request(`/games/${id}/screenshots`);
