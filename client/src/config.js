export const API_URL =
  process.env.REACT_APP_API_URL ||
  'https://traverse-unicab-backend-2df13b58c562.herokuapp.com';

export const STADIA_MAPS_API_KEY =
  process.env.REACT_APP_STADIA_MAPS_API_KEY || '';

export const STADIA_TILE_URL = STADIA_MAPS_API_KEY
  ? `https://tiles.stadiamaps.com/tiles/outdoors/{z}/{x}/{y}{r}.png?api_key=${STADIA_MAPS_API_KEY}`
  : 'https://tiles.stadiamaps.com/tiles/outdoors/{z}/{x}/{y}{r}.png';
