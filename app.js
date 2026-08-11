// State Management
let appData = {
    runners: [],
    currentCategory: 'ALL',
    currentGender: 'ALL',
    searchQuery: '',
    selectedRunner: null,
    currentRenderTask: null,
    currentPDF: null
};

// DOM Elements
const searchInput = document.getElementById('search-input');
const categoriesList = document.getElementById('categories-list');
const runnersList = document.getElementById('runners-list');
const welcomeScreen = document.getElementById('welcome-screen');
const canvasWrapper = document.getElementById('canvas-wrapper');
const pdfCanvas = document.getElementById('pdf-canvas');
const viewerHeader = document.getElementById('viewer-header');
const viewerLoader = document.getElementById('viewer-loader');
const runnerTitleName = document.getElementById('runner-title-name');
const runnerTitleMeta = document.getElementById('runner-title-meta');

// Buttons
const btnDownload = document.getElementById('btn-download');
const btnPrint = document.getElementById('btn-print');
const btnToggleResults = document.getElementById('btn-toggle-results');
const btnToggleDiploma = document.getElementById('btn-toggle-diploma');
const panelResults = document.getElementById('panel-results');
const panelDiploma = document.getElementById('panel-diploma');

// Stats Elements
const statTotal = document.getElementById('stat-total');
const statRecord = document.getElementById('stat-record');
const statWinner = document.getElementById('stat-winner');
const statCategories = document.getElementById('stat-categories');

// Initialize App
window.addEventListener('DOMContentLoaded', () => {
    loadData();
    setupEventListeners();
});

// Load JSON data
async function loadData() {
    try {
        showLoader(true, "CARGANDO RESULTADOS...");
        const response = await fetch('data.json');
        if (!response.ok) {
            throw new Error('Error al cargar data.json');
        }
        appData.runners = await response.json();
        
        // Render Dashboard Stats and Filters
        updateDashboard();
        renderCategoryFilters();
        filterAndRenderRunners();
        
        showLoader(false);
    } catch (error) {
        console.error('Error loading data:', error);
        showLoader(true, "ERROR AL CARGAR LOS DATOS. Asegúrese de que el servidor web local está activo.");
    }
}

// Setup Event Listeners
function setupEventListeners() {
    // Search input event
    searchInput.addEventListener('input', (e) => {
        appData.searchQuery = e.target.value;
        filterAndRenderRunners();
    });

    // Gender filter event listeners
    document.querySelectorAll('.gender-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.gender-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            appData.currentGender = btn.dataset.gender;
            filterAndRenderRunners();
        });
    });

    // Download action
    btnDownload.addEventListener('click', () => {
        if (!appData.selectedRunner) return;
        const page = appData.selectedRunner.diploma_page;
        const name = appData.selectedRunner.nombre.replace(/\s+/g, '_').toUpperCase();
        const pdfUrl = `Diplomas_Individual/diploma_pag_${page}.pdf`;
        
        const link = document.createElement('a');
        link.href = pdfUrl;
        link.download = `DIPLOMA_TUNJA_2026_${name}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });

    // Print action (Open in new tab for print/save)
    btnPrint.addEventListener('click', () => {
        if (!appData.selectedRunner) return;
        const page = appData.selectedRunner.diploma_page;
        const pdfUrl = `Diplomas_Individual/diploma_pag_${page}.pdf`;
        window.open(pdfUrl, '_blank');
    });

    // Mobile View Toggle
    btnToggleResults.addEventListener('click', () => {
        switchMobileTab('results');
    });

    btnToggleDiploma.addEventListener('click', () => {
        if (!appData.selectedRunner) {
            alert("Por favor, seleccione un corredor de la lista primero.");
            return;
        }
        switchMobileTab('diploma');
    });

    // Window resize event to adjust canvas width
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            if (appData.selectedRunner) {
                renderDiploma(appData.selectedRunner);
            }
        }, 250); // Debounce resize event
    });
}

// Toggle loader
function showLoader(show, text = "CARGANDO...") {
    if (show) {
        viewerLoader.querySelector('.loader-text').textContent = text;
        viewerLoader.style.display = 'flex';
    } else {
        viewerLoader.style.display = 'none';
    }
}

// Switch Mobile Tabs
function switchMobileTab(tab) {
    if (tab === 'results') {
        panelResults.classList.add('mobile-active');
        panelDiploma.classList.remove('mobile-active');
        btnToggleResults.classList.add('active');
        btnToggleDiploma.classList.remove('active');
    } else {
        panelResults.classList.remove('mobile-active');
        panelDiploma.classList.add('mobile-active');
        btnToggleResults.classList.remove('active');
        btnToggleDiploma.classList.add('active');
    }
}

// Calculate and render global statistics
function updateDashboard() {
    if (appData.runners.length === 0) return;

    // Total participants
    statTotal.textContent = appData.runners.length;

    // Unique Categories
    const categories = new Set(appData.runners.map(r => r.categoria));
    statCategories.textContent = categories.size;

    // Winner & Record (Puesto 1 overall)
    const winner = appData.runners.find(r => r.puesto === 1);
    if (winner) {
        statRecord.textContent = winner.tiempo;
        // Truncate name if it's too long
        let shortName = winner.nombre;
        if (shortName.length > 18) {
            shortName = shortName.substring(0, 16) + '...';
        }
        statWinner.textContent = shortName;
        statWinner.title = winner.nombre; // Tooltip with full name
    }
}

// Render the Category filters at the top
function renderCategoryFilters() {
    const categories = ['ALL'];
    const counts = { 'ALL': appData.runners.length };
    
    // Get unique categories and count runners
    appData.runners.forEach(runner => {
        if (!categories.includes(runner.categoria)) {
            categories.push(runner.categoria);
            counts[runner.categoria] = 0;
        }
        counts[runner.categoria]++;
    });

    // Keep "ALL" at start, sort the rest alphabetically
    const sortedCategories = [
        'ALL',
        ...categories.slice(1).sort((a, b) => a.localeCompare(b))
    ];

    // Clear previous dynamic buttons
    const staticAllBtn = categoriesList.querySelector('[data-category="ALL"]');
    categoriesList.innerHTML = '';
    categoriesList.appendChild(staticAllBtn);
    
    // Set text for "Todas" with count
    staticAllBtn.innerHTML = `Todas <span style="opacity: 0.7; font-size: 0.75rem;">(${counts['ALL']})</span>`;

    sortedCategories.forEach(cat => {
        if (cat === 'ALL') return;
        
        const btn = document.createElement('button');
        btn.className = 'category-btn';
        btn.dataset.category = cat;
        // Show count next to category name
        btn.innerHTML = `${cat} <span style="opacity: 0.7; font-size: 0.75rem;">(${counts[cat]})</span>`;
        
        btn.addEventListener('click', () => {
            // Remove active from all
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            appData.currentCategory = cat;
            filterAndRenderRunners();
        });
        
        categoriesList.appendChild(btn);
    });

    staticAllBtn.addEventListener('click', () => {
        document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
        staticAllBtn.classList.add('active');
        appData.currentCategory = 'ALL';
        filterAndRenderRunners();
    });
}

// Normalize strings for comparison
function cleanString(str) {
    return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

// Filter and render the runners list
function filterAndRenderRunners() {
    const query = cleanString(appData.searchQuery.trim());
    
    // Filter the runners array
    const filteredRunners = appData.runners.filter(runner => {
        // Category Filter
        const matchesCategory = (appData.currentCategory === 'ALL' || runner.categoria === appData.currentCategory);
        
        // Gender Filter
        const matchesGender = (appData.currentGender === 'ALL' || runner.genero === appData.currentGender);
        
        // Search Filter
        const nameMatches = cleanString(runner.nombre).includes(query);
        const bibMatches = runner.dorsal.toString() === query;
        
        return matchesCategory && matchesGender && (nameMatches || bibMatches);
    });

    // Clear list
    runnersList.innerHTML = '';
    
    if (filteredRunners.length === 0) {
        runnersList.innerHTML = `
            <div class="no-results">
                <svg viewBox="0 0 24 24">
                    <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
                </svg>
                <p>No se encontraron corredores que coincidan con la búsqueda.</p>
            </div>
        `;
        return;
    }

    // Separate by gender
    const hombres = filteredRunners.filter(r => r.genero === 'Hombres');
    const damas = filteredRunners.filter(r => r.genero === 'Damas');

    // Sort runners by category/gender rank if a specific category is selected, otherwise by global puesto
    if (appData.currentCategory !== 'ALL') {
        hombres.sort((a, b) => (a.posicion_genero || 999) - (b.posicion_genero || 999));
        damas.sort((a, b) => (a.posicion_genero || 999) - (b.posicion_genero || 999));
    } else {
        hombres.sort((a, b) => a.puesto - b.puesto);
        damas.sort((a, b) => a.puesto - b.puesto);
    }

    // Render groups with section headers if "ALL" is selected
    if (appData.currentGender === 'ALL') {
        if (hombres.length > 0) {
            renderSectionHeader('Hombres', hombres.length);
            hombres.forEach(runner => renderRunnerCard(runner));
        }
        if (damas.length > 0) {
            renderSectionHeader('Damas', damas.length);
            damas.forEach(runner => renderRunnerCard(runner));
        }
    } else if (appData.currentGender === 'Hombres') {
        renderSectionHeader('Hombres', hombres.length);
        hombres.forEach(runner => renderRunnerCard(runner));
    } else if (appData.currentGender === 'Damas') {
        renderSectionHeader('Damas', damas.length);
        damas.forEach(runner => renderRunnerCard(runner));
    }
}

// Render section header divider
function renderSectionHeader(genderName, count) {
    const header = document.createElement('div');
    header.className = `list-section-header ${genderName.toLowerCase()}-header`;
    header.textContent = `${genderName} (${count})`;
    runnersList.appendChild(header);
}

// Render individual runner card
function renderRunnerCard(runner) {
    const card = document.createElement('div');
    card.className = 'runner-card';
    if (appData.selectedRunner && appData.selectedRunner.dorsal === runner.dorsal) {
        card.classList.add('selected');
    }

    // Classify ranking color/style class based on position in gender-category
    if (runner.posicion_genero === 1) {
        card.classList.add('rank-1');
    } else if (runner.posicion_genero === 2) {
        card.classList.add('rank-2');
    } else if (runner.posicion_genero === 3) {
        card.classList.add('rank-3');
    }

    // Use position in category gender group
    const rankText = runner.posicion_genero ? `${runner.posicion_genero}°` : '-';

    card.innerHTML = `
        <div class="runner-left">
            <div class="runner-rank">${rankText}</div>
            <div class="runner-meta">
                <div class="runner-name">${runner.nombre}</div>
                <div class="runner-details">
                    <span class="runner-bib">#${runner.dorsal}</span>
                    <span class="runner-cat">${runner.categoria}</span>
                    <span style="opacity: 0.6;">Pos. Gral: #${runner.puesto}</span>
                </div>
            </div>
        </div>
        <div class="runner-right">
            <div class="runner-time">${runner.tiempo}</div>
            <div class="runner-pace">${runner.ritmo}</div>
        </div>
    `;

    // Click event to show diploma
    card.addEventListener('click', () => {
        document.querySelectorAll('.runner-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        
        appData.selectedRunner = runner;
        renderDiploma(runner);
        
        if (window.innerWidth <= 800) {
            switchMobileTab('diploma');
        }
    });

    runnersList.appendChild(card);
}

// Render the selected runner's diploma using PDF.js
async function renderDiploma(runner) {
    if (!runner.diploma_page) {
        alert("Este corredor no cuenta con un diploma asignado.");
        return;
    }

    showLoader(true, `DESCARGANDO DIPLOMA DE ${runner.nombre.toUpperCase()}...`);
    
    welcomeScreen.style.display = 'none';
    canvasWrapper.style.display = 'none';
    viewerHeader.style.display = 'none';

    // Cancel previous render tasks if running
    if (appData.currentRenderTask) {
        try {
            appData.currentRenderTask.cancel();
        } catch (e) {
            console.log("Canceled previous render task.");
        }
    }

    const pdfUrl = `Diplomas_Individual/diploma_pag_${runner.diploma_page}.pdf`;

    try {
        // Load PDF Document
        const loadingTask = pdfjsLib.getDocument(pdfUrl);
        appData.currentPDF = await loadingTask.promise;
        const page = await appData.currentPDF.getPage(1);
        
        // Calculate rendering scale based on container width
        const container = document.querySelector('.viewer-content');
        const padding = 32; // padding in pixels
        const containerWidth = Math.max(320, container.clientWidth - padding);
        
        // Use 1.0 scale to extract base viewport dimensions
        const baseViewport = page.getViewport({ scale: 1.0 });
        
        // Calculate scale factor (target fits container width)
        const scale = containerWidth / baseViewport.width;
        
        // Adjust viewport with computed scale
        const viewport = page.getViewport({ scale: scale });
        
        // Get high resolution factor for retina / high-DPI screens
        const pixelRatio = window.devicePixelRatio || 1;
        
        // Setup canvas sizing
        pdfCanvas.width = viewport.width * pixelRatio;
        pdfCanvas.height = viewport.height * pixelRatio;
        pdfCanvas.style.width = `${viewport.width}px`;
        pdfCanvas.style.height = `${viewport.height}px`;
        
        const context = pdfCanvas.getContext('2d');
        context.imageSmoothingEnabled = true;
        context.imageSmoothingQuality = 'high';
        
        // Adjust drawing context scale for pixelRatio
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

        // Render PDF page into canvas context
        const renderContext = {
            canvasContext: context,
            viewport: viewport
        };
        
        appData.currentRenderTask = page.render(renderContext);
        await appData.currentRenderTask.promise;
        appData.currentRenderTask = null;
        
        // Update Title Header Info
        runnerTitleName.textContent = runner.nombre;
        runnerTitleMeta.textContent = `Puesto: #${runner.puesto} | Categoría: ${runner.categoria} | Tiempo: ${runner.tiempo} (Prom: ${runner.velocidad_promedio})`;
        
        // Show components
        showLoader(false);
        viewerHeader.style.display = 'flex';
        canvasWrapper.style.display = 'block';
    } catch (error) {
        if (error.name === 'RenderingCancelledException') {
            console.log("PDF rendering was cancelled for a new page load.");
        } else {
            console.error('Error rendering diploma:', error);
            showLoader(false);
            
            // Hide normal viewer elements
            welcomeScreen.style.display = 'none';
            canvasWrapper.style.display = 'none';
            viewerHeader.style.display = 'flex'; // show header so they see actions if any, or hide it
            
            // Render detailed error in the viewer content
            const container = document.querySelector('.viewer-content');
            
            // Format stack trace for display
            const stackTrace = error.stack ? error.stack : 'No hay stack trace disponible.';
            
            container.innerHTML = `
                <div class="error-box" style="background: rgba(239, 68, 68, 0.1); border: 1px solid #ef4444; border-radius: 12px; padding: 1.5rem; max-width: 500px; width: 100%; display: flex; flex-direction: column; gap: 1rem; color: #f8fafc;">
                    <div style="display: flex; align-items: center; gap: 0.75rem; color: #f87171;">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                        <h3 style="font-family: var(--font-display); font-weight: 800; font-size: 1.2rem;">Error al Cargar Diploma</h3>
                    </div>
                    <p style="font-size: 0.9rem; color: var(--text-muted);">
                        Ocurrió un error al intentar renderizar el diploma de <strong>${runner.nombre}</strong>.
                    </p>
                    <div style="background: #0f172a; border-radius: 6px; padding: 1rem; font-family: monospace; font-size: 0.8rem; overflow: auto; max-height: 150px; text-align: left; white-space: pre-wrap; border: 1px solid rgba(255,255,255,0.05);" id="error-details"><strong>Error:</strong> ${error.name} - ${error.message}\n\n<strong>Stack:</strong> ${stackTrace}</div>
                    <button class="btn btn-secondary" onclick="navigator.clipboard.writeText(document.getElementById('error-details').innerText).then(() => alert('¡Detalles copiados al portapapeles!'))" style="align-self: flex-start; padding: 0.5rem 1rem;">
                        Copiar Detalles
                    </button>
                </div>
            `;
        }
    }
}
