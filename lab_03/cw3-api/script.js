const searchInput = document.getElementById('searchInput');
const sortSelect = document.getElementById('sortSelect');
const tableBody = document.getElementById('tableBody');

let originalProducts = [];

function renderTable(productsList) {
    tableBody.innerHTML = '';

    productsList.forEach(function (product) {
        const row = document.createElement('tr');

        const imgCell = document.createElement('td');
        const img = document.createElement('img');
        img.src = product.thumbnail;
        img.alt = product.title;
        imgCell.appendChild(img);
        
        const titleCell = document.createElement('td');
        titleCell.textContent = product.title;

        const descCell = document.createElement('td');
        descCell.textContent = product.description;

        row.appendChild(imgCell);
        row.appendChild(titleCell);
        row.appendChild(descCell);

        tableBody.appendChild(row);
    });
}


async function fetchProducts() {
    const response = await fetch('https://dummyjson.com/products');

    const data = await response.json();

    originalProducts = data.products.slice(0,30);
    renderTable(originalProducts);
}

fetchProducts();


function updateTable() {
    const query = searchInput.value.toLowerCase();
    const sortMode = sortSelect.value;

    const result = originalProducts.filter(function (product) {
        const titleMatch = product.title.toLowerCase().includes(query);
        const descMatch = product.description.toLowerCase().includes(query);
        return titleMatch || descMatch;
    });

    if (sortMode === 'name-asc') {
        result.sort(function (a, b) {
            return a.title.localeCompare(b.title);
        });
    } else if (sortMode === 'name-desc') {
        result.sort(function (a, b) {
            return b.title.localeCompare(a.title);
        });
    }
    renderTable(result);
}

searchInput.addEventListener('input', updateTable);
sortSelect.addEventListener('change', updateTable);