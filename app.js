/**
 * Tec-Ruta - Núcleo de lógica del prototipo (SPA + LocalStorage)
 */

// --- ESTADO DE LA APLICACIÓN ---
const State = {
    user: JSON.parse(localStorage.getItem('tecruta_user')) || null,
    routes: JSON.parse(localStorage.getItem('tecruta_routes')) || [
        // Datos mock iniciales por si la base está vacía
        { id: 1, driver: "Carlos M.", origin: "Centro", destination: "Campus Tecnológico", time: "07:15", seats: 3 },
        { id: 2, driver: "Ana P.", origin: "Plaza Sendero", destination: "Campus Tecnológico", time: "11:30", seats: 2 }
    ]
};

// --- SELECTORES DOM ---
const DOM = {
    loginView: document.getElementById('view-login'),
    header: document.getElementById('app-header'),
    content: document.getElementById('app-content'),
    nav: document.getElementById('app-nav'),
    loginForm: document.getElementById('form-login'),
    loginEmail: document.getElementById('login-email'),
    loginError: document.getElementById('login-error'),
    profileEmail: document.getElementById('profile-email-display'),
    btnLogout: document.getElementById('btn-logout'),
    publishForm: document.getElementById('form-publish'),
    routesContainer: document.getElementById('container-routes'),
    navButtons: document.querySelectorAll('.nav-btn'),
    views: document.querySelectorAll('.view'),
    searchOrigin: document.getElementById('search-origin'),
    searchDestination: document.getElementById('search-destination'),
    btnSearch: document.getElementById('btn-search')
};

// --- SISTEMA DE ENRUTAMIENTO (Navegación SPA) ---
function navigateTo(targetViewId) {
    // Ocultar todas las vistas de contenido
    DOM.views.forEach(view => {
        if(view.id !== 'view-login') view.classList.add('hidden');
    });

    // Mostrar la vista objetivo
    const targetView = document.getElementById(targetViewId);
    if (targetView) targetView.classList.remove('hidden');

    // Actualizar estados visuales de la barra de navegación inferior
    DOM.navButtons.forEach(btn => {
        if (btn.getAttribute('data-target') === targetViewId) {
            btn.classList.remove('text-gray-400');
            btn.classList.add('text-indigo-600');
        } else {
            btn.classList.remove('text-indigo-600');
            btn.classList.add('text-gray-400');
        }
    });

    // Refrescar datos si entra a Home
    if (targetViewId === 'view-home') renderRoutes();
}

// --- LÓGICA DE CONTROLADORES / COMPONENTES ---

// Inicialización del entorno visual según sesión activa
function initAppAuth() {
    if (State.user) {
        DOM.loginView.classList.add('hidden');
        DOM.header.classList.remove('hidden');
        DOM.content.classList.remove('hidden');
        DOM.nav.classList.remove('hidden');
        DOM.profileEmail.textContent = State.user.email;
        navigateTo('view-home');
    } else {
        DOM.loginView.classList.remove('hidden');
        DOM.header.classList.add('hidden');
        DOM.content.classList.add('hidden');
        DOM.nav.classList.add('hidden');
    }
    lucide.createIcons(); // Recargar iconos inyectados dinámicamente
}

// Validación y Flujo de Login
DOM.loginForm.addEventListener('submit', (e) => {
    const email = DOM.loginEmail.value.trim();
    // Expresión regular flexible para correos institucionales (.edu / .mx)
    const institutionalPattern = /^[a-zA-Z0-9._%+-]+@(?:[a-zA-Z0-9-]+\.)*edu(?:\.[a-zA-Z]{2,})?$/i;

    if (institutionalPattern.test(email)) {
        DOM.loginError.classList.add('hidden');
        State.user = { email: email, type: 'student' };
        localStorage.setItem('tecruta_user', JSON.stringify(State.user));
        initAppAuth();
    } else {
        DOM.loginError.classList.remove('hidden');
    }
});

// Cierre de Sesión
DOM.btnLogout.addEventListener('click', () => {
    localStorage.removeItem('tecruta_user');
    State.user = null;
    initAppAuth();
});

// Guardado de Rutas (Simulando Backend)
DOM.publishForm.addEventListener('submit', (e) => {
    const newRoute = {
        id: Date.now(),
        driver: State.user ? State.user.email.split('@')[0] : "Anon",
        origin: document.getElementById('route-origin').value.trim(),
        destination: document.getElementById('route-destination').value.trim(),
        time: document.getElementById('route-time').value,
        seats: parseInt(document.getElementById('route-seats').value)
    };

    State.routes.unshift(newRoute); // Agregar al inicio de la lista
    localStorage.setItem('tecruta_routes', JSON.stringify(State.routes));
    
    DOM.publishForm.reset();
    navigateTo('view-home');
});

// Renderizado de tarjetas de viaje con filtrado opcional
function renderRoutes(filterOrigin = "", filterDest = "") {
    DOM.routesContainer.innerHTML = "";

    const filtered = State.routes.filter(route => {
        const matchOrigin = route.origin.toLowerCase().includes(filterOrigin.toLowerCase());
        const matchDest = route.destination.toLowerCase().includes(filterDest.toLowerCase());
        return matchOrigin && matchDest;
    });

    if (filtered.length === 0) {
        DOM.routesContainer.innerHTML = `
            <div class="text-center py-8 text-gray-400 text-sm bg-white rounded-xl border border-dashed border-gray-200">
                <i data-lucide="search-x" class="w-8 h-8 mx-auto mb-2 text-gray-300"></i>
                No se encontraron viajes disponibles.
            </div>`;
        lucide.createIcons();
        return;
    }

    filtered.forEach(route => {
        const card = document.createElement('div');
        card.className = "bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center transition-all active:scale-[0.99]";
        card.innerHTML = `
            <div class="space-y-1.5 flex-grow">
                <div class="flex items-center gap-2 text-xs font-semibold text-gray-400">
                    <span class="flex items-center gap-1"><i data-lucide="clock" class="w-3.5 h-3.5"></i> ${route.time} hrs</span>
                    <span>•</span>
                    <span class="flex items-center gap-1 text-indigo-600"><i data-lucide="user-check" class="w-3.5 h-3.5"></i> Conductor: ${route.driver}</span>
                </div>
                <div class="space-y-0.5">
                    <p class="text-sm font-bold text-gray-800 flex items-center gap-1.5">
                        <span class="w-2 h-2 bg-emerald-500 rounded-full inline-block"></span> ${route.origin}
                    </p>
                    <p class="text-sm font-bold text-gray-800 flex items-center gap-1.5">
                        <span class="w-2 h-2 bg-indigo-500 rounded-full inline-block"></span> ${route.destination}
                    </p>
                </div>
            </div>
            <div class="text-right flex flex-col items-end gap-2 ml-2">
                <span class="text-[10px] bg-amber-50 text-amber-700 px-2 py-1 rounded-md font-bold uppercase tracking-wider">
                    ${route.seats} cupos
                </span>
                <button onclick="alert('¡Solicitud de viaje enviada al conductor!')" class="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 text-xs font-bold py-1.5 px-3 rounded-lg transition-colors">
                    Apartar
                </button>
            </div>
        `;
        DOM.routesContainer.appendChild(card);
    });
    lucide.createIcons();
}

// Filtro en tiempo real del buscador
DOM.btnSearch.addEventListener('click', () => {
    renderRoutes(DOM.searchOrigin.value, DOM.searchDestination.value);
});

// --- EVENT LISTENERS DE NAVEGACIÓN ---
DOM.navButtons.forEach(button => {
    button.addEventListener('click', () => {
        const target = button.getAttribute('data-target');
        navigateTo(target);
    });
});

// Inicialización de la Aplicación al cargar el archivo
document.addEventListener('DOMContentLoaded', () => {
    initAppAuth();
    // Guardar estado mock inicial si es la primera ejecución absoluta
    if(!localStorage.getItem('tecruta_routes')) {
        localStorage.setItem('tecruta_routes', JSON.stringify(State.routes));
    }
});
