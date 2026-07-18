// URL base de la API
const API_URL = 'https://rickandmortyapi.com/api';

// Variables globales para episodios
let allEpisodes = [];
let displayedEpisodes = []; 
let currentSort = { column: null, direction: 'asc' }; 

// Función para obtener los episodios desde la API
async function getEpisodes() {
    try {
        const response = await fetch(`${API_URL}/episode`);
        const data = await response.json();
        allEpisodes = data.results; 
        displayedEpisodes = [...allEpisodes]; 
        renderEpisodes(displayedEpisodes); 
    } catch (error) {
        console.error("Error al cargar los episodios. ¿Estás offline?", error);
    }
}

// Función para pintar la tabla de episodios
function renderEpisodes(episodes) {
    const tbody = document.getElementById('episodes-body');
    tbody.innerHTML = ''; 

    if (episodes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 20px; color: #666;">No se encontraron episodios.</td></tr>';
        return;
    }

    episodes.forEach(ep => {
        const tr = document.createElement('tr');
        
        tr.innerHTML = `
            <td>${ep.id}</td>
            <td>${ep.name}</td>
            <td>${ep.air_date}</td>
            <td>${ep.episode}</td>
            <td>
                <button class="btn-nav btn-outline" onclick="viewDetails(${ep.id})">Ver Detalles</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Buscador en tiempo real de episodios
function setupSearch() {
    const searchInput = document.getElementById('search-episode');
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();

        displayedEpisodes = allEpisodes.filter(ep => 
            ep.name.toLowerCase().includes(searchTerm)
        );
        
        applySort(); 
        renderEpisodes(displayedEpisodes);
    });
}

// Lógica principal para ordenar los datos
function applySort() {
    if (!currentSort.column) return;

    displayedEpisodes.sort((a, b) => {
        let valA = a[currentSort.column];
        let valB = b[currentSort.column];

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
            renderEpisodes(displayedEpisodes);
        });
    });
}

// Variable para saber qué episodio está abierto en el modal
let currentViewedEpisodeId = null;

// Función para ver los detalles en el Modal
function viewDetails(id) {
    currentViewedEpisodeId = id;
    const episode = allEpisodes.find(ep => ep.id === id);
    if (!episode) return;

    const modal = document.getElementById('episode-modal');
    
    document.getElementById('modal-data').style.display = 'block';
    document.getElementById('modal-edit-form').style.display = 'none';
    
    const editBtn = document.getElementById('edit-btn');
    editBtn.textContent = 'Editar';
    editBtn.className = 'btn-nav'; 

    document.getElementById('modal-name').textContent = episode.name;
    
    document.getElementById('modal-details').innerHTML = `
        <strong>Fecha de Emisión:</strong> ${episode.air_date} <br><br>
        <strong>Código:</strong> ${episode.episode} <br><br>
        <strong>Total de personajes que aparecen:</strong> ${episode.characters.length}
    `;

    modal.showModal();
}

// Función para cambiar entre "Ver texto" y "Editar formulario"
function toggleEditMode() {
    const episode = allEpisodes.find(ep => ep.id === currentViewedEpisodeId);
    if (!episode) return;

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
                <label>Nombre del Episodio:</label>
                <input type="text" id="edit-name" value="${episode.name}">
            </div>
            <div class="input-group" style="text-align: left; margin-bottom: 10px;">
                <label>Fecha de Emisión:</label>
                <input type="text" id="edit-air-date" value="${episode.air_date}">
            </div>
            <div class="input-group" style="text-align: left; margin-bottom: 10px;">
                <label>Código (Ej. S01E01):</label>
                <input type="text" id="edit-code" value="${episode.episode}">
            </div>
        `;
    } else {
        episode.name = document.getElementById('edit-name').value;
        episode.air_date = document.getElementById('edit-air-date').value;
        episode.episode = document.getElementById('edit-code').value;

        applySort(); 
        renderEpisodes(displayedEpisodes);
        
        viewDetails(episode.id);
    }
}

// Configuración de los botones del modal
function setupModal() {
    const modal = document.getElementById('episode-modal');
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
    if(document.getElementById('episodes-table')) {
        getEpisodes();
        setupSearch();
        setupSorting();
        setupModal();
        setupTheme();
    }
});