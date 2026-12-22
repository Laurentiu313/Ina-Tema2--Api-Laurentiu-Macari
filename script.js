const API_URL = 'https://randomuser.me/api/';

// Selectarea elementelor din DOM
const fetchBtn = document.getElementById('fetch-btn');
const loadingIndicator = document.getElementById('loading-indicator');
const errorBanner = document.getElementById('error-banner');
const errorMessageEl = document.getElementById('error-message');
const userProfile = document.getElementById('user-profile');

const avatarEl = document.getElementById('user-avatar');
const genderEl = document.getElementById('user-gender');
const nameEl = document.getElementById('user-name');
const emailEl = document.getElementById('user-email');
const phoneEl = document.getElementById('user-phone');
const cityEl = document.getElementById('user-city');
const countryEl = document.getElementById('user-country');

/**
 * Formatează un șir de caractere în Title Case (prima literă mare la fiecare cuvânt).
 * Gestionează corect atât spațiile, cât și cratimele (ex: "new york", "jean-luc").
 * @param {string} str
 * @returns {string}
 */
function toTitleCase(str) {
  if (!str) return '-';
  return str
    .toLowerCase()
    .replace(/(^|[\s-])\S/g, (match) => match.toUpperCase());
}

/**
 * Golește datele vechi din card și le înlocuiește cu placeholder-uri.
 * Previne afișarea informațiilor expirate în caz de eroare.
 */
function clearUserData() {
  avatarEl.src = '';
  avatarEl.alt = 'Fără fotografie de profil';
  genderEl.textContent = '-';
  genderEl.classList.remove('male', 'female');
  nameEl.textContent = '-';
  emailEl.textContent = '-';
  phoneEl.textContent = '-';
  cityEl.textContent = '-';
  countryEl.textContent = '-';
}

/**
 * Declanșează o animație lină de tip fade-in pentru profilul nou încărcat.
 */
function triggerFadeIn() {
  if (typeof userProfile.animate === 'function') {
    userProfile.animate(
      [
        { opacity: 0, transform: 'translateY(10px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ],
      {
        duration: 400,
        easing: 'ease-out',
        fill: 'forwards'
      }
    );
  }
}

/**
 * Actualizează interfața cu datele utilizatorului primit din API.
 * @param {Object} user - Obiectul results[0] returnat de API
 */
function renderUser(user) {
  const firstName = toTitleCase(user.name?.first);
  const lastName = toTitleCase(user.name?.last);
  const fullName = `${firstName} ${lastName}`.trim();

  avatarEl.src = user.picture?.large || '';
  avatarEl.alt = `Fotografie de profil pentru ${fullName}`;

  nameEl.textContent = fullName;
  emailEl.textContent = user.email || '-';
  phoneEl.textContent = user.phone || '-';
  cityEl.textContent = toTitleCase(user.location?.city);
  countryEl.textContent = toTitleCase(user.location?.country);

  // Actualizare badge pentru gen (Male / Female)
  const genderValue = (user.gender || '').toLowerCase();
  genderEl.textContent = toTitleCase(genderValue);
  genderEl.classList.remove('male', 'female');
  if (genderValue === 'male' || genderValue === 'female') {
    genderEl.classList.add(genderValue);
  }
}

/**
 * Preia un utilizator aleator de la Random User API.
 */
async function loadRandomUser() {
  // Stare de încărcare: afișăm loader-ul, dezactivăm butonul, ascundem profilul vechi și erorile
  loadingIndicator.classList.remove('hidden');
  fetchBtn.disabled = true;
  userProfile.classList.add('hidden');
  errorBanner.classList.add('hidden');

  console.log('[API] Pornire cerere către:', API_URL);

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`Răspuns invalid de la server (HTTP ${response.status}).`);
    }

    const data = await response.json();
    console.log('[API] Date primite cu succes:', data);

    if (!data.results || data.results.length === 0) {
      throw new Error('API-ul nu a returnat date pentru utilizator.');
    }

    const user = data.results[0];
    renderUser(user);

    // Afișăm profilul și pornim animația de fade-in
    userProfile.classList.remove('hidden');
    triggerFadeIn();
  } catch (error) {
    console.error('[API] Eroare la preluare:', error);

    // Ascundem complet profilul și ștergem datele vechi din DOM
    userProfile.classList.add('hidden');
    clearUserData();

    const fallbackMsg = 'Nu s-au putut prelua datele. Verifică conexiunea la internet.';
    if (errorMessageEl) {
      errorMessageEl.textContent = error.message || fallbackMsg;
    } else {
      errorBanner.textContent = `Eroare: ${error.message || fallbackMsg}`;
    }
    errorBanner.classList.remove('hidden');
  } finally {
    // Oprim starea de încărcare și reactivăm butonul indiferent de rezultat
    loadingIndicator.classList.add('hidden');
    fetchBtn.disabled = false;
  }
}

// Evenimente
fetchBtn.addEventListener('click', loadRandomUser);
document.addEventListener('DOMContentLoaded', loadRandomUser);