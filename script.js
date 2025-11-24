const cardContainer = document.querySelector(".card-container");
const searchInput = document.getElementById("busca");
const searchButton = document.getElementById("botao-buscar");
const quoteElement = document.getElementById("quote");
const selectContainer = document.querySelector(".select-container");
let allData = [];

function typeWriter(element) {
    const text = element.dataset.text || element.innerHTML;
    element.dataset.text = text;
    element.innerHTML = "";
    element.classList.remove("typing-done");
    let i = 0;

    const interval = setInterval(() => {
        if (i < text.length) {
            element.innerHTML += text.charAt(i);
            i++;
        } else {
            clearInterval(interval);
            element.classList.add("typing-done");
            setTimeout(() => typeWriter(element), 5000);
        }
    }, 50);
}

async function fetchData() {
  try {
    const response = await fetch("data.json");
    const data = await response.json();
    allData = data; 
    return data;
  } catch (error) {
    console.error("Erro ao buscar os dados:", error);
  }
}

function createBookCard(books) {
  cardContainer.innerHTML = "";

  if (!books || books.length === 0) {
    cardContainer.innerHTML = "<p>Nenhum resultado encontrado.</p>";
    return;
  }

  const bookList = document.createElement("div");
  bookList.classList.add("book-list");

  books.forEach((livro) => {
    const card = document.createElement("article");
    card.classList.add("card");

    card.innerHTML = `
      <div class="card-inner">
        <div class="book-cover">
          <div class="book-cover-content">
            <h3>${livro.titulo}</h3>
            ${livro.nomeSerie && livro.volume ? `<p class="series-info">${livro.nomeSerie} - Vol. ${livro.volume}</p>` : ''}
            <p>${livro["autor(a)"]}</p>
            <p class="release-year">${livro["ano de lançamento"]}</p>
          </div>
        </div>
        <div class.card-content">
          <div class="synopsis">
            <h4>Sinopse</h4>
            <p>${livro.sinopse}</p>
          </div>
        </div>
      </div>
    `;

    bookList.appendChild(card);
  });

  cardContainer.appendChild(bookList);
  adjustFontSizes();
}

function adjustFontSizes() {
  const titles = document.querySelectorAll(".book-cover-content h3");
  titles.forEach(title => {
    let fontSize = 1.8; // Tamanho de fonte inicial em rem
    title.style.fontSize = `${fontSize}rem`;

    while ((title.scrollHeight > title.clientHeight || title.scrollWidth > title.clientWidth) && fontSize > 0.5) {
      fontSize -= 0.1;
      title.style.fontSize = `${fontSize}rem`;
    }
  });
}

function handleSearch() {
  const searchTerm = searchInput.value.toLowerCase();

  if (searchTerm === "") {
    createBookCard(allData);
    return;
  }

  const filteredBooks = allData.filter(livro => 
    livro.titulo.toLowerCase().includes(searchTerm)
  );

  createBookCard(filteredBooks);
}

function getUniqueGeneros() {
  const allGeneros = allData.flatMap(livro => livro.genero);
  return [...new Set(allGeneros)].sort();
}

function createFilterDropdown() {
  const generos = getUniqueGeneros();
  const select = document.createElement("select");
  select.classList.add("filter-select");
  select.innerHTML = `
    <option value="all">Todos</option>
    ${generos.map(genero => `<option value="${genero}">${genero}</option>`).join("")}
  `;
  select.addEventListener("change", (event) => {
    const genero = event.target.value;
    if (genero === "all") {
      createBookCard(allData);
    } else {
      const filteredBooks = allData.filter(livro => livro.genero.includes(genero));
      createBookCard(filteredBooks);
    }
  });
  selectContainer.appendChild(select);
}

async function main() {
  if (quoteElement) {
    typeWriter(quoteElement);
  }
  const data = await fetchData();
  if (data) {
    createBookCard(data);
    createFilterDropdown();
  }
  searchButton.addEventListener("click", handleSearch);

  const searchContainer = document.querySelector(".search-container");
  const clearIcon = document.createElement("span");
  clearIcon.classList.add("clear-icon");
  clearIcon.innerHTML = "&times;";
  searchContainer.appendChild(clearIcon);

  searchInput.addEventListener("input", () => {
    if (searchInput.value.length > 0) {
      clearIcon.style.display = "block";
    } else {
      clearIcon.style.display = "none";
    }
  });

  clearIcon.addEventListener("click", () => {
    searchInput.value = "";
    clearIcon.style.display = "none";
    createBookCard(allData);
    const filterSelect = document.querySelector(".filter-select");
    if (filterSelect) {
      filterSelect.value = "all";
    }
  });
}

main();