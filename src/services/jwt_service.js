import {jwtDecode} from 'jwt-decode';

export class JwtService {
  static decodeJwt(token) {
    try {
      if (!token) {
        throw new Error('Token no proporcionado');
      }
      return jwtDecode(token);
    } catch (error) {
      console.error('Error al decodificar el JWT:', error);
      return null;
    }
  }
}
