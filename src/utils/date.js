export function formatDateChat(dateString) {
  let date = new Date(dateString);

  const now = new Date();

  // Obtener fecha actual sin hora
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const dayBeforeYesterday = new Date(today);
  dayBeforeYesterday.setDate(today.getDate() - 2);

  // Obtener solo la fecha sin la hora
  const targetDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );

  // Formatear la hora en formato de 12 horas con am/pm
  const hours = date.getHours() % 12 || 12;
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const period = date.getHours() >= 12 ? 'pm' : 'am';
  const formattedTime = `${hours}:${minutes} ${period}`;

  if (targetDate.getTime() === today.getTime()) {
    return formattedTime; // Hoy
  } else if (targetDate.getTime() === yesterday.getTime()) {
    return `Ayer ${formattedTime}`; // Ayer
  } else {
    // Obtener nombre del mes en español
    const months = [
      'ene',
      'feb',
      'mar',
      'abr',
      'may',
      'jun',
      'jul',
      'ago',
      'sep',
      'oct',
      'nov',
      'dic',
    ];
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    return `${day} de ${month} de ${year} ${formattedTime}`; // Fecha completa para días anteriores a ayer
  }
}
