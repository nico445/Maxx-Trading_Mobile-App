class RegexValidator {
  /**
   * Valida si un email tiene la estructura correcta.
   * @param {string} email - El email a validar.
   * @returns {boolean} - True si el email es válido, false en caso contrario.
   */
  static validarEmail(email) {
    const emailRegex = /^[\w.-]+@[a-zA-Z\d.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  }

  /**
   * Valida si una contraseña cumple con los criterios establecidos:
   * - Al menos 8 caracteres.
   * - Al menos una letra mayúscula.
   * - Al menos una letra minúscula.
   * - Al menos un número.
   * - Al menos un carácter especial (!@#$%^&*).
   * @param {string} password - La contraseña a validar.
   * @returns {boolean} - True si la contraseña es válida, false en caso contrario.
   */
  static validarPassword(password) {
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/;
    return passwordRegex.test(password);
  }
}

// Exportar la clase para su uso en otros archivos
module.exports = RegexValidator;
