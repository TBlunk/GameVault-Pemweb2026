import './style.css';
import { listView, detailView } from './views.js';
import { debounce } from './utils.js';

function router() {
  const hash = location.hash.slice(1) || '/';
  const [path, qs = ''] = hash.split('?');
  const params = new URLSearchParams(qs);

  window.scrollTo({ top: 0 });
  document.title = 'GameVault · Katalog Game';

  const searchInput = document.getElementById('search-input');

  if (path.startsWith('/game/')) {
    detailView({ id: path.split('/')[2] });
  } else if (path === '/search') {
    const q = params.get('q') || '';
    if (document.activeElement !== searchInput) searchInput.value = q;
    listView({ query: q });
  } else {
    if (document.activeElement !== searchInput) searchInput.value = '';
    listView();
  }
}

const form = document.getElementById('search-form');
const input = document.getElementById('search-input');

function goSearch() {
  const q = input.value.trim();
  location.hash = q ? `#/search?q=${encodeURIComponent(q)}` : '#/';
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  goSearch();
});
input.addEventListener('input', debounce(goSearch, 600));

window.addEventListener('hashchange', router);
router();
