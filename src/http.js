const URL_API = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/+$/, '');

async function leerRespuesta(response) {
  const contentType = response.headers.get('content-type') || '';

  if (!contentType.includes('application/json')) {
    throw new Error('The API did not return JSON. Check VITE_API_URL and the backend status.');
  }

  return response.json();
}
//obtenemos los lugares disponibles desde la API
export async function fetchAvailablePlaces() {
  const response = await fetch(`${URL_API}/places`);
  const datos = await leerRespuesta(response);

  if (!response.ok) {
    throw new Error('Failed to fetch places');
  }

  return datos.places;
}
//registrar un usuario en la API
export async function registerUser(email, password) {
  const response = await fetch(`${URL_API}/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });
  const datos = await leerRespuesta(response);
  
  if (!response.ok) {
    throw new Error(datos.message || 'Failed to register user');
  }
  return datos;
}

//iniciar sesión de un usuario en la API
export async function loginUser(email, password) {
  const response = await fetch(`${URL_API}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });
  const datos = await leerRespuesta(response);

  if (!response.ok) {
    throw new Error(datos.message || 'Failed to login user');
  }
  //guardar los datos de sesion
  localStorage.setItem('token', datos.token);
  localStorage.setItem('userId', datos.userId);
  localStorage.setItem('email', datos.email);
  return datos;
}

//cerrar sesión de un usuario en la API
export function logoutUser() {
  localStorage.removeItem('token');
  localStorage.removeItem('userId');
  localStorage.removeItem('email');
}

//obtener los favoritos del usuario autenticado
export async function fetchUserPlaces() {
  const token = localStorage.getItem('token');

  const response = await fetch(`${URL_API}/user-places`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  const datos = await leerRespuesta(response);

  if (!response.ok) {
    throw new Error(datos.message || 'Failed to fetch user places');
  }
  return datos.places;
}
//actualizar los favoritos del usuario autenticado
export async function updateUserPlaces(places) {
  const token = localStorage.getItem('token');

  const response = await fetch(`${URL_API}/user-places`, {
    method: 'PUT',
    body: JSON.stringify({ places }),
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  });
  const datos = await leerRespuesta(response);

  if (!response.ok) {
    throw new Error(datos.message || 'Failed to update user data.');
  }
  return datos.message;
}
