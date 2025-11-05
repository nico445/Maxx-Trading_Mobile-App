import { BASE_URL } from '@env';

let onSessionRevokedHandler = async () => {}; // Se setea desde App.tsx

export class ApiService {
  /** Registra el handler que se ejecuta cuando el back responde 401/403 (token inválido/revocado o sin acceso). */
  static setOnSessionRevoked(fn) {
    onSessionRevokedHandler = typeof fn === 'function' ? fn : async () => {};
  }

  /** Wrapper central para TODAS las requests. */
  static async request({
    path,
    method = 'GET',
    token,
    json,        // body JSON
    formData,    // body FormData
    headers = {},
    query,       // { k: v }
  }) {
    const h = new Headers();
    Object.entries(headers || {}).forEach(([k, v]) => {
      if (v != null) h.append(k, v);
    });

    if (token) h.append('Authorization', `Bearer ${token}`);

    let body;
    if (json && !formData) {
      h.append('Content-Type', 'application/json');
      body = JSON.stringify(json);
    } else if (formData) {
      body = formData; // NO seteamos Content-Type manual para FormData
    }

    const qs = query
      ? '?' +
        Object.entries(query)
          .filter(([, v]) => v !== undefined && v !== null && v !== '')
          .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
          .join('&')
      : '';

    const url = `${BASE_URL}${path}${qs}`;
    const requestOptions = { method, headers: h, body, redirect: 'follow' };

    let response;
    let payload = null;

    response = await fetch(url, requestOptions);
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    // 401/403 ⇒ forzar logout (revocado/invalid/no access)
    // evita disparar el handler cuando el 401/403 viene del login (/sessions/signIn)
    if (response.status === 401 || response.status === 403) {
      if (path !== '/sessions/signIn') {
        try {
          await onSessionRevokedHandler();
        } catch {}
      }
      throw new Error(
        payload?.message || (response.status === 401 ? 'Unauthorized' : 'Forbidden')
      );
    }

    // Otros errores HTTP
    if (!response.ok) {
      throw new Error(payload?.message || `HTTP ${response.status}`);
    }

    return payload;
  }

  // ====== MÉTODOS PÚBLICOS (MISMAS FIRMAS) ======

  static async login(email, password) {
    return this.request({
      path: '/sessions/signIn',
      method: 'POST',
      json: { email, password },
    });
  }

  static async loginGoogle(googleid) {
    return this.request({
      path: '/sessions/signIn',
      method: 'POST',
      json: { googleid },
    });
  }

  static async getUserData(id, access_token) {
    const result = await this.request({
      path: `/users/${id}`,
      method: 'GET',
      token: access_token,
    });
    if (result?.error === false) return result.data;
    throw new Error('No existe el Usuario: ' + id);
  }

  static async getAllChannels(access_token) {
    const result = await this.request({
      path: '/channels',
      method: 'GET',
      token: access_token,
    });
    if (result?.error === false) return result.data;
    throw new Error(`No existe info:  [${JSON.stringify(result)}]`);
  }

  static async getChannelById(id, access_token) {
    const result = await this.request({
      path: `/channels/channel/${id}`,
      method: 'GET',
      token: access_token,
    });
    if (result?.error === false) return result.data;
    throw new Error('No existe el Canal: ' + id);
  }

  static async getUsersByChannelId(id, access_token) {
    const result = await this.request({
      path: `/usersChannel/channel/${id}`,
      method: 'GET',
      token: access_token,
    });
    if (result?.error === false) return result.data;
    throw new Error('No existe el Canal: ' + id);
  }

  static async getMessagesByChatId(id, access_token, search, page) {
    const result = await this.request({
      path: `/messages/chat/${id}`,
      method: 'GET',
      token: access_token,
      query: {
        ...(search ? { search } : {}),
        ...(page ? { page } : {}),
      },
    });
    if (result?.error === false) return result.data;
    throw new Error(`No existe info:  [${JSON.stringify(result)}]`);
  }

  static async sendMessagesToChatIdByUserId(
    chatId,
    userId,
    access_token,
    message,
    mediaOBJ
  ) {
    const formdata = new FormData();
    formdata.append('chatId', chatId);
    formdata.append('userId', userId);
    formdata.append('content', message);

    if (mediaOBJ) {
      formdata.append('image', {
        uri: mediaOBJ.uri,
        type: mediaOBJ.type,
        name: mediaOBJ.fileName,
      });
    }

    const result = await this.request({
      path: '/messages',
      method: 'POST',
      token: access_token,
      formData: formdata,
    });

    if (!result || result.error) {
      throw new Error(`Error en la API: ${result?.message}`);
    }
    return result.data;
  }

  static async setPinnedMessageByChatId(chatId, messageId, access_token) {
    const result = await this.request({
      path: '/messages/pinned-message',
      method: 'PATCH',
      token: access_token,
      json: { chatId, messageId },
    });
    if (result?.error === false) return result.data;
    throw new Error(`No existe info:  [${JSON.stringify(result)}]`);
  }

  static async getPinnedMessageByChatId(chatId, access_token) {
    const result = await this.request({
      path: `/messages/pinned-message/chat/${chatId}`,
      method: 'GET',
      token: access_token,
    });
    if (result?.error === false) return result.data;
    throw new Error(`No existe info:  [${JSON.stringify(result)}]`);
  }

  static async getChatByChannelId(channelId, access_token) {
    const result = await this.request({
      path: `/messages/channel/${channelId}`,
      method: 'GET',
      token: access_token,
    });
    if (result?.error === false) return result.data;
    throw new Error(`No existe info:  [${JSON.stringify(result)}]`);
  }

  static async getAllAds(access_token) {
    const result = await this.request({
      path: '/ads',
      method: 'GET',
      token: access_token,
    });
    if (result?.error === false) return result.data; // tu store hace: const { ads } = ...
    throw new Error(`No existe info:  [${JSON.stringify(result)}]`);
  }

  // ⬇️ Estos devuelven { error, message } como espera tu UserStore
  static async updateMessageById(access_token, id, message, image) {
    const formdata = new FormData();
    formdata.append('content', message);
    if (image) {
      formdata.append('image', {
        uri: image,
        type: 'image/jpeg',
        name: 'photo.jpg',
      });
    }

    const result = await this.request({
      path: `/messages/message/${id}`,
      method: 'PATCH',
      token: access_token,
      formData: formdata,
    });

    if (result?.error) return { error: true, message: result.message || 'Error al actualizar' };
    return { error: false, message: 'ok' };
  }

  static async deleteMessageById(access_token, id) {
    const result = await this.request({
      path: `/messages/message/${id}`,
      method: 'DELETE',
      token: access_token,
    });
    if (result?.error) return { error: true, message: result.message || 'Error al eliminar' };
    return { error: false, message: 'ok' };
  }

  static async desactivateAccount(access_token) {
    const result = await this.request({
      path: '/blacklist/deativateUser',
      method: 'GET',
      token: access_token,
    });
    if (result?.error) return { error: true, message: result.message || 'Error al desactivar' };
    return { error: false, message: 'ok' };
  }

  static async sendFCMToken(access_token, fcmtoken) {
    const result = await this.request({
      path: '/userFcmTokens/',
      method: 'POST',
      token: access_token,
      json: { fcmToken: fcmtoken },
    });
    if (result?.error === false) return result.data;
    throw new Error(`No existe info:  [${JSON.stringify(result)}]`);
  }

  static async deleteFCMToken(access_token) {
    const result = await this.request({
      path: '/userFcmTokens/',
      method: 'DELETE',
      token: access_token,
    });
    if (result?.error === false) return result.data;
    throw new Error(`No existe info:  [${JSON.stringify(result)}]`);
  }

  static async sendReaction(access_token, body = {}) {
    const result = await this.request({
      path: '/messageReactions/reaction',
      method: 'POST',
      token: access_token,
      json: body,
    });

    if (result?.error) return { error: true, message: result.message || 'Error al enviar reacción' };
    return { error: false, message: 'ok' };
  }

  static async viewAdd(adId, access_token) {
    const result = await this.request({
      path: `/ads/ad-view/${adId}`,
      method: 'GET',
      token: access_token,
    });
    if (result?.error === false) return result.data;
    throw new Error(`No existe info: [${JSON.stringify(result)}]`);
  }

  static async clickAdd(adId, access_token) {
    const result = await this.request({
      path: `/ads/ad-click/${adId}`,
      method: 'GET',
      token: access_token,
    });
    if (result?.error === false) return result.data;
    throw new Error(`No existe info: [${JSON.stringify(result)}]`);
  }
}
