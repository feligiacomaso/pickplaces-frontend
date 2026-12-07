
import { useRef, useState, useCallback, useEffect } from 'react';

import Places from './components/Places.jsx';
import Modal from './components/Modal.jsx';
import DeleteConfirmation from './components/DeleteConfirmation.jsx';
import AvailablePlaces from './components/AvailablePlaces.jsx';
import Error from './components/Error.jsx';
import Auth from './components/Auth.jsx';

import {
  fetchUserPlaces,
  updateUserPlaces,
  logoutUser
} from './http.js';

import logoImg from './assets/logo.png';

function App() {
  const selectedPlace = useRef();

  const [userPlaces, setUserPlaces] = useState([]);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState();

  const [errorUpdatingPlaces, setErrorUpdatingPlaces] = useState();

  const [modalIsOpen, setModalIsOpen] = useState(false);

  // Comprobar si existe una sesión guardada
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => Boolean(localStorage.getItem('token'))
  );

  // Cargar los favoritos del usuario autenticado
  useEffect(() => {
    if (!isAuthenticated) {
      setUserPlaces([]);
      return;
    }

    async function fetchPlaces() {
      setIsFetching(true);
      setError(null);

      try {
        const places = await fetchUserPlaces();
        setUserPlaces(places);
      } catch (error) {
        setError({
          message: error.message || 'Failed to fetch user places.'
        });
      } finally {
        setIsFetching(false);
      }
    }

    fetchPlaces();
  }, [isAuthenticated]);

  // Se ejecuta cuando el usuario inicia sesión correctamente
  function handleAuthSuccess() {
    setIsAuthenticated(true);
  }

  // Cerrar sesión
  function handleLogout() {
    logoutUser();
    setIsAuthenticated(false);
    setUserPlaces([]);
    setError(null);
    setErrorUpdatingPlaces(null);
  }

  function handleStartRemovePlace(place) {
    setModalIsOpen(true);
    selectedPlace.current = place;
  }

  function handleStopRemovePlace() {
    setModalIsOpen(false);
  }

  // Agregar un lugar a favoritos
  async function handleSelectPlace(selectedPlace) {
    if (userPlaces.some(place => place.id === selectedPlace.id)) {
      return;
    }

    const nuevosFavoritos = [selectedPlace, ...userPlaces];

    setUserPlaces(nuevosFavoritos);

    try {
      await updateUserPlaces(nuevosFavoritos);
    } catch (error) {
      setUserPlaces(userPlaces);
      setErrorUpdatingPlaces({
        message: error.message || 'Failed to update places.'
      });
    }
  }

  // Eliminar un lugar de favoritos
  const handleRemovePlace = useCallback(
    async function handleRemovePlace() {
      const nuevosFavoritos = userPlaces.filter(
        place => place.id !== selectedPlace.current.id
      );

      setUserPlaces(nuevosFavoritos);

      try {
        await updateUserPlaces(nuevosFavoritos);
      } catch (error) {
        setUserPlaces(userPlaces);
        setErrorUpdatingPlaces({
          message: error.message || 'Failed to delete place.'
        });
      }

      setModalIsOpen(false);
    },
    [userPlaces]
  );

  function handleError() {
    setErrorUpdatingPlaces(null);
  }

  return (
    <>
      <header>
        <img src={logoImg} alt="Stylized globe" />
        <h1>PlacePicker</h1>
        <p>
          Create your personal collection of places you would like to visit or
          you have visited.
        </p>
      </header>

      {!isAuthenticated && (
        <Auth onAuthSuccess={handleAuthSuccess} />
      )}

      {isAuthenticated && (
        <>
          <div className="session-controls">
            <span>
              Sesión iniciada: {localStorage.getItem('email')}
            </span>

            <button
              type="button"
              className="button"
              onClick={handleLogout}
            >
              Cerrar sesión
            </button>
          </div>

          <Modal
            open={errorUpdatingPlaces}
            onClose={handleError}
          >
            {errorUpdatingPlaces && (
              <Error
                title="An error occurred!"
                message={errorUpdatingPlaces.message}
                onConfirm={handleError}
              />
            )}
          </Modal>

          <Modal
            open={modalIsOpen}
            onClose={handleStopRemovePlace}
          >
            <DeleteConfirmation
              onCancel={handleStopRemovePlace}
              onConfirm={handleRemovePlace}
            />
          </Modal>

          <main>
            {error && (
              <Error
                title="An error occurred!"
                message={error.message}
              />
            )}

            {!error && (
              <Places
                title="I'd like to visit ..."
                fallbackText="Select the places you would like to visit below."
                isLoading={isFetching}
                loadingText="Fetching your places..."
                places={userPlaces}
                onSelectPlace={handleStartRemovePlace}
              />
            )}

            <AvailablePlaces
              onSelectPlace={handleSelectPlace}
            />
          </main>
        </>
      )}
    </>
  );
}

export default App;
