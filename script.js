const SAMPLE_MOVIES = [
  { id: 1, title: "Skyline Runners", year: 2023, rating: 7.8, genres: ["Action", "Sci-Fi"], poster: "https://via.placeholder.com/300x450?text=Skyline+Runners", summary: "High-octane sci-fi thriller." },
  { id: 2, title: "The Quiet Orchard", year: 2021, rating: 8.3, genres: ["Drama"], poster: "https://via.placeholder.com/300x450?text=The+Quiet+Orchard", summary: "An intimate family drama." },
  { id: 3, title: "Midnight Bake-Off", year: 2024, rating: 6.9, genres: ["Comedy", "Family"], poster: "https://via.placeholder.com/300x450?text=Midnight+Bake-Off", summary: "A sweet comedy about bakers." },
  { id: 4, title: "Neon Tide", year: 2022, rating: 7.1, genres: ["Thriller", "Mystery"], poster: "https://via.placeholder.com/300x450?text=Neon+Tide", summary: "A moody coastal mystery." },
  { id: 5, title: "Portraits of Elsewhere", year: 2020, rating: 8.7, genres: ["Documentary"], poster: "https://via.placeholder.com/300x450?text=Portraits+of+Elsewhere", summary: "Documentary about artists." }
];

let movies = [...SAMPLE_MOVIES];
let query = "";
let selectedGenre = "All";
let sortBy = "popular";
let page = 1;
const perPage = 8;
let favorites = JSON.parse(localStorage.getItem("movie-favs") ?? "[]");

const $ = id => document.getElementById(id);

const grid = $("movieGrid");
const searchInput = $("searchInput");
const genreFilter = $("genreFilter");
const sortSelect = $("sortBy");
const reloadBtn = $("reloadBtn");
const resultsCount = $("resultsCount");
const prevPage = $("prevPage");
const nextPage = $("nextPage");
const pageInfo = $("pageInfo");

const modal = $("modal");
const modalPoster = $("modalPoster");
const modalTitle = $("modalTitle");
const modalMeta = $("modalMeta");
const modalSummary = $("modalSummary");
const favBtn = $("favBtn");
const closeModal = $("closeModal");

const render = () => {
  let filtered = movies.filter(
    ({ title, summary }) => `${title} ${summary}`.toLowerCase().includes(query.toLowerCase())
  );
  if (selectedGenre !== "All") {
    filtered = filtered.filter(({ genres }) => genres.includes(selectedGenre));
  }

  filtered.sort((a, b) => {
    if (sortBy === "popular") return b.rating - a.rating;
    if (sortBy === "newest") return b.year - a.year;
    return a.year - b.year;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  page = Math.min(page, totalPages);
  const pageItems = filtered.slice((page - 1) * perPage, page * perPage);

  grid.innerHTML = pageItems.map(({ id, title, year, rating, genres, poster, summary }) => `
    <div class="bg-white rounded-2xl shadow-lg overflow-hidden flex flex-col transition hover:scale-105 hover:shadow-2xl">
      <img src="${poster}" class="w-full h-64 object-cover">
      <div class="p-4 flex-1 flex flex-col">
        <div class="flex justify-between items-start">
          <div>
            <h3 class="text-lg font-semibold">${title}</h3>
            <p class="text-sm text-gray-500">${year} • ${genres.join(", ")}</p>
          </div>
          <div class="text-right">
            <div class="text-sm font-medium">⭐ ${rating}</div>
            <button class="mt-2 p-1 rounded-full border ${favorites.includes(id) ? 'bg-yellow-100 border-yellow-300' : 'bg-white'} transition"
              data-fav="${id}">
              ${favorites.includes(id) ? '♥' : '♡'}
            </button>
          </div>
        </div>
        <p class="text-sm text-gray-600 mt-3">${summary}</p>
        <div class="mt-auto pt-4 flex gap-2">
          <button class="px-3 py-2 rounded-lg border hover:shadow-sm text-sm transition" data-details="${id}">Details</button>
        </div>
      </div>
    </div>
  `).join("");

  resultsCount.textContent = `Showing ${filtered.length} result(s)`;
  pageInfo.textContent = `${page} / ${totalPages}`;

  document.querySelectorAll("[data-fav]").forEach(btn =>
    btn.onclick = () => toggleFav(Number(btn.dataset.fav))
  );
  document.querySelectorAll("[data-details]").forEach(btn =>
    btn.onclick = () => openModal(Number(btn.dataset.details))
  );
};

const toggleFav = id => {
  favorites = favorites.includes(id)
    ? favorites.filter(x => x !== id)
    : [...favorites, id];
  localStorage.setItem("movie-favs", JSON.stringify(favorites));
  render();
};

const openModal = id => {
  const m = movies.find(x => x.id === id);
  if (!m) return;
  modalPoster.src = m.poster;
  modalTitle.textContent = `${m.title} (${m.year})`;
  modalMeta.textContent = `${m.genres.join(', ')} • ⭐ ${m.rating}`;
  modalSummary.textContent = m.summary;
  favBtn.textContent = favorites.includes(m.id) ? "Unfavourite" : "Favourite";
  favBtn.onclick = () => { toggleFav(m.id); openModal(m.id); };
  modal.classList.remove("hidden");
  modal.classList.add("flex");
};

closeModal.onclick = () => modal.classList.add("hidden");

searchInput.oninput = e => { query = e.target.value; page = 1; render(); };
sortSelect.onchange = e => { sortBy = e.target.value; render(); };
reloadBtn.onclick = () => { movies = [...SAMPLE_MOVIES]; render(); };
prevPage.onclick = () => { page = Math.max(1, page - 1); render(); };
nextPage.onclick = () => { page++; render(); };

const allGenres = ["All", ...new Set(movies.flatMap(({ genres }) => genres))];
genreFilter.innerHTML = allGenres.map(g => `<option>${g}</option>`).join("");
genreFilter.onchange = e => { selectedGenre = e.target.value; render(); };

render();