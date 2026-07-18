// URL base de la API
const API_URL = 'https://rickandmortyapi.com/api';

// Variables globales
let allCharacters = [];
let displayedCharacters = []; 
let currentSort = { column: null, direction: 'asc' }; 

// Función para obtener los personajes
async function getCharacters() {
    try {
        const response = await fetch(`${API_URL}/character`);
        const data = await response.json();
        allCharacters = data.results; 
        displayedCharacters = [...allCharacters]; 
        renderCharacters(displayedCharacters); 
    } catch (error) {
        console.error("Error al cargar los personajes. ¿Estás offline?", error);
    }
}

// Función para pintar la tabla
function renderCharacters(characters) {
    const tbody = document.getElementById('characters-body');
    tbody.innerHTML = ''; 

    if (characters.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 20px; color: #666;">No se encontraron personajes.</td></tr>';
        return;
    }

    characters.forEach(char => {
        const tr = document.createElement('tr');
        const type = char.type === "" ? "Desconocido" : char.type;

        tr.innerHTML = `
            <td>${char.id}</td>
            <td>${char.name}</td>
            <td>${char.species}</td>
            <td>${char.gender}</td>
            <td>${type}</td>
            <td>
                <button class="btn-nav btn-outline" onclick="viewDetails(${char.id})">Ver Detalles</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Buscador en tiempo real
function setupSearch() {
    const searchInput = document.getElementById('search-character');
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        
        displayedCharacters = allCharacters.filter(char => 
            char.name.toLowerCase().includes(searchTerm)
        );
        
        applySort(); 

        renderCharacters(displayedCharacters);
    });
}

// Lógica principal para ordenar los datos
function applySort() {
    if (!currentSort.column) return;

    displayedCharacters.sort((a, b) => {
        let valA = a[currentSort.column];
        let valB = b[currentSort.column];

        if (currentSort.column === 'type') {
            valA = valA === "" ? "Desconocido" : valA;
            valB = valB === "" ? "Desconocido" : valB;
        }

        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();

        if (valA < valB) return currentSort.direction === 'asc' ? -1 : 1;
        if (valA > valB) return currentSort.direction === 'asc' ? 1 : -1;
        return 0;
    });
}

// Configuración de los clics en las cabeceras de la tabla
function setupSorting() {

    const headers = document.querySelectorAll('th[data-sort]');
    
    headers.forEach(header => {

        header.style.userSelect = 'none';

        header.addEventListener('click', () => {
            const column = header.getAttribute('data-sort');

            if (currentSort.column === column) {
                currentSort.direction = currentSort.direction === 'asc' ? 'desc' : 'asc';
            } else {
                currentSort.column = column;
                currentSort.direction = 'asc';
            }

            headers.forEach(h => {
                let text = h.textContent.replace(' ↑', '').replace(' ↓', '').replace(' ↕', '');
                if (h.getAttribute('data-sort') === column) {
                    h.textContent = `${text} ${currentSort.direction === 'asc' ? '↑' : '↓'}`;
                } else if (h.getAttribute('data-sort')) {
                    h.textContent = `${text} ↕`;
                }
            });
            
            applySort();
            renderCharacters(displayedCharacters);
        });
    });
}

// Variable para saber qué personaje está abierto en el modal
let currentViewedCharacterId = null;

// Función para ver los detalles en el Modal
function viewDetails(id) {
    currentViewedCharacterId = id;
    const character = allCharacters.find(char => char.id === id);
    if (!character) return;

    const modal = document.getElementById('character-modal');
    
    document.getElementById('modal-data').style.display = 'block';
    document.getElementById('modal-edit-form').style.display = 'none';
    
    const editBtn = document.getElementById('edit-btn');
    editBtn.textContent = 'Editar';
    editBtn.className = 'btn-nav'; 

    const modalImg = document.getElementById('modal-image');
    modalImg.src = character.image;
    modalImg.alt = `Foto de ${character.name}`;
    
    document.getElementById('modal-name').textContent = character.name;
    
    const statusIcon = character.status === 'Alive' ? '🟢' : character.status === 'Dead' ? '🔴' : '⚪';
    document.getElementById('modal-species').innerHTML = `
        <strong>Estado:</strong> ${statusIcon} ${character.status} <br><br>
        <strong>Especie:</strong> ${character.species} <br><br>
        <strong>Género:</strong> ${character.gender} <br><br>
        <strong>Origen:</strong> ${character.origin.name}
    `;

    modal.showModal();
}

// Función para cambiar entre "Ver texto" y "Editar formulario"
function toggleEditMode() {
    const character = allCharacters.find(char => char.id === currentViewedCharacterId);
    if (!character) return;

    const dataDiv = document.getElementById('modal-data');
    const formDiv = document.getElementById('modal-edit-form');
    const editBtn = document.getElementById('edit-btn');

    if (dataDiv.style.display !== 'none') {
        dataDiv.style.display = 'none';
        formDiv.style.display = 'block';
        
        editBtn.textContent = 'Guardar';
        editBtn.className = 'btn-primary'; 

        formDiv.innerHTML = `
            <div class="input-group" style="text-align: left; margin-bottom: 10px;">
                <label>Nombre:</label>
                <input type="text" id="edit-name" value="${character.name}">
            </div>
            <div class="input-group" style="text-align: left; margin-bottom: 10px;">
                <label>Especie:</label>
                <input type="text" id="edit-species" value="${character.species}">
            </div>
            <div class="input-group" style="text-align: left; margin-bottom: 10px;">
                <label>Género:</label>
                <input type="text" id="edit-gender" value="${character.gender}">
            </div>
        `;
    } else {

        character.name = document.getElementById('edit-name').value;
        character.species = document.getElementById('edit-species').value;
        character.gender = document.getElementById('edit-gender').value;

        applySort(); 
        renderCharacters(displayedCharacters);
        
        viewDetails(character.id);
    }
}

// Configuración de los botones del modal
function setupModal() {
    const modal = document.getElementById('character-modal');
    const closeBtn = document.getElementById('close-modal');
    const editBtn = document.getElementById('edit-btn');

    if (closeBtn && modal) {
        closeBtn.addEventListener('click', () => {
            modal.close();
        });
    }

    if (editBtn) {
        editBtn.addEventListener('click', toggleEditMode);
    }
}

// Función para configurar el Modo Claro/Oscuro
function setupTheme() {
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (!themeToggleBtn) return;

    const currentTheme = localStorage.getItem('theme');
    if (currentTheme === 'dark') {
        document.body.classList.add('dark-theme');
    }

    themeToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark-theme');
        
        if (document.body.classList.contains('dark-theme')) {
            localStorage.setItem('theme', 'dark');
        } else {
            localStorage.setItem('theme', 'light');
        }
    });
}

// Registro del Service Worker para funcionamiento Offline
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('Service Worker registrado con éxito:', registration.scope);
            })
            .catch(error => {
                console.log('Fallo al registrar el Service Worker:', error);
            });
    });
}

// Inicializamos todo cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    if(document.getElementById('characters-table')) {
        getCharacters();
        setupSearch();
        setupSorting();
        setupModal();
        setupTheme();
    }
});