// =====================
// AGROXPRESS - AUTENTICACIÓN, PERFIL, PAGOS, CONTRAENTREGA, BADGES DINÁMICOS Y COMPROBANTE
// =====================

const API_URL = 'http://localhost:3000/api';

// ============ MENSAJES AMIGABLES ============
const MENSAJES = {
    sinConexion: 'No pudimos conectar con el servidor. Verifica tu conexión.',
    camposVacios: 'Falta llenar algunos campos',
    emailInvalido: 'Escribe un correo válido',
    emailRegistrado: 'Este correo ya está registrado',
    passwordCorta: 'La contraseña debe tener al menos 6 caracteres',
    passwordDebil: 'La contraseña debe tener mínimo 6 caracteres, una mayúscula, una minúscula y un número',
    passwordNoCoincide: 'Las contraseñas no coinciden',
    credencialesMalas: 'Correo o contraseña incorrectos',
    terminosNoAceptados: 'Debes aceptar los términos',

    registroExitoso: ' ¡Bienvenido a AgroXpress!',
    loginExitoso: '¡Inicio exitoso!'
};

// ============ MOSTRAR MENSAJE ============
function mostrarMensaje(elemento, mensaje, tipo) {
    if (!elemento) return;
    elemento.textContent = mensaje;
    elemento.className = 'form-message ' + tipo;
    elemento.style.display = 'block';
}

// ============ LOGIN ============
const loginForm = document.getElementById('loginForm');
const loginMsg = document.getElementById('loginMessage');

if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;

        if (!email && !password) {
            mostrarMensaje(loginMsg, MENSAJES.camposVacios, 'error');
            return;
        }

        if (!email) {
            mostrarMensaje(loginMsg, MENSAJES.emailInvalido, 'error');
            return;
        }

        if (!password) {
            mostrarMensaje(loginMsg, ' Escribe tu contraseña', 'error');
            return;
        }

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                if (response.status === 404 || (data && data.codigo === 'NO_REGISTRADO')) {
                    sessionStorage.setItem('agro_prefill_email', email);
                    mostrarMensaje(loginMsg, 'Este correo a\u00FAn no est\u00E1 registrado. Te llevamos a Crear cuenta...', 'error');
                    setTimeout(() => {
                        window.location.href = 'registro.html?email=' + encodeURIComponent(email);
                    }, 950);
                    return;
                }
                if (response.status === 401) {
                    throw new Error(MENSAJES.credencialesMalas);
                }
                throw new Error(data.mensaje || 'Algo sali\u00F3 mal');
            }

            localStorage.setItem('token', data.token);
            localStorage.setItem('usuario', JSON.stringify(data.usuario));

            mostrarMensaje(loginMsg, MENSAJES.loginExitoso, 'success');

            setTimeout(() => window.location.href = 'dashboard.html', 1000);

        } catch (error) {
            if (error.message.includes('fetch') || error.message.includes('Failed')) {
                mostrarMensaje(loginMsg, MENSAJES.sinConexion, 'error');
            } else {
                mostrarMensaje(loginMsg, error.message, 'error');
            }
        }
    });
}

// ============ REGISTRO ============
const registerForm = document.getElementById('registerForm');
const registerMsg = document.getElementById('registerMessage');

if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const nombre = document.getElementById('registerNombre').value.trim();
        const apellido = document.getElementById('registerApellido').value.trim();
        const email = document.getElementById('registerEmail').value.trim();
        const tipo = document.getElementById('registerType').value;
        const password = document.getElementById('registerPassword').value;
        const confirm = document.getElementById('registerConfirm').value;
        const terminos = document.getElementById('terms').checked;

        if (!nombre || !apellido || !email || !tipo || !password || !confirm) {
            mostrarMensaje(registerMsg, MENSAJES.camposVacios, 'error');
            return;
        }

        if (!terminos) {
            mostrarMensaje(registerMsg, MENSAJES.terminosNoAceptados, 'error');
            return;
        }

        const tieneMayuscula = /[A-Z]/.test(password);
        const tieneMinuscula = /[a-z]/.test(password);
        const tieneNumero = /[0-9]/.test(password);

        if (password.length < 6 || !tieneMayuscula || !tieneMinuscula || !tieneNumero) {
            mostrarMensaje(registerMsg, MENSAJES.passwordDebil, 'error');
            return;
        }

        if (password !== confirm) {
            mostrarMensaje(registerMsg, MENSAJES.passwordNoCoincide, 'error');
            return;
        }

        try {
            const response = await fetch(`${API_URL}/auth/registrar`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    nombre: nombre + ' ' + apellido,
                    email,
                    password,
                    tipo
                })
            });

            const data = await response.json();

            if (!response.ok) {
                if (data.mensaje && data.mensaje.includes('ya registrado')) {
                    throw new Error(MENSAJES.emailRegistrado);
                }
                if (data.mensaje && data.mensaje.includes('contraseña')) {
                    throw new Error(MENSAJES.passwordCorta);
                }
                throw new Error(data.mensaje || 'Algo salió mal');
            }

            localStorage.setItem('token', data.token);
            localStorage.setItem('usuario', JSON.stringify(data.usuario));

            mostrarMensaje(registerMsg, MENSAJES.registroExitoso, 'success');

            setTimeout(() => window.location.href = 'dashboard.html', 1500);

        } catch (error) {
            if (error.message.includes('fetch') || error.message.includes('Failed')) {
                mostrarMensaje(registerMsg, MENSAJES.sinConexion, 'error');
            } else {
                mostrarMensaje(registerMsg, error.message, 'error');
            }
        }
    });
}

// ============ VERIFICAR SESIÓN ============
function verificarSesion() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// ============ OBTENER USUARIO ============
function obtenerUsuario() {
    const usuario = localStorage.getItem('usuario');
    return usuario ? JSON.parse(usuario) : null;
}

// ============ CERRAR SESIÓN ============
function cerrarSesion() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    window.location.href = 'login.html';
}

// ============ CONTROL DINÁMICO DE ELEMENTOS VISTOS (BADGES DEL MENÚ LATERAL) ============
function claveVistosUsuario() {
    const u = obtenerUsuario();
    return 'agro_vistos_' + (u?.id || u?._id || u?.email || 'anonimo');
}

function leerVistos() {
    try {
        return JSON.parse(localStorage.getItem(claveVistosUsuario())) || {};
    } catch {
        return {};
    }
}

function guardarVistos(mapa) {
    try {
        localStorage.setItem(claveVistosUsuario(), JSON.stringify(mapa));
    } catch {
        // Ignorar si storage está restringido
    }
}

function marcarSeccionComoVista(seccion, ids = []) {
    if (!seccion) return;
    const mapa = leerVistos();
    const previos = new Set(Array.isArray(mapa[seccion]) ? mapa[seccion] : []);
    (ids || []).forEach((id) => {
        if (id) previos.add(String(id));
    });
    mapa[seccion] = Array.from(previos).slice(-250);
    guardarVistos(mapa);
    aplicarBadgeSeccion(seccion, 0);
}

function contarNoVistos(seccion, idsActuales = []) {
    const mapa = leerVistos();
    const vistos = new Set(Array.isArray(mapa[seccion]) ? mapa[seccion] : []);
    return (idsActuales || []).filter((id) => id && !vistos.has(String(id))).length;
}

function asegurarBadgesSidebar() {
    const sidebarMenu = document.querySelector('.sidebar-menu');
    if (!sidebarMenu) return;

    sidebarMenu.querySelectorAll('li').forEach((li) => {
        if (li.id === 'menuPagos') return;
        const txt = li.textContent.trim().toLowerCase();
        let seccion = '';
        if (txt.includes('cultivos')) seccion = 'cultivos';
        else if (txt.includes('marketplace')) seccion = 'marketplace';
        else if (txt.includes('comunidad')) seccion = 'comunidad';

        if (!seccion) return;
        li.dataset.seccion = seccion;

        if (!li.querySelector('.sidebar-section-badge')) {
            const span = document.createElement('span');
            span.className = 'sidebar-section-badge hidden';
            span.id = `badgeSidebar-${seccion}`;
            span.textContent = '0';
            li.appendChild(span);
        }
    });
}

function aplicarBadgeSeccion(seccion, cantidad) {
    if (seccion === 'pagos') {
        const pagosBadge = document.getElementById('pagosBadge');
        if (!pagosBadge) return;
        if (cantidad > 0) {
            pagosBadge.textContent = cantidad;
            pagosBadge.classList.remove('hidden');
        } else {
            pagosBadge.textContent = '0';
            pagosBadge.classList.add('hidden');
        }
        return;
    }

    if (seccion === 'notif') {
        const badge = document.getElementById('notifBadge');
        if (!badge) return;
        if (cantidad > 0) {
            badge.textContent = cantidad;
            badge.classList.remove('hidden');
        } else {
            badge.textContent = '0';
            badge.classList.add('hidden');
        }
        return;
    }

    const badgeSec = document.getElementById(`badgeSidebar-${seccion}`);
    if (!badgeSec) return;
    if (cantidad > 0) {
        badgeSec.textContent = cantidad;
        badgeSec.classList.remove('hidden');
    } else {
        badgeSec.textContent = '0';
        badgeSec.classList.add('hidden');
    }
}

// ============ MENÚ LATERAL, NAVEGACIÓN Y PERFIL ============
function aplicarPreferenciasAccesibilidad() {
    const escala = localStorage.getItem('agro_font_scale') || '18px';
    const altoContraste = localStorage.getItem('agro_high_contrast') === 'true';
    document.documentElement.style.fontSize = escala;
    document.body.classList.toggle('high-contrast', altoContraste);
}

aplicarPreferenciasAccesibilidad();

function asegurarItemPagosSidebar() {
    document.getElementById('btnCentroPagos')?.remove();

    const sidebarMenu = document.querySelector('.sidebar-menu');
    if (!sidebarMenu) return;

    let itemPagos = document.getElementById('menuPagos');
    if (!itemPagos) {
        itemPagos = document.createElement('li');
        itemPagos.id = 'menuPagos';
        itemPagos.setAttribute('role', 'button');
        itemPagos.setAttribute('tabindex', '0');
        itemPagos.innerHTML = `<i class="bi bi-credit-card-2-front-fill"></i> Pagos <span class="sidebar-pagos-badge hidden" id="pagosBadge">0</span>`;

        const items = Array.from(sidebarMenu.querySelectorAll('li'));
        const itemAjustes = items.find((li) => li.id === 'menuAjustes' || li.textContent.trim().toLowerCase().includes('ajustes'));
        if (itemAjustes) {
            sidebarMenu.insertBefore(itemPagos, itemAjustes);
        } else {
            sidebarMenu.appendChild(itemPagos);
        }
    }

    if (window.location.pathname.endsWith('pagos.html')) {
        itemPagos.classList.add('active');
    }

    if (!itemPagos.dataset.pagosBound) {
        itemPagos.dataset.pagosBound = '1';
        const irAPagos = () => {
            document.getElementById('sidebar')?.classList.remove('open');
            if (!window.location.pathname.endsWith('pagos.html')) {
                window.location.href = 'pagos.html';
            }
        };
        itemPagos.addEventListener('click', irAPagos);
        itemPagos.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                irAPagos();
            }
        });
    }

    asegurarBadgesSidebar();
}

function inicializarSidebarYPerfil() {
    const dashboardLayout = document.querySelector('.dashboard');
    const sidebar = document.getElementById('sidebar');
    const menuToggle = document.getElementById('menuToggle');

    if (sidebar && menuToggle) {
        menuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            if (window.innerWidth <= 992) {
                sidebar.classList.toggle('open');
            } else if (dashboardLayout) {
                dashboardLayout.classList.toggle('sidebar-collapsed');
            }
        });

        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 992 && !sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
                sidebar.classList.remove('open');
            }
        });
    }

    asegurarItemPagosSidebar();
    /* AGRO_ROLE_SIDEBAR_GUARD */
    (function aplicarRolSidebarComprador() {
        const uRol = (typeof obtenerUsuario === 'function') ? obtenerUsuario() : null;
        if (uRol && uRol.tipo === 'comprador') {
            document.querySelectorAll('.sidebar-menu li').forEach((li) => {
                if ((li.textContent || '').trim().toLowerCase().includes('cultivos')) {
                    li.style.display = 'none';
                }
            });
            if (window.location.pathname.endsWith('cultivos.html')) {
                window.location.replace('marketplace.html');
            }
            const tabRec = document.getElementById('tabRecibidas');
            if (tabRec) tabRec.style.display = 'none';
        }
    })();

    document.querySelectorAll('.sidebar-menu li').forEach((item) => {
        if (item.id === 'menuPagos') return;
        item.addEventListener('click', () => {
            const texto = item.textContent.trim().toLowerCase();
            let destino = '';
            if (texto.includes('inicio') || texto.includes('dashboard')) destino = 'dashboard.html';
            else if (texto.includes('cultivos')) destino = 'cultivos.html';
            else if (texto.includes('marketplace')) destino = 'marketplace.html';
            else if (texto.includes('comunidad')) destino = 'comunidad.html';
            else if (texto.includes('ajustes')) destino = 'ajustes.html';

            if (destino && !window.location.pathname.endsWith(destino)) {
                window.location.href = destino;
            }
        });
    });

    const user = obtenerUsuario();
    const claveExtra = 'perfilExtra_' + (user?.email || 'usuario');
    const leerExtra = () => {
        try {
            return JSON.parse(localStorage.getItem(claveExtra)) || {};
        } catch {
            return {};
        }
    };
    const guardarExtra = (datos) => {
        localStorage.setItem(claveExtra, JSON.stringify(datos));
    };

    const pintarAvatar = (elemento, foto, nombre) => {
        if (!elemento) return;
        if (foto) {
            elemento.innerHTML = `<img src="${foto}" alt="${nombre}">`;
        } else {
            elemento.textContent = (nombre || 'U').charAt(0).toUpperCase();
        }
    };

    const extraInicial = leerExtra();
    const sidebarAvatar = document.getElementById('userAvatar');
    if (extraInicial.foto && sidebarAvatar) {
        pintarAvatar(sidebarAvatar, extraInicial.foto, user?.nombre || 'Usuario');
    }

    const userInfoBtn = document.getElementById('userInfoBtn');
    const modalPerfil = document.getElementById('modalPerfil');
    const closePerfilModal = document.getElementById('closePerfilModal');
    const btnCerrarPerfil = document.getElementById('btnCerrarPerfil');
    const inputFotoPerfil = document.getElementById('inputFotoPerfil');
    const inputWhatsapp = document.getElementById('inputWhatsapp');
    const btnGuardarWhatsapp = document.getElementById('btnGuardarWhatsapp');

    function aplicarEstadoWhatsapp(yaGuardado) {
        if (!inputWhatsapp || !btnGuardarWhatsapp) return;
        if (yaGuardado) {
            inputWhatsapp.disabled = true;
            btnGuardarWhatsapp.innerHTML = '<i class="bi bi-pencil-fill"></i> Editar';
            btnGuardarWhatsapp.classList.add('btn-edit-mode');
        } else {
            inputWhatsapp.disabled = false;
            btnGuardarWhatsapp.innerHTML = '<i class="bi bi-check-lg"></i> Guardar';
            btnGuardarWhatsapp.classList.remove('btn-edit-mode');
        }
    }

    // Asegura y adapta los botones rápidos del Perfil según rol (Agricultor vs Comprador)
    function configurarBotonesAccionPerfil() {
        if (!modalPerfil) return;
        const modalBody = modalPerfil.querySelector('.modal-body');
        if (!modalBody) return;

        let quickActions = modalPerfil.querySelector('#profileQuickActions') || modalPerfil.querySelector('.profile-quick-actions');
        if (!quickActions) {
            quickActions = document.createElement('div');
            quickActions.className = 'profile-quick-actions';
            quickActions.id = 'profileQuickActions';
            quickActions.innerHTML = `
                <button type="button" class="profile-action-btn" id="btnPerfilMensajes">
                    <i class="bi bi-chat-dots-fill"></i>
                    <span>Mensajes</span>
                </button>
                <button type="button" class="profile-action-btn" id="btnPerfilOfertas">
                    <i class="bi bi-tag-fill"></i>
                    <span>Mis ofertas</span>
                </button>
                <a href="#" target="_blank" rel="noopener" class="profile-action-btn whatsapp-btn" id="btnPerfilWhatsapp">
                    <i class="bi bi-whatsapp"></i>
                    <span>WhatsApp</span>
                </a>
            `;
            const headerBox = modalBody.querySelector('.profile-header-box');
            if (headerBox) {
                headerBox.insertAdjacentElement('afterend', quickActions);
            } else {
                modalBody.prepend(quickActions);
            }
        }

        const btnMensajes = modalPerfil.querySelector('#btnPerfilMensajes');
        const btnOfertas = modalPerfil.querySelector('#btnPerfilOfertas');
        const btnWhatsapp = modalPerfil.querySelector('#btnPerfilWhatsapp');
        const rol = user?.tipo || 'agricultor';
        const extra = leerExtra();
        const numeroLimpio = String(extra.whatsapp || '').replace(/\D/g, '');

        const abrirOfertasOChats = (tab) => {
            modalPerfil.classList.remove('open');
            const modalNotif = document.getElementById('modalNotificaciones');
            if (modalNotif) {
                seleccionarTabNotificaciones(tab);
                cargarNotificaciones();
                modalNotif.classList.add('open');
            } else {
                window.location.href = `marketplace.html?notif=${encodeURIComponent(tab)}`;
            }
        };

        if (rol === 'agricultor') {
            if (btnMensajes) {
                btnMensajes.style.display = 'flex';
                btnMensajes.querySelector('span').textContent = 'Chats ventas';
                btnMensajes.onclick = () => abrirOfertasOChats('recibidas');
            }
            if (btnOfertas) {
                btnOfertas.style.display = 'flex';
                btnOfertas.querySelector('span').textContent = 'Ofertas recibidas';
                btnOfertas.onclick = () => abrirOfertasOChats('recibidas');
            }
            if (btnWhatsapp) {
                btnWhatsapp.style.display = 'flex';
                btnWhatsapp.querySelector('span').textContent = 'WhatsApp ventas';
                if (numeroLimpio.length >= 7) {
                    const textoWa = `Hola, soy ${user?.nombre || 'productor'} de AgroXpress. Te comparto mis cosechas frescas disponibles.`;
                    btnWhatsapp.href = `https://wa.me/${numeroLimpio}?text=${encodeURIComponent(textoWa)}`;
                    btnWhatsapp.onclick = null;
                } else {
                    btnWhatsapp.href = '#';
                    btnWhatsapp.onclick = (e) => {
                        e.preventDefault();
                        aplicarEstadoWhatsapp(false);
                        inputWhatsapp?.focus();
                        mostrarAvisoPerfil('✍️ Escribe y guarda tu número de WhatsApp abajo para activar el enlace directo.');
                    };
                }
            }
        } else if (rol === 'comprador') {
            if (btnMensajes) {
                btnMensajes.style.display = 'flex';
                btnMensajes.querySelector('span').textContent = 'Mis chats';
                btnMensajes.onclick = () => abrirOfertasOChats('enviadas');
            }
            if (btnOfertas) {
                btnOfertas.style.display = 'flex';
                btnOfertas.querySelector('span').textContent = 'Mis ofertas';
                btnOfertas.onclick = () => {
                    modalPerfil.classList.remove('open');
                    if (window.location.pathname.endsWith('pagos.html')) {
                        cambiarTabPaginaPagos('compras');
                    } else {
                        abrirOfertasOChats('enviadas');
                    }
                };
            }
            if (btnWhatsapp) {
                btnWhatsapp.style.display = 'flex';
                btnWhatsapp.querySelector('span').textContent = 'WhatsApp';
                if (numeroLimpio.length >= 7) {
                    const textoWa = `Hola, soy ${user?.nombre || 'comprador'} en AgroXpress y quiero coordinar la entrega de mi pedido.`;
                    btnWhatsapp.href = `https://wa.me/${numeroLimpio}?text=${encodeURIComponent(textoWa)}`;
                    btnWhatsapp.onclick = null;
                } else {
                    btnWhatsapp.href = '#';
                    btnWhatsapp.onclick = (e) => {
                        e.preventDefault();
                        aplicarEstadoWhatsapp(false);
                        inputWhatsapp?.focus();
                        mostrarAvisoPerfil('✍️ Guarda tu número de WhatsApp abajo o revisa el chat interno de tus ofertas aceptadas.');
                    };
                }
            }
        } else {
            // Estudiante u otro rol
            if (btnMensajes) {
                btnMensajes.style.display = 'flex';
                btnMensajes.querySelector('span').textContent = 'Foro';
                btnMensajes.onclick = () => { window.location.href = 'comunidad.html'; };
            }
            if (btnOfertas) {
                btnOfertas.style.display = 'none';
            }
            if (btnWhatsapp) {
                btnWhatsapp.style.display = 'none';
            }
        }
    }

    function mostrarAvisoPerfil(texto) {
        if (!modalPerfil) return;
        const modalBody = modalPerfil.querySelector('.modal-body');
        if (!modalBody) return;
        let aviso = document.getElementById('perfilAvisoDinamico');
        if (!aviso) {
            aviso = document.createElement('div');
            aviso.id = 'perfilAvisoDinamico';
            aviso.className = 'form-message success';
            modalBody.prepend(aviso);
        }
        aviso.textContent = texto;
        aviso.style.display = 'block';
        setTimeout(() => { if (aviso) aviso.style.display = 'none'; }, 4500);
    }

    if (userInfoBtn && modalPerfil) {
        let confirmBox = document.getElementById('deleteConfirmBox');

        const abrirPerfil = () => {
            const extra = leerExtra();
            const nombre = user?.nombre || 'Usuario';
            const rolesTexto = {
                agricultor: 'Agricultor (Productor)',
                comprador: 'Comprador',
                estudiante: 'Estudiante'
            };

            pintarAvatar(document.getElementById('perfilAvatarLg'), extra.foto, nombre);
            document.getElementById('perfilNombre').textContent = nombre;
            document.getElementById('perfilRolBadge').textContent = rolesTexto[user?.tipo] || 'Agricultor';
            document.getElementById('perfilEmail').textContent = user?.email || 'No registrado';
            const perfilTipoEl = document.getElementById('perfilTipo'); if (perfilTipoEl) perfilTipoEl.textContent = rolesTexto[user?.tipo] || 'Agricultor';

            if (inputWhatsapp) {
                inputWhatsapp.value = extra.whatsapp || '';
            }
            aplicarEstadoWhatsapp(!!extra.whatsapp);
            configurarBotonesAccionPerfil();
            if (confirmBox) confirmBox.classList.add('hidden');
            modalPerfil.classList.add('open');
        };

        const cerrarPerfil = () => modalPerfil.classList.remove('open');

        const modalBody = modalPerfil.querySelector('.modal-body') || modalPerfil.querySelector('.modal-content');
        const modalFooter = modalPerfil.querySelector('.modal-footer') || (btnCerrarPerfil ? btnCerrarPerfil.parentElement : modalBody);

        if (modalBody && modalFooter && !document.getElementById('btnEliminarCuenta')) {
            confirmBox = document.createElement('div');
            confirmBox.id = 'deleteConfirmBox';
            confirmBox.className = 'delete-confirm-box hidden';
            confirmBox.style.cssText = 'margin-top:14px; padding:12px 14px; background:#FFF5F5; border:1px solid #FFCDD2; border-radius:10px; color:#B71C1C; font-size:0.9rem;';
            confirmBox.innerHTML = `
                <strong>⚠️ ¿Seguro que quieres eliminar tu cuenta?</strong>
                <p style="margin:6px 0 10px 0;">Se borrará de forma definitiva tu cuenta, tus cultivos, ofertas y publicaciones. Esta acción no se puede deshacer.</p>
                <div class="delete-confirm-actions" style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button type="button" class="btn-confirm-delete" id="btnConfirmarEliminar" style="background:#C62828; color:#fff; border:none; padding:8px 14px; border-radius:8px; font-weight:600; cursor:pointer; min-height:42px;">Sí, eliminar definitivamente</button>
                    <button type="button" class="btn-cancel" id="btnCancelarEliminar" style="min-height:42px; padding:8px 14px;">Cancelar</button>
                </div>
            `;
            modalBody.appendChild(confirmBox);

            const btnEliminar = document.createElement('button');
            btnEliminar.type = 'button';
            btnEliminar.id = 'btnEliminarCuenta';
            btnEliminar.className = 'btn-delete-account';
            btnEliminar.style.cssText = 'margin-right:auto; background:#FFF5F5; color:#C62828; border:1px solid #FFCDD2; padding:8px 14px; border-radius:10px; font-weight:600; cursor:pointer; display:inline-flex; align-items:center; gap:6px; min-height:42px;';
            btnEliminar.innerHTML = '<i class="bi bi-trash"></i> Eliminar cuenta';

            if (modalFooter === modalBody) {
                modalFooter.appendChild(btnEliminar);
            } else {
                modalFooter.style.display = 'flex';
                modalFooter.style.alignItems = 'center';
                modalFooter.style.justifyContent = 'flex-end';
                modalFooter.style.gap = '10px';
                modalFooter.prepend(btnEliminar);
            }

            btnEliminar.addEventListener('click', () => {
                confirmBox.classList.toggle('hidden');
                confirmBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            });

            document.getElementById('btnCancelarEliminar').addEventListener('click', () => {
                confirmBox.classList.add('hidden');
            });

            document.getElementById('btnConfirmarEliminar').addEventListener('click', async () => {
                const token = localStorage.getItem('token');
                try {
                    const res = await fetch(`${API_URL}/auth/cuenta`, {
                        method: 'DELETE',
                        headers: { 'Authorization': 'Bearer ' + token }
                    });
                    if (!res.ok) throw new Error('No se pudo eliminar la cuenta');

                    localStorage.removeItem(claveExtra);
                    localStorage.removeItem('agro_finca_' + (user?.email || 'usuario'));
                    cerrarSesion();
                } catch (error) {
                    alert('❌ ' + error.message);
                }
            });
        }

        userInfoBtn.addEventListener('click', abrirPerfil);
        userInfoBtn.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                abrirPerfil();
            }
        });

        if (closePerfilModal) closePerfilModal.addEventListener('click', cerrarPerfil);
        if (btnCerrarPerfil) btnCerrarPerfil.addEventListener('click', cerrarPerfil);
        modalPerfil.addEventListener('click', (e) => {
            if (e.target === modalPerfil) cerrarPerfil();
        });
    }

    if (inputFotoPerfil) {
        inputFotoPerfil.addEventListener('change', (e) => {
            const archivo = e.target.files[0];
            if (!archivo) return;

            const lector = new FileReader();
            lector.onload = (ev) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const max = 200;
                    canvas.width = max;
                    canvas.height = max;
                    const ctx = canvas.getContext('2d');
                    const lado = Math.min(img.width, img.height);
                    const sx = (img.width - lado) / 2;
                    const sy = (img.height - lado) / 2;
                    ctx.drawImage(img, sx, sy, lado, lado, 0, 0, max, max);

                    const fotoReducida = canvas.toDataURL('image/jpeg', 0.8);
                    const extra = leerExtra();
                    extra.foto = fotoReducida;
                    guardarExtra(extra);

                    const nombre = user?.nombre || 'Usuario';
                    pintarAvatar(document.getElementById('perfilAvatarLg'), fotoReducida, nombre);
                    pintarAvatar(document.getElementById('userAvatar'), fotoReducida, nombre);
                };
                img.src = ev.target.result;
            };
            lector.readAsDataURL(archivo);
        });
    }

    if (btnGuardarWhatsapp && inputWhatsapp) {
        btnGuardarWhatsapp.addEventListener('click', async () => {
            if (inputWhatsapp.disabled) {
                aplicarEstadoWhatsapp(false);
                inputWhatsapp.focus();
                return;
            }

            const numero = inputWhatsapp.value.trim();
            if (numero.replace(/\D/g, '').length < 7) {
                inputWhatsapp.focus();
                return;
            }

            const extra = leerExtra();
            extra.whatsapp = numero;
            guardarExtra(extra);
            configurarBotonesAccionPerfil();

            try {
                const token = localStorage.getItem('token');
                if (token) {
                    await fetch(`${API_URL}/auth/telefono`, {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': 'Bearer ' + token
                        },
                        body: JSON.stringify({ telefono: numero })
                    });
                }
            } catch (err) {
                console.error('No se pudo sincronizar teléfono:', err);
            }

            inputWhatsapp.disabled = true;
            btnGuardarWhatsapp.innerHTML = '<i class="bi bi-check-circle-fill"></i> ¡Listo!';
            btnGuardarWhatsapp.classList.remove('btn-edit-mode');

            setTimeout(() => {
                aplicarEstadoWhatsapp(true);
            }, 1200);
        });
    }
}

// ============ CAMPANITA DE OFERTAS, PÁGINA DE PAGOS, CONTRAENTREGA, HISTORIAL Y COMPROBANTE ============
let ofertasRecibidasCache = [];
let ofertasEnviadasCache = [];
let tabNotifActual = 'recibidas';
let tabPaginaPagos = 'compras';
let sesionPseSimuladaActual = null;
const metodosSeleccionadosPago = {};
const contraFotosMap = {};
const contraFirmasMap = {};

function escaparTexto(texto) {
    const div = document.createElement('div');
    div.textContent = texto || '';
    return div.innerHTML;
}

function formatearUbicacion(ubic) {
    if (!ubic) return '';
    if (typeof ubic === 'string') return ubic;
    if (typeof ubic === 'object') {
        return [ubic.vereda, ubic.municipio, ubic.departamento].filter(Boolean).join(', ');
    }
    return '';
}

function textoMetodoPago(metodo) {
    const mapa = {
        pse_wompi: 'PSE (Sandbox)',
        nequi_breb: 'Nequi / Bre-B',
        contra_entrega: 'Contra entrega',
        sin_definir: 'Por definir'
    };
    return mapa[metodo] || 'Por definir';
}

function badgeEstadoPagoHtml(estadoPago, metodoPago) {
    const metodoTxt = textoMetodoPago(metodoPago);
    if (estadoPago === 'pagado') {
        return `<span class="badge badge-success">✅ Pagado (${escaparTexto(metodoTxt)})</span>`;
    }
    if (estadoPago === 'reportado') {
        return `<span class="badge badge-info">⏳ ${escaparTexto(metodoTxt)} por confirmar</span>`;
    }
    if (estadoPago === 'fallido') {
        return `<span class="badge badge-danger">❌ Pago PSE no aprobado</span>`;
    }
    return `<span class="badge badge-warning">💳 Pago pendiente</span>`;
}

function badgeEstadoOfertaHtml(estado) {
    if (estado === 'aceptada') return '<span class="badge badge-success">✅ Aceptada</span>';
    if (estado === 'rechazada') return '<span class="badge badge-danger">❌ Rechazada</span>';
    return '<span class="badge badge-warning">⏳ Pendiente</span>';
}

function mostrarAvisoPagos(texto, tipo = 'success') {
    const pageMsg = document.getElementById('pagosPageMessage');
    if (pageMsg) {
        mostrarMensaje(pageMsg, texto, tipo);
        setTimeout(() => { pageMsg.style.display = 'none'; }, 6500);
    }

    const listaNotif = document.getElementById('notifLista');
    if (listaNotif) {
        let box = document.getElementById('notifAvisoBox');
        if (!box) {
            box = document.createElement('div');
            box.id = 'notifAvisoBox';
            box.className = 'form-message';
            listaNotif.parentNode.insertBefore(box, listaNotif);
        }
        box.textContent = texto;
        box.className = 'form-message ' + tipo;
        box.style.display = 'block';
        setTimeout(() => { if (box) box.style.display = 'none'; }, 6500);
    }
}

async function actualizarBadgesSidebarGenerales(token) {
    try {
        const ruta = window.location.pathname;

        // 1) Cultivos pendientes (si el usuario no está en cultivos.html)
        if (!ruta.endsWith('cultivos.html')) {
            const resCult = await fetch(`${API_URL}/cultivos/mis-cultivos`, {
                headers: { 'Authorization': 'Bearer ' + token }
            }).catch(() => null);

            if (resCult && resCult.ok) {
                const listaC = await resCult.json();
                const idsPendientes = (Array.isArray(listaC) ? listaC : [])
                    .filter((c) => !c.eliminado && c.activo !== false && c.estado !== 'Eliminado')
                    .filter((c) => c.estado === 'Requiere atención' || (Number(c.cantidadDisponible) <= 0 && c.estado !== 'Vendido'))
                    .map((c) => String(c._id));
                aplicarBadgeSeccion('cultivos', contarNoVistos('cultivos', idsPendientes));
            }
        } else {
            aplicarBadgeSeccion('cultivos', 0);
        }

        // 2) Comunidad nuevas publicaciones (si no está en comunidad.html)
        if (!ruta.endsWith('comunidad.html')) {
            const resCom = await fetch(`${API_URL}/comunidad`, {
                headers: { 'Authorization': 'Bearer ' + token }
            }).catch(() => null);

            if (resCom && resCom.ok) {
                const posts = await resCom.json();
                const idsPosts = (Array.isArray(posts) ? posts : []).slice(0, 15).map((p) => String(p._id));
                aplicarBadgeSeccion('comunidad', contarNoVistos('comunidad', idsPosts));
            }
        } else {
            aplicarBadgeSeccion('comunidad', 0);
        }
    } catch {
        // Silencioso para no interrumpir navegación
    }
}

async function cargarNotificaciones() {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const [resRec, resEnv] = await Promise.all([
            fetch(`${API_URL}/ofertas/recibidas`, { headers: { 'Authorization': 'Bearer ' + token } }),
            fetch(`${API_URL}/ofertas/enviadas`, { headers: { 'Authorization': 'Bearer ' + token } })
        ]);

        if (resRec.ok) ofertasRecibidasCache = await resRec.json();
        if (resEnv.ok) ofertasEnviadasCache = await resEnv.json();

        const ruta = window.location.pathname;
        const modalNotifAbierto = document.getElementById('modalNotificaciones')?.classList.contains('open');

        // Campanita: ofertas recibidas pendientes + respuestas nuevas en ofertas enviadas
        const idsNotifPendientes = [
            ...ofertasRecibidasCache.filter((o) => o.estado === 'pendiente').map((o) => `rec-${o._id}`),
            ...ofertasEnviadasCache.filter((o) => o.estado !== 'pendiente').map((o) => `env-${o._id}-${o.estado}`)
        ];
        if (modalNotifAbierto) {
            marcarSeccionComoVista('notif', idsNotifPendientes);
        } else {
            aplicarBadgeSeccion('notif', contarNoVistos('notif', idsNotifPendientes));
        }

        // Menú lateral Pagos: compras pendientes por pagar o ventas reportadas por confirmar
        const idsPagosPendientes = [
            ...ofertasEnviadasCache
                .filter((o) => o.estado === 'aceptada' && o.estadoPago !== 'pagado')
                .map((o) => `compra-${o._id}-${o.estadoPago || 'pendiente'}`),
            ...ofertasRecibidasCache
                .filter((o) => o.estado === 'aceptada' && o.estadoPago === 'reportado')
                .map((o) => `venta-${o._id}-reportado`)
        ];
        if (ruta.endsWith('pagos.html')) {
            marcarSeccionComoVista('pagos', idsPagosPendientes);
        } else {
            aplicarBadgeSeccion('pagos', contarNoVistos('pagos', idsPagosPendientes));
        }

        actualizarBadgesSidebarGenerales(token);

        renderizarNotificaciones();
        renderizarPaginaPagos();
    } catch (error) {
        console.error('Error cargando notificaciones y pagos:', error);
    }
}

// ---------- VENTANA DE OFERTAS Y CHAT (CAMPANITA) ----------
function asegurarTabRechazadasModal() {
    const tabRec = document.getElementById('tabRecibidas');
    if (!tabRec || document.getElementById('tabRechazadas')) return;
    const cont = tabRec.parentElement;
    if (!cont) return;
    cont.style.flexWrap = 'wrap';
    const btnRech = document.createElement('button');
    btnRech.type = 'button';
    btnRech.id = 'tabRechazadas';
    btnRech.className = 'btn-cancel';
    btnRech.style.flex = '1';
    btnRech.textContent = '❌ Rechazadas';
    cont.appendChild(btnRech);
}

function seleccionarTabNotificaciones(tab) {
    if (!['recibidas', 'enviadas', 'rechazadas'].includes(tab)) tab = 'recibidas';
    tabNotifActual = tab;

    const tabRec = document.getElementById('tabRecibidas');
    const tabEnv = document.getElementById('tabEnviadas');
    const tabRech = document.getElementById('tabRechazadas');

    if (tabRec) tabRec.className = tab === 'recibidas' ? 'btn-save' : 'btn-cancel';
    if (tabEnv) tabEnv.className = tab === 'enviadas' ? 'btn-save' : 'btn-cancel';
    if (tabRech) tabRech.className = tab === 'rechazadas' ? 'btn-save' : 'btn-cancel';

    renderizarNotificaciones();
}

function renderizarNotificaciones() {
    const lista = document.getElementById('notifLista');
    if (!lista) return;

    let datos = [];
    if (tabNotifActual === 'recibidas') {
        datos = ofertasRecibidasCache.map((o) => ({ ...o, _origenNotif: 'recibida' }));
    } else if (tabNotifActual === 'enviadas') {
        datos = ofertasEnviadasCache.map((o) => ({ ...o, _origenNotif: 'enviada' }));
    } else {
        const recRech = ofertasRecibidasCache
            .filter((o) => o.estado === 'rechazada')
            .map((o) => ({ ...o, _origenNotif: 'recibida' }));
        const envRech = ofertasEnviadasCache
            .filter((o) => o.estado === 'rechazada')
            .map((o) => ({ ...o, _origenNotif: 'enviada' }));
        datos = [...recRech, ...envRech].sort(
            (a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)
        );
    }

    if (datos.length === 0) {
        const msgVacio = tabNotifActual === 'rechazadas'
            ? 'No tienes ofertas rechazadas registradas.'
            : `No tienes ofertas ${tabNotifActual === 'recibidas' ? 'recibidas' : 'enviadas'} todavía.`;
        lista.innerHTML = `
            <div style="text-align:center; padding:30px 10px; color:var(--text-muted);">
                <i class="bi bi-bell-slash" style="font-size:2rem; display:block; margin-bottom:8px;"></i>
                ${msgVacio}
            </div>`;
        return;
    }

    lista.innerHTML = datos.map((o) => {
        const estadoBadge = o.estado === 'aceptada' ? 'badge-success' :
                            o.estado === 'rechazada' ? 'badge-danger' : 'badge-warning';
        const estadoTexto = o.estado === 'aceptada' ? 'Aceptada' :
                            o.estado === 'rechazada' ? 'Rechazada' : 'Pendiente';
        const precioUnit = Number(o.precioOfrecido || 0);
        const precioTxt = precioUnit.toLocaleString('es-CO');
        const idSeguro = escaparTexto(o._id);
        const unidadTxt = escaparTexto(o.unidadMedida === 'kg' ? 'kilo' : (o.unidadMedida || 'kilo'));
        const esRecibida = o._origenNotif === 'recibida';

        const otraPersona = esRecibida
            ? `Comprador: <strong>${escaparTexto(o.compradorNombre)}</strong>`
            : `Productor: <strong>${escaparTexto(o.agricultorId?.nombre || 'Agricultor')}</strong>`;

        const etiquetaOrigen = tabNotifActual === 'rechazadas'
            ? `<span class="pagos-role-pill ${esRecibida ? 'venta' : 'compra'}" style="margin-right:6px;">${esRecibida ? '📥 Recibida' : '📤 Enviada'}</span>`
            : '';

        const botonesPendiente = (esRecibida && o.estado === 'pendiente') ? `
            <div class="notif-card-actions">
                <button type="button" class="btn-aceptar-oferta" onclick="responderOfertaUI('${idSeguro}', 'aceptada')">
                    <i class="bi bi-check-circle-fill"></i> Aceptar oferta
                </button>
                <button type="button" class="btn-rechazar-oferta" onclick="responderOfertaUI('${idSeguro}', 'rechazada')">
                    <i class="bi bi-x-circle-fill"></i> Rechazar
                </button>
            </div>` : '';

        const telefonoOpcional = esRecibida ? o.compradorTelefono : o.agricultorWhatsapp;
        const botonWaOpcional = (o.estado === 'aceptada' && telefonoOpcional) ? `
            <a href="https://wa.me/${escaparTexto(telefonoOpcional)}?text=${encodeURIComponent('Hola, coordinemos la entrega de ' + o.nombreProducto + ' en AgroXpress')}"
                target="_blank" rel="noopener" class="btn-wa-oferta">
                <i class="bi bi-whatsapp"></i> WhatsApp de ventas
            </a>` : '';

        const accesoPagoRapido = o.estado === 'aceptada' ? `
            <div class="notif-pago-acceso">
                ${badgeEstadoPagoHtml(o.estadoPago || 'pendiente', o.metodoPago)}
                <button type="button" class="btn-ir-pagos-mini" onclick="irAPagosDesdeNotif('${esRecibida ? 'ventas' : 'compras'}')">
                    💳 Ir a Pagos / Comprobante
                </button>
            </div>` : '';

        const chatAceptado = o.estado === 'aceptada' ? `
            <div class="oferta-chat-box">
                <div class="oferta-chat-title">
                    <i class="bi bi-chat-dots-fill"></i> Chat privado de coordinación ${botonWaOpcional}
                </div>
                <div class="oferta-chat-msgs">
                    ${(o.mensajesVenta && o.mensajesVenta.length > 0)
                        ? o.mensajesVenta.map((m) => `
                            <div class="oferta-chat-msg">
                                <strong>${escaparTexto(m.autorNombre)}:</strong> ${escaparTexto(m.texto)}
                            </div>`).join('')
                        : '<div class="text-muted" style="font-size:0.84rem;">Acuerden aquí el lugar y hora de entrega sin compartir números personales.</div>'
                    }
                </div>
                <form class="oferta-chat-form" onsubmit="enviarMensajeOfertaUI(event, '${idSeguro}')">
                    <input type="text" placeholder="Escribe lugar, día o detalle de entrega..." required>
                    <button type="submit">Enviar</button>
                </form>
            </div>` : '';

        return `
        <div class="notif-card ${o.estado === 'pendiente' ? 'pendiente' : ''}">
            <div class="notif-card-top">
                <span class="notif-card-title">${etiquetaOrigen}🌱 ${escaparTexto(o.nombreProducto)} (${o.cantidadSolicitada} ${unidadTxt})</span>
                <span class="badge ${estadoBadge}">${estadoTexto}</span>
            </div>
            <div class="notif-card-meta">
                <div>${otraPersona} • Oferta: <strong>$${precioTxt} COP / ${unidadTxt}</strong></div>
                ${o.mensaje ? `<div style="margin-top:4px; color:var(--text-muted);">"${escaparTexto(o.mensaje)}"</div>` : ''}
            </div>
            ${botonesPendiente}
            ${accesoPagoRapido}
            ${chatAceptado}
        </div>`;
    }).join('');
}

function irAPagosDesdeNotif(tab) {
    if (window.location.pathname.endsWith('pagos.html')) {
        document.getElementById('modalNotificaciones')?.classList.remove('open');
        cambiarTabPaginaPagos(tab);
    } else {
        window.location.href = `pagos.html?tab=${encodeURIComponent(tab)}`;
    }
}

// ---------- PÁGINA DEDICADA: PAGOS, CONTRAENTREGA, RECHAZADAS E HISTORIAL ----------
function cambiarTabPaginaPagos(tab) {
    if (!['compras', 'ventas', 'rechazadas', 'historial'].includes(tab)) tab = 'compras';
    tabPaginaPagos = tab;

    const btnCompras = document.getElementById('tabPageCompras');
    const btnVentas = document.getElementById('tabPageVentas');
    const btnRechazadas = document.getElementById('tabPageRechazadas');
    const btnHistorial = document.getElementById('tabPageHistorial');

    if (btnCompras) btnCompras.className = tab === 'compras' ? 'btn-save' : 'btn-cancel';
    if (btnVentas) btnVentas.className = tab === 'ventas' ? 'btn-save' : 'btn-cancel';
    if (btnRechazadas) btnRechazadas.className = tab === 'rechazadas' ? 'btn-save' : 'btn-cancel';
    if (btnHistorial) btnHistorial.className = tab === 'historial' ? 'btn-save' : 'btn-cancel';

    renderizarPaginaPagos();
}

function inicializarPaginaPagos() {
    const lista = document.getElementById('pagosPaginaLista');
    if (!lista) return;

    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam && ['compras', 'ventas', 'rechazadas', 'historial'].includes(tabParam)) {
        tabPaginaPagos = tabParam;
    }

    document.getElementById('tabPageCompras')?.addEventListener('click', () => cambiarTabPaginaPagos('compras'));
    document.getElementById('tabPageVentas')?.addEventListener('click', () => cambiarTabPaginaPagos('ventas'));
    document.getElementById('tabPageRechazadas')?.addEventListener('click', () => cambiarTabPaginaPagos('rechazadas'));
    document.getElementById('tabPageHistorial')?.addEventListener('click', () => cambiarTabPaginaPagos('historial'));
    document.getElementById('searchPagos')?.addEventListener('input', renderizarPaginaPagos);
    document.getElementById('filterEstadoPagos')?.addEventListener('change', renderizarPaginaPagos);

    cambiarTabPaginaPagos(tabPaginaPagos);
}

function actualizarResumenPaginaPagos() {
    const comprasAceptadas = ofertasEnviadasCache.filter((o) => o.estado === 'aceptada');
    const ventasAceptadas = ofertasRecibidasCache.filter((o) => o.estado === 'aceptada');

    const comprasPendientes = comprasAceptadas.filter((o) => o.estadoPago !== 'pagado');
    const montoPorPagar = comprasPendientes.reduce((acc, o) => acc + (Number(o.precioOfrecido || 0) * Number(o.cantidadSolicitada || 0)), 0);

    const comprasPagadas = comprasAceptadas.filter((o) => o.estadoPago === 'pagado');
    const totalPagado = comprasPagadas.reduce((acc, o) => acc + (Number(o.precioOfrecido || 0) * Number(o.cantidadSolicitada || 0)), 0);

    const ventasPagadas = ventasAceptadas.filter((o) => o.estadoPago === 'pagado');
    const totalCobrado = ventasPagadas.reduce((acc, o) => acc + (Number(o.precioOfrecido || 0) * Number(o.cantidadSolicitada || 0)), 0);

    const elPorPagar = document.getElementById('statPorPagar');
    const elPorPagarMonto = document.getElementById('statPorPagarMonto');
    const elTotalPagado = document.getElementById('statTotalPagado');
    const elTotalCobrado = document.getElementById('statTotalCobrado');
    const elComprobantes = document.getElementById('statComprobantes');

    if (elPorPagar) elPorPagar.textContent = comprasPendientes.length;
    if (elPorPagarMonto) elPorPagarMonto.textContent = `$${montoPorPagar.toLocaleString('es-CO')} COP`;
    if (elTotalPagado) elTotalPagado.textContent = `$${totalPagado.toLocaleString('es-CO')}`;
    if (elTotalCobrado) elTotalCobrado.textContent = `$${totalCobrado.toLocaleString('es-CO')}`;
    if (elComprobantes) elComprobantes.textContent = comprasAceptadas.length + ventasAceptadas.length;
}

function cumpleFiltroPago(o, textoBusqueda, filtroEstado) {
    const estadoOferta = o.estado || 'pendiente';
    const estadoPago = o.estadoPago || 'pendiente';

    if (filtroEstado === 'rechazada' && estadoOferta !== 'rechazada') return false;
    if (filtroEstado === 'pendientes' && (estadoOferta === 'rechazada' || !['pendiente', 'reportado'].includes(estadoPago))) return false;
    if (filtroEstado === 'pagado' && (estadoOferta !== 'aceptada' || estadoPago !== 'pagado')) return false;
    if (filtroEstado === 'fallido' && estadoPago !== 'fallido') return false;

    if (!textoBusqueda) return true;
    const campo = [
        o.nombreProducto,
        o.compradorNombre,
        o.agricultorId?.nombre,
        o.codigoVerificacion,
        o.referenciaPago,
        o.estado
    ].filter(Boolean).join(' ').toLowerCase();

    return campo.includes(textoBusqueda);
}

// ---------- SELECTOR DE MÉTODO DE PAGO (VERDE OSCURO) + CONTRAENTREGA ----------
function abrirSelectorPago(ofertaId) {
    const box = document.getElementById('pagoMetodosBox-' + ofertaId);
    if (!box) return;
    box.classList.toggle('hidden');
}

function seleccionarMetodoPagoCard(ofertaId, metodo) {
    metodosSeleccionadosPago[ofertaId] = metodo;

    const btnPse = document.getElementById(`btnMetodo-pse_wompi-${ofertaId}`);
    const btnContra = document.getElementById(`btnMetodo-contra_entrega-${ofertaId}`);
    const btnNequi = document.getElementById(`btnMetodo-nequi_breb-${ofertaId}`);
    const btnCambiar = document.getElementById(`btnCambiarMetodo-${ofertaId}`);
    const nequiBox = document.getElementById(`nequiBox-${ofertaId}`);
    const contraBox = document.getElementById(`contraEntregaBox-${ofertaId}`);

    const botones = [
        { key: 'pse_wompi', el: btnPse },
        { key: 'contra_entrega', el: btnContra },
        { key: 'nequi_breb', el: btnNequi }
    ];

    botones.forEach(({ key, el }) => {
        if (!el) return;
        if (!metodo) {
            el.disabled = false;
            el.classList.remove('btn-pago-seleccionado', 'btn-pago-deshabilitado');
        } else if (key === metodo) {
            el.disabled = false;
            el.classList.add('btn-pago-seleccionado');
            el.classList.remove('btn-pago-deshabilitado');
        } else {
            el.disabled = true;
            el.classList.remove('btn-pago-seleccionado');
            el.classList.add('btn-pago-deshabilitado');
        }
    });

    if (btnCambiar) btnCambiar.classList.toggle('hidden', !metodo);
    if (nequiBox) nequiBox.classList.toggle('hidden', metodo !== 'nequi_breb');
    if (contraBox) contraBox.classList.toggle('hidden', metodo !== 'contra_entrega');

    if (metodo === 'pse_wompi') {
        pagarPorPSE(ofertaId);
    } else if (metodo === 'nequi_breb') {
        document.getElementById(`nequiRef-${ofertaId}`)?.focus();
    } else if (metodo === 'contra_entrega') {
        inicializarPadFirmaContraentrega(ofertaId);
    }
}

function reiniciarMetodoPagoCard(ofertaId) {
    seleccionarMetodoPagoCard(ofertaId, '');
}

function manejarFotoContraentrega(ofertaId, inputEl) {
    const archivo = inputEl?.files?.[0];
    const preview = document.getElementById(`contraFotoPreview-${ofertaId}`);
    if (!archivo) {
        delete contraFotosMap[ofertaId];
        if (preview) {
            preview.src = '';
            preview.classList.add('hidden');
        }
        return;
    }

    const lector = new FileReader();
    lector.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
            const maxDim = 800;
            let w = img.width;
            let h = img.height;
            if (w > maxDim || h > maxDim) {
                if (w > h) {
                    h = Math.round((h * maxDim) / w);
                    w = maxDim;
                } else {
                    w = Math.round((w * maxDim) / h);
                    h = maxDim;
                }
            }
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.75);
            contraFotosMap[ofertaId] = dataUrl;
            if (preview) {
                preview.src = dataUrl;
                preview.classList.remove('hidden');
            }
        };
        img.src = ev.target.result;
    };
    lector.readAsDataURL(archivo);
}

function inicializarPadFirmaContraentrega(ofertaId) {
    const canvas = document.getElementById(`contraFirmaCanvas-${ofertaId}`);
    if (!canvas) return;
    if (canvas.dataset.padReady === '1') return;

    canvas.dataset.padReady = '1';
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#124734';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    contraFirmasMap[ofertaId] = { canvas, ctx, tieneTrazos: false, dibujando: false };

    const obtenerPos = (e) => {
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return {
            x: ((clientX - rect.left) / rect.width) * canvas.width,
            y: ((clientY - rect.top) / rect.height) * canvas.height
        };
    };

    const iniciar = (e) => {
        e.preventDefault();
        const estado = contraFirmasMap[ofertaId];
        estado.dibujando = true;
        const pos = obtenerPos(e);
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
    };

    const mover = (e) => {
        const estado = contraFirmasMap[ofertaId];
        if (!estado || !estado.dibujando) return;
        e.preventDefault();
        const pos = obtenerPos(e);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
        estado.tieneTrazos = true;
    };

    const terminar = () => {
        const estado = contraFirmasMap[ofertaId];
        if (estado) estado.dibujando = false;
    };

    canvas.addEventListener('mousedown', iniciar);
    canvas.addEventListener('mousemove', mover);
    window.addEventListener('mouseup', terminar);

    canvas.addEventListener('touchstart', iniciar, { passive: false });
    canvas.addEventListener('touchmove', mover, { passive: false });
    canvas.addEventListener('touchend', terminar);
}

function limpiarFirmaContraentrega(ofertaId) {
    const estado = contraFirmasMap[ofertaId];
    if (!estado) return;
    const { canvas, ctx } = estado;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    estado.tieneTrazos = false;
}

async function enviarContraentregaValidado(ofertaId) {
    const fotoEntrega = contraFotosMap[ofertaId] || '';
    const estadoFirma = contraFirmasMap[ofertaId];
    const refInput = document.getElementById(`contraRef-${ofertaId}`);
    const referenciaPago = refInput ? refInput.value.trim() : '';

    if (!fotoEntrega) {
        mostrarAvisoPagos('📸 Debes subir la foto de entrega para validar la transacción contraentrega.', 'error');
        document.getElementById(`contraFoto-${ofertaId}`)?.focus();
        return;
    }

    if (!estadoFirma || !estadoFirma.tieneTrazos) {
        mostrarAvisoPagos('✍️ Debes dibujar la firma de recibido del cliente antes de continuar.', 'error');
        return;
    }

    if (!referenciaPago) {
        mostrarAvisoPagos('🧾 Debes ingresar la referencia del pago contraentrega.', 'error');
        refInput?.focus();
        return;
    }

    const firmaCliente = estadoFirma.canvas.toDataURL('image/png');
    await registrarAcuerdoPago(ofertaId, 'contra_entrega', referenciaPago, { fotoEntrega, firmaCliente });
}

function renderizarPaginaPagos() {
    const lista = document.getElementById('pagosPaginaLista');
    if (!lista) return;

    actualizarResumenPaginaPagos();

    const textoBusqueda = (document.getElementById('searchPagos')?.value || '').trim().toLowerCase();
    const filtroEstado = document.getElementById('filterEstadoPagos')?.value || '';

    // Pestaña HISTORIAL COMPLETO: consolida TODAS las ofertas (aceptadas, rechazadas, pendientes, pagadas)
    if (tabPaginaPagos === 'historial') {
        const compras = ofertasEnviadasCache.map((o) => ({ ...o, rolHistorial: 'compra' }));
        const ventas = ofertasRecibidasCache.map((o) => ({ ...o, rolHistorial: 'venta' }));

        const historial = [...compras, ...ventas]
            .filter((o) => cumpleFiltroPago(o, textoBusqueda, filtroEstado))
            .sort((a, b) => new Date(b.fechaPago || b.updatedAt || b.createdAt) - new Date(a.fechaPago || a.updatedAt || a.createdAt));

        if (historial.length === 0) {
            lista.innerHTML = `
                <div class="marketplace-empty">
                    <i class="bi bi-clock-history" style="font-size:2.2rem; display:block; margin-bottom:10px;"></i>
                    No hay movimientos en tu historial con ese filtro todavía.
                </div>`;
            return;
        }

        lista.innerHTML = `
            <div class="table-container-custom" style="overflow-x:auto;">
                <table class="pagos-historial-table">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Tipo</th>
                            <th>Producto</th>
                            <th>Contraparte</th>
                            <th>Método y Referencia</th>
                            <th>Total</th>
                            <th>Estado</th>
                            <th>Comprobante</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${historial.map((o) => {
                            const total = Number(o.precioOfrecido || 0) * Number(o.cantidadSolicitada || 0);
                            const fecha = new Date(o.fechaPago || o.updatedAt || o.createdAt).toLocaleDateString('es-CO', {
                                year: 'numeric', month: 'short', day: 'numeric'
                            });
                            const contraparte = o.rolHistorial === 'compra'
                                ? (o.agricultorId?.nombre || 'Productor')
                                : (o.compradorNombre || 'Comprador');
                            const idSeguro = escaparTexto(o._id);
                            const unidadTxt = escaparTexto(o.unidadMedida === 'kg' ? 'kilo' : (o.unidadMedida || 'kilo'));

                            const estadoColumna = o.estado === 'aceptada'
                                ? badgeEstadoPagoHtml(o.estadoPago || 'pendiente', o.metodoPago)
                                : badgeEstadoOfertaHtml(o.estado);

                            const accionColumna = o.estado === 'aceptada'
                                ? `<button type="button" class="btn-ver-comprobante" onclick="abrirComprobanteVenta('${idSeguro}')">🧾 Ver PDF</button>`
                                : `<span style="font-size:0.8rem; color:var(--text-muted);">${o.estado === 'rechazada' ? 'No concretada' : 'En revisión'}</span>`;

                            return `
                                <tr>
                                    <td>${escaparTexto(fecha)}</td>
                                    <td>
                                        <span class="pagos-role-pill ${o.rolHistorial}">
                                            ${o.rolHistorial === 'compra' ? '🛒 Compra' : '🌾 Venta'}
                                        </span>
                                    </td>
                                    <td>
                                        <strong>${escaparTexto(o.nombreProducto)}</strong>
                                        <div style="font-size:0.8rem; color:var(--text-muted);">
                                            ${o.cantidadSolicitada} ${unidadTxt}
                                            ${o.codigoVerificacion ? `• ${escaparTexto(o.codigoVerificacion)}` : ''}
                                        </div>
                                    </td>
                                    <td>${escaparTexto(contraparte)}</td>
                                    <td>
                                        <div>${o.estado === 'aceptada' ? escaparTexto(textoMetodoPago(o.metodoPago)) : '—'}</div>
                                        ${o.referenciaPago ? `<small style="color:var(--text-muted);">${escaparTexto(o.referenciaPago)}</small>` : ''}
                                    </td>
                                    <td><strong>$${total.toLocaleString('es-CO')} COP</strong></td>
                                    <td>${estadoColumna}</td>
                                    <td>${accionColumna}</td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;
        return;
    }

    // Pestaña OFERTAS RECHAZADAS
    if (tabPaginaPagos === 'rechazadas') {
        const comprasRech = ofertasEnviadasCache
            .filter((o) => o.estado === 'rechazada')
            .map((o) => ({ ...o, rolHistorial: 'compra' }));
        const ventasRech = ofertasRecibidasCache
            .filter((o) => o.estado === 'rechazada')
            .map((o) => ({ ...o, rolHistorial: 'venta' }));

        const rechazadas = [...comprasRech, ...ventasRech]
            .filter((o) => cumpleFiltroPago(o, textoBusqueda, filtroEstado))
            .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));

        if (rechazadas.length === 0) {
            lista.innerHTML = `
                <div class="marketplace-empty">
                    <i class="bi bi-x-octagon" style="font-size:2.2rem; display:block; margin-bottom:10px;"></i>
                    No tienes ofertas rechazadas en este momento.
                </div>`;
            return;
        }

        lista.innerHTML = rechazadas.map((o) => {
            const precioUnit = Number(o.precioOfrecido || 0);
            const total = precioUnit * Number(o.cantidadSolicitada || 0);
            const unidadTxt = escaparTexto(o.unidadMedida === 'kg' ? 'kilo' : (o.unidadMedida || 'kilo'));
            const fechaTxt = new Date(o.updatedAt || o.createdAt).toLocaleString('es-CO', {
                year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
            });
            const contraparte = o.rolHistorial === 'compra'
                ? `Productor: <strong>${escaparTexto(o.agricultorId?.nombre || 'Agricultor')}</strong>`
                : `Comprador: <strong>${escaparTexto(o.compradorNombre || 'Comprador')}</strong>`;

            return `
                <article class="pago-card rechazada">
                    <div class="oferta-pago-top">
                        <div>
                            <div class="pago-card-title">
                                <span class="pagos-role-pill ${o.rolHistorial}" style="margin-right:6px;">
                                    ${o.rolHistorial === 'compra' ? '🛒 Oferta enviada' : '🌾 Oferta recibida'}
                                </span>
                                🌱 ${escaparTexto(o.nombreProducto)} (${o.cantidadSolicitada} ${unidadTxt})
                            </div>
                            <div class="pago-card-sub">${contraparte} • $${precioUnit.toLocaleString('es-CO')} COP / ${unidadTxt} • ${escaparTexto(fechaTxt)}</div>
                        </div>
                        <div>
                            <span class="badge badge-danger">❌ Rechazada</span>
                        </div>
                    </div>
                    <div class="pago-card-resumen">
                        <div class="oferta-pago-total">Valor ofertado: <strong>$${total.toLocaleString('es-CO')} COP</strong></div>
                    </div>
                    ${o.mensaje ? `<div class="oferta-pago-ref">Mensaje: "${escaparTexto(o.mensaje)}"</div>` : ''}
                </article>
            `;
        }).join('');
        return;
    }

    // Pestañas COMPRAS POR PAGAR o COBROS DE MIS VENTAS
    const origen = tabPaginaPagos === 'compras' ? ofertasEnviadasCache : ofertasRecibidasCache;
    const listaFiltrada = origen
        .filter((o) => o.estado === 'aceptada')
        .filter((o) => cumpleFiltroPago(o, textoBusqueda, filtroEstado))
        .sort((a, b) => {
            const aPag = a.estadoPago === 'pagado' ? 1 : 0;
            const bPag = b.estadoPago === 'pagado' ? 1 : 0;
            if (aPag !== bPag) return aPag - bPag;
            return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt);
        });

    if (listaFiltrada.length === 0) {
        lista.innerHTML = `
            <div class="marketplace-empty">
                <i class="bi bi-receipt" style="font-size:2.2rem; display:block; margin-bottom:10px;"></i>
                ${tabPaginaPagos === 'compras'
                    ? 'No hay compras aceptadas con ese filtro. Cuando un agricultor acepte tu oferta, podrás pagarla aquí.'
                    : 'No hay ventas aceptadas con ese filtro todavía.'}
            </div>`;
        return;
    }

    lista.innerHTML = listaFiltrada.map((o) => {
        const precioUnit = Number(o.precioOfrecido || 0);
        const totalVenta = precioUnit * Number(o.cantidadSolicitada || 0);
        const precioTxt = precioUnit.toLocaleString('es-CO');
        const totalTxt = totalVenta.toLocaleString('es-CO');
        const idSeguro = escaparTexto(o._id);
        const estadoPago = o.estadoPago || 'pendiente';
        const yaPagado = estadoPago === 'pagado';
        const unidadTxt = escaparTexto(o.unidadMedida === 'kg' ? 'kilo' : (o.unidadMedida || 'kilo'));

        const fechaTxt = new Date(o.fechaPago || o.updatedAt || o.createdAt).toLocaleString('es-CO', {
            year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });

        const contraparte = tabPaginaPagos === 'compras'
            ? `Productor: <strong>${escaparTexto(o.agricultorId?.nombre || 'Agricultor')}</strong>`
            : `Comprador: <strong>${escaparTexto(o.compradorNombre || 'Comprador')}</strong>`;

        const metodoActivo = metodosSeleccionadosPago[o._id] || '';
        const mostrarSelector = Boolean(metodoActivo);

        const evidenciasContraentrega = (o.fotoEntrega || o.firmaCliente) ? `
            <div class="contraentrega-evidencias-grid">
                ${o.fotoEntrega ? `
                    <div class="contraentrega-evidencia-card">
                        <small>📸 Foto de entrega</small>
                        <img src="${escaparTexto(o.fotoEntrega)}" alt="Foto de entrega">
                    </div>` : ''}
                ${o.firmaCliente ? `
                    <div class="contraentrega-evidencia-card">
                        <small>✍️ Firma de recibido</small>
                        <img src="${escaparTexto(o.firmaCliente)}" alt="Firma de recibido">
                    </div>` : ''}
            </div>` : '';

        const accionesComprador = (tabPaginaPagos === 'compras' && !yaPagado) ? `
            <div class="pago-selector-wrap">
                <button type="button" class="btn-realizar-pago" onclick="abrirSelectorPago('${idSeguro}')">
                    💳 Realizar pago
                </button>
                <div class="pago-metodos-box ${mostrarSelector ? '' : 'hidden'}" id="pagoMetodosBox-${idSeguro}">
                    <div class="pago-actions-row">
                        <button type="button"
                            id="btnMetodo-pse_wompi-${idSeguro}"
                            class="btn-pago-pse ${metodoActivo === 'pse_wompi' ? 'btn-pago-seleccionado' : (metodoActivo ? 'btn-pago-deshabilitado' : '')}"
                            ${metodoActivo && metodoActivo !== 'pse_wompi' ? 'disabled' : ''}
                            onclick="seleccionarMetodoPagoCard('${idSeguro}', 'pse_wompi')">
                            🏦 PSE (Sandbox)
                        </button>
                        <button type="button"
                            id="btnMetodo-contra_entrega-${idSeguro}"
                            class="btn-pago-alt ${metodoActivo === 'contra_entrega' ? 'btn-pago-seleccionado' : (metodoActivo ? 'btn-pago-deshabilitado' : '')}"
                            ${metodoActivo && metodoActivo !== 'contra_entrega' ? 'disabled' : ''}
                            onclick="seleccionarMetodoPagoCard('${idSeguro}', 'contra_entrega')">
                            💵 Contra entrega
                        </button>
                        <button type="button"
                            id="btnMetodo-nequi_breb-${idSeguro}"
                            class="btn-pago-alt ${metodoActivo === 'nequi_breb' ? 'btn-pago-seleccionado' : (metodoActivo ? 'btn-pago-deshabilitado' : '')}"
                            ${metodoActivo && metodoActivo !== 'nequi_breb' ? 'disabled' : ''}
                            onclick="seleccionarMetodoPagoCard('${idSeguro}', 'nequi_breb')">
                            📱 Nequi / Bre-B
                        </button>
                    </div>
                    <button type="button"
                        id="btnCambiarMetodo-${idSeguro}"
                        class="btn-cambiar-metodo-pago ${metodoActivo ? '' : 'hidden'}"
                        onclick="reiniciarMetodoPagoCard('${idSeguro}')">
                        🔄 Elegir otro método
                    </button>

                    <!-- CAJA NEQUI / BRE-B -->
                    <div class="pago-nequi-box ${metodoActivo === 'nequi_breb' ? '' : 'hidden'}" id="nequiBox-${idSeguro}">
                        <input type="text" id="nequiRef-${idSeguro}" maxlength="60" placeholder="Número de comprobante Nequi/Bre-B (opcional)">
                        <button type="button" class="btn-pago-confirm" onclick="enviarNequiAcuerdo('${idSeguro}')">Reportar</button>
                    </div>

                    <!-- CAJA OBLIGATORIA CONTRAENTREGA -->
                    <div class="contraentrega-box ${metodoActivo === 'contra_entrega' ? '' : 'hidden'}" id="contraEntregaBox-${idSeguro}">
                        <div class="pago-politicas-alert" role="alert">
                            <strong><i class="bi bi-exclamation-triangle-fill"></i> Políticas de envío y rechazo Contraentrega</strong>
                            <ul>
                                <li>En caso de rechazar el pedido por motivos ajenos después de 2 días, se cobrará un valor adicional.</li>
                                <li>Para cancelar el envío sin penalidad debe hacerse con mínimo 3 días hábiles de anticipación; de lo contrario, se cobrará una multa.</li>
                            </ul>
                        </div>

                        <div class="contraentrega-field">
                            <label for="contraFoto-${idSeguro}">📸 Foto de entrega <span class="required">*</span></label>
                            <input type="file" id="contraFoto-${idSeguro}" accept="image/*" onchange="manejarFotoContraentrega('${idSeguro}', this)">
                            <img id="contraFotoPreview-${idSeguro}" class="contraentrega-preview-img hidden" alt="Vista previa foto de entrega">
                        </div>

                        <div class="contraentrega-field">
                            <div class="signature-pad-header">
                                <label>✍️ Firma de recibido del cliente <span class="required">*</span></label>
                                <button type="button" class="btn-limpiar-firma" onclick="limpiarFirmaContraentrega('${idSeguro}')">Limpiar firma</button>
                            </div>
                            <div class="signature-pad-wrap">
                                <canvas id="contraFirmaCanvas-${idSeguro}" class="signature-pad-canvas" width="440" height="140"></canvas>
                            </div>
                        </div>

                        <div class="contraentrega-field">
                            <label for="contraRef-${idSeguro}">🧾 Referencia del pago <span class="required">*</span></label>
                            <input type="text" id="contraRef-${idSeguro}" maxlength="60" placeholder="Ej: Efectivo al recibir / Guía #1024">
                        </div>

                        <button type="button" class="btn-pago-confirm" onclick="enviarContraentregaValidado('${idSeguro}')">
                            ✅ Confirmar y registrar Contraentrega
                        </button>
                    </div>
                </div>
            </div>` : '';

        const accionesVendedor = (tabPaginaPagos === 'ventas' && !yaPagado) ? `
            <div class="pago-actions-row">
                <button type="button" class="btn-pago-confirm" onclick="confirmarPagoAgricultor('${idSeguro}')">
                    ✅ Confirmar pago recibido
                </button>
            </div>` : '';

        return `
            <article class="pago-card ${yaPagado ? 'pagado' : ''}">
                <div class="oferta-pago-top">
                    <div>
                        <div class="pago-card-title">🌱 ${escaparTexto(o.nombreProducto)} (${o.cantidadSolicitada} ${unidadTxt})</div>
                        <div class="pago-card-sub">${contraparte} • $${precioTxt} COP / ${unidadTxt} • ${escaparTexto(fechaTxt)}</div>
                    </div>
                    <div>
                        ${badgeEstadoPagoHtml(estadoPago, o.metodoPago)}
                    </div>
                </div>

                <div class="pago-card-resumen">
                    <div class="oferta-pago-total">Total: <strong>$${totalTxt} COP</strong></div>
                    ${o.codigoVerificacion ? `<div class="oferta-codigo-sha">🔒 Sello: <strong>${escaparTexto(o.codigoVerificacion)}</strong></div>` : ''}
                </div>

                ${o.referenciaPago ? `<div class="oferta-pago-ref">Referencia: <strong>${escaparTexto(o.referenciaPago)}</strong></div>` : ''}

                ${evidenciasContraentrega}
                ${accionesComprador}
                ${accionesVendedor}

                <div class="pago-comprobante-row">
                    <button type="button" class="btn-ver-comprobante" onclick="abrirComprobanteVenta('${idSeguro}')">
                        🧾 Ver / Imprimir Comprobante Verificado
                    </button>
                </div>
            </article>
        `;
    }).join('');

    // Re-inicializa pads visibles si contraentrega quedó seleccionado tras un render
    Object.keys(metodosSeleccionadosPago).forEach((id) => {
        if (metodosSeleccionadosPago[id] === 'contra_entrega') {
            inicializarPadFirmaContraentrega(id);
        }
    });
}

async function responderOfertaUI(ofertaId, estado) {
    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${API_URL}/ofertas/${ofertaId}/estado`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify({ estado })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.mensaje || 'No se pudo responder la oferta');
        await cargarNotificaciones();
    } catch (error) {
        mostrarAvisoPagos('❌ ' + error.message, 'error');
    }
}

async function enviarMensajeOfertaUI(event, ofertaId) {
    event.preventDefault();
    const form = event.target;
    const input = form.querySelector('input');
    const texto = input.value.trim();
    if (!texto) return;

    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${API_URL}/ofertas/${ofertaId}/mensajes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify({ texto })
        });
        if (!res.ok) throw new Error('No se pudo enviar el mensaje');
        input.value = '';
        await cargarNotificaciones();
    } catch (error) {
        mostrarAvisoPagos('❌ ' + error.message, 'error');
    }
}

function toggleNequiBox(ofertaId) {
    const box = document.getElementById('nequiBox-' + ofertaId);
    if (!box) return;
    box.classList.toggle('hidden');
    if (!box.classList.contains('hidden')) {
        document.getElementById('nequiRef-' + ofertaId)?.focus();
    }
}

async function enviarNequiAcuerdo(ofertaId) {
    const refInput = document.getElementById('nequiRef-' + ofertaId);
    const ref = refInput ? refInput.value.trim() : '';
    await registrarAcuerdoPago(ofertaId, 'nequi_breb', ref);
}

async function registrarAcuerdoPago(ofertaId, metodoPago, referenciaPago = '', extras = {}) {
    const token = localStorage.getItem('token');
    try {
        const bodyPayload = {
            metodoPago,
            referenciaPago,
            ...extras
        };
        const res = await fetch(`${API_URL}/ofertas/${ofertaId}/pago-acuerdo`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify(bodyPayload)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.mensaje || 'No se pudo registrar el método de pago');

        delete metodosSeleccionadosPago[ofertaId];
        delete contraFotosMap[ofertaId];
        delete contraFirmasMap[ofertaId];

        mostrarAvisoPagos('✅ ' + (data.mensaje || 'Método de pago guardado'), 'success');
        await cargarNotificaciones();
    } catch (error) {
        mostrarAvisoPagos('❌ ' + error.message, 'error');
    }
}

async function confirmarPagoAgricultor(ofertaId) {
    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${API_URL}/ofertas/${ofertaId}/pago-confirmar`, {
            method: 'PUT',
            headers: { 'Authorization': 'Bearer ' + token }
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.mensaje || 'No se pudo confirmar el pago');

        mostrarAvisoPagos('✅ ¡Pago confirmado! Ya aparece como Pagado en tu Historial y Comprobante.', 'success');
        await cargarNotificaciones();
    } catch (error) {
        mostrarAvisoPagos('❌ ' + error.message, 'error');
    }
}

// ============ SIMULADOR PSE SANDBOX ACADÉMICO LOCAL ============
function asegurarModalSimuladorPSE() {
    let modal = document.getElementById('modalSimuladorPSE');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'modalSimuladorPSE';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content sim-pse-modal">
            <div class="modal-header">
                <h2>🏦 Pasarela PSE • Modo Sandbox</h2>
                <button type="button" class="close-modal" id="closeSimPseModal" aria-label="Cerrar"><i class="bi bi-x-lg"></i></button>
            </div>
            <div class="modal-body" id="simPseBody"></div>
        </div>
    `;
    document.body.appendChild(modal);

    const cerrar = () => modal.classList.remove('open');
    document.getElementById('closeSimPseModal').addEventListener('click', cerrar);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) cerrar();
    });

    return modal;
}

function abrirModalSimuladorPSE(datos) {
    sesionPseSimuladaActual = datos;
    const modal = asegurarModalSimuladorPSE();
    const body = document.getElementById('simPseBody');
    const totalTxt = Number(datos.totalCOP || 0).toLocaleString('es-CO');

    body.innerHTML = `
        <div class="sim-pse-banner">
            🛡️ <strong>Entorno Académico de Pruebas (Sin dinero ni datos reales)</strong><br>
            Tu servidor local generó esta sesión PSE con firma SHA-256 de integridad.
        </div>

        <div class="sim-pse-resumen">
            <div><span>Producto:</span> <strong>${escaparTexto(datos.producto)}</strong></div>
            <div><span>Total a pagar:</span> <strong class="sim-pse-total">$${totalTxt} COP</strong></div>
            <div><span>Referencia:</span> <code>${escaparTexto(datos.reference)}</code></div>
            <div><span>ID Transacción:</span> <code>${escaparTexto(datos.transactionIdSimulado)}</code></div>
            <div><span>Firma SHA-256:</span> <code>${escaparTexto((datos.signatureIntegrity || '').slice(0, 22))}...</code></div>
        </div>

        <div class="form-group" style="margin-top:12px;">
            <label for="simPseBanco">Banco de prueba (PSE ficticio)</label>
            <select id="simPseBanco">
                <option value="Banco Agrario (Prueba PSE)">Banco Agrario (Prueba PSE)</option>
                <option value="Bancolombia (Prueba PSE)">Bancolombia (Prueba PSE)</option>
                <option value="Nequi (Prueba PSE)">Nequi (Prueba PSE)</option>
                <option value="Davivienda (Prueba PSE)">Davivienda (Prueba PSE)</option>
            </select>
        </div>

        <div class="form-group">
            <label for="simPsePersona">Tipo de persona (Prueba)</label>
            <select id="simPsePersona">
                <option value="natural">Persona Natural (CC de prueba: 1000000000)</option>
                <option value="juridica">Persona Jurídica (NIT de prueba: 900000000)</option>
            </select>
        </div>

        <div class="sim-pse-actions">
            <button type="button" class="btn-save" id="btnSimPseAprobar" onclick="ejecutarSimulacionPSE('APPROVED')">
                ✅ Simular Pago Aprobado
            </button>
            <button type="button" class="btn-rechazar-oferta" id="btnSimPseRechazar" onclick="ejecutarSimulacionPSE('DECLINED')">
                ❌ Simular Pago Rechazado
            </button>
        </div>
    `;

    modal.classList.add('open');
}

async function ejecutarSimulacionPSE(resultadoSimulado) {
    if (!sesionPseSimuladaActual) return;
    const banco = document.getElementById('simPseBanco')?.value || 'Banco Simulado PSE';
    const token = localStorage.getItem('token');

    try {
        const res = await fetch(`${API_URL}/ofertas/${encodeURIComponent(sesionPseSimuladaActual.ofertaId)}/pago-wompi/verificar`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify({
                transactionId: sesionPseSimuladaActual.transactionIdSimulado,
                resultadoSimulado,
                bancoSimulado: banco
            })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.mensaje || 'No se pudo completar la simulación PSE');

        document.getElementById('modalSimuladorPSE')?.classList.remove('open');

        if (data.estadoPago === 'pagado') {
            mostrarAvisoPagos('✅ ¡Pago PSE aprobado en Sandbox! Ya aparece en tu Historial y Comprobante SHA-256.', 'success');
        } else {
            mostrarAvisoPagos('❌ Pago PSE simulado rechazado (prueba de fallo controlada). Puedes intentar de nuevo.', 'error');
        }

        await cargarNotificaciones();
    } catch (error) {
        mostrarAvisoPagos('❌ ' + error.message, 'error');
    }
}

async function pagarPorPSE(ofertaId) {
    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${API_URL}/ofertas/${ofertaId}/pago-wompi`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            }
        });
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.mensaje || 'No se pudo iniciar el pago PSE');
        }

        if (data.modo === 'simulador_academico') {
            abrirModalSimuladorPSE(data);
            return;
        }

        const returnUrl = window.location.origin + window.location.pathname + '?wompiOferta=' + encodeURIComponent(ofertaId);
        const params = new URLSearchParams({
            'public-key': data.publicKey,
            'currency': data.currency || 'COP',
            'amount-in-cents': String(data.amountInCents),
            'reference': data.reference,
            'signature:integrity': data.signatureIntegrity,
            'redirect-url': returnUrl
        });

        window.location.href = `${data.checkoutUrl}?${params.toString()}`;
    } catch (error) {
        mostrarAvisoPagos('❌ ' + error.message, 'error');
    }
}

async function verificarRetornoWompi() {
    const params = new URLSearchParams(window.location.search);
    const wompiOferta = params.get('wompiOferta');
    const txId = params.get('id');

    if (!wompiOferta || !txId) return;

    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${API_URL}/ofertas/${encodeURIComponent(wompiOferta)}/pago-wompi/verificar`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify({ transactionId: txId })
        });
        const data = await res.json();

        params.delete('wompiOferta');
        params.delete('id');
        params.delete('env');
        const nuevaUrl = window.location.pathname + (params.toString() ? '?' + params.toString() : '');
        window.history.replaceState({}, '', nuevaUrl);

        if (!res.ok) throw new Error(data.mensaje || 'No se pudo verificar el pago PSE');

        if (data.estadoPago === 'pagado') {
            mostrarAvisoPagos('✅ ¡Pago por PSE aprobado! Ya puedes descargar tu Comprobante Verificado.', 'success');
        } else if (data.estadoPago === 'fallido') {
            mostrarAvisoPagos('❌ El pago por PSE fue rechazado o cancelado en el banco. Puedes intentar de nuevo.', 'error');
        } else {
            mostrarAvisoPagos('⏳ Tu pago PSE está en proceso de confirmación bancaria.', 'success');
        }

        await cargarNotificaciones();
    } catch (error) {
        mostrarAvisoPagos('❌ ' + error.message, 'error');
    }
}

// ============ MODAL COMPROBANTE DE VENTA VERIFICADA (SHA-256) ============
function asegurarModalComprobante() {
    let modal = document.getElementById('modalComprobanteVenta');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'modalComprobanteVenta';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content comprobante-modal-content">
            <div class="modal-header no-print">
                <h2>🧾 Comprobante de Venta</h2>
                <button type="button" class="close-modal" id="closeComprobanteModal" aria-label="Cerrar"><i class="bi bi-x-lg"></i></button>
            </div>
            <div class="modal-body" id="comprobanteBody">
                <p class="text-muted text-center">Cargando comprobante...</p>
            </div>
            <div class="modal-footer no-print" style="justify-content:space-between; flex-wrap:wrap; gap:8px;">
                <button type="button" class="btn-cancel" id="btnCerrarComprobante">Cerrar</button>
                <button type="button" class="btn-save" id="btnImprimirComprobante">
                    <i class="bi bi-printer-fill"></i> Imprimir / Guardar PDF
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    const cerrar = () => modal.classList.remove('open');
    document.getElementById('closeComprobanteModal').addEventListener('click', cerrar);
    document.getElementById('btnCerrarComprobante').addEventListener('click', cerrar);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) cerrar();
    });
    document.getElementById('btnImprimirComprobante').addEventListener('click', imprimirComprobanteVenta);

    return modal;
}

function imprimirComprobanteVenta() {
    document.body.classList.add('printing-comprobante');
    const limpiar = () => document.body.classList.remove('printing-comprobante');
    window.addEventListener('afterprint', limpiar, { once: true });
    window.print();
    setTimeout(limpiar, 1500);
}

async function abrirComprobanteVenta(ofertaId) {
    const modal = asegurarModalComprobante();
    const cuerpo = document.getElementById('comprobanteBody');
    cuerpo.innerHTML = '<p class="text-muted text-center">Generando comprobante verificado...</p>';
    modal.classList.add('open');

    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${API_URL}/ofertas/${ofertaId}/comprobante`, {
            headers: { 'Authorization': 'Bearer ' + token }
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.mensaje || 'No se pudo cargar el comprobante');

        const c = data.comprobante;
        const fechaVenta = new Date(c.fechaVenta).toLocaleString('es-CO', {
            year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
        const fechaPagoTxt = c.fechaPago
            ? new Date(c.fechaPago).toLocaleString('es-CO', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
            : 'Pendiente';

        const ubicTxt = formatearUbicacion(c.agricultor?.ubicacion);
        const fincaTxt = [c.agricultor?.finca, ubicTxt].filter(Boolean).join(' • ');
        const evidenciasHtml = (c.fotoEntrega || c.firmaCliente) ? `
            <div class="contraentrega-evidencias-grid" style="margin-top:12px;">
                ${c.fotoEntrega ? `
                    <div class="contraentrega-evidencia-card">
                        <small>📸 Foto de entrega</small>
                        <img src="${escaparTexto(c.fotoEntrega)}" alt="Foto de entrega">
                    </div>` : ''}
                ${c.firmaCliente ? `
                    <div class="contraentrega-evidencia-card">
                        <small>✍️ Firma de recibido</small>
                        <img src="${escaparTexto(c.firmaCliente)}" alt="Firma de recibido">
                    </div>` : ''}
            </div>` : '';

        cuerpo.innerHTML = `
            <div class="comprobante-paper">
                <div class="comprobante-top">
                    <div>
                        <div class="comprobante-brand">🌱 AgroXpress</div>
                        <div class="comprobante-subbrand">Comprobante de Venta Verificada • 0% Intermediarios</div>
                    </div>
                    <div class="comprobante-code-box">
                        <small>CÓDIGO DE VERIFICACIÓN</small>
                        <strong>${escaparTexto(c.codigoVerificacion)}</strong>
                    </div>
                </div>

                <div class="comprobante-integrity ${c.integro ? 'ok' : 'warn'}">
                    ${c.integro
                        ? '🛡️ Sello criptográfico SHA-256 verificado e íntegro (sin alteraciones)'
                        : '⚠️ Advertencia: la huella SHA-256 no coincide'}
                </div>

                <div class="comprobante-grid-2">
                    <div class="comprobante-box">
                        <small>PRODUCTOR (AGRICULTOR)</small>
                        <strong>${escaparTexto(c.agricultor?.nombre || 'Agricultor')}</strong>
                        ${fincaTxt ? `<span>${escaparTexto(fincaTxt)}</span>` : ''}
                    </div>
                    <div class="comprobante-box">
                        <small>COMPRADOR</small>
                        <strong>${escaparTexto(c.comprador?.nombre || 'Comprador')}</strong>
                        <span>Fecha acuerdo: ${escaparTexto(fechaVenta)}</span>
                    </div>
                </div>

                <table class="comprobante-table">
                    <thead>
                        <tr>
                            <th>Producto</th>
                            <th>Cantidad</th>
                            <th>Valor unitario</th>
                            <th>Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><strong>${escaparTexto(c.nombreProducto)}</strong></td>
                            <td>${c.cantidad} ${escaparTexto(c.unidadMedida === 'kg' ? 'kilo' : (c.unidadMedida || 'kilo'))}</td>
                            <td>$${Number(c.precioUnitario || 0).toLocaleString('es-CO')} COP</td>
                            <td><strong>$${Number(c.totalVenta || 0).toLocaleString('es-CO')} COP</strong></td>
                        </tr>
                    </tbody>
                </table>

                <div class="comprobante-pago-resumen">
                    <div><span>Método de pago:</span> <strong>${escaparTexto(textoMetodoPago(c.metodoPago))}</strong></div>
                    <div><span>Estado del pago:</span> ${badgeEstadoPagoHtml(c.estadoPago, c.metodoPago)}</div>
                    ${c.referenciaPago ? `<div><span>Referencia:</span> <strong>${escaparTexto(c.referenciaPago)}</strong></div>` : ''}
                    ${c.wompiTransactionId ? `<div><span>ID Transacción PSE:</span> <strong>${escaparTexto(c.wompiTransactionId)}</strong></div>` : ''}
                    <div><span>Fecha de pago:</span> <strong>${escaparTexto(fechaPagoTxt)}</strong></div>
                </div>

                ${evidenciasHtml}

                <div class="comprobante-sha-box">
                    <small>Huella digital SHA-256 (Registro Inalterable):</small>
                    <code>${escaparTexto(c.hashRegistro)}</code>
                </div>

                <p class="comprobante-disclaimer">
                    Documento digital de operación directa dentro de AgroXpress respaldado con huella criptográfica SHA-256.
                    No constituye ni reemplaza factura electrónica de venta ante la DIAN.
                </p>
            </div>
        `;
    } catch (error) {
        cuerpo.innerHTML = `<div class="form-message error" style="display:block;">❌ ${escaparTexto(error.message)}</div>`;
    }
}

function inicializarNotificaciones() {
    asegurarItemPagosSidebar();
    asegurarTabRechazadasModal();

    const btnNotif = document.getElementById('btnNotificaciones');
    const modalNotif = document.getElementById('modalNotificaciones');
    const closeNotif = document.getElementById('closeNotifModal');
    const btnCerrarNotif = document.getElementById('btnCerrarNotif');
    const tabRec = document.getElementById('tabRecibidas');
    const tabEnv = document.getElementById('tabEnviadas');
    const tabRech = document.getElementById('tabRechazadas');

    if (btnNotif && modalNotif) {
        const abrirNotif = () => {
            modalNotif.classList.add('open');
            cargarNotificaciones();
        };
        const cerrarNotif = () => modalNotif.classList.remove('open');

        btnNotif.addEventListener('click', abrirNotif);
        if (closeNotif) closeNotif.addEventListener('click', cerrarNotif);
        if (btnCerrarNotif) btnCerrarNotif.addEventListener('click', cerrarNotif);
        modalNotif.addEventListener('click', (e) => {
            if (e.target === modalNotif) cerrarNotif();
        });

        if (tabRec) tabRec.addEventListener('click', () => seleccionarTabNotificaciones('recibidas'));
        if (tabEnv) tabEnv.addEventListener('click', () => seleccionarTabNotificaciones('enviadas'));
        if (tabRech) tabRech.addEventListener('click', () => seleccionarTabNotificaciones('rechazadas'));

        const params = new URLSearchParams(window.location.search);
        const notifParam = params.get('notif');
        if (notifParam && ['recibidas', 'enviadas', 'rechazadas'].includes(notifParam)) {
            seleccionarTabNotificaciones(notifParam);
            modalNotif.classList.add('open');
            params.delete('notif');
            const nuevaUrl = window.location.pathname + (params.toString() ? '?' + params.toString() : '');
            window.history.replaceState({}, '', nuevaUrl);
        }
    }

    cargarNotificaciones();
    verificarRetornoWompi();
}

/* === MEJORA SIDEBAR PESTANA Y LOGOUT === */
function aplicarMejorasSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;

    const dashboardLayout = document.querySelector('.dashboard');
    let menuToggle = document.getElementById('menuToggle');
    let recienCreado = false;

    if (!menuToggle) {
        menuToggle = document.createElement('button');
        menuToggle.id = 'menuToggle';
        menuToggle.type = 'button';
        recienCreado = true;
    }

    if (menuToggle.parentElement !== sidebar) {
        sidebar.appendChild(menuToggle);
    }

    menuToggle.classList.add('menu-toggle', 'sidebar-edge-tab');
    menuToggle.setAttribute('aria-label', 'Abrir o cerrar menu');
    menuToggle.setAttribute('title', 'Abrir o cerrar menu');
    menuToggle.innerHTML = '<i class="bi bi-list"></i>';

    if (recienCreado && !menuToggle.dataset.tabBound) {
        menuToggle.dataset.tabBound = '1';
        menuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            if (window.innerWidth <= 992) {
                sidebar.classList.toggle('open');
            } else if (dashboardLayout) {
                dashboardLayout.classList.toggle('sidebar-collapsed');
            }
        });
    }

    const footer = sidebar.querySelector('.sidebar-footer');
    if (footer) {
        const oldRow = footer.querySelector('.sidebar-footer-row');
        const userInfo = footer.querySelector('.user-info');
        if (oldRow && userInfo) {
            footer.insertBefore(userInfo, oldRow);
        }

        let btnLogout = footer.querySelector('.btn-logout') || document.getElementById('btnLogout') || document.getElementById('logoutBtn');
        if (!btnLogout) {
            btnLogout = document.createElement('button');
            btnLogout.id = 'btnLogout';
            btnLogout.type = 'button';
            btnLogout.className = 'btn-logout';
            btnLogout.addEventListener('click', () => {
                if (typeof cerrarSesion === 'function') cerrarSesion();
            });
        } else if (!btnLogout.dataset.logoutFallback) {
            btnLogout.dataset.logoutFallback = '1';
            btnLogout.addEventListener('click', () => {
                if (typeof cerrarSesion === 'function') cerrarSesion();
            });
        }

        btnLogout.classList.add('btn-logout-icon');
        btnLogout.setAttribute('title', 'Cerrar sesion');
        btnLogout.setAttribute('aria-label', 'Cerrar sesion');
        btnLogout.innerHTML = '<i class="bi bi-box-arrow-right"></i>';

        let versionEl = footer.querySelector('.sidebar-version');
        if (!versionEl) {
            versionEl = document.createElement('div');
            versionEl.className = 'sidebar-version';
            versionEl.textContent = 'AgroXpress v2.0';
        }

        let bottomBar = footer.querySelector('.sidebar-bottom-bar');
        if (!bottomBar) {
            bottomBar = document.createElement('div');
            bottomBar.className = 'sidebar-bottom-bar';
            footer.appendChild(bottomBar);
        }

        bottomBar.appendChild(btnLogout);
        bottomBar.appendChild(versionEl);
        if (oldRow) oldRow.remove();
    }
}

if (typeof inicializarSidebarYPerfil === 'function') {
    const _baseInicializarSidebar = inicializarSidebarYPerfil;
    inicializarSidebarYPerfil = function () {
        _baseInicializarSidebar();
        aplicarMejorasSidebar();
    };
}

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(aplicarMejorasSidebar, 0);
});

// === MODO ESCUCHA Y TIPS DINAMICOS ===
window.AgroVoz = (function () {
    let botonActivo = null;

    function resetBoton(btn) {
        if (!btn) return;
        btn.classList.remove('hablando');
        const label = btn.dataset.labelDefault || 'Escuchar';
        btn.innerHTML = `<i class="bi bi-volume-up-fill"></i> ${label}`;
    }

    function detener() {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        resetBoton(botonActivo);
        botonActivo = null;
    }

    function leer(texto, btn) {
        if (!('speechSynthesis' in window)) {
            alert('Tu navegador no admite lectura por voz.');
            return;
        }
        if (botonActivo === btn && window.speechSynthesis.speaking) {
            detener();
            return;
        }
        detener();
        const voz = new SpeechSynthesisUtterance(String(texto || '').trim());
        voz.lang = 'es-CO';
        voz.rate = 0.95;
        voz.onend = () => { resetBoton(btn); botonActivo = null; };
        voz.onerror = () => { resetBoton(btn); botonActivo = null; };
        botonActivo = btn;
        if (btn) {
            btn.classList.add('hablando');
            btn.innerHTML = '<i class="bi bi-stop-circle-fill"></i> Detener';
        }
        window.speechSynthesis.speak(voz);
    }

    return { leer, detener };
})();

(function inicializarTipsYComunidadVoz() {
    const bancoTips = [
        { icono: 'bi-droplet-fill', texto: 'Riega temprano o al caer la tarde para evitar evaporaci\u00F3n y ahorrar agua.' },
        { icono: 'bi-camera-fill', texto: 'Sube una foto clara con luz natural; los compradores conf\u00EDan m\u00E1s al ver la cosecha real.' },
        { icono: 'bi-basket-fill', texto: 'Si tienes poca cantidad, arma una Canasta / Combo con otros productos de tu finca.' },
        { icono: 'bi-lightning-charge-fill', texto: 'Activa AgroFlash en Zona Xpress cuando tu cosecha est\u00E9 lista para salir r\u00E1pido.' },
        { icono: 'bi-flower1', texto: 'Para huertas caseras en maceta, usa recipientes con buen drenaje para que no se pudra la ra\u00EDz.' },
        { icono: 'bi-shield-check', texto: 'Revisa tus ventas selladas en el Dashboard: cada acuerdo genera huella digital SHA-256.' },
        { icono: 'bi-bug-fill', texto: 'Revisa el env\u00E9s de las hojas dos veces por semana para detectar plagas a tiempo.' },
        { icono: 'bi-sun-fill', texto: 'El tomate y el cilantro en casa necesitan al menos 5 horas de sol directo al d\u00EDa.' },
        { icono: 'bi-cash-coin', texto: 'Compara precios por kilo, bulto o carga antes de publicar para recibir un pago justo.' },
        { icono: 'bi-people-fill', texto: 'Comparte tus dudas de clima o suelo en Comunidad; otros productores y estudiantes te ayudan.' },
        { icono: 'bi-recycle', texto: 'Aprovecha c\u00E1scaras de cocina para preparar abono org\u00E1nico (compost) para tu huerta.' },
        { icono: 'bi-box-seam', texto: 'Empaca frutas y hortalizas frescas en canastillas limpias para que no se maltraten al viajar.' },
        { icono: 'bi-thermometer-sun', texto: 'Guarda l\u00E1cteos y frutas delicadas a la sombra antes de despachar para cuidar su frescura.' },
        { icono: 'bi-cup-hot-fill', texto: 'Si vendes caf\u00E9 o panela, especifica en las observaciones si es molido, en grano o bloque.' },
        { icono: 'bi-check2-circle', texto: 'Cambia el estado a Listo para cosecha unos d\u00EDas antes para recibir ofertas anticipadas.' },
        { icono: 'bi-chat-dots-fill', texto: 'Acuerda siempre lugar y hora de entrega por el chat interno de AgroXpress.' }
    ];

    function aplicarTipsDinamicos() {
        const cards = Array.from(document.querySelectorAll('.card'));
        const tipsCard = cards.find((c) => c.querySelector('h3')?.textContent?.toLowerCase().includes('tips del d'));
        if (!tipsCard) return;

        const titulo = tipsCard.querySelector('h3');
        tipsCard.querySelectorAll('.tip-item').forEach((el) => el.remove());

        const dia = new Date().getDate();
        const seleccionados = [];
        for (let i = 0; i < 4; i++) {
            seleccionados.push(bancoTips[(dia + i * 3) % bancoTips.length]);
        }

        seleccionados.forEach((tip) => {
            const div = document.createElement('div');
            div.className = 'tip-item';
            div.innerHTML = `<i class="bi ${tip.icono}"></i> <span>${tip.texto}</span>`;
            tipsCard.appendChild(div);
        });

        if (titulo && !tipsCard.querySelector('.btn-agro-voz')) {
            const wrap = document.createElement('div');
            wrap.className = 'tips-header-voz';
            titulo.parentNode.insertBefore(wrap, titulo);
            wrap.appendChild(titulo);

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-agro-voz';
            btn.dataset.labelDefault = 'Escuchar tips';
            btn.innerHTML = '<i class="bi bi-volume-up-fill"></i> Escuchar tips';
            btn.addEventListener('click', () => {
                const resumen = seleccionados.map((t, idx) => `Consejo ${idx + 1}: ${t.texto}`).join('. ');
                window.AgroVoz.leer(resumen, btn);
            });
            wrap.appendChild(btn);
        }
    }

    function inyectarBotonesVozComunidad() {
        const feed = document.getElementById('comunidadFeed');
        if (!feed) return;

        const agregarBotones = () => {
            feed.querySelectorAll('.post-card').forEach((card) => {
                const row = card.querySelector('.post-actions-row');
                if (!row || row.querySelector('.btn-agro-voz')) return;

                const titulo = card.querySelector('.post-title')?.textContent || '';
                const cuerpo = card.querySelector('.post-body')?.textContent || '';
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'btn-agro-voz';
                btn.dataset.labelDefault = 'Escuchar';
                btn.innerHTML = '<i class="bi bi-volume-up-fill"></i> Escuchar';
                btn.addEventListener('click', () => {
                    window.AgroVoz.leer(`${titulo}. ${cuerpo}`, btn);
                });
                row.appendChild(btn);
            });
        };

        agregarBotones();
        const obs = new MutationObserver(agregarBotones);
        obs.observe(feed, { childList: true, subtree: true });
    }

    document.addEventListener('DOMContentLoaded', () => {
        aplicarTipsDinamicos();
        inyectarBotonesVozComunidad();
    });
})();

// === MEJORAS UX: SALUDO EMOJI, MODO OSCURO Y BARRA DERECHA ===
(function inicializarMejorasUX() {
    const emojisDisponibles = ['\uD83D\uDC4B', '\uD83C\uDF31', '\uD83C\uDF3E', '\uD83C\uDF3B', '\u2615', '\uD83C\uDF45', '\uD83E\uDD5B', '\uD83D\uDE9C', '\uD83D\uDC9A', '\u2728'];

    function aplicarTemaInmediato() {
        const tema = localStorage.getItem('agro_theme') || 'light';
        const contraste = localStorage.getItem('agro_high_contrast') === 'true';
        if (contraste) {
            document.body.classList.remove('dark-mode');
        } else {
            document.body.classList.toggle('dark-mode', tema === 'dark');
        }
    }
    aplicarTemaInmediato();

    function configurarSaludoConEmoji() {
        const welcomeSpan = document.querySelector('.topbar-right .welcome');
        const user = (typeof obtenerUsuario === 'function') ? obtenerUsuario() : null;
        if (!welcomeSpan || !user) return;

        const keyVisto = 'agro_saludo_visto_' + (user.email || 'user');
        const keyEmoji = 'agro_emoji_' + (user.email || 'user');
        const primeraVez = !localStorage.getItem(keyVisto);
        localStorage.setItem(keyVisto, '1');

        const emojiGuardado = localStorage.getItem(keyEmoji) || '\uD83D\uDC4B';
        const nombreSeguro = (typeof escaparTexto === 'function') ? escaparTexto(user.nombre || 'Usuario') : (user.nombre || 'Usuario');

        welcomeSpan.innerHTML = `${primeraVez ? 'Bienvenidos, ' : ''}<strong id="welcomeName">${nombreSeguro}</strong> <span class="agro-welcome-wrap"><button type="button" class="agro-emoji-btn" id="btnEmojiUsuario" title="Cambiar emoji"><span class="agro-emoji-glyph">${emojiGuardado}</span><span class="agro-emoji-edit-dot" aria-hidden="true"><i class="bi bi-pencil-fill"></i></span></button><div class="agro-emoji-menu hidden" id="menuEmojiUsuario">${emojisDisponibles.map(em => `<button type="button" class="agro-emoji-opt" data-emoji="${em}">${em}</button>`).join('')}</div></span>`;

        const btn = document.getElementById('btnEmojiUsuario');
        const menu = document.getElementById('menuEmojiUsuario');
        if (!btn || !menu) return;

        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            menu.classList.toggle('hidden');
        });
        menu.querySelectorAll('.agro-emoji-opt').forEach((opt) => {
            opt.addEventListener('click', (e) => {
                e.stopPropagation();
                const elegido = opt.dataset.emoji;
                localStorage.setItem(keyEmoji, elegido);
                const glyph = btn.querySelector('.agro-emoji-glyph');
                if (glyph) glyph.textContent = elegido;
                menu.classList.add('hidden');
            });
        });
        document.addEventListener('click', () => menu.classList.add('hidden'));
    }

    function configurarModoOscuroEnAjustes() {
        if (!window.location.pathname.endsWith('ajustes.html')) return;
        const cardVisual = document.querySelector('.ajustes-card');
        if (!cardVisual || document.getElementById('bloqueModoOscuro')) return;

        const bloque = document.createElement('div');
        bloque.id = 'bloqueModoOscuro';
        bloque.innerHTML = `
            <label style="font-weight:600; font-size:0.92rem; display:block; margin-top:6px;">Tema de pantalla</label>
            <div class="theme-toggle-options">
                <button type="button" class="theme-btn-opt" id="btnTemaClaro"><i class="bi bi-sun-fill"></i> Modo claro</button>
                <button type="button" class="theme-btn-opt" id="btnTemaOscuro"><i class="bi bi-moon-stars-fill"></i> Modo oscuro</button>
            </div>
        `;
        cardVisual.appendChild(bloque);

        const btnClaro = document.getElementById('btnTemaClaro');
        const btnOscuro = document.getElementById('btnTemaOscuro');

        function actualizarBotonesTema() {
            const esOscuro = (localStorage.getItem('agro_theme') === 'dark') && (localStorage.getItem('agro_high_contrast') !== 'true');
            btnClaro.classList.toggle('active', !esOscuro);
            btnOscuro.classList.toggle('active', esOscuro);
        }

        btnClaro.addEventListener('click', () => {
            localStorage.setItem('agro_theme', 'light');
            aplicarTemaInmediato();
            actualizarBotonesTema();
        });
        btnOscuro.addEventListener('click', () => {
            localStorage.setItem('agro_theme', 'dark');
            localStorage.setItem('agro_high_contrast', 'false');
            document.body.classList.remove('high-contrast');
            const chk = document.querySelector('input[type="checkbox"]');
            if (chk && chk.checked) chk.checked = false;
            aplicarTemaInmediato();
            actualizarBotonesTema();
        });
        actualizarBotonesTema();
    }

    function configurarBarraDerechaEstiloKeep() {
        if (!document.querySelector('.dashboard') || !localStorage.getItem('token') || document.getElementById('agroRightRail')) return;

        const rail = document.createElement('aside');
        rail.id = 'agroRightRail';
        rail.className = 'agro-right-rail';
        rail.innerHTML = `
            <button type="button" class="agro-rail-btn" data-panel="chat" title="Chat r\u00E1pido y acuerdos"><i class="bi bi-chat-dots-fill" style="color:#16A34A;"></i></button>
            <button type="button" class="agro-rail-btn" data-panel="calendario" title="Calendario y recordatorios"><i class="bi bi-calendar3" style="color:#2563EB;"></i></button>
            <button type="button" class="agro-rail-btn" data-panel="contactos" title="Contactos de ventas"><i class="bi bi-people-fill" style="color:#0D9488;"></i></button>
            <div class="agro-rail-sep"></div>
            <button type="button" class="agro-rail-btn" id="btnRailAjustes" title="Ir a Ajustes"><i class="bi bi-gear-fill"></i></button>
        `;

        const fab = document.createElement('button');
        fab.type = 'button';
        fab.className = 'agro-mobile-rail-fab';
        fab.title = 'Abrir herramientas r\u00E1pidas';
        fab.innerHTML = '<i class="bi bi-chat-dots-fill"></i>';

        const drawer = document.createElement('section');
        drawer.id = 'agroRightDrawer';
        drawer.className = 'agro-right-drawer';
        drawer.innerHTML = `
            <div class="agro-drawer-head">
                <span id="agroDrawerTitulo">Panel r\u00E1pido</span>
                <button type="button" id="cerrarAgroDrawer" aria-label="Cerrar panel" style="font-size:1.1rem; color:inherit;"><i class="bi bi-x-lg"></i></button>
            </div>
            <div class="agro-drawer-body" id="agroDrawerBody"></div>
        `;

        document.body.appendChild(rail);
        document.body.appendChild(fab);
        document.body.appendChild(drawer);

        const bodyEl = document.getElementById('agroDrawerBody');
        const tituloEl = document.getElementById('agroDrawerTitulo');
        let panelActual = null;

        function cerrarDrawer() {
            drawer.classList.remove('open');
            panelActual = null;
            rail.querySelectorAll('.agro-rail-btn').forEach(b => b.classList.remove('active'));
        }

        async function cargarPanel(tipo) {
            if (panelActual === tipo && drawer.classList.contains('open')) {
                cerrarDrawer();
                return;
            }
            panelActual = tipo;
            rail.querySelectorAll('.agro-rail-btn').forEach(b => b.classList.toggle('active', b.dataset.panel === tipo));
            drawer.classList.add('open');
            bodyEl.innerHTML = '<div style="text-align:center; padding:24px; color:var(--text-muted);">Cargando...</div>';
            const token = localStorage.getItem('token');

            if (tipo === 'chat') {
                tituloEl.innerHTML = '<i class="bi bi-chat-dots-fill"></i> Chat de acuerdos';
                try {
                    const [r1, r2] = await Promise.all([
                        fetch(`${API_URL}/ofertas/recibidas`, { headers: { Authorization: 'Bearer ' + token } }),
                        fetch(`${API_URL}/ofertas/enviadas`, { headers: { Authorization: 'Bearer ' + token } })
                    ]);
                    const rec = r1.ok ? await r1.json() : [];
                    const env = r2.ok ? await r2.json() : [];
                    const aceptadas = [...rec, ...env].filter(o => o.estado === 'aceptada');
                    if (aceptadas.length === 0) {
                        bodyEl.innerHTML = '<div class="agro-drawer-card">A\u00FAn no tienes acuerdos aceptados para chatear. Cuando aceptes o te acepten una oferta aparecer\u00E1 aqu\u00ED.</div>';
                        return;
                    }
                    bodyEl.innerHTML = aceptadas.map(o => {
                        const ult = (o.mensajesVenta && o.mensajesVenta.length) ? o.mensajesVenta[o.mensajesVenta.length - 1] : null;
                        const contraparte = o.compradorNombre || o.agricultorId?.nombre || 'Usuario';
                        return `
                            <div class="agro-drawer-card">
                                <strong>\uD83C\uDF31 ${escaparTexto(o.nombreProducto)}</strong>
                                <span style="font-size:0.82rem; color:var(--text-muted);">Con: ${escaparTexto(contraparte)}</span>
                                <div style="font-size:0.84rem;">${ult ? `<b>${escaparTexto(ult.autorNombre)}:</b> ${escaparTexto(ult.texto)}` : 'Sin mensajes a\u00FAn.'}</div>
                                <form class="agro-drawer-chat-form" data-oferta="${escaparTexto(o._id)}">
                                    <input type="text" placeholder="Mensaje r\u00E1pido..." required>
                                    <button type="submit">Enviar</button>
                                </form>
                            </div>`;
                    }).join('') + '<a href="pagos.html" class="btn-save" style="text-align:center; padding:10px; border-radius:10px;">Abrir Centro de Pagos</a>';

                    bodyEl.querySelectorAll('.agro-drawer-chat-form').forEach(form => {
                        form.addEventListener('submit', async (ev) => {
                            ev.preventDefault();
                            const input = form.querySelector('input');
                            const texto = input.value.trim();
                            if (!texto) return;
                            const res = await fetch(`${API_URL}/ofertas/${form.dataset.oferta}/mensajes`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
                                body: JSON.stringify({ texto })
                            });
                            if (res.ok) {
                                panelActual = null;
                                cargarPanel('chat');
                            }
                        });
                    });
                } catch {
                    bodyEl.innerHTML = '<div class="agro-drawer-card">No se pudo cargar el chat en este momento.</div>';
                }
            } else if (tipo === 'calendario') {
                tituloEl.innerHTML = '<i class="bi bi-calendar3"></i> Calendario agr\u00EDcola';
                const user = (typeof obtenerUsuario === 'function') ? obtenerUsuario() : null;
                const keyNotas = 'agro_cal_notas_' + (user?.email || 'u');
                const leerNotas = () => { try { return JSON.parse(localStorage.getItem(keyNotas)) || []; } catch { return []; } };
                let cultivosHtml = '';
                try {
                    const res = await fetch(`${API_URL}/cultivos/mis-cultivos`, { headers: { Authorization: 'Bearer ' + token } });
                    const lista = res.ok ? await res.json() : [];
                    const conFecha = lista.filter(c => c.fechaCosecha).slice(0, 5);
                    cultivosHtml = conFecha.length
                        ? conFecha.map(c => `<div class="agro-drawer-card"><b>\uD83C\uDF3E ${escaparTexto(c.nombreProducto)}</b><span>Cosecha: ${new Date(c.fechaCosecha).toLocaleDateString('es-CO')}</span></div>`).join('')
                        : '<div class="agro-drawer-card">No tienes fechas de cosecha programadas a\u00FAn.</div>';
                } catch { cultivosHtml = ''; }

                const pintarCal = () => {
                    const notas = leerNotas();
                    bodyEl.innerHTML = `
                        ${cultivosHtml}
                        <div class="agro-drawer-card">
                            <strong>Recordatorios r\u00E1pidos</strong>
                            <form class="agro-drawer-chat-form" id="formCalNota">
                                <input type="text" id="inputCalNota" placeholder="Ej: Regar tomate ma\u00F1ana 6am" required>
                                <button type="submit">+</button>
                            </form>
                            <div style="display:grid; gap:6px; margin-top:6px;">
                                ${notas.map((n, i) => `<div style="display:flex; justify-content:space-between; align-items:center; gap:6px; font-size:0.84rem;"><span>\u2022 ${escaparTexto(n)}</span><button type="button" data-del="${i}" style="color:#DC2626; font-weight:700;">\u00D7</button></div>`).join('')}
                            </div>
                        </div>`;
                    document.getElementById('formCalNota').addEventListener('submit', (e) => {
                        e.preventDefault();
                        const val = document.getElementById('inputCalNota').value.trim();
                        if (!val) return;
                        const arr = leerNotas();
                        arr.unshift(val);
                        localStorage.setItem(keyNotas, JSON.stringify(arr.slice(0, 12)));
                        pintarCal();
                    });
                    bodyEl.querySelectorAll('[data-del]').forEach(b => {
                        b.addEventListener('click', () => {
                            const arr = leerNotas();
                            arr.splice(Number(b.dataset.del), 1);
                            localStorage.setItem(keyNotas, JSON.stringify(arr));
                            pintarCal();
                        });
                    });
                };
                pintarCal();
            } else if (tipo === 'contactos') {
                tituloEl.innerHTML = '<i class="bi bi-people-fill"></i> Contactos de acuerdos';
                try {
                    const [r1, r2] = await Promise.all([
                        fetch(`${API_URL}/ofertas/recibidas`, { headers: { Authorization: 'Bearer ' + token } }),
                        fetch(`${API_URL}/ofertas/enviadas`, { headers: { Authorization: 'Bearer ' + token } })
                    ]);
                    const rec = r1.ok ? await r1.json() : [];
                    const env = r2.ok ? await r2.json() : [];
                    const aceptadas = [...rec, ...env].filter(o => o.estado === 'aceptada');
                    if (aceptadas.length === 0) {
                        bodyEl.innerHTML = '<div class="agro-drawer-card">Aqu\u00ED ver\u00E1s los contactos de las personas con quienes tengas acuerdos aceptados.</div>';
                        return;
                    }
                    const vistos = new Set();
                    const tarjetas = [];
                    aceptadas.forEach(o => {
                        const nom = o.compradorNombre || o.agricultorId?.nombre || 'Usuario';
                        const tel = o.compradorTelefono || o.agricultorWhatsapp || '';
                        const clave = nom + '|' + tel;
                        if (vistos.has(clave)) return;
                        vistos.add(clave);
                        tarjetas.push(`
                            <div class="agro-drawer-card">
                                <strong>\uD83D\uDC64 ${escaparTexto(nom)}</strong>
                                <span style="font-size:0.82rem; color:var(--text-muted);">Producto: ${escaparTexto(o.nombreProducto)}</span>
                                ${tel ? `<a href="https://wa.me/${escaparTexto(tel)}" target="_blank" rel="noopener" style="color:#16A34A; font-weight:600; font-size:0.86rem;"><i class="bi bi-whatsapp"></i> Abrir WhatsApp</a>` : '<span style="font-size:0.82rem; color:var(--text-muted);">Coordinaci\u00F3n por chat interno</span>'}
                            </div>`);
                    });
                    bodyEl.innerHTML = tarjetas.join('');
                } catch {
                    bodyEl.innerHTML = '<div class="agro-drawer-card">No se pudieron cargar los contactos.</div>';
                }
            }
        }

        rail.querySelectorAll('[data-panel]').forEach(btn => btn.addEventListener('click', () => cargarPanel(btn.dataset.panel)));
        fab.addEventListener('click', () => cargarPanel(panelActual || 'chat'));
        document.getElementById('btnRailAjustes')?.addEventListener('click', () => { window.location.href = 'ajustes.html'; });
        document.getElementById('cerrarAgroDrawer')?.addEventListener('click', cerrarDrawer);
    }

    document.addEventListener('DOMContentLoaded', () => {
        configurarSaludoConEmoji();
        configurarModoOscuroEnAjustes();
        configurarBarraDerechaEstiloKeep();
    });
})();

// === AJUSTES UX2: DESCANSO VISUAL, PERFIL FINCA, CALENDARIO LUNAR ===
(function inicializarMejorasUX2() {
    function aplicarModoPantalla() {
        const tema = localStorage.getItem('agro_theme') || 'light';
        document.body.classList.toggle('dark-mode', tema === 'dark');
        document.body.classList.toggle('eye-care', tema === 'eye');
    }
    aplicarModoPantalla();

    // Punto 1: 3 modos comodos en Ajustes (Claro, Descanso Visual, Oscuro) sin romper Alto Contraste
    function actualizarSelectorTemas() {
        if (!window.location.pathname.endsWith('ajustes.html')) return;
        const bloque = document.getElementById('bloqueModoOscuro');
        if (bloque) {
            bloque.innerHTML = `
                <label style="font-weight:600; font-size:0.92rem; display:block; margin-top:6px;">Modo de pantalla (descanso visual)</label>
                <div class="theme-toggle-options tres-modos">
                    <button type="button" class="theme-btn-opt" data-tema="light"><i class="bi bi-sun-fill"></i> Claro</button>
                    <button type="button" class="theme-btn-opt" data-tema="eye"><i class="bi bi-eye-fill"></i> Descanso visual</button>
                    <button type="button" class="theme-btn-opt" data-tema="dark"><i class="bi bi-moon-stars-fill"></i> Oscuro</button>
                </div>
            `;
            const pintar = () => {
                const actual = localStorage.getItem('agro_theme') || 'light';
                bloque.querySelectorAll('[data-tema]').forEach(b => b.classList.toggle('active', b.dataset.tema === actual));
            };
            bloque.querySelectorAll('[data-tema]').forEach(btn => {
                btn.addEventListener('click', () => {
                    localStorage.setItem('agro_theme', btn.dataset.tema);
                    aplicarModoPantalla();
                    pintar();
                });
            });
            pintar();
        }

        // Punto 9 y 11: Ocultar tarjeta Datos de la Finca en Ajustes porque pasa a Mi Perfil
        document.querySelectorAll('.ajustes-card').forEach(card => {
            const h3 = card.querySelector('h3')?.textContent?.toLowerCase() || '';
            if (h3.includes('finca')) {
                card.style.display = 'none';
            }
        });
    }

    // Puntos 7 y 9: Limpiar redundancias en Mi Perfil y mover alli Datos de la Finca con boton solo icono
    function limpiarPerfilYAgregarFinca() {
        const modalPerfil = document.getElementById('modalPerfil');
        if (!modalPerfil) return;

        const tipoRow = document.getElementById('perfilTipo')?.closest('.profile-detail-item');
        if (tipoRow) tipoRow.style.display = 'none';

        const waRow = document.getElementById('inputWhatsapp')?.closest('.profile-detail-item');
        if (waRow) waRow.style.display = 'none';

        const user = (typeof obtenerUsuario === 'function') ? obtenerUsuario() : null;
        const esAgricultor = !user?.tipo || user.tipo === 'agricultor';

        if (!esAgricultor) {
            document.getElementById('perfilFincaBox')?.remove();
            return;
        }

        const lista = modalPerfil.querySelector('.profile-details-list');
        if (!lista || document.getElementById('perfilFincaBox')) return;

        const keyFinca = 'agro_finca_' + (user?.email || 'usuario');
        const leerFinca = () => { try { return JSON.parse(localStorage.getItem(keyFinca)) || {}; } catch { return {}; } };

        const box = document.createElement('div');
        box.id = 'perfilFincaBox';
        box.className = 'profile-detail-item';
        lista.appendChild(box);

        let editando = false;
        const esc = (v) => (typeof escaparTexto === 'function') ? escaparTexto(v || '') : String(v || '');

        const pintarFinca = () => {
            const d = leerFinca();
            const depto = d.departamento || d.depto || '';
            const muni = d.municipio || d.muni || '';
            const nombreFinca = d.nombre || d.finca || '';
            const vereda = d.vereda || '';
            const textoResumen = [nombreFinca, vereda, muni, depto].filter(Boolean).join(' \u2022 ') || 'Sin registrar (agr\u00E9gala para usarla por defecto en tus cultivos)';

            if (!editando) {
                box.innerHTML = `
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
                        <div>
                            <span class="detail-label"><i class="bi bi-geo-alt-fill"></i> Datos de mi finca</span>
                            <div class="detail-value" style="margin-top:4px;">${esc(textoResumen)}</div>
                        </div>
                        <button type="button" class="btn-icon-edit-finca" id="btnEditFincaPerfil" title="Editar finca" aria-label="Editar finca">
                            <i class="bi bi-pencil-fill"></i>
                        </button>
                    </div>
                `;
                document.getElementById('btnEditFincaPerfil').addEventListener('click', () => {
                    editando = true;
                    pintarFinca();
                });
            } else {
                box.innerHTML = `
                    <span class="detail-label"><i class="bi bi-geo-alt-fill"></i> Editar datos de mi finca</span>
                    <div style="display:grid; gap:8px; margin-top:8px;">
                        <input type="text" id="pfFincaNombre" placeholder="Nombre de la finca (ej: La Esperanza)" value="${esc(nombreFinca)}">
                        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                            <input type="text" id="pfFincaDepto" placeholder="Departamento *" value="${esc(depto)}">
                            <input type="text" id="pfFincaMuni" placeholder="Municipio *" value="${esc(muni)}">
                        </div>
                        <input type="text" id="pfFincaVereda" placeholder="Vereda o barrio (opcional)" value="${esc(vereda)}">
                        <div style="display:flex; gap:8px; justify-content:flex-end;">
                            <button type="button" class="btn-cancel" id="pfCancelar" style="padding:6px 12px;">Cancelar</button>
                            <button type="button" class="btn-save" id="pfGuardar" style="padding:6px 14px;">Guardar finca</button>
                        </div>
                    </div>
                `;
                document.getElementById('pfCancelar').addEventListener('click', () => { editando = false; pintarFinca(); });
                document.getElementById('pfGuardar').addEventListener('click', () => {
                    const nuevoDepto = document.getElementById('pfFincaDepto').value.trim();
                    const nuevoMuni = document.getElementById('pfFincaMuni').value.trim();
                    if (!nuevoDepto || !nuevoMuni) {
                        alert('Ingresa Departamento y Municipio para guardar tu finca.');
                        return;
                    }
                    const nuevo = {
                        ...d,
                        nombre: document.getElementById('pfFincaNombre').value.trim(),
                        departamento: nuevoDepto,
                        depto: nuevoDepto,
                        municipio: nuevoMuni,
                        muni: nuevoMuni,
                        vereda: document.getElementById('pfFincaVereda').value.trim()
                    };
                    localStorage.setItem(keyFinca, JSON.stringify(nuevo));
                    editando = false;
                    pintarFinca();
                    window.dispatchEvent(new CustomEvent('agroFincaActualizada', { detail: nuevo }));
                    if (typeof window.actualizarTipDatosPerfilInicio === 'function') {
                        window.actualizarTipDatosPerfilInicio();
                    }
                });
            }
        };
        pintarFinca();

        window.abrirEdicionFincaPerfil = function () {
            document.getElementById('userInfoBtn')?.click();
            editando = true;
            pintarFinca();
            setTimeout(() => document.getElementById('pfFincaDepto')?.focus(), 120);
        };
    }

    window.actualizarTipDatosPerfilInicio = function () {
        let tipsCard = document.getElementById('tipVerificarPerfil')?.closest('.card');
        if (!tipsCard) {
            document.querySelectorAll('.content-grid .card').forEach((c) => {
                if ((c.querySelector('h3')?.textContent || '').toLowerCase().includes('tips')) tipsCard = c;
            });
        }
        if (!tipsCard) return;

        let tip = document.getElementById('tipVerificarPerfil');
        if (!tip) {
            tip = document.createElement('div');
            tip.id = 'tipVerificarPerfil';
            const primerTip = tipsCard.querySelector('.tip-item');
            if (primerTip) tipsCard.insertBefore(tip, primerTip);
            else tipsCard.appendChild(tip);
        }

        const user = (typeof obtenerUsuario === 'function') ? obtenerUsuario() : null;
        const esComprador = user?.tipo === 'comprador';
        const esEstudiante = user?.tipo === 'estudiante';

        if (esComprador || esEstudiante) {
            tip.className = 'tip-item tip-perfil-ok';
            tip.innerHTML = `
                <span><i class="bi bi-person-check-fill" style="color:#16A34A;"></i> Verifica que tus datos en <strong>Mi Perfil</strong> y tu canal de contacto est&eacute;n actualizados.</span>
                <button type="button" class="tip-perfil-btn" id="btnTipAbrirPerfil">Ver Mi Perfil</button>
            `;
        } else {
            const keyFinca = 'agro_finca_' + (user?.email || 'usuario');
            let finca = {};
            try { finca = JSON.parse(localStorage.getItem(keyFinca)) || {}; } catch { finca = {}; }
            const depto = (finca.departamento || finca.depto || '').trim();
            const muni = (finca.municipio || finca.muni || '').trim();
            const tieneFinca = Boolean(depto && muni);

            if (tieneFinca) {
                tip.className = 'tip-item tip-perfil-ok';
                tip.innerHTML = `
                    <span><i class="bi bi-check-circle-fill" style="color:#16A34A;"></i> Verifica que tus datos de perfil y finca (<strong>${muni}, ${depto}</strong>) est&eacute;n actualizados.</span>
                    <button type="button" class="tip-perfil-btn" id="btnTipAbrirPerfil">Ver Mi Perfil</button>
                `;
            } else {
                tip.className = 'tip-item tip-perfil-alerta';
                tip.innerHTML = `
                    <span><i class="bi bi-exclamation-triangle-fill" style="color:#D97706;"></i> <strong>Verifica tus datos:</strong> a&uacute;n no registras la ubicaci&oacute;n de tu finca en Mi Perfil.</span>
                    <button type="button" class="tip-perfil-btn" id="btnTipAbrirPerfil">Completar ahora</button>
                `;
            }
        }

        document.getElementById('btnTipAbrirPerfil')?.addEventListener('click', () => {
            if (typeof window.abrirEdicionFincaPerfil === 'function') {
                window.abrirEdicionFincaPerfil();
            } else {
                document.getElementById('userInfoBtn')?.click();
            }
        });
    };

    function mejorarBarraDerechaYCalendario() {
        const rail = document.getElementById('agroRightRail');
        if (!rail) return;

        // Quitar Ajustes de la barra derecha (Punto 11)
        document.getElementById('btnRailAjustes')?.remove();
        rail.querySelector('.agro-rail-sep')?.remove();

        // Mover Calendario a la parte superior (Punto 8)
        const btnCal = rail.querySelector('[data-panel="calendario"]');
        if (btnCal) {
            rail.prepend(btnCal);
        }

        // Enriquecer el panel cuando se abra Calendario con fases lunares y festivos de Colombia
        const drawerBody = document.getElementById('agroDrawerBody');
        if (!drawerBody) return;

        function faseLunarEmoji(fecha) {
            const ref = new Date(2000, 0, 6, 18, 14, 0).getTime();
            const ciclo = 29.53058867;
            const dias = ((fecha.getTime() - ref) / 86400000) % ciclo;
            const norm = (dias < 0 ? dias + ciclo : dias) / ciclo;
            if (norm < 0.125 || norm >= 0.875) return '\uD83C\uDF11';
            if (norm < 0.375) return '\uD83C\uDF13';
            if (norm < 0.625) return '\uD83C\uDF15';
            return '\uD83C\uDF17';
        }

        const festivosFijosCO = {
            '1-1': 'A\u00F1o Nuevo',
            '5-1': 'D\u00EDa del Trabajo',
            '7-20': 'Independencia de Colombia',
            '8-7': 'Batalla de Boyac\u00E1',
            '12-7': 'D\u00EDa de las Velitas',
            '12-8': 'Inmaculada Concepci\u00F3n',
            '12-25': 'Navidad'
        };

        const obsCal = new MutationObserver(() => {
            const titulo = document.getElementById('agroDrawerTitulo')?.textContent || '';
            if (!titulo.toLowerCase().includes('calendario') || drawerBody.querySelector('.agro-cal-box')) return;
            if (drawerBody.textContent.includes('Cargando...')) return;

            const hoy = new Date();
            const y = hoy.getFullYear();
            const m = hoy.getMonth();
            const primerDia = new Date(y, m, 1).getDay();
            const totalDias = new Date(y, m + 1, 0).getDate();
            const mesNombre = hoy.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' });
            const festivosMes = [];

            let celdas = ['D', 'L', 'M', 'M', 'J', 'V', 'S'].map(d => `<div class="agro-cal-dow">${d}</div>`).join('');
            for (let i = 0; i < primerDia; i++) celdas += '<div></div>';

            for (let dia = 1; dia <= totalDias; dia++) {
                const f = new Date(y, m, dia);
                const key = `${m + 1}-${dia}`;
                const fest = festivosFijosCO[key];
                if (fest) festivosMes.push(`${dia}: ${fest}`);
                const esHoy = dia === hoy.getDate();
                const luna = (dia === 1 || dia === 8 || dia === 15 || dia === 22 || esHoy) ? faseLunarEmoji(f) : '';
                celdas += `<div class="agro-cal-day ${esHoy ? 'hoy' : ''} ${fest ? 'festivo' : ''}" title="${fest || 'Fase lunar: ' + faseLunarEmoji(f)}"><span>${dia}</span>${luna ? `<span class="agro-cal-luna">${luna}</span>` : ''}</div>`;
            }

            const calBox = document.createElement('div');
            calBox.className = 'agro-cal-box';
            calBox.innerHTML = `
                <div class="agro-cal-head">
                    <span>${mesNombre}</span>
                    <span title="Fase lunar de hoy">${faseLunarEmoji(hoy)} Hoy</span>
                </div>
                <div class="agro-cal-grid">${celdas}</div>
                <div style="margin-top:8px; font-size:0.75rem; color:var(--text-muted);">
                    \uD83C\uDF11 Nueva &bull; \uD83C\uDF13 Creciente &bull; \uD83C\uDF15 Llena &bull; \uD83C\uDF17 Menguante
                    ${festivosMes.length ? `<div style="margin-top:4px; color:#B45309;"><b>Festividades:</b> ${festivosMes.join(' | ')}</div>` : ''}
                </div>
            `;
            drawerBody.prepend(calBox);
        });
        obsCal.observe(drawerBody, { childList: true });
    }

    document.addEventListener('DOMContentLoaded', () => {
        actualizarSelectorTemas();
        limpiarPerfilYAgregarFinca();
        if (typeof window.actualizarTipDatosPerfilInicio === 'function') window.actualizarTipDatosPerfilInicio();
        mejorarBarraDerechaYCalendario();
    });
})();

// === UX3: PERFIL LIMPIO, CAMPANA RECIENTES Y PANEL DERECHO UNIFICADO ===
(function unificarPerfilCampanaYDerecha() {
    window.abrirPanelDerechoTab = function (tabInterna) {
        const railBtn = document.querySelector('#agroRightRail [data-panel="chat"]');
        const drawer = document.getElementById('agroRightDrawer');
        if (!drawer) return;
        window.__agroChatSubTab = tabInterna || 'acuerdos';
        if (drawer.classList.contains('open') && document.getElementById('agroDrawerTabs')) {
            if (typeof window.__renderChatUnificado === 'function') {
                window.__renderChatUnificado(window.__agroChatSubTab);
            }
            return;
        }
        if (railBtn) railBtn.click();
    };

    // 1. Quitar definitivamente de Mi Perfil el bloque de chat/WhatsApp ventas y Tipo de cuenta
    function limpiarDefinitivoPerfil() {
        document.getElementById('inputWhatsapp')?.closest('.profile-detail-item')?.remove();
        document.getElementById('perfilTipo')?.closest('.profile-detail-item')?.remove();
    }

    // 2. Campana: mostrar solo notificaciones RECIENTES / PENDIENTES (sin chats largos ni WhatsApp de ventas)
    function configurarCampanaSoloRecientes() {
        if (typeof renderizarNotificaciones !== 'function') return;

        renderizarNotificaciones = function () {
            const lista = document.getElementById('notifLista');
            if (!lista) return;

            const origen = tabNotifActual === 'recibidas' ? ofertasRecibidasCache : ofertasEnviadasCache;
            const hace7Dias = Date.now() - (7 * 24 * 60 * 60 * 1000);
            const recientes = (origen || []).filter((o) => {
                if (o.estado === 'pendiente') return true;
                const t = new Date(o.updatedAt || o.createdAt).getTime();
                return !isNaN(t) && t >= hace7Dias;
            }).slice(0, 10);

            if (recientes.length === 0) {
                lista.innerHTML = `
                    <div style="text-align:center; padding:26px 12px; color:var(--text-muted);">
                        <i class="bi bi-bell-slash" style="font-size:2rem; display:block; margin-bottom:8px;"></i>
                        No tienes notificaciones recientes.<br>
                        <button type="button" class="agro-btn-ir-chat" style="margin-top:12px;" onclick="document.getElementById('modalNotificaciones')?.classList.remove('open'); window.abrirPanelDerechoTab('acuerdos');">
                            <i class="bi bi-chat-dots-fill"></i> Ver historial y chats a la derecha
                        </button>
                    </div>`;
                return;
            }

            lista.innerHTML = recientes.map((o) => {
                const estadoBadge = o.estado === 'aceptada' ? 'badge-success' :
                                    o.estado === 'rechazada' ? 'badge-danger' : 'badge-warning';
                const estadoTexto = o.estado === 'aceptada' ? 'Aceptada' :
                                    o.estado === 'rechazada' ? 'Rechazada' : 'Pendiente';
                const precioTxt = Number(o.precioOfrecido || 0).toLocaleString('es-CO');
                const idSeguro = escaparTexto(o._id);
                const otraPersona = tabNotifActual === 'recibidas'
                    ? `Comprador: <strong>${escaparTexto(o.compradorNombre)}</strong>`
                    : `Productor: <strong>${escaparTexto(o.agricultorId?.nombre || 'Agricultor')}</strong>`;

                const botonesPendiente = (tabNotifActual === 'recibidas' && o.estado === 'pendiente') ? `
                    <div class="notif-card-actions">
                        <button type="button" class="btn-aceptar-oferta" onclick="responderOfertaUI('${idSeguro}', 'aceptada')">
                            <i class="bi bi-check-circle-fill"></i> Aceptar
                        </button>
                        <button type="button" class="btn-rechazar-oferta" onclick="responderOfertaUI('${idSeguro}', 'rechazada')">
                            <i class="bi bi-x-circle-fill"></i> Rechazar
                        </button>
                    </div>` : '';

                const accesoDerecha = o.estado === 'aceptada' ? `
                    <div class="notif-pago-acceso">
                        ${badgeEstadoPagoHtml(o.estadoPago || 'pendiente', o.metodoPago)}
                        <button type="button" class="agro-btn-ir-chat" onclick="document.getElementById('modalNotificaciones')?.classList.remove('open'); window.abrirPanelDerechoTab('acuerdos');">
                            <i class="bi bi-chat-dots-fill"></i> Abrir chat
                        </button>
                    </div>` : '';

                return `
                    <div class="notif-card ${o.estado === 'pendiente' ? 'pendiente' : ''}">
                        <div class="notif-card-top">
                            <span class="notif-card-title">\uD83C\uDF31 ${escaparTexto(o.nombreProducto)} (${o.cantidadSolicitada} ${escaparTexto(o.unidadMedida || 'kg')})</span>
                            <span class="badge ${estadoBadge}">${estadoTexto}</span>
                        </div>
                        <div class="notif-card-meta">
                            <div>${otraPersona} &bull; <strong>$${precioTxt} COP</strong></div>
                            ${o.mensaje ? `<div style="margin-top:4px; color:var(--text-muted);">"${escaparTexto(o.mensaje)}"</div>` : ''}
                        </div>
                        ${botonesPendiente}
                        ${accesoDerecha}
                    </div>`;
            }).join('');
        };
        renderizarNotificaciones();
    }

    // 3. Panel derecho de Chat unificado: Acuerdos (Chats), Enviadas y Rechazadas
    function mejorarDrawerChatUnificado() {
        const drawerBody = document.getElementById('agroDrawerBody');
        const tituloEl = document.getElementById('agroDrawerTitulo');
        if (!drawerBody || !tituloEl) return;

        let cargando = false;

        async function renderChatUnificado(subTab) {
            if (cargando) return;
            cargando = true;
            const tabActiva = subTab || window.__agroChatSubTab || 'acuerdos';
            window.__agroChatSubTab = tabActiva;

            const token = localStorage.getItem('token');
            drawerBody.innerHTML = `
                <div class="agro-drawer-tabs" id="agroDrawerTabs">
                    <button type="button" class="agro-drawer-tab ${tabActiva === 'acuerdos' ? 'active' : ''}" data-sub="acuerdos">Acuerdos</button>
                    <button type="button" class="agro-drawer-tab ${tabActiva === 'enviadas' ? 'active' : ''}" data-sub="enviadas">Enviadas</button>
                    <button type="button" class="agro-drawer-tab ${tabActiva === 'rechazadas' ? 'active' : ''}" data-sub="rechazadas">Rechazadas</button>
                </div>
                <div id="agroChatContenido" style="display:grid; gap:10px; padding-top:4px;">
                    <div style="text-align:center; padding:18px; color:var(--text-muted);">Cargando...</div>
                </div>
            `;

            drawerBody.querySelectorAll('.agro-drawer-tab').forEach(btn => {
                btn.addEventListener('click', () => renderChatUnificado(btn.dataset.sub));
            });

            try {
                const [r1, r2] = await Promise.all([
                    fetch(`${API_URL}/ofertas/recibidas`, { headers: { Authorization: 'Bearer ' + token } }),
                    fetch(`${API_URL}/ofertas/enviadas`, { headers: { Authorization: 'Bearer ' + token } })
                ]);
                const rec = r1.ok ? await r1.json() : [];
                const env = r2.ok ? await r2.json() : [];
                const cont = document.getElementById('agroChatContenido');
                if (!cont) return;

                if (tabActiva === 'acuerdos') {
                    const aceptadas = [...rec.map(o => ({ ...o, rol: 'Venta' })), ...env.map(o => ({ ...o, rol: 'Compra' }))]
                        .filter(o => o.estado === 'aceptada')
                        .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));

                    if (!aceptadas.length) {
                        cont.innerHTML = '<div class="agro-drawer-card">No tienes acuerdos aceptados todav\u00EDa.</div>';
                        return;
                    }

                    cont.innerHTML = aceptadas.map(o => {
                        const contraparte = o.rol === 'Venta' ? o.compradorNombre : (o.agricultorId?.nombre || 'Productor');
                        const total = Number(o.precioOfrecido || 0) * Number(o.cantidadSolicitada || 0);
                        const msgs = (o.mensajesVenta && o.mensajesVenta.length)
                            ? o.mensajesVenta.map(m => `<div><b>${escaparTexto(m.autorNombre)}:</b> ${escaparTexto(m.texto)}</div>`).join('')
                            : '<div style="color:var(--text-muted);">Acuerden aqu\u00ED entrega y detalles sin compartir tel\u00E9fonos personales.</div>';
                        return `
                            <div class="agro-drawer-card">
                                <div style="display:flex; justify-content:space-between; gap:6px; align-items:center;">
                                    <strong>\uD83C\uDF31 ${escaparTexto(o.nombreProducto)}</strong>
                                    <span class="badge badge-success">${o.rol}</span>
                                </div>
                                <div style="font-size:0.82rem; color:var(--text-muted);">Con: ${escaparTexto(contraparte)} &bull; $${total.toLocaleString('es-CO')} COP</div>
                                <div>${badgeEstadoPagoHtml(o.estadoPago || 'pendiente', o.metodoPago)}</div>
                                <div class="agro-chat-history">${msgs}</div>
                                <form class="agro-drawer-chat-form" data-oferta="${escaparTexto(o._id)}">
                                    <input type="text" placeholder="Escribe en el acuerdo..." required>
                                    <button type="submit">Enviar</button>
                                </form>
                            </div>`;
                    }).join('') + '<a href="pagos.html" class="btn-save" style="text-align:center; padding:10px; border-radius:10px;">Ir a Pagos y Comprobantes</a>';

                    cont.querySelectorAll('.agro-drawer-chat-form').forEach(form => {
                        form.addEventListener('submit', async (ev) => {
                            ev.preventDefault();
                            const input = form.querySelector('input');
                            const texto = input.value.trim();
                            if (!texto) return;
                            const res = await fetch(`${API_URL}/ofertas/${form.dataset.oferta}/mensajes`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
                                body: JSON.stringify({ texto })
                            });
                            if (res.ok) renderChatUnificado('acuerdos');
                        });
                    });
                } else if (tabActiva === 'enviadas') {
                    const listaEnv = [...env].sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
                    cont.innerHTML = listaEnv.length ? listaEnv.map(o => {
                        const cls = o.estado === 'aceptada' ? 'badge-success' : o.estado === 'rechazada' ? 'badge-danger' : 'badge-warning';
                        const est = o.estado === 'aceptada' ? 'Aceptada' : o.estado === 'rechazada' ? 'Rechazada' : 'Pendiente';
                        return `
                            <div class="agro-drawer-card">
                                <div style="display:flex; justify-content:space-between; gap:6px;">
                                    <strong>${escaparTexto(o.nombreProducto)}</strong>
                                    <span class="badge ${cls}">${est}</span>
                                </div>
                                <span style="font-size:0.82rem; color:var(--text-muted);">Productor: ${escaparTexto(o.agricultorId?.nombre || 'Agricultor')}</span>
                                <span style="font-size:0.84rem;">${o.cantidadSolicitada} ${escaparTexto(o.unidadMedida || 'kg')} &bull; $${Number(o.precioOfrecido || 0).toLocaleString('es-CO')} COP</span>
                            </div>`;
                    }).join('') : '<div class="agro-drawer-card">No has enviado ofertas todav\u00EDa.</div>';
                } else {
                    const rechazadas = [...rec.map(o => ({ ...o, rol: 'Recibida' })), ...env.map(o => ({ ...o, rol: 'Enviada' }))]
                        .filter(o => o.estado === 'rechazada')
                        .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));

                    cont.innerHTML = rechazadas.length ? rechazadas.map(o => `
                        <div class="agro-drawer-card">
                            <div style="display:flex; justify-content:space-between; gap:6px;">
                                <strong>${escaparTexto(o.nombreProducto)}</strong>
                                <span class="badge badge-danger">${o.rol}</span>
                            </div>
                            <span style="font-size:0.82rem; color:var(--text-muted);">${o.rol === 'Recibida' ? 'De: ' + escaparTexto(o.compradorNombre) : 'Para: ' + escaparTexto(o.agricultorId?.nombre || 'Productor')}</span>
                            <span style="font-size:0.83rem;">Oferta: $${Number(o.precioOfrecido || 0).toLocaleString('es-CO')} COP</span>
                        </div>`).join('') : '<div class="agro-drawer-card">No tienes ofertas rechazadas.</div>';
                }
            } catch {
                const cont = document.getElementById('agroChatContenido');
                if (cont) cont.innerHTML = '<div class="agro-drawer-card">Error cargando ofertas y chats.</div>';
            } finally {
                cargando = false;
            }
        }

        window.__renderChatUnificado = renderChatUnificado;

        const obsChat = new MutationObserver(() => {
            const titulo = tituloEl.textContent || '';
            if (!titulo.toLowerCase().includes('chat')) return;
            if (drawerBody.querySelector('#agroDrawerTabs')) return;
            renderChatUnificado(window.__agroChatSubTab || 'acuerdos');
        });
        obsChat.observe(drawerBody, { childList: true });
    }

    document.addEventListener('DOMContentLoaded', () => {
        limpiarDefinitivoPerfil();
        configurarCampanaSoloRecientes();
        mejorarDrawerChatUnificado();
    });
})();

/* === AGRO_UX4_RAIL_WA_Y_VOZ === */
(function () {
    // 1. Ahorro de datos global
    function syncLowDataClass() {
        if (document.body) {
            document.body.classList.toggle('agro-low-data', localStorage.getItem('agro_ahorro_datos') === 'true');
        }
    }

    // 2. Velocidad y voz preferida global en SpeechSynthesis
    if ('speechSynthesis' in window && !window.__agroVozHooked) {
        window.__agroVozHooked = true;
        const origSpeak = window.speechSynthesis.speak.bind(window.speechSynthesis);
        window.speechSynthesis.speak = function (utterance) {
            try {
                if (utterance) {
                    const rateSaved = Number(localStorage.getItem('agro_voz_rate'));
                    if (rateSaved > 0 && utterance.rate === 1) utterance.rate = rateSaved;
                    const vName = localStorage.getItem('agro_voz_name');
                    if (vName && !utterance.voice) {
                        const enc = window.speechSynthesis.getVoices().find((v) => v.name === vName);
                        if (enc) utterance.voice = enc;
                    }
                }
            } catch {}
            return origSpeak(utterance);
        };
    }

    // 3. Icono WhatsApp de ventas en la barra derecha (PC y celular)
    function agregarWhatsappBarraDerecha() {
        const rail = document.getElementById('agroRightRail');
        const drawer = document.getElementById('agroRightDrawer');
        const bodyEl = document.getElementById('agroDrawerBody');
        const tituloEl = document.getElementById('agroDrawerTitulo');
        if (!rail || !drawer || !bodyEl || !tituloEl) return;

        if (!document.getElementById('btnRailWhatsapp')) {
            const btnWa = document.createElement('button');
            btnWa.type = 'button';
            btnWa.id = 'btnRailWhatsapp';
            btnWa.className = 'agro-rail-btn';
            btnWa.title = 'WhatsApp de ventas';
            btnWa.setAttribute('aria-label', 'WhatsApp de ventas');
            btnWa.innerHTML = '<i class="bi bi-whatsapp" style="color:#16A34A;"></i>';

            const sep = rail.querySelector('.agro-rail-sep');
            if (sep) rail.insertBefore(btnWa, sep);
            else rail.appendChild(btnWa);

            function pintarPanelWhatsapp() {
                const user = typeof obtenerUsuario === 'function' ? obtenerUsuario() : null;
                const claveExtra = 'perfilExtra_' + (user?.email || 'usuario');
                const leerExtra = () => { try { return JSON.parse(localStorage.getItem(claveExtra)) || {}; } catch { return {}; } };
                const soloDigitos = (val) => String(val || '').replace(/\D/g, '');
                const extra = leerExtra();
                const numeroInicial = soloDigitos(extra.whatsapp || user?.finca?.telefono || '');

                drawer.dataset.agroPanel = 'whatsapp';
                rail.querySelectorAll('.agro-rail-btn').forEach((b) => b.classList.remove('active'));
                btnWa.classList.add('active');
                drawer.classList.add('open');
                tituloEl.innerHTML = '<i class="bi bi-whatsapp" style="color:#16A34A;"></i> WhatsApp de ventas';

                bodyEl.innerHTML = `
                    <div class="agro-wa-panel">
                        <div class="agro-wa-card agro-wa-card-wm">
                            <div class="agro-wa-watermark" aria-hidden="true">
                                <img src="assets/whatsapp-conecta.png" alt="" onerror="this.parentElement.style.display='none'">
                            </div>

                            <div class="agro-wa-card-head">
                                <span class="agro-wa-card-title">
                                    <i class="bi bi-whatsapp" style="color:#16A34A;"></i> Tu l\u00EDnea de ventas
                                </span>
                                <button type="button" id="railBtnCambiarWa" class="agro-wa-edit-btn hidden" style="display:none;" title="Actualizar n\u00FAmero de WhatsApp">
                                    <i class="bi bi-pencil-fill"></i> Cambiar
                                </button>
                            </div>

                            <p class="agro-wa-subtitle">
                                Con\u00E9ctate directo con nuestros usuarios cuando cierres un acuerdo.
                            </p>

                            <div class="agro-wa-input-group">
                                <input type="tel" id="drawerWaInput" class="agro-wa-input" value="${escaparTexto(numeroInicial)}" placeholder="Ej: 573001234567" autocomplete="tel">
                                <button type="button" id="drawerWaSave" class="agro-wa-save-btn">
                                    <i class="bi bi-check-lg"></i> Guardar
                                </button>
                            </div>

                            <div id="drawerWaMsg" class="agro-wa-feedback hidden" style="display:none;"></div>

                            <a href="#" id="drawerWaOpen" target="_blank" rel="noopener" class="agro-wa-open-btn hidden" style="display:none;">
                                <i class="bi bi-whatsapp"></i> Abrir chat de WhatsApp
                            </a>
                            <div id="drawerWaEmptyHint" class="agro-wa-empty-hint hidden" style="display:none;">
                                Guarda tu n\u00FAmero para habilitar tu enlace directo de ventas.
                            </div>
                        </div>

                        <div class="agro-wa-card agro-wa-privacy-card agro-wa-card-wm">
                            <div class="agro-wa-watermark agro-wa-watermark-privacy" aria-hidden="true">
                                <img src="assets/privacidad-whatsapp.png" alt="" onerror="this.parentElement.style.display='none'">
                            </div>

                            <div class="agro-wa-privacy-badge">
                                <i class="bi bi-shield-lock-fill"></i> Privacidad en el Marketplace
                            </div>
                            <p class="agro-wa-privacy-text">
                                <strong>Tu n\u00FAmero nunca se publica en el Marketplace;</strong> solo se comparte cuando aceptas una oferta.
                            </p>
                        </div>
                    </div>
                `;

                const inp = document.getElementById('drawerWaInput');
                const btnSave = document.getElementById('drawerWaSave');
                const btnCambiar = document.getElementById('railBtnCambiarWa');
                const btnAbrir = document.getElementById('drawerWaOpen');
                const emptyHint = document.getElementById('drawerWaEmptyHint');
                const msg = document.getElementById('drawerWaMsg');
                let timerMsg = null;

                const toggleEl = (el, visible, displayVal) => {
                    if (!el) return;
                    if (visible) {
                        el.classList.remove('hidden');
                        el.style.display = displayVal || '';
                    } else {
                        el.classList.add('hidden');
                        el.style.display = 'none';
                    }
                };

                const ocultarMsg = () => {
                    if (timerMsg) {
                        clearTimeout(timerMsg);
                        timerMsg = null;
                    }
                    toggleEl(msg, false);
                };

                const mostrarMsg = (texto, esError) => {
                    if (!msg) return;
                    if (timerMsg) clearTimeout(timerMsg);
                    msg.textContent = texto;
                    msg.className = 'agro-wa-feedback ' + (esError ? 'err' : 'ok');
                    msg.style.display = 'block';
                    if (!esError) {
                        timerMsg = setTimeout(() => {
                            if (document.body.contains(msg)) ocultarMsg();
                        }, 2500);
                    }
                };

                const aplicarEstadoWa = (modoEdicion) => {
                    if (!inp || !btnSave || !btnCambiar || !btnAbrir || !emptyHint) return;
                    const limpio = soloDigitos(inp.value);
                    const tieneNumero = limpio.length >= 7;

                    if (tieneNumero && !modoEdicion) {
                        inp.disabled = true;
                        inp.readOnly = true;
                        toggleEl(btnSave, false);
                        toggleEl(btnCambiar, true, 'inline-flex');
                        btnAbrir.href = 'https://wa.me/' + limpio + '?text=' + encodeURIComponent('Hola, te contacto desde AgroXpress');
                        toggleEl(btnAbrir, true, 'inline-flex');
                        toggleEl(emptyHint, false);
                    } else {
                        inp.disabled = false;
                        inp.readOnly = false;
                        toggleEl(btnSave, true, 'inline-flex');
                        toggleEl(btnCambiar, false);
                        if (tieneNumero) {
                            btnAbrir.href = 'https://wa.me/' + limpio + '?text=' + encodeURIComponent('Hola, te contacto desde AgroXpress');
                            toggleEl(btnAbrir, true, 'inline-flex');
                            toggleEl(emptyHint, false);
                        } else {
                            toggleEl(btnAbrir, false);
                            toggleEl(emptyHint, true, 'block');
                        }
                    }
                };

                aplicarEstadoWa(false);

                btnCambiar?.addEventListener('click', () => {
                    ocultarMsg();
                    aplicarEstadoWa(true);
                    inp?.focus();
                    inp?.select();
                });

                const guardarWhatsappDrawer = async () => {
                    const limpio = soloDigitos(inp?.value);
                    if (limpio.length < 7) {
                        mostrarMsg('Escribe un n\u00FAmero v\u00E1lido (ej: 573001234567).', true);
                        inp?.focus();
                        return;
                    }

                    if (btnSave) btnSave.disabled = true;
                    try {
                        const token = localStorage.getItem('token');
                        if (token) {
                            const res = await fetch(`${API_URL}/auth/telefono`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
                                body: JSON.stringify({ telefono: limpio })
                            });
                            if (!res.ok) {
                                const err = await res.json().catch(() => ({}));
                                throw new Error(err.mensaje || 'No se pudo guardar el n\u00FAmero');
                            }
                        }

                        const nuevo = leerExtra();
                        nuevo.whatsapp = limpio;
                        localStorage.setItem(claveExtra, JSON.stringify(nuevo));

                        if (inp) inp.value = limpio;
                        aplicarEstadoWa(false);
                        mostrarMsg('\u2705 N\u00FAmero guardado de forma privada.', false);
                    } catch (err) {
                        mostrarMsg(err.message || 'No se pudo guardar el n\u00FAmero', true);
                    } finally {
                        if (btnSave) btnSave.disabled = false;
                    }
                };

                btnSave?.addEventListener('click', guardarWhatsappDrawer);
                inp?.addEventListener('keydown', (ev) => {
                    if (ev.key === 'Enter') {
                        ev.preventDefault();
                        guardarWhatsappDrawer();
                    }
                });
            }

            btnWa.addEventListener('click', () => {
                if (drawer.dataset.agroPanel === 'whatsapp' && drawer.classList.contains('open')) {
                    drawer.classList.remove('open');
                    drawer.dataset.agroPanel = '';
                    btnWa.classList.remove('active');
                } else {
                    pintarPanelWhatsapp();
                }
            });

            rail.querySelectorAll('.agro-rail-btn[data-panel]').forEach((b) => {
                b.addEventListener('click', () => {
                    drawer.dataset.agroPanel = b.dataset.panel || '';
                    btnWa.classList.remove('active');
                });
            });

            document.getElementById('cerrarAgroDrawer')?.addEventListener('click', () => {
                drawer.dataset.agroPanel = '';
                btnWa.classList.remove('active');
            });

            // Boton rapido de WhatsApp tambien dentro del drawer en movil
            const head = drawer.querySelector('.agro-drawer-head');
            if (head && !document.getElementById('mobileWaQuickBtn')) {
                const mWa = document.createElement('button');
                mWa.type = 'button';
                mWa.id = 'mobileWaQuickBtn';
                mWa.className = 'agro-mobile-wa-pill';
                mWa.innerHTML = '<i class="bi bi-whatsapp"></i>';
                mWa.title = 'WhatsApp de ventas';
                mWa.addEventListener('click', pintarPanelWhatsapp);
                head.insertBefore(mWa, document.getElementById('cerrarAgroDrawer'));
            }
        }
    }

    // 4. Aviso en campanita si respondieron publicaciones tuyas en Comunidad
    async function revisarRespuestasComunidadBell() {
        const lista = document.getElementById('notifLista');
        const token = localStorage.getItem('token');
        const user = typeof obtenerUsuario === 'function' ? obtenerUsuario() : null;
        const miId = String(user?.id || user?._id || '');
        if (!lista || !token || !miId) return;

        try {
            const res = await fetch(`${API_URL}/comunidad`, { headers: { Authorization: 'Bearer ' + token } });
            if (!res.ok) return;
            const pubs = await res.json();
            const conRespuestas = (pubs || []).filter((p) => {
                if (String(p.autorId) !== miId) return false;
                return Array.isArray(p.comentarios) && p.comentarios.some((c) => String(c.autorId) !== miId);
            });
            document.getElementById('notifComunidadBanner')?.remove();
            if (conRespuestas.length > 0) {
                const div = document.createElement('div');
                div.id = 'notifComunidadBanner';
                div.className = 'notif-comunidad-banner';
                div.innerHTML = `
                    <div>
                        <strong>&#128172; Respondieron en Comunidad</strong>
                        <span>Tienes respuestas nuevas en ${conRespuestas.length} publicaci${conRespuestas.length > 1 ? 'ones' : '\u00F3n'} tuya${conRespuestas.length > 1 ? 's' : ''}.</span>
                    </div>
                    <a href="comunidad.html" class="btn-save" style="padding:7px 12px; font-size:0.82rem; border-radius:8px; white-space:nowrap;">Ver foro</a>
                `;
                lista.parentNode?.insertBefore(div, lista);
            }
        } catch {}
    }

    document.addEventListener('DOMContentLoaded', () => {
        syncLowDataClass();
        setTimeout(agregarWhatsappBarraDerecha, 80);
        document.getElementById('btnNotificaciones')?.addEventListener('click', () => {
            setTimeout(revisarRespuestasComunidadBell, 350);
        });
    });
})();
/* === FIN_AGRO_UX4_RAIL_WA_Y_VOZ === */

/* AGRO_REINSERT_TIP_PERFIL */
document.addEventListener('DOMContentLoaded', () => {
    if (typeof window.actualizarTipDatosPerfilInicio === 'function') {
        setTimeout(() => window.actualizarTipDatosPerfilInicio(), 200);
        setTimeout(() => window.actualizarTipDatosPerfilInicio(), 700);
    }
});
/* AGRO_MOBILE_MENU_FIX_START */
(function () {
    function reubicarMenuToggleResponsive() {
        const sidebar = document.getElementById('sidebar');
        const menuToggle = document.getElementById('menuToggle');
        const topbarLeft = document.querySelector('.topbar-left');
        if (!sidebar || !menuToggle) return;

        if (window.innerWidth <= 992) {
            menuToggle.classList.remove('sidebar-edge-tab');
            if (topbarLeft && menuToggle.parentElement !== topbarLeft) {
                topbarLeft.insertBefore(menuToggle, topbarLeft.firstChild);
            }
        } else {
            if (menuToggle.parentElement !== sidebar) {
                sidebar.appendChild(menuToggle);
            }
            menuToggle.classList.add('sidebar-edge-tab');
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(reubicarMenuToggleResponsive, 60);
        });
    } else {
        setTimeout(reubicarMenuToggleResponsive, 60);
    }

    window.addEventListener('load', reubicarMenuToggleResponsive);
    window.addEventListener('resize', reubicarMenuToggleResponsive);
})();
/* AGRO_MOBILE_MENU_FIX_END */
/* AGRO_UX_MOVIL_V2_START */
(function () {
    function pintarSwitchWhatsappEnDrawer(drawerBody) {
        const modoBar = document.getElementById('agroChatModeBar');
        if (!drawerBody || !modoBar) return;
        const tabsApp = document.getElementById('agroDrawerTabs');
        const contApp = document.getElementById('agroChatContenido');
        let waBox = document.getElementById('agroWaInlineBox');

        if (!waBox) {
            waBox = document.createElement('div');
            waBox.id = 'agroWaInlineBox';
            waBox.style.display = 'none';
            drawerBody.appendChild(waBox);
        }

        const btnApp = modoBar.querySelector('[data-mode="app"]');
        const btnWa = modoBar.querySelector('[data-mode="wa"]');
        let editandoWa = false;

        function renderWaCard() {
            const user = typeof obtenerUsuario === 'function' ? obtenerUsuario() : null;
            const claveExtra = 'perfilExtra_' + (user?.email || 'usuario');
            const leerExtra = () => { try { return JSON.parse(localStorage.getItem(claveExtra)) || {}; } catch { return {}; } };
            const extra = leerExtra();
            const numero = (extra.whatsapp || '').trim();
            const limpio = numero.replace(/\D/g, '');
            const tieneNumero = limpio.length >= 7;
            const escapar = typeof escaparTexto === 'function' ? escaparTexto : (s) => String(s || '');

            if (tieneNumero && !editandoWa) {
                waBox.innerHTML = `
                    <div class="agro-drawer-card" style="gap:10px; margin-top:4px;">
                        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                            <div>
                                <strong><i class="bi bi-whatsapp" style="color:#16A34A;"></i> Tu línea de WhatsApp</strong>
                                <div style="font-size:0.86rem; color:var(--text-muted); margin-top:2px;">
                                    Número guardado: <b>${escapar(numero)}</b>
                                </div>
                            </div>
                            <button type="button" id="drawerWaEditBtn" class="agro-tip-edit-pencil" title="Editar número de WhatsApp" aria-label="Editar número de WhatsApp">
                                <i class="bi bi-pencil-fill"></i>
                            </button>
                        </div>
                        <small id="drawerWaInlineMsg" style="font-size:0.8rem; display:none;"></small>
                        <a href="https://wa.me/${limpio}?text=${encodeURIComponent('Hola, te contacto desde AgroXpress')}" target="_blank" rel="noopener" class="btn-save" style="text-align:center; padding:9px 12px; border-radius:9px; text-decoration:none;">
                            <i class="bi bi-whatsapp"></i> Abrir chat en WhatsApp
                        </a>
                        <small style="font-size:0.76rem; color:var(--text-muted);">Tu número solo se comparte cuando aceptas una oferta.</small>
                    </div>
                `;

                document.getElementById('drawerWaEditBtn')?.addEventListener('click', () => {
                    editandoWa = true;
                    renderWaCard();
                });
            } else {
                waBox.innerHTML = `
                    <div class="agro-drawer-card" style="gap:10px; margin-top:4px;">
                        <strong><i class="bi bi-whatsapp" style="color:#16A34A;"></i> ${tieneNumero ? 'Cambiar WhatsApp' : 'Tu línea de WhatsApp'}</strong>
                        <span style="font-size:0.84rem; color:var(--text-muted);">
                            ${tieneNumero ? 'Actualiza tu número para acuerdos:' : 'Aún no has guardado tu número para acuerdos.'}
                        </span>
                        <div style="display:flex; gap:6px;">
                            <input type="tel" id="drawerWaInlineInput" value="${escapar(numero)}" placeholder="Ej: 573001234567" style="flex:1; min-width:0; padding:8px 10px; border:1.5px solid var(--border-color); border-radius:9px;">
                            <button type="button" id="drawerWaInlineSave" class="btn-save" style="padding:0 12px; border-radius:9px;">Guardar</button>
                            ${tieneNumero ? '<button type="button" id="drawerWaCancelBtn" class="btn-cancel" style="padding:0 10px; border-radius:9px;" title="Cancelar"><i class="bi bi-x-lg"></i></button>' : ''}
                        </div>
                        <small id="drawerWaInlineMsg" style="font-size:0.8rem; display:none;"></small>
                        <small style="font-size:0.76rem; color:var(--text-muted);">Tu número solo se comparte cuando aceptas una oferta.</small>
                    </div>
                `;

                document.getElementById('drawerWaCancelBtn')?.addEventListener('click', () => {
                    editandoWa = false;
                    renderWaCard();
                });

                document.getElementById('drawerWaInlineSave')?.addEventListener('click', async () => {
                    const inp = document.getElementById('drawerWaInlineInput');
                    const msg = document.getElementById('drawerWaInlineMsg');
                    const val = (inp?.value || '').trim();
                    if (val.replace(/\D/g, '').length < 7) {
                        if (msg) { msg.textContent = 'Escribe un número válido (ej: 573001234567).'; msg.style.color = '#DC2626'; msg.style.display = 'block'; }
                        return;
                    }
                    const nuevo = leerExtra();
                    nuevo.whatsapp = val;
                    localStorage.setItem(claveExtra, JSON.stringify(nuevo));
                    try {
                        const token = localStorage.getItem('token');
                        if (token && typeof API_URL !== 'undefined') {
                            await fetch(`${API_URL}/auth/telefono`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
                                body: JSON.stringify({ telefono: val })
                            });
                        }
                    } catch {}
                    editandoWa = false;
                    renderWaCard();
                    const okMsg = document.getElementById('drawerWaInlineMsg');
                    if (okMsg) { okMsg.textContent = '✅ Número guardado correctamente'; okMsg.style.color = '#16A34A'; okMsg.style.display = 'block'; }
                });
            }
        }

        if (!btnApp.dataset.bound) {
            btnApp.dataset.bound = '1';
            btnApp.addEventListener('click', () => {
                btnApp.classList.add('active');
                btnWa.classList.remove('active');
                if (tabsApp) tabsApp.style.display = '';
                if (contApp) contApp.style.display = '';
                waBox.style.display = 'none';
            });
        }

        if (!btnWa.dataset.bound) {
            btnWa.dataset.bound = '1';
            btnWa.addEventListener('click', () => {
                btnWa.classList.add('active');
                btnApp.classList.remove('active');
                if (tabsApp) tabsApp.style.display = 'none';
                if (contApp) contApp.style.display = 'none';
                waBox.style.display = 'block';
                renderWaCard();
            });
        }
    }

    function inyectarBotonesChatYWa() {
        const drawerBody = document.getElementById('agroDrawerBody');
        const tituloEl = document.getElementById('agroDrawerTitulo');
        if (!drawerBody || !tituloEl) return;
        const t = (tituloEl.textContent || '').toLowerCase();
        if (!t.includes('chat') && !t.includes('acuerdo')) return;
        if (!document.getElementById('agroDrawerTabs')) return;

        if (!document.getElementById('agroChatModeBar')) {
            const modeBar = document.createElement('div');
            modeBar.id = 'agroChatModeBar';
            modeBar.className = 'agro-chat-mode-bar';
            modeBar.innerHTML = `
                <button type="button" class="agro-mode-btn active" data-mode="app">
                    <i class="bi bi-chat-dots-fill"></i> Mensajes App
                </button>
                <button type="button" class="agro-mode-btn" data-mode="wa">
                    <i class="bi bi-whatsapp"></i> WhatsApp
                </button>
            `;
            drawerBody.prepend(modeBar);
        }
        pintarSwitchWhatsappEnDrawer(drawerBody);
    }

    function limpiarBotonesAudioYTips() {
        // A. Botones de escuchar solo con icono de volumen (sin texto)
        document.querySelectorAll('button').forEach((btn) => {
            if (btn.dataset.audioIconClean === '1') return;
            const txt = (btn.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
            const tieneIconoVoz = !!btn.querySelector('.bi-volume-up, .bi-volume-up-fill, .bi-megaphone, .bi-soundwave');
            if ((tieneIconoVoz && (txt === '' || txt.includes('escuchar') || txt.includes('oír'))) || txt === 'escuchar' || txt === 'escuchar tips') {
                btn.dataset.audioIconClean = '1';
                btn.title = 'Escuchar';
                btn.setAttribute('aria-label', 'Escuchar');
                btn.innerHTML = '<i class="bi bi-volume-up-fill"></i>';
                btn.classList.add('agro-icon-only-btn');
            }
        });

        // B. Tip de perfil/finca: cuando ya hay finca registrada, mostrar solo lapiz a la derecha
        const tipPerfil = document.getElementById('tipVerificarPerfil');
        if (tipPerfil) {
            const user = typeof obtenerUsuario === 'function' ? obtenerUsuario() : null;
            const claveFinca = 'agro_finca_' + (user?.email || 'usuario');
            let fincaData = {};
            try { fincaData = JSON.parse(localStorage.getItem(claveFinca) || '{}'); } catch {}
            const tieneFincaGuardada = !!(fincaData.nombre || fincaData.finca || fincaData.municipio || fincaData.departamento || tipPerfil.textContent.includes('('));

            if (tieneFincaGuardada) {
                const cardTips = tipPerfil.closest('.card') || tipPerfil.parentElement;
                const candidatos = [...tipPerfil.querySelectorAll('button, a'), ...(cardTips ? cardTips.querySelectorAll('button, a') : [])];
                candidatos.forEach((el) => {
                    const t = (el.textContent || '').trim().toLowerCase();
                    if ((t.includes('mi perfil') || t.includes('ver perfil') || el.id === 'btnTipPerfil') && el.dataset.pencilDone !== '1') {
                        el.dataset.pencilDone = '1';
                        el.title = 'Editar perfil y finca';
                        el.setAttribute('aria-label', 'Editar perfil y finca');
                        el.innerHTML = '<i class="bi bi-pencil-fill"></i>';
                        el.classList.add('agro-tip-edit-pencil');
                    }
                });
            }
        }
    }

    function initUxMovilV2() {
        // 1. Logo barra lateral -> index.html manteniendo sesion
        document.querySelectorAll('.sidebar-logo').forEach((logo) => {
            if (logo.dataset.homeBound) return;
            logo.dataset.homeBound = '1';
            logo.title = 'Ir al inicio de AgroXpress';
            logo.addEventListener('click', () => {
                window.location.href = 'index.html';
            });
        });

        // 2. Ocultar boton suelto de WhatsApp en barra derecha y header drawer (ahora esta dentro de Chat)
        const btnWaRail = document.getElementById('btnRailWhatsapp');
        if (btnWaRail) btnWaRail.style.display = 'none';
        const mWaPill = document.getElementById('mobileWaQuickBtn');
        if (mWaPill) mWaPill.style.display = 'none';

        // 3. Reemplazar FAB movil por menu "+" limpio (sin Ajustes ni WhatsApp separado)
        const fabViejo = document.querySelector('.agro-mobile-rail-fab');
        if (fabViejo && fabViejo.dataset.plusReady !== '1') {
            const fab = fabViejo.cloneNode(false);
            fab.dataset.plusReady = '1';
            fab.title = 'Herramientas rápidas';
            fab.setAttribute('aria-label', 'Abrir herramientas rápidas');
            fab.innerHTML = '<i class="bi bi-plus-lg"></i>';
            fabViejo.parentNode.replaceChild(fab, fabViejo);

            let dial = document.getElementById('agroMobileSpeedDial');
            if (dial) dial.remove();

            dial = document.createElement('div');
            dial.id = 'agroMobileSpeedDial';
            dial.className = 'agro-mobile-speed-dial';
            dial.innerHTML = `
                <button type="button" class="agro-dial-item" data-action="calendario">
                    <span>Calendario</span><i class="bi bi-calendar3" style="color:#2563EB;"></i>
                </button>
                <button type="button" class="agro-dial-item" data-action="chat">
                    <span>Chat y WhatsApp</span><i class="bi bi-chat-dots-fill" style="color:#16A34A;"></i>
                </button>
                <button type="button" class="agro-dial-item" data-action="contactos">
                    <span>Contactos</span><i class="bi bi-people-fill" style="color:#0D9488;"></i>
                </button>
            `;
            document.body.appendChild(dial);

            const cerrarDial = () => {
                dial.classList.remove('open');
                fab.classList.remove('open');
            };

            fab.addEventListener('click', (e) => {
                e.stopPropagation();
                const abierto = dial.classList.toggle('open');
                fab.classList.toggle('open', abierto);
            });

            dial.querySelectorAll('.agro-dial-item').forEach((btn) => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const act = btn.dataset.action;
                    cerrarDial();
                    document.querySelector(`#agroRightRail [data-panel="${act}"]`)?.click();
                    setTimeout(inyectarBotonesChatYWa, 180);
                    setTimeout(inyectarBotonesChatYWa, 450);
                });
            });

            document.addEventListener('click', (e) => {
                if (!dial.contains(e.target) && !fab.contains(e.target)) cerrarDial();
            });
        }

        // Enganchar tambien clic en barra derecha de PC para mostrar botones Mensajes App / WhatsApp
        document.querySelectorAll('#agroRightRail [data-panel="chat"], .agro-btn-ir-chat').forEach((b) => {
            if (b.dataset.modeHook) return;
            b.dataset.modeHook = '1';
            b.addEventListener('click', () => {
                setTimeout(inyectarBotonesChatYWa, 150);
                setTimeout(inyectarBotonesChatYWa, 450);
                setTimeout(inyectarBotonesChatYWa, 900);
            });
        });

        // Observador ligero solo dentro del drawer (no en body) para asegurar botones al cargar chat
        const drawerBody = document.getElementById('agroDrawerBody');
        if (drawerBody && !drawerBody.dataset.modeObs) {
            drawerBody.dataset.modeObs = '1';
            const obs = new MutationObserver(() => inyectarBotonesChatYWa());
            obs.observe(drawerBody, { childList: true });
        }

        limpiarBotonesAudioYTips();
    }

    function programarInicializacion() {
        setTimeout(initUxMovilV2, 160);
        setTimeout(limpiarBotonesAudioYTips, 500);
        setTimeout(limpiarBotonesAudioYTips, 1100);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', programarInicializacion);
    } else {
        programarInicializacion();
    }
    window.addEventListener('load', () => {
        setTimeout(initUxMovilV2, 150);
        setTimeout(limpiarBotonesAudioYTips, 600);
    });
})();
/* AGRO_UX_MOVIL_V2_END */

/* === AGRO_CHAT_WA_UNIFICADO_START === */
(function () {
    function setupChatWhatsappDual() {
        const drawer = document.getElementById('agroRightDrawer');
        const bodyEl = document.getElementById('agroDrawerBody');
        const tituloEl = document.getElementById('agroDrawerTitulo');
        if (!drawer || !bodyEl || !tituloEl) return;
        if (drawer.dataset.agroDualReady === '1') return;
        drawer.dataset.agroDualReady = '1';

        let dualBar = document.getElementById('agroChatDualBar');
        if (!dualBar) {
            dualBar = document.createElement('div');
            dualBar.id = 'agroChatDualBar';
            dualBar.className = 'agro-chat-dual-bar';
            dualBar.innerHTML =
                '<button type="button" class="agro-dual-btn active" data-wa-mode="app">' +
                    '<i class="bi bi-chat-dots-fill"></i><span>Mensajes App</span>' +
                '</button>' +
                '<button type="button" class="agro-dual-btn agro-dual-btn-wa" data-wa-mode="whatsapp">' +
                    '<i class="bi bi-whatsapp"></i><span>WhatsApp</span>' +
                '</button>';
            drawer.insertBefore(dualBar, bodyEl);
        }

        let waPane = document.getElementById('agroWaDrawerPane');
        if (!waPane) {
            waPane = document.createElement('div');
            waPane.id = 'agroWaDrawerPane';
            waPane.className = 'agro-wa-drawer-pane';
            drawer.insertBefore(waPane, bodyEl);
        }

        let modoActual = 'app';
        let editandoWa = false;

        function esPanelChat() {
            if (!drawer.classList.contains('open')) return false;
            const txt = (tituloEl.textContent || '').toLowerCase();
            const dp = (drawer.dataset.agroPanel || '').toLowerCase();
            return dp === 'chat' || dp === 'whatsapp' || txt.includes('chat') || txt.includes('acuerdo') || txt.includes('whatsapp') || txt.includes('mensaj');
        }

        function obtenerInfoWa() {
            const user = typeof obtenerUsuario === 'function' ? obtenerUsuario() : null;
            const claveExtra = 'perfilExtra_' + (user && user.email ? user.email : 'usuario');
            let extra = {};
            try { extra = JSON.parse(localStorage.getItem(claveExtra)) || {}; } catch (e) { extra = {}; }
            const numero = String(extra.whatsapp || (user && user.telefono) || '').trim();
            const limpio = numero.replace(/\D/g, '');
            return { user, claveExtra, extra, numero, limpio };
        }

        function escHtml(str) {
            if (typeof escaparTexto === 'function') return escaparTexto(str);
            return String(str || '').replace(/[&<>"']/g, function (c) {
                return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
            });
        }

        function renderWaPane() {
            const info = obtenerInfoWa();
            const tieneNumero = info.limpio.length >= 7;
            const mostrarForm = !tieneNumero || editandoWa;

            waPane.innerHTML =
                '<div class="agro-drawer-card agro-wa-card">' +
                    '<div class="agro-wa-card-head">' +
                        '<strong><i class="bi bi-whatsapp" style="color:#16A34A;"></i> Tu l\u00EDnea de WhatsApp</strong>' +
                        (tieneNumero && !mostrarForm
                            ? '<button type="button" id="agroWaPencilBtn" class="agro-wa-pencil-btn" title="Cambiar n\u00FAmero" aria-label="Editar n\u00FAmero de WhatsApp"><i class="bi bi-pencil-fill"></i></button>'
                            : '') +
                    '</div>' +
                    (tieneNumero && !mostrarForm
                        ? '<div class="agro-wa-saved-box">' +
                              '<span class="agro-wa-saved-label">N\u00FAmero guardado</span>' +
                              '<strong class="agro-wa-saved-num">' + escHtml(info.numero) + '</strong>' +
                          '</div>'
                        : '<div class="agro-wa-edit-row">' +
                              '<input type="tel" id="agroWaInput" value="' + escHtml(info.numero) + '" placeholder="Ej: 573001234567" class="agro-wa-input">' +
                              '<button type="button" id="agroWaSaveBtn" class="agro-wa-save-btn">Guardar</button>' +
                              (tieneNumero ? '<button type="button" id="agroWaCancelBtn" class="agro-wa-cancel-btn" title="Cancelar"><i class="bi bi-x-lg"></i></button>' : '') +
                          '</div>') +
                    '<small id="agroWaFeedback" class="agro-wa-feedback"></small>' +
                    (tieneNumero
                        ? '<a href="https://wa.me/' + info.limpio + '?text=' + encodeURIComponent('Hola, te contacto desde AgroXpress') + '" target="_blank" rel="noopener" class="agro-wa-open-link">' +
                              '<i class="bi bi-whatsapp"></i> Abrir chat en WhatsApp' +
                          '</a>'
                        : '') +
                    '<small class="agro-wa-privacy">Tu n\u00FAmero nunca se publica en el Marketplace; solo se comparte cuando aceptas una oferta.</small>' +
                '</div>';

            const pencil = document.getElementById('agroWaPencilBtn');
            if (pencil) {
                pencil.addEventListener('click', function () {
                    editandoWa = true;
                    renderWaPane();
                    const inp = document.getElementById('agroWaInput');
                    if (inp) inp.focus();
                });
            }

            const cancel = document.getElementById('agroWaCancelBtn');
            if (cancel) {
                cancel.addEventListener('click', function () {
                    editandoWa = false;
                    renderWaPane();
                });
            }

            const save = document.getElementById('agroWaSaveBtn');
            if (save) {
                save.addEventListener('click', async function () {
                    const inp = document.getElementById('agroWaInput');
                    const fb = document.getElementById('agroWaFeedback');
                    const val = (inp ? inp.value : '').trim();
                    if (val.replace(/\D/g, '').length < 7) {
                        if (fb) {
                            fb.textContent = 'Escribe un n\u00FAmero v\u00E1lido (ej: 573001234567).';
                            fb.style.color = '#DC2626';
                            fb.style.display = 'block';
                        }
                        return;
                    }
                    const latest = obtenerInfoWa();
                    latest.extra.whatsapp = val;
                    localStorage.setItem(latest.claveExtra, JSON.stringify(latest.extra));
                    try {
                        const token = localStorage.getItem('token');
                        if (token && typeof API_URL !== 'undefined') {
                            await fetch(API_URL + '/auth/telefono', {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
                                body: JSON.stringify({ telefono: val })
                            });
                        }
                    } catch (e) {}
                    editandoWa = false;
                    renderWaPane();
                    const okFb = document.getElementById('agroWaFeedback');
                    if (okFb) {
                        okFb.textContent = 'N\u00FAmero guardado correctamente';
                        okFb.style.color = '#124734';
                        okFb.style.display = 'block';
                    }
                });
            }
        }

        function syncDrawerVista() {
            const enChat = esPanelChat();
            if (!enChat) {
                dualBar.classList.remove('visible');
                waPane.style.display = 'none';
                bodyEl.style.display = '';
                modoActual = 'app';
                return;
            }
            dualBar.classList.add('visible');
            dualBar.querySelectorAll('.agro-dual-btn').forEach(function (btn) {
                btn.classList.toggle('active', btn.dataset.waMode === modoActual);
            });
            if (modoActual === 'whatsapp') {
                bodyEl.style.display = 'none';
                waPane.style.display = 'block';
                renderWaPane();
            } else {
                waPane.style.display = 'none';
                bodyEl.style.display = '';
            }
        }

        dualBar.querySelectorAll('.agro-dual-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                modoActual = btn.dataset.waMode || 'app';
                if (modoActual === 'app') editandoWa = false;
                syncDrawerVista();
            });
        });

        const obsDrawer = new MutationObserver(function () {
            syncDrawerVista();
        });
        obsDrawer.observe(drawer, { attributes: true, attributeFilter: ['class', 'data-agro-panel'] });
        obsDrawer.observe(tituloEl, { childList: true, characterData: true, subtree: true });

        syncDrawerVista();
    }

    function iniciarChatDualConReintento() {
        setupChatWhatsappDual();
        setTimeout(setupChatWhatsappDual, 500);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () {
            setTimeout(iniciarChatDualConReintento, 180);
        });
    } else {
        setTimeout(iniciarChatDualConReintento, 180);
    }
})();
/* === AGRO_CHAT_WA_UNIFICADO_END === */

/* === AGRO_ROLES_EXPERIENCIA_START === */
(function () {
    function getUsuarioActual() {
        try {
            if (typeof obtenerUsuario === 'function') return obtenerUsuario();
            const raw = localStorage.getItem('usuario');
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    function esc(str) {
        if (typeof escaparTexto === 'function') return escaparTexto(str);
        return String(str || '').replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    // A. Precargar correo en registro si viene desde login no registrado
    function prefillRegistroEmail() {
        const regInput = document.getElementById('registerEmail');
        if (!regInput) return;
        const params = new URLSearchParams(window.location.search);
        const emailParam = params.get('email') || sessionStorage.getItem('agro_prefill_email') || '';
        if (emailParam && !regInput.value) {
            regInput.value = emailParam;
            const regMsg = document.getElementById('registerMessage');
            if (regMsg) {
                regMsg.textContent = 'Completa tus datos obligatorios (*) para crear tu cuenta en AgroXpress.';
                regMsg.className = 'form-message info';
                regMsg.style.display = 'block';
            }
        }
        sessionStorage.removeItem('agro_prefill_email');
    }

    // B. Cambiar "Cultivos" -> "Cursos" en el menu lateral para rol Estudiante
    function adaptarSidebarPorRol() {
        const user = getUsuarioActual();
        if (!user || user.tipo !== 'estudiante') return;

        document.querySelectorAll('.sidebar-menu li').forEach(function (li) {
            const txt = (li.textContent || '').trim().toLowerCase();
            if (txt.includes('cultivos') || li.dataset.agroCursosLink === '1') {
                li.dataset.agroCursosLink = '1';
                li.innerHTML = '<i class="bi bi-mortarboard-fill"></i> Cursos';
                if (!li.dataset.cursosClickBound) {
                    li.dataset.cursosClickBound = '1';
                    li.addEventListener('click', function (e) {
                        e.preventDefault();
                        e.stopPropagation();
                        window.location.href = 'cultivos.html';
                    });
                }
            }
        });
    }

    // C. Adaptar Tips del dia y resumen en dashboard.html segun rol
    function adaptarTipsYDashboardPorRol() {
        const user = getUsuarioActual();
        if (!user || !window.location.pathname.toLowerCase().includes('dashboard')) return;
        const rol = user.tipo || 'agricultor';

        const sub = document.querySelector('.topbar-left .dashboard-subtitle');
        const bannerH2 = document.querySelector('.welcome-banner h2');
        const bannerP = document.querySelector('.welcome-banner p');
        const tipPerfil = document.getElementById('tipVerificarPerfil');
        const tipsCard = tipPerfil ? tipPerfil.closest('.card') : null;

        if (rol === 'comprador') {
            if (sub) sub.textContent = 'Explora cosechas frescas y gestiona tus compras directas';
            if (bannerH2) bannerH2.textContent = 'Compra directo al productor';
            if (bannerP) bannerP.textContent = 'Compara precios justos, haz ofertas y coordina entregas seguras';

            if (tipPerfil) {
                const icono = tipPerfil.querySelector('i.bi-person-check-fill') || tipPerfil.querySelector('i');
                const btnEdit = tipPerfil.querySelector('.agro-tip-edit-pencil, .btn-tip-perfil');
                const btnAudio = tipPerfil.querySelector('button[onclick*="hablar"], .btn-listen');
                tipPerfil.innerHTML = '';
                if (icono) tipPerfil.appendChild(icono);
                tipPerfil.appendChild(document.createTextNode(' Verifica tus datos de contacto y entregas en Mi Perfil. '));
                if (btnEdit) tipPerfil.appendChild(btnEdit);
                if (btnAudio) tipPerfil.appendChild(btnAudio);
            }

            const tipsComprador = [
                { icon: 'bi-search', text: 'Compara precios y calidades en el Marketplace antes de ofertar' },
                { icon: 'bi-box-seam', text: 'Revisa disponibilidad en kg y fechas estimadas de cosecha' },
                { icon: 'bi-chat-dots', text: 'Usa el chat del acuerdo para coordinar entrega y pago seguro' },
                { icon: 'bi-lightning-charge', text: 'Aprovecha Ofertas del Campo para descuentos directos' }
            ];
            if (tipsCard) {
                const otros = Array.from(tipsCard.querySelectorAll('.tip-item')).filter(function (el) { return el.id !== 'tipVerificarPerfil'; });
                otros.forEach(function (el, i) {
                    if (!tipsComprador[i]) return;
                    const audioBtn = el.querySelector('button');
                    el.innerHTML = '<i class="bi ' + tipsComprador[i].icon + '"></i> ' + tipsComprador[i].text + ' ';
                    if (audioBtn) el.appendChild(audioBtn);
                });
            }
        } else if (rol === 'estudiante') {
            if (sub) sub.textContent = 'Tu ruta de aprendizaje, cursos y comunidad agr\u00EDcola';
            if (bannerH2) bannerH2.textContent = 'Bienvenido a tu campus AgroXpress';
            if (bannerP) bannerP.textContent = 'Cursos, certificados, quizzes, reels educativos y plan de estudio en una sola app';

            if (tipPerfil) {
                const icono = tipPerfil.querySelector('i.bi-person-check-fill') || tipPerfil.querySelector('i');
                const btnEdit = tipPerfil.querySelector('.agro-tip-edit-pencil, .btn-tip-perfil');
                const btnAudio = tipPerfil.querySelector('button[onclick*="hablar"], .btn-listen');
                tipPerfil.innerHTML = '';
                if (icono) tipPerfil.appendChild(icono);
                tipPerfil.appendChild(document.createTextNode(' Completa tu perfil acad\u00E9mico y \u00E1rea de inter\u00E9s en Mi Perfil. '));
                if (btnEdit) tipPerfil.appendChild(btnEdit);
                if (btnAudio) tipPerfil.appendChild(btnAudio);
            }

            const tipsEst = [
                { icon: 'bi-mortarboard', text: 'Dedica 20 minutos diarios a tus Cursos y quizzes pr\u00E1cticos' },
                { icon: 'bi-journal-bookmark', text: 'Usa Notas y Comentarios del men\u00FA derecho para tus apuntes' },
                { icon: 'bi-camera-reels', text: 'Repasa los Reels educativos cortos sobre campo y tecnolog\u00EDa' },
                { icon: 'bi-people', text: 'Pregunta tus dudas y comparte aprendizajes en Comunidad' }
            ];
            if (tipsCard) {
                const otros = Array.from(tipsCard.querySelectorAll('.tip-item')).filter(function (el) { return el.id !== 'tipVerificarPerfil'; });
                otros.forEach(function (el, i) {
                    if (!tipsEst[i]) return;
                    const audioBtn = el.querySelector('button');
                    el.innerHTML = '<i class="bi ' + tipsEst[i].icon + '"></i> ' + tipsEst[i].text + ' ';
                    if (audioBtn) el.appendChild(audioBtn);
                });
            }

            const ventasCard = document.getElementById('registroVentasCard');
            if (ventasCard) {
                const progKey = 'agro_est_progreso_' + (user.email || 'u');
                let prog = {};
                try { prog = JSON.parse(localStorage.getItem(progKey)) || {}; } catch (e) { prog = {}; }
                const aprobados = Object.values(prog).filter(function (p) { return p && p.aprobado; }).length;
                ventasCard.innerHTML =
                    '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:14px;">' +
                        '<div>' +
                            '<h3 style="margin-bottom:4px;"><i class="bi bi-mortarboard-fill" style="color:var(--primary-color);"></i> Mi Progreso y Plan de Estudio</h3>' +
                            '<p class="text-muted" style="font-size:0.9rem; margin:0;">Avanza en cursos certificados, quizzes, mini-juegos y reels educativos desde AgroXpress.</p>' +
                        '</div>' +
                        '<a href="cultivos.html" class="btn-save" style="display:inline-flex; align-items:center; gap:8px; text-decoration:none;"><i class="bi bi-play-circle-fill"></i> Ir a Mis Cursos</a>' +
                    '</div>' +
                    '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:12px;">' +
                        '<div style="background:#F0FDF4; border:1px solid #BBF7D0; border-radius:12px; padding:14px;"><div style="font-size:0.84rem; color:#166534; font-weight:600;">Cursos disponibles</div><div style="font-size:1.5rem; font-weight:800; color:#124734;">4 rutas</div></div>' +
                        '<div style="background:#F8FAFC; border:1px solid #E2E8F0; border-radius:12px; padding:14px;"><div style="font-size:0.84rem; color:#475569; font-weight:600;">Certificados aprobados</div><div style="font-size:1.5rem; font-weight:800; color:#124734;">' + aprobados + '</div></div>' +
                        '<div style="background:#F0FDF4; border:1px solid #BBF7D0; border-radius:12px; padding:14px;"><div style="font-size:0.84rem; color:#166534; font-weight:600;">Convenios y rutas</div><div style="font-size:1.05rem; font-weight:700; color:#124734; margin-top:6px;">SENA &bull; AgroTech &bull; Empleo</div></div>' +
                    '</div>';
            }
        }
    }

    // D. Calendario adaptado por rol + Boton Notas y Comentarios en menu derecho para Estudiante
    function adaptarMenuDerechoPorRol() {
        const user = getUsuarioActual();
        const rail = document.getElementById('agroRightRail');
        const drawer = document.getElementById('agroRightDrawer');
        const bodyEl = document.getElementById('agroDrawerBody');
        const tituloEl = document.getElementById('agroDrawerTitulo');
        if (!user || !rail || !drawer || !bodyEl || !tituloEl) return;

        const rol = user.tipo || 'agricultor';

        // 1) Boton Notas y Comentarios en el mismo icono para Estudiante
        if (rol === 'estudiante' && !document.getElementById('btnRailNotasEst')) {
            const btnNotas = document.createElement('button');
            btnNotas.type = 'button';
            btnNotas.id = 'btnRailNotasEst';
            btnNotas.className = 'agro-rail-btn';
            btnNotas.dataset.panel = 'notas';
            btnNotas.title = 'Notas y comentarios de estudio';
            btnNotas.setAttribute('aria-label', 'Notas y comentarios de estudio');
            btnNotas.innerHTML = '<i class="bi bi-journal-bookmark-fill" style="color:#7C3AED;"></i>';

            const sep = rail.querySelector('.agro-rail-sep');
            if (sep) rail.insertBefore(btnNotas, sep);
            else rail.appendChild(btnNotas);

            let tabNotasActiva = 'notas';

            function renderPanelNotasYComentarios() {
                const keyNotas = 'agro_est_notas_' + (user.email || 'u');
                const keyComs = 'agro_est_comentarios_' + (user.email || 'u');
                const leer = function (k) { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } };
                const notas = leer(keyNotas);
                const coms = leer(keyComs);

                drawer.dataset.agroPanel = 'notas';
                rail.querySelectorAll('.agro-rail-btn').forEach(function (b) { b.classList.remove('active'); });
                btnNotas.classList.add('active');
                drawer.classList.add('open');
                tituloEl.innerHTML = '<i class="bi bi-journal-bookmark-fill"></i> Notas y Comentarios';

                const esNotas = tabNotasActiva === 'notas';
                const listaActual = esNotas ? notas : coms;

                bodyEl.innerHTML =
                    '<div class="agro-drawer-tabs">' +
                        '<button type="button" class="agro-drawer-tab ' + (esNotas ? 'active' : '') + '" data-ntab="notas">\uD83D\uDCDD Mis Notas (' + notas.length + ')</button>' +
                        '<button type="button" class="agro-drawer-tab ' + (!esNotas ? 'active' : '') + '" data-ntab="comentarios">\uD83D\uDCAC Comentarios (' + coms.length + ')</button>' +
                    '</div>' +
                    '<div class="agro-drawer-card">' +
                        '<strong>' + (esNotas ? 'Apuntes r\u00E1pidos de estudio' : 'Dudas, reflexiones y comentarios') + '</strong>' +
                        '<form id="formEstNotasCom" class="agro-est-note-form">' +
                            '<input type="text" id="estNotaCurso" placeholder="' + (esNotas ? 'Tema o curso (ej: Suelos)' : 'Curso o tema de duda') + '">' +
                            '<textarea id="estNotaTexto" rows="2" placeholder="' + (esNotas ? 'Escribe tu apunte...' : 'Escribe tu comentario o duda...') + '" required></textarea>' +
                            '<button type="submit" class="agro-est-save-note">Guardar ' + (esNotas ? 'nota' : 'comentario') + '</button>' +
                        '</form>' +
                    '</div>' +
                    '<div style="display:grid; gap:8px;">' +
                        (listaActual.length === 0
                            ? '<div class="agro-drawer-card" style="color:var(--text-muted);">A\u00FAn no has guardado ' + (esNotas ? 'notas' : 'comentarios') + '.</div>'
                            : listaActual.map(function (item, idx) {
                                return '<div class="agro-drawer-card">' +
                                    '<div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">' +
                                        '<span class="badge badge-info">' + esc(item.curso || 'General') + '</span>' +
                                        '<button type="button" class="agro-del-note" data-del-idx="' + idx + '" title="Eliminar">\u00D7</button>' +
                                    '</div>' +
                                    '<div style="font-size:0.88rem; line-height:1.4;">' + esc(item.texto) + '</div>' +
                                    '<small style="font-size:0.74rem; color:var(--text-muted);">' + esc(item.fecha || '') + '</small>' +
                                '</div>';
                            }).join('')) +
                    '</div>' +
                    (!esNotas ? '<a href="comunidad.html" class="btn-save" style="text-align:center; padding:9px; border-radius:10px; text-decoration:none;">Compartir duda en Comunidad</a>' : '');

                bodyEl.querySelectorAll('[data-ntab]').forEach(function (t) {
                    t.addEventListener('click', function () {
                        tabNotasActiva = t.dataset.ntab;
                        renderPanelNotasYComentarios();
                    });
                });

                const form = document.getElementById('formEstNotasCom');
                if (form) {
                    form.addEventListener('submit', function (e) {
                        e.preventDefault();
                        const curso = (document.getElementById('estNotaCurso')?.value || '').trim() || 'Estudio general';
                        const texto = (document.getElementById('estNotaTexto')?.value || '').trim();
                        if (!texto) return;
                        const keyTarget = esNotas ? keyNotas : keyComs;
                        const arr = leer(keyTarget);
                        arr.unshift({ curso: curso, texto: texto, fecha: new Date().toLocaleDateString('es-CO') });
                        localStorage.setItem(keyTarget, JSON.stringify(arr.slice(0, 30)));
                        renderPanelNotasYComentarios();
                    });
                }

                bodyEl.querySelectorAll('[data-del-idx]').forEach(function (delBtn) {
                    delBtn.addEventListener('click', function () {
                        const keyTarget = esNotas ? keyNotas : keyComs;
                        const arr = leer(keyTarget);
                        arr.splice(Number(delBtn.dataset.delIdx), 1);
                        localStorage.setItem(keyTarget, JSON.stringify(arr));
                        renderPanelNotasYComentarios();
                    });
                });
            }

            btnNotas.addEventListener('click', function () {
                if (drawer.dataset.agroPanel === 'notas' && drawer.classList.contains('open')) {
                    drawer.classList.remove('open');
                    drawer.dataset.agroPanel = '';
                    btnNotas.classList.remove('active');
                } else {
                    renderPanelNotasYComentarios();
                }
            });

            // Agregar tambien en el menu + movil si existe
            const speedList = document.querySelector('#agroMobileSpeedDial .agro-speed-items');
            if (speedList && !speedList.querySelector('[data-speed-panel="notas"]')) {
                const item = document.createElement('button');
                item.type = 'button';
                item.className = 'agro-speed-item';
                item.dataset.speedPanel = 'notas';
                item.innerHTML = '<i class="bi bi-journal-bookmark-fill" style="color:#7C3AED;"></i><span>Notas y Comentarios</span>';
                item.addEventListener('click', function () {
                    document.getElementById('agroMobileSpeedDial')?.classList.remove('open');
                    renderPanelNotasYComentarios();
                });
                speedList.appendChild(item);
            }
        }

        // 2) Calendario adaptado para Comprador y Estudiante
        if (rol !== 'agricultor' && !drawer.dataset.agroCalRoleBound) {
            drawer.dataset.agroCalRoleBound = '1';

            async function pintarCalendarioRol() {
                const token = localStorage.getItem('token');
                const keyCal = 'agro_cal_' + rol + '_' + (user.email || 'u');
                const leerCal = function () { try { return JSON.parse(localStorage.getItem(keyCal)) || []; } catch (e) { return []; } };
                let resumenHtml = '';

                if (rol === 'comprador') {
                    tituloEl.innerHTML = '<i class="bi bi-calendar3"></i> Calendario de compras';
                    try {
                        const res = await fetch(API_URL + '/ofertas/enviadas', { headers: { Authorization: 'Bearer ' + token } });
                        const env = res.ok ? await res.json() : [];
                        const activas = env.filter(function (o) { return o.estado === 'aceptada' || o.estado === 'pendiente'; }).slice(0, 5);
                        resumenHtml = activas.length
                            ? activas.map(function (o) {
                                return '<div class="agro-drawer-card"><b>\uD83D\uDED2 ' + esc(o.nombreProducto) + '</b><span>Estado: ' + esc(o.estado) + ' &bull; ' + esc(o.cantidadSolicitada) + ' ' + esc(o.unidadMedida || 'kg') + '</span></div>';
                            }).join('')
                            : '<div class="agro-drawer-card">No tienes entregas o pedidos programados a\u00FAn.</div>';
                    } catch (e) {
                        resumenHtml = '<div class="agro-drawer-card">Revisa tus pedidos desde Notificaciones o Marketplace.</div>';
                    }
                } else if (rol === 'estudiante') {
                    tituloEl.innerHTML = '<i class="bi bi-calendar3"></i> Plan y calendario de estudio';
                    const planKey = 'agro_est_plan_' + (user.email || 'u');
                    let plan = { hora: '19:00', meta: '20 min diarios', activo: true };
                    try { plan = Object.assign(plan, JSON.parse(localStorage.getItem(planKey)) || {}); } catch (e) {}
                    resumenHtml =
                        '<div class="agro-drawer-card">' +
                            '<strong>\uD83C\uDF93 Rutina diaria (' + esc(plan.meta) + ')</strong>' +
                            '<label style="font-size:0.82rem; display:flex; align-items:center; justify-content:space-between; gap:8px;">' +
                                '<span>Notificaci\u00F3n recordatorio:</span>' +
                                '<input type="time" id="calEstHora" value="' + esc(plan.hora) + '" style="padding:4px 6px; border:1px solid #CBD5E1; border-radius:6px;">' +
                            '</label>' +
                            '<label style="font-size:0.82rem; display:flex; align-items:center; gap:6px;">' +
                                '<input type="checkbox" id="calEstActivo" ' + (plan.activo ? 'checked' : '') + '> Activar alertas de estudio' +
                            '</label>' +
                        '</div>' +
                        '<div class="agro-drawer-card"><b>\uD83D\uDCDA Sesi\u00F3n recomendada hoy</b><span>Completa 1 lecci\u00F3n y 1 quiz en Cursos.</span></div>';
                }

                const notas = leerCal();
                const placeholder = rol === 'comprador' ? 'Ej: Recibir pedido el viernes 9am' : 'Ej: Repasar quiz de suelos a las 7pm';
                bodyEl.innerHTML =
                    resumenHtml +
                    '<div class="agro-drawer-card">' +
                        '<strong>' + (rol === 'comprador' ? 'Recordatorios de compra' : 'Recordatorios de estudio') + '</strong>' +
                        '<form class="agro-drawer-chat-form" id="formCalRolNota">' +
                            '<input type="text" id="inputCalRolNota" placeholder="' + placeholder + '" required>' +
                            '<button type="submit">+</button>' +
                        '</form>' +
                        '<div style="display:grid; gap:6px; margin-top:6px;">' +
                            notas.map(function (n, i) {
                                return '<div style="display:flex; justify-content:space-between; align-items:center; gap:6px; font-size:0.84rem;"><span>&bull; ' + esc(n) + '</span><button type="button" data-del-rol="' + i + '" style="color:#DC2626; font-weight:700;">&times;</button></div>';
                            }).join('') +
                        '</div>' +
                    '</div>';

                const hInp = document.getElementById('calEstHora');
                const aInp = document.getElementById('calEstActivo');
                if (hInp && aInp) {
                    const savePlan = function () {
                        localStorage.setItem('agro_est_plan_' + (user.email || 'u'), JSON.stringify({
                            hora: hInp.value || '19:00',
                            meta: '20 min diarios',
                            activo: aInp.checked
                        }));
                    };
                    hInp.addEventListener('change', savePlan);
                    aInp.addEventListener('change', savePlan);
                }

                document.getElementById('formCalRolNota')?.addEventListener('submit', function (e) {
                    e.preventDefault();
                    const v = (document.getElementById('inputCalRolNota')?.value || '').trim();
                    if (!v) return;
                    const arr = leerCal();
                    arr.unshift(v);
                    localStorage.setItem(keyCal, JSON.stringify(arr.slice(0, 12)));
                    pintarCalendarioRol();
                });

                bodyEl.querySelectorAll('[data-del-rol]').forEach(function (b) {
                    b.addEventListener('click', function () {
                        const arr = leerCal();
                        arr.splice(Number(b.dataset.delRol), 1);
                        localStorage.setItem(keyCal, JSON.stringify(arr));
                        pintarCalendarioRol();
                    });
                });
            }

            const btnCal = rail.querySelector('[data-panel="calendario"]');
            if (btnCal) {
                btnCal.addEventListener('click', function () {
                    setTimeout(function () {
                        if (drawer.classList.contains('open') && (tituloEl.textContent || '').toLowerCase().includes('calendario')) {
                            pintarCalendarioRol();
                        }
                    }, 90);
                });
            }

            document.addEventListener('click', function (e) {
                if (e.target.closest('[data-speed-panel="calendario"]')) {
                    setTimeout(function () {
                        if (drawer.classList.contains('open') && (tituloEl.textContent || '').toLowerCase().includes('calendario')) {
                            pintarCalendarioRol();
                        }
                    }, 120);
                }
            });
        }
    }

    // E. Transformar cultivos.html en Campus de Cursos para el rol Estudiante
    function activarCampusEstudianteEnCursos() {
        const user = getUsuarioActual();
        if (!user || user.tipo !== 'estudiante') return;
        if (!window.location.pathname.toLowerCase().includes('cultivos.html')) return;

        document.title = 'AgroXpress | Cursos y Aprendizaje';
        const topTitle = document.querySelector('.topbar-left .dashboard-title');
        const topSub = document.querySelector('.topbar-left .dashboard-subtitle');
        if (topTitle) topTitle.textContent = 'Cursos';
        if (topSub) topSub.textContent = 'Aprende, practica con quizzes y obt\u00E9n certificados en una sola app';

        const pageHeader = document.querySelector('.page-header-custom');
        const tableBox = document.querySelector('.table-container-custom');
        if (pageHeader) pageHeader.style.display = 'none';
        if (tableBox) tableBox.style.display = 'none';

        const mainContent = document.querySelector('.main-content');
        if (!mainContent || document.getElementById('agroStudentCampus')) return;

        const cursosData = [
            {
                id: 'agro-sostenible',
                cat: 'Agro y Sostenibilidad',
                aliado: 'Ruta Campo Verde',
                titulo: 'Agricultura Sostenible y Manejo de Suelos',
                duracion: '4 lecciones \u2022 45 min',
                desc: 'Aprende rotaci\u00F3n de cultivos, compostaje org\u00E1nico y control natural de plagas.',
                lecciones: [
                    '1. Diagn\u00F3stico b\u00E1sico de suelo, humedad y materia org\u00E1nica.',
                    '2. Preparaci\u00F3n de compostaje y bioinsumos en la finca.',
                    '3. Riego eficiente en horas de menor evaporaci\u00F3n.',
                    '4. Control preventivo de plagas sin da\u00F1ar polinizadores.'
                ],
                quiz: [
                    { q: '\u00BFCu\u00E1l es el mejor horario para regar y reducir evaporaci\u00F3n?', opts: ['Al mediod\u00EDa con sol fuerte', 'Temprano en la ma\u00F1ana o al atardecer', 'Solo una vez al mes'], ok: 1 },
                    { q: '\u00BFQu\u00E9 aporta principalmente el compostaje al suelo?', opts: ['Materia org\u00E1nica y nutrientes', 'Pl\u00E1stico triturado', 'Sal marina'], ok: 0 }
                ]
            },
            {
                id: 'agro-tech-sena',
                cat: 'Tecnolog\u00EDa y Datos',
                aliado: 'Convenio Ruta SENA / Digital',
                titulo: 'Tecnolog\u00EDa Digital, APIs y Comercio Agr\u00EDcola',
                duracion: '3 lecciones \u2022 40 min',
                desc: 'Domina herramientas digitales para publicar cosechas, analizar precios y usar pagos seguros.',
                lecciones: [
                    '1. C\u00F3mo funciona una plataforma web segura con autenticaci\u00F3n y roles.',
                    '2. Publicaci\u00F3n digital de inventarios y lectura de demanda en l\u00EDnea.',
                    '3. Trazabilidad de acuerdos y verificaci\u00F3n de comprobantes.'
                ],
                quiz: [
                    { q: '\u00BFPara qu\u00E9 sirve la trazabilidad digital en una venta agr\u00EDcola?', opts: ['Para respaldar fecha, precio y acuerdo sin alteraciones', 'Para ocultar los productos', 'Para borrar la cuenta'], ok: 0 },
                    { q: '\u00BFQu\u00E9 ventaja tiene vender sin intermediarios?', opts: ['Mayor precio justo para el productor', 'Menos informaci\u00F3n', 'Env\u00EDos m\u00E1s lentos'], ok: 0 }
                ]
            },
            {
                id: 'finanzas-empleo',
                cat: 'Emprendimiento y Trabajo',
                aliado: 'Ruta Empleabilidad y Finanzas',
                titulo: 'Costos, Precio Justo y Ventas Directas',
                duracion: '3 lecciones \u2022 35 min',
                desc: 'Calcula costos de producci\u00F3n, margen de ganancia y negociaci\u00F3n efectiva con compradores.',
                lecciones: [
                    '1. C\u00F3mo calcular costo real por kilo o bulto.',
                    '2. Diferencia entre precio por unidad y canasta o combo.',
                    '3. Buenas pr\u00E1cticas de atenci\u00F3n al cliente y cierre de acuerdos.'
                ],
                quiz: [
                    { q: '\u00BFQu\u00E9 debes sumar antes de fijar el precio de venta?', opts: ['Costos de producci\u00F3n, transporte y margen justo', 'Solo un n\u00FAmero al azar', 'El nombre del cultivo'], ok: 0 }
                ]
            },
            {
                id: 'calidad-empaque',
                cat: 'Calidad y Log\u00EDstica',
                aliado: 'Convenio AgroLog\u00EDstica',
                titulo: 'Cosecha, Poscosecha y Empaque Seguro',
                duracion: '3 lecciones \u2022 30 min',
                desc: 'Evita p\u00E9rdidas de alimentos perecederos aplicando buenas pr\u00E1cticas de poscosecha.',
                lecciones: [
                    '1. Punto \u00F3ptimo de madurez seg\u00FAn distancia de entrega.',
                    '2. Clasificaci\u00F3n y ventilaci\u00F3n en canastillas.',
                    '3. Cadena r\u00E1pida de despacho para frutas y hortalizas.'
                ],
                quiz: [
                    { q: '\u00BFPor qu\u00E9 ventilar las canastillas de frutas y hortalizas?', opts: ['Para evitar humedad excesiva y da\u00F1o prematuro', 'Para que pesen m\u00E1s', 'No tiene ninguna funci\u00F3n'], ok: 0 }
                ]
            }
        ];

        const reelsData = [
            { id: 'r1', titulo: 'En 45 seg: C\u00F3mo saber si un suelo retiene agua', tag: 'Suelos', tip: 'Toma un pu\u00F1ado de tierra h\u00FAmeda: si forma bola suave sin chorrear agua, tiene buen equilibrio.' },
            { id: 'r2', titulo: 'En 60 seg: Precio justo vs intermediaci\u00F3n', tag: 'Finanzas', tip: 'Armar canastas combinadas sube tu ticket promedio y reduce desperdicios de cosecha.' },
            { id: 'r3', titulo: 'En 50 seg: Protege tus datos en acuerdos', tag: 'Seguridad', tip: 'Acuerda primero en el chat interno de AgroXpress y verifica comprobantes antes de despachar.' }
        ];

        const paresJuego = [
            { concepto: 'Compostaje', pareja: 'Abono org\u00E1nico natural' },
            { concepto: 'Precio Justo', pareja: 'Venta directa sin intermediarios' },
            { concepto: 'Poscosecha', pareja: 'Cuidado y empaque tras recolectar' },
            { concepto: 'Trazabilidad', pareja: 'Registro verificable de cada acuerdo' }
        ];

        const progKey = 'agro_est_progreso_' + (user.email || 'u');
        const leerProg = function () { try { return JSON.parse(localStorage.getItem(progKey)) || {}; } catch (e) { return {}; } };
        const guardarProg = function (p) { localStorage.setItem(progKey, JSON.stringify(p)); };

        const campus = document.createElement('section');
        campus.id = 'agroStudentCampus';
        campus.className = 'agro-campus-wrap';
        mainContent.appendChild(campus);

        let tabCampus = 'cursos';
        let cursoActivoId = null;

        function hablarTextoSeguro(txt) {
            try {
                if ('speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                    window.speechSynthesis.speak(new SpeechSynthesisUtterance(txt));
                }
            } catch (e) {}
        }

        function renderCampus() {
            const prog = leerProg();
            const aprobados = Object.values(prog).filter(function (x) { return x && x.aprobado; }).length;
            const plan = (function () { try { return JSON.parse(localStorage.getItem('agro_est_plan_' + (user.email || 'u'))) || { hora: '19:00', activo: true }; } catch (e) { return { hora: '19:00', activo: true }; } })();

            campus.innerHTML =
                '<div class="agro-campus-hero">' +
                    '<div>' +
                        '<h2><i class="bi bi-mortarboard-fill"></i> Centro de Cursos AgroXpress</h2>' +
                        '<p>Aprende a tu ritmo con lecciones claras, quizzes, mini-juegos, reels educativos y certificados listos para tu hoja de vida.</p>' +
                    '</div>' +
                    '<div class="agro-campus-kpis">' +
                        '<div><span>Certificados</span><strong>' + aprobados + ' / ' + cursosData.length + '</strong></div>' +
                        '<div><span>Plan diario</span><strong>' + esc(plan.hora) + (plan.activo ? ' (Activo)' : ' (Pausa)') + '</strong></div>' +
                    '</div>' +
                '</div>' +
                '<div class="agro-campus-tabs">' +
                    '<button type="button" class="agro-campus-tab ' + (tabCampus === 'cursos' ? 'active' : '') + '" data-ctab="cursos"><i class="bi bi-book-half"></i> Cursos y Certificados</button>' +
                    '<button type="button" class="agro-campus-tab ' + (tabCampus === 'reels' ? 'active' : '') + '" data-ctab="reels"><i class="bi bi-camera-reels-fill"></i> Reels Educativos</button>' +
                    '<button type="button" class="agro-campus-tab ' + (tabCampus === 'juego' ? 'active' : '') + '" data-ctab="juego"><i class="bi bi-controller"></i> Mini-Juego de Repaso</button>' +
                    '<button type="button" class="agro-campus-tab ' + (tabCampus === 'convenios' ? 'active' : '') + '" data-ctab="convenios"><i class="bi bi-award-fill"></i> Convenios y Alianzas</button>' +
                '</div>' +
                '<div id="agroCampusBody"></div>';

            campus.querySelectorAll('[data-ctab]').forEach(function (b) {
                b.addEventListener('click', function () {
                    tabCampus = b.dataset.ctab;
                    cursoActivoId = null;
                    renderCampus();
                });
            });

            const body = document.getElementById('agroCampusBody');
            if (!body) return;

            if (tabCampus === 'cursos') {
                if (cursoActivoId) {
                    const c = cursosData.find(function (x) { return x.id === cursoActivoId; });
                    if (!c) { cursoActivoId = null; renderCampus(); return; }
                    const estado = prog[c.id] || {};
                    body.innerHTML =
                        '<div class="card agro-curso-detalle">' +
                            '<button type="button" id="btnVolverCursos" class="agro-btn-sec"><i class="bi bi-arrow-left"></i> Volver a todos los cursos</button>' +
                            '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-top:10px;">' +
                                '<span class="badge badge-success">' + esc(c.aliado) + '</span>' +
                                '<button type="button" id="btnAudioCurso" class="agro-icon-only-btn" title="Escuchar resumen"><i class="bi bi-volume-up-fill"></i></button>' +
                            '</div>' +
                            '<h3 style="margin:8px 0 4px;">' + esc(c.titulo) + '</h3>' +
                            '<p class="text-muted">' + esc(c.desc) + '</p>' +
                            '<div class="agro-lecciones-box">' +
                                '<strong>Lecciones del m\u00F3dulo:</strong>' +
                                c.lecciones.map(function (l) { return '<div class="agro-leccion-item"><i class="bi bi-check-circle-fill"></i> ' + esc(l) + '</div>'; }).join('') +
                            '</div>' +
                            '<form id="formQuizCurso" class="agro-quiz-box">' +
                                '<strong><i class="bi bi-patch-question-fill"></i> Quiz de Certificaci\u00F3n</strong>' +
                                c.quiz.map(function (q, qi) {
                                    return '<div class="agro-quiz-q"><p>' + (qi + 1) + '. ' + esc(q.q) + '</p>' +
                                        q.opts.map(function (op, oi) {
                                            return '<label class="agro-quiz-opt"><input type="radio" name="q_' + qi + '" value="' + oi + '" required> ' + esc(op) + '</label>';
                                        }).join('') +
                                    '</div>';
                                }).join('') +
                                '<button type="submit" class="agro-btn-prim">Enviar respuestas y evaluar</button>' +
                            '</form>' +
                            '<div id="quizResultadoBox" class="agro-quiz-result" style="display:' + (estado.aprobado ? 'block' : 'none') + ';">' +
                                (estado.aprobado ? '\u2705 \u00A1Curso aprobado con ' + estado.nota + '%! Ya puedes descargar o imprimir tu certificado.' : '') +
                            '</div>' +
                            (estado.aprobado ? '<button type="button" id="btnVerCert" class="agro-btn-prim" style="margin-top:10px;"><i class="bi bi-award-fill"></i> Ver Certificado de Participaci\u00F3n</button>' : '') +
                        '</div>';

                    document.getElementById('btnVolverCursos')?.addEventListener('click', function () { cursoActivoId = null; renderCampus(); });
                    document.getElementById('btnAudioCurso')?.addEventListener('click', function () { hablarTextoSeguro(c.titulo + '. ' + c.lecciones.join(' ')); });

                    document.getElementById('formQuizCurso')?.addEventListener('submit', function (e) {
                        e.preventDefault();
                        let okCount = 0;
                        c.quiz.forEach(function (q, qi) {
                            const sel = document.querySelector('input[name="q_' + qi + '"]:checked');
                            if (sel && Number(sel.value) === q.ok) okCount++;
                        });
                        const nota = Math.round((okCount / c.quiz.length) * 100);
                        const aprobado = nota >= 70;
                        const nuevo = leerProg();
                        nuevo[c.id] = { nota: nota, aprobado: aprobado, fecha: new Date().toLocaleDateString('es-CO') };
                        guardarProg(nuevo);
                        if (aprobado) {
                            renderCampus();
                        } else {
                            const rb = document.getElementById('quizResultadoBox');
                            if (rb) {
                                rb.style.display = 'block';
                                rb.style.background = '#FEF2F2';
                                rb.style.color = '#B91C1C';
                                rb.textContent = 'Obtuviste ' + nota + '%. Repasa las lecciones arriba e int\u00E9ntalo de nuevo (necesitas 70%).';
                            }
                        }
                    });

                    document.getElementById('btnVerCert')?.addEventListener('click', function () {
                        const est = leerProg()[c.id] || {};
                        const w = window.open('', '_blank', 'width=860,height=620');
                        if (!w) return;
                        w.document.write(
                            '<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>Certificado AgroXpress</title>' +
                            '<style>body{font-family:Inter,Arial,sans-serif;padding:40px;background:#F4F7F5;color:#124734;text-align:center;}' +
                            '.cert{background:#fff;border:6px double #124734;border-radius:16px;padding:44px;max-width:720px;margin:0 auto;}' +
                            '.tag{color:#8BC34A;background:#124734;display:inline-block;padding:6px 16px;border-radius:99px;font-weight:700;font-size:13px;}' +
                            'h1{font-size:30px;margin:18px 0 6px;}h2{font-size:24px;color:#1E293B;margin:14px 0;}' +
                            '.btn{margin-top:24px;padding:10px 20px;background:#124734;color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:700;}@media print{.btn{display:none;}}</style></head>' +
                            '<body><div class="cert"><span class="tag">CERTIFICADO AGROXPRESS</span><h1>Certificado de Aprobaci\u00F3n</h1>' +
                            '<p>Se otorga el presente reconocimiento a:</p><h2>' + esc(user.nombre || 'Estudiante AgroXpress') + '</h2>' +
                            '<p>Por aprobar satisfactoriamente el curso:</p><h3>' + esc(c.titulo) + '</h3>' +
                            '<p>Calificaci\u00F3n: <b>' + (est.nota || 100) + '%</b> &bull; Ruta: <b>' + esc(c.aliado) + '</b> &bull; Fecha: <b>' + esc(est.fecha || '') + '</b></p>' +
                            '<button class="btn" onclick="window.print()">Imprimir o Guardar en PDF</button></div></body></html>'
                        );
                        w.document.close();
                    });
                    return;
                }

                body.innerHTML = '<div class="agro-cursos-grid">' + cursosData.map(function (c) {
                    const est = prog[c.id] || {};
                    const pct = est.aprobado ? 100 : (est.nota ? 50 : 0);
                    return '<article class="card agro-curso-card">' +
                        '<div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">' +
                            '<span class="badge badge-success">' + esc(c.cat) + '</span>' +
                            '<span style="font-size:0.78rem; color:var(--text-muted);">' + esc(c.duracion) + '</span>' +
                        '</div>' +
                        '<h3>' + esc(c.titulo) + '</h3>' +
                        '<p style="font-size:0.88rem; color:var(--text-muted); margin:0;">' + esc(c.desc) + '</p>' +
                        '<div class="agro-prog-track"><div class="agro-prog-fill" style="width:' + pct + '%;"></div></div>' +
                        '<div style="display:flex; justify-content:space-between; align-items:center; font-size:0.82rem;">' +
                            '<span>' + esc(c.aliado) + '</span>' +
                            '<strong>' + (est.aprobado ? '\u2705 Certificado' : pct + '% completado') + '</strong>' +
                        '</div>' +
                        '<button type="button" class="agro-btn-prim" data-abrir-curso="' + c.id + '">' + (est.aprobado ? 'Repasar o ver certificado' : 'Iniciar curso y quiz') + '</button>' +
                    '</article>';
                }).join('') + '</div>';

                body.querySelectorAll('[data-abrir-curso]').forEach(function (b) {
                    b.addEventListener('click', function () {
                        cursoActivoId = b.dataset.abrirCurso;
                        renderCampus();
                    });
                });
            } else if (tabCampus === 'reels') {
                body.innerHTML = '<div class="agro-reels-grid">' + reelsData.map(function (r) {
                    return '<article class="agro-reel-card">' +
                        '<div class="agro-reel-top"><span class="agro-reel-badge">' + esc(r.tag) + '</span>' +
                        '<button type="button" class="agro-reel-audio" data-reel-txt="' + esc(r.titulo + '. ' + r.tip) + '" title="Escuchar reel"><i class="bi bi-volume-up-fill"></i></button></div>' +
                        '<div class="agro-reel-icon"><i class="bi bi-play-circle-fill"></i></div>' +
                        '<h4>' + esc(r.titulo) + '</h4>' +
                        '<p>' + esc(r.tip) + '</p>' +
                    '</article>';
                }).join('') + '</div>';
                body.querySelectorAll('[data-reel-txt]').forEach(function (b) {
                    b.addEventListener('click', function () { hablarTextoSeguro(b.dataset.reelTxt); });
                });
            } else if (tabCampus === 'juego') {
                let selConcepto = null;
                let resueltos = [];
                function pintarJuego() {
                    body.innerHTML =
                        '<div class="card">' +
                            '<h3><i class="bi bi-controller"></i> Reto r\u00E1pido: Empareja cada concepto</h3>' +
                            '<p class="text-muted">Toca un concepto a la izquierda y su significado correcto a la derecha (' + resueltos.length + ' / ' + paresJuego.length + ').</p>' +
                            '<div class="agro-match-grid">' +
                                '<div class="agro-match-col">' + paresJuego.map(function (p, i) {
                                    const ok = resueltos.includes(i);
                                    const act = selConcepto === i ? 'selected' : '';
                                    return '<button type="button" class="agro-match-btn ' + (ok ? 'done' : act) + '" data-mleft="' + i + '" ' + (ok ? 'disabled' : '') + '>' + esc(p.concepto) + '</button>';
                                }).join('') + '</div>' +
                                '<div class="agro-match-col">' + [2, 0, 3, 1].map(function (idx) {
                                    const ok = resueltos.includes(idx);
                                    return '<button type="button" class="agro-match-btn ' + (ok ? 'done' : '') + '" data-mright="' + idx + '" ' + (ok ? 'disabled' : '') + '>' + esc(paresJuego[idx].pareja) + '</button>';
                                }).join('') + '</div>' +
                            '</div>' +
                            '<div id="matchMsg" style="margin-top:12px; font-weight:700; color:#124734;">' + (resueltos.length === paresJuego.length ? '\uD83C\uDF89 \u00A1Excelente! Completaste todos los conceptos.' : '') + '</div>' +
                        '</div>';

                    body.querySelectorAll('[data-mleft]').forEach(function (b) {
                        b.addEventListener('click', function () {
                            selConcepto = Number(b.dataset.mleft);
                            pintarJuego();
                        });
                    });
                    body.querySelectorAll('[data-mright]').forEach(function (b) {
                        b.addEventListener('click', function () {
                            const rIdx = Number(b.dataset.mright);
                            if (selConcepto === null) return;
                            if (selConcepto === rIdx) {
                                resueltos.push(rIdx);
                                selConcepto = null;
                                pintarJuego();
                            } else {
                                const msg = document.getElementById('matchMsg');
                                if (msg) { msg.style.color = '#DC2626'; msg.textContent = 'Casi... intenta asociar ese concepto con su definici\u00F3n correcta.'; }
                            }
                        });
                    });
                }
                pintarJuego();
            } else {
                body.innerHTML =
                    '<div class="agro-cursos-grid">' +
                        '<div class="card"><h3><i class="bi bi-building-check"></i> Convenios SENA y Formaci\u00F3n T\u00E9cnica</h3><p class="text-muted">Rutas complementarias alineadas con programas agropecuarios, software y gesti\u00F3n empresarial.</p><a href="https://oferta.senasofiaplus.edu.co/sofia-oferta/" target="_blank" rel="noopener" class="agro-btn-prim" style="text-align:center; text-decoration:none;">Explorar SENA Sof\u00EDa Plus</a></div>' +
                        '<div class="card"><h3><i class="bi bi-briefcase-fill"></i> Habilidades para Estudio y Trabajo</h3><p class="text-muted">Prepara tu perfil con certificaciones digitales, comercio electr\u00F3nico rural y finanzas b\u00E1sicas.</p><a href="comunidad.html" class="agro-btn-prim" style="text-align:center; text-decoration:none;">Conectar en Comunidad</a></div>' +
                    '</div>';
            }
        }

        renderCampus();
    }

    function ejecutarAdaptacionRoles() {
        prefillRegistroEmail();
        adaptarSidebarPorRol();
        setTimeout(adaptarTipsYDashboardPorRol, 130);
        setTimeout(adaptarMenuDerechoPorRol, 260);
        setTimeout(activarCampusEstudianteEnCursos, 120);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', ejecutarAdaptacionRoles);
    } else {
        ejecutarAdaptacionRoles();
    }
})();
/* === AGRO_ROLES_EXPERIENCIA_END === */
