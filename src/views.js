import { getGames, getGenres, getGame, getScreenshots } from './api.js';
import { esc, img, formatDate, metaClass } from './utils.js';

const app = () => document.getElementById('app');

const skeletons = (n = 8) =>
  Array.from({ length: n }, () => `<div class="card card--skeleton"><div class="card__img"></div><div class="card__body"><i></i><i></i></div></div>`).join('');

function errorBox(err) {
  return `
    <div class="state">
      <div class="state__icon">⚠️</div>
      <h2>Ups, ada masalah</h2>
      <p>${esc(err.message)}</p>
      <button class="btn" onclick="location.reload()">Muat ulang</button>
    </div>`;
}

function gameCard(g) {
  const score = g.metacritic;
  return `
    <a class="card" href="#/game/${g.id}">
      <div class="card__img">
        ${g.background_image
          ? `<img src="${esc(img(g.background_image))}" alt="${esc(g.name)}" loading="lazy" />`
          : `<div class="card__noimg">Tidak ada gambar</div>`}
        ${score ? `<span class="meta ${metaClass(score)}">${score}</span>` : ''}
      </div>
      <div class="card__body">
        <h3 class="card__title">${esc(g.name)}</h3>
        <div class="card__row">
          <span>★ ${g.rating ? g.rating.toFixed(1) : '–'}</span>
          <span>${g.released ? g.released.slice(0, 4) : 'TBA'}</span>
        </div>
        <div class="tags">
          ${(g.genres || []).slice(0, 2).map((x) => `<span class="tag">${esc(x.name)}</span>`).join('')}
        </div>
      </div>
    </a>`;
}


export async function listView({ query = '' } = {}) {
  const isSearch = Boolean(query);
  const state = { page: 1, ordering: '-added', genre: '', loading: false };

  app().innerHTML = `
    <section class="hero">
      ${isSearch
        ? `<h1>Hasil pencarian</h1><p>Menampilkan game untuk <b>“${esc(query)}”</b></p>`
        : `<h1>Temukan game favoritmu</h1><p>Jelajahi ribuan game dari berbagai platform dan genre.</p>`}
    </section>

    <section class="toolbar">
      <div class="chips" id="chips"></div>
      <label class="select">
        <span>Urutkan</span>
        <select id="ordering">
          <option value="-added">Terpopuler</option>
          <option value="-rating">Rating tertinggi</option>
          <option value="-metacritic">Metacritic</option>
          <option value="-released">Rilis terbaru</option>
          <option value="name">Nama (A–Z)</option>
        </select>
      </label>
    </section>

    <section class="grid" id="grid">${skeletons()}</section>
    <div class="more" id="more"></div>
  `;

  const grid = document.getElementById('grid');
  const more = document.getElementById('more');
  const chips = document.getElementById('chips');

  async function load(reset = false) {
    if (state.loading) return;
    state.loading = true;
    if (reset) {
      state.page = 1;
      grid.innerHTML = skeletons();
    }
    more.innerHTML = '';

    try {
      const data = await getGames({
        page: state.page,
        pageSize: 20,
        ordering: state.ordering,
        genres: state.genre,
        search: query,
      });

      if (reset) grid.innerHTML = '';
      if (!data.results.length && state.page === 1) {
        grid.innerHTML = `
          <div class="state state--wide">
            <div class="state__icon">🔍</div>
            <h2>Game tidak ditemukan</h2>
            <p>Coba kata kunci atau filter yang lain.</p>
          </div>`;
      } else {
        grid.insertAdjacentHTML('beforeend', data.results.map(gameCard).join(''));
      }

      if (data.next) {
        more.innerHTML = `<button class="btn btn--ghost" id="more-btn">Muat lebih banyak</button>`;
        document.getElementById('more-btn').onclick = () => {
          state.page += 1;
          load();
        };
      }
    } catch (err) {
      grid.innerHTML = errorBox(err);
    } finally {
      state.loading = false;
    }
  }

  try {
    const { results } = await getGenres();
    chips.innerHTML =
      `<button class="chip is-active" data-genre="">Semua</button>` +
      results.map((g) => `<button class="chip" data-genre="${g.id}">${esc(g.name)}</button>`).join('');
    chips.onclick = (e) => {
      const btn = e.target.closest('.chip');
      if (!btn) return;
      chips.querySelectorAll('.chip').forEach((c) => c.classList.remove('is-active'));
      btn.classList.add('is-active');
      state.genre = btn.dataset.genre;
      load(true);
    };
  } catch (err) {
    chips.innerHTML = '';
  }

  document.getElementById('ordering').onchange = (e) => {
    state.ordering = e.target.value;
    load(true);
  };

  load(true);
}

export async function detailView({ id }) {
  app().innerHTML = `<div class="detail-loading"><div class="spinner"></div></div>`;

  try {
    const [g, shots] = await Promise.all([getGame(id), getScreenshots(id)]);
    const platforms = (g.platforms || []).map((p) => p.platform.name);
    const requirement = g.platforms?.find((p) => p.platform.slug === 'pc')?.requirements;

    document.title = `${g.name} · GameVault`;

    app().innerHTML = `
      <a href="javascript:history.back()" class="back">← Kembali</a>

      <section class="detail-hero" style="--bg:url('${esc(g.background_image || '')}')">
        <div class="detail-hero__shade">
          <div class="tags">${(g.genres || []).map((x) => `<span class="tag">${esc(x.name)}</span>`).join('')}</div>
          <h1>${esc(g.name)}</h1>
          <div class="detail-hero__stats">
            <span class="stat">★ <b>${g.rating ? g.rating.toFixed(1) : '–'}</b> <small>/ 5 (${g.ratings_count} ulasan)</small></span>
            ${g.metacritic ? `<span class="meta ${metaClass(g.metacritic)} meta--lg">${g.metacritic}</span><small>Metacritic</small>` : ''}
          </div>
        </div>
      </section>

      <div class="detail-layout">
        <article class="panel">
          <h2>Tentang game ini</h2>
          <p class="desc">${esc(g.description_raw || 'Belum ada deskripsi.')}</p>

          ${shots.results.length ? `
            <h2>Screenshot</h2>
            <div class="shots">
              ${shots.results.slice(0, 6).map((s) => `
                <a href="${esc(s.image)}" target="_blank" rel="noopener">
                  <img src="${esc(img(s.image, 640))}" alt="Screenshot ${esc(g.name)}" loading="lazy" />
                </a>`).join('')}
            </div>` : ''}
        </article>

        <aside class="panel info">
          <dl>
            <dt>Tanggal rilis</dt><dd>${formatDate(g.released)}</dd>
            <dt>Pengembang</dt><dd>${esc((g.developers || []).map((d) => d.name).join(', ') || '–')}</dd>
            <dt>Penerbit</dt><dd>${esc((g.publishers || []).map((d) => d.name).join(', ') || '–')}</dd>
            <dt>Platform</dt><dd>${esc(platforms.join(', ') || '–')}</dd>
            <dt>Rating usia</dt><dd>${esc(g.esrb_rating?.name || '–')}</dd>
            <dt>Waktu bermain</dt><dd>${g.playtime ? `± ${g.playtime} jam` : '–'}</dd>
          </dl>
          ${g.website ? `<a class="btn" href="${esc(g.website)}" target="_blank" rel="noopener">Situs resmi ↗</a>` : ''}
          ${requirement?.minimum ? `
            <details class="req">
              <summary>Spesifikasi PC</summary>
              <p>${esc(requirement.minimum)}</p>
              ${requirement.recommended ? `<p>${esc(requirement.recommended)}</p>` : ''}
            </details>` : ''}
        </aside>
      </div>
    `;
  } catch (err) {
    app().innerHTML = `<a href="#/" class="back">← Beranda</a>${errorBox(err)}`;
  }
}
