// Interface translations.
// The built-in i18n API always follows the browser language, while here the user
// can choose one, so the interface strings live in this file. The _locales folder
// only holds the description shown on the browser's extensions page.

/** Supported languages and their native names. */
export const LANGUAGES = {
  en: "English",
  ru: "Русский",
  fr: "Français",
  es: "Español",
};

const MESSAGES = {
  en: {
    settings: "Settings",
    back: "Back",
    quality: "Video quality",
    high: "high",
    medium: "medium",
    low: "low",
    download: "download",
    label: "User label",
    labelHint: "Use it to find your videos in the web interface.",
    randomLabel: "Random label",
    language: "Language",
    idle: "Status: Waiting",
    starting: "Sending the request…",
    waiting: "Waiting for the download to start…",
    done: "The video is ready:",
    startError: "Could not start the download.",
    downloadError: "An error occurred during the download.",
    connectionError: "Lost connection to the server.",
    pageError: "Videos cannot be downloaded from this page.",
  },
  ru: {
    settings: "Настройки",
    back: "Назад",
    quality: "Качество видео",
    high: "высокое",
    medium: "среднее",
    low: "низкое",
    download: "скачать",
    label: "Метка пользователя",
    labelHint: "По ней можно найти свои видео в веб-интерфейсе.",
    randomLabel: "Случайная метка",
    language: "Язык",
    idle: "Статус: Ожидание",
    starting: "Отправка запроса…",
    waiting: "Ожидание начала загрузки…",
    done: "Видео готово:",
    startError: "Не удалось начать загрузку.",
    downloadError: "Во время загрузки произошла ошибка.",
    connectionError: "Потеряна связь с сервером.",
    pageError: "С этой страницы нельзя загрузить видео.",
  },
  fr: {
    settings: "Paramètres",
    back: "Retour",
    quality: "Qualité de la vidéo",
    high: "haute",
    medium: "moyenne",
    low: "basse",
    download: "télécharger",
    label: "Étiquette de l’utilisateur",
    labelHint: "Elle permet de retrouver vos vidéos dans l’interface web.",
    randomLabel: "Étiquette aléatoire",
    language: "Langue",
    idle: "Statut : En attente",
    starting: "Envoi de la requête…",
    waiting: "En attente du début du téléchargement…",
    done: "La vidéo est prête :",
    startError: "Impossible de lancer le téléchargement.",
    downloadError: "Une erreur s’est produite pendant le téléchargement.",
    connectionError: "Connexion au serveur perdue.",
    pageError: "Impossible de télécharger une vidéo depuis cette page.",
  },
  es: {
    settings: "Ajustes",
    back: "Atrás",
    quality: "Calidad del vídeo",
    high: "alta",
    medium: "media",
    low: "baja",
    download: "descargar",
    label: "Etiqueta de usuario",
    labelHint: "Permite encontrar tus vídeos en la interfaz web.",
    randomLabel: "Etiqueta aleatoria",
    language: "Idioma",
    idle: "Estado: En espera",
    starting: "Enviando la solicitud…",
    waiting: "Esperando a que empiece la descarga…",
    done: "El vídeo está listo:",
    startError: "No se pudo iniciar la descarga.",
    downloadError: "Se produjo un error durante la descarga.",
    connectionError: "Se perdió la conexión con el servidor.",
    pageError: "No se pueden descargar vídeos de esta página.",
  },
};

let current = "en";

/** Returns the browser language if it is supported, English otherwise. */
export function detectLanguage() {
  const code = navigator.language.slice(0, 2).toLowerCase();
  return code in LANGUAGES ? code : "en";
}

/** Returns the string with the given key in the current language. */
export const t = (key) => MESSAGES[current][key];

/**
 * Switches the language and translates the page:
 * data-i18n sets the text of an element, data-i18n-title its tooltip and accessible name.
 */
export function setLanguage(language) {
  current = language;
  document.documentElement.lang = language;
  for (const element of document.querySelectorAll("[data-i18n]")) {
    element.textContent = t(element.dataset.i18n);
  }
  for (const element of document.querySelectorAll("[data-i18n-title]")) {
    element.title = t(element.dataset.i18nTitle);
    element.setAttribute("aria-label", element.title);
  }
}
