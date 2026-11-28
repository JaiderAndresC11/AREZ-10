function escapeHTML(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, caracter => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[caracter]);
}

// ---------- Línea indicadora del menú (sigue la sección visible mientras haces scroll) ----------
function configurarIndicadorNav() {
  const lista = document.querySelector('.nav__links');
  const indicador = document.getElementById('navIndicador');
  if (!lista || !indicador) return;

  // Solo enlaces que apuntan a una sección de esta misma página (#id)
  const enlaces = Array.from(lista.querySelectorAll('a[href^="#"]'));
  if (!enlaces.length) return;

  let enlaceActivo = enlaces[0];

  function moverIndicadorA(enlace) {
    if (!enlace) { indicador.classList.remove('visible'); return; }
    indicador.style.left = enlace.offsetLeft + 'px';
    indicador.style.width = enlace.offsetWidth + 'px';
    indicador.classList.add('visible');
  }

  function marcarActivo(enlace) {
    enlaces.forEach(a => a.classList.remove('activo'));
    if (enlace) enlace.classList.add('activo');
    enlaceActivo = enlace;
  }

  // Posición inicial bajo la primera opción (sin animación de entrada)
  indicador.style.transition = 'none';
  marcarActivo(enlaceActivo);
  moverIndicadorA(enlaceActivo);
  requestAnimationFrame(() => { indicador.style.transition = ''; });

  // Al pasar el mouse por cada botón, la línea se desliza hacia él
  enlaces.forEach(enlace => {
    enlace.addEventListener('mouseenter', () => moverIndicadorA(enlace));
  });

  // Al salir del menú, la línea vuelve a la sección que está en pantalla
  lista.addEventListener('mouseleave', () => moverIndicadorA(enlaceActivo));
  window.addEventListener('resize', () => moverIndicadorA(enlaceActivo));

  // Scrollspy: al bajar por la página, el indicador va cambiando de sección sola
  const secciones = enlaces
    .map(enlace => document.querySelector(enlace.getAttribute('href')))
    .filter(Boolean);

  if (secciones.length && 'IntersectionObserver' in window) {
    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach(entrada => {
        if (entrada.isIntersecting) {
          const enlaceCorrespondiente = enlaces.find(a => a.getAttribute('href') === '#' + entrada.target.id);
          if (enlaceCorrespondiente) {
            marcarActivo(enlaceCorrespondiente);
            moverIndicadorA(enlaceCorrespondiente);
          }
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    secciones.forEach(seccion => observador.observe(seccion));
  }
}

// ---------- Animación: las secciones aparecen al bajar por la página ----------
function configurarRevelado() {
  const elementos = document.querySelectorAll('.reveal');
  if (!elementos.length || !('IntersectionObserver' in window)) {
    elementos.forEach(el => el.classList.add('visible'));
    return;
  }

  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach(entrada => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add('visible');
        observador.unobserve(entrada.target);
      }
    });
  }, { threshold: 0.12 });

  elementos.forEach(el => observador.observe(el));
}

function configurarCarruselesMarcas() {
  const secciones = [
    {
      contenedor: document.getElementById('marcasAliados'),
      logos: [
        { nombre: 'BioCírculo', imagen: 'CBiocirculo.jpg' },
        { nombre: 'Empacor', imagen: 'Empacor.webp' },
        { nombre: 'Recicladores Bogotá', imagen: 'RBogotá.jpg' },
        { nombre: 'ANDI', imagen: 'Andi.png' },
        { nombre: 'Recipuntos', imagen: 'Recipuntos.png' }
      ]
    },
    {
      contenedor: document.getElementById('marcasReguladoras'),
      logos: [
        { nombre: 'Alcaldía de Bogotá', imagen: 'Bogotá.png' },
        { nombre: 'Comisión de Regulación de Agua Potable y Saneamiento Básico', imagen: 'Cra.png' },
        { nombre: 'DIAN', imagen: 'Dian.png' },
        { nombre: 'Superintendencia de Servicios Públicos Domiciliarios', imagen: 'Superservicios.png' },
        { nombre: 'UAESP', imagen: 'Uaesp.png' },
        { nombre: 'Gobierno Digital', imagen: 'Gobierno digital.webp' }
      ]
    }
  ];

  secciones.forEach(({ contenedor, logos }) => {
    if (!contenedor) return;

    const pista = document.createElement('div');
    pista.className = 'marcas-carrusel__pista';

    [false, true].forEach(duplicado => {
      const grupo = document.createElement('div');
      grupo.className = 'marcas-carrusel__grupo';
      if (duplicado) grupo.setAttribute('aria-hidden', 'true');

      logos.forEach(({ nombre, imagen }) => {
        const tarjeta = document.createElement('div');
        tarjeta.className = 'marca-logo';

        const imagenLogo = document.createElement('img');
        imagenLogo.src = `img/${imagen}`;
        imagenLogo.alt = duplicado ? '' : nombre;
        imagenLogo.loading = 'lazy';

        const etiqueta = document.createElement('span');
        etiqueta.textContent = nombre;

        tarjeta.append(imagenLogo, etiqueta);
        grupo.append(tarjeta);
      });

      pista.append(grupo);
    });

    contenedor.append(pista);
  });
}

// ---------- Botón flotante de WhatsApp (todas las páginas) ----------
async function configurarWhatsapp() {
  const enlace = document.getElementById('enlaceWA');
  if (!enlace) return;
  enlace.removeAttribute('href');
  enlace.setAttribute('aria-disabled', 'true');

  try {
    const respuesta = await fetch('/api/whatsapp-config');
    if (!respuesta.ok) {
      throw new Error(`El servidor respondió ${respuesta.status}`);
    }

    const { numero, mensaje } = await respuesta.json();
    if (!numero) {
      throw new Error('No hay un número de WhatsApp configurado');
    }

    enlace.href = `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
    enlace.removeAttribute('aria-disabled');
  } catch (error) {
    console.error('Error cargando configuración de WhatsApp:', error);
    enlace.textContent = 'WhatsApp no está disponible por ahora';
    enlace.classList.add('wa-panel__enlace--inactivo');
  }
}

function configurarBotonFlotante() {
  const boton = document.getElementById('botonWA');
  const panel = document.getElementById('panelWA');
  if (!boton || !panel) return;

  boton.addEventListener('click', () => {
    const abierto = panel.classList.toggle('abierto');
    boton.setAttribute('aria-expanded', abierto ? 'true' : 'false');
  });

  document.addEventListener('click', (evento) => {
    if (!evento.target.closest('.wa-flotante')) {
      panel.classList.remove('abierto');
      boton.setAttribute('aria-expanded', 'false');
    }
  });
}

// ---------- Home ----------
async function cargarHome() {
  const foto = document.getElementById('fotoHero');
  const titulo = document.getElementById('heroTitulo');
  if (!foto || !titulo) return;

  const datos = await (await fetch('/api/contenido')).json();
  foto.src = datos.fotoPrincipal;
  titulo.textContent = datos.heroTitulo;
  document.getElementById('heroTexto').textContent = datos.heroTexto;
}

// ---------- Quiénes somos (misión / visión / principios / ficha) ----------
async function cargarNosotros() {
  const grid = document.getElementById('mvGrid');
  if (!grid) return;

  const datos = await (await fetch('/api/contenido')).json();

  document.getElementById('textoQuienesSomos').textContent = datos.quienesSomos;
  document.getElementById('razonSocial').textContent = datos.razonSocial;
  document.getElementById('nit').textContent = datos.nit;
  document.getElementById('sedeFicha').textContent = datos.sede;

  grid.innerHTML = `
    <article class="mv-tarjeta bloque-ancla" id="mision">
      <img src="${datos.fotoMision}" alt="Misión de Zona 10">
      <div class="mv-tarjeta__contenido">
        <h3>Misión</h3>
        <p>${escapeHTML(datos.mision)}</p>
      </div>
    </article>
    <article class="mv-tarjeta bloque-ancla" id="vision">
      <img src="${datos.fotoVision}" alt="Visión de Zona 10">
      <div class="mv-tarjeta__contenido">
        <h3>Visión</h3>
        <p>${escapeHTML(datos.vision)}</p>
      </div>
    </article>
  `;

  const listaPrincipios = document.getElementById('listaPrincipios');
  listaPrincipios.innerHTML = datos.principios.map(p => `
    <li>
      <div>
        <h4>${escapeHTML(p.nombre)}</h4>
        <p>${escapeHTML(p.descripcion)}</p>
      </div>
    </li>
  `).join('');
}

// ---------- Qué hacemos (públicos + servicios) ----------
async function cargarQueHacemos() {
  const grid = document.getElementById('servicios');
  if (!grid) return;

  try {
    const respuesta = await fetch('/api/servicios');
    if (!respuesta.ok) {
      throw new Error(`El servidor respondió ${respuesta.status}`);
    }

    const datos = await respuesta.json();
    if (!Array.isArray(datos.servicios)) {
      throw new Error('La información de servicios no tiene el formato esperado');
    }

    grid.classList.add('servicios-proceso');
    grid.innerHTML = datos.servicios.map(servicio => `
      <article class="servicio-proceso">
        <img class="servicio-proceso__foto" src="${escapeHTML(servicio.foto)}" alt="${escapeHTML(servicio.titulo)}" loading="lazy">
        <div class="servicio-proceso__contenido">
          <h3>${escapeHTML(servicio.titulo)}</h3>
          <p>${escapeHTML(servicio.descripcion)}</p>
        </div>
      </article>
    `).join('');
  } catch (error) {
    console.error('Error cargando los servicios:', error);
    grid.innerHTML = '<p class="carga-error">Aún no hay información de servicios disponible.</p>';
  }
}

// ---------- Actividades + impacto ----------
async function cargarActividades() {
  const contenedor = document.getElementById('listaActividades');
  if (!contenedor) return;

  const { actividades } = await (await fetch('/api/actividades')).json();

  contenedor.innerHTML = actividades.map(a => `
    <article class="hito">
      <div class="hito__foto${a.encuadre === 'ampliado' ? ' hito__foto--ampliado' : ''}"><img src="${escapeHTML(a.foto)}" alt="${escapeHTML(a.titulo)}"></div>
      <div class="hito__contenido">
        <h3>${escapeHTML(a.titulo)}</h3>
        <p>${escapeHTML(a.descripcion)}</p>
      </div>
    </article>
  `).join('');

  const gridImpacto = document.getElementById('impactoGrid');
  if (gridImpacto) {
    const datos = await (await fetch('/api/contenido')).json();
    gridImpacto.innerHTML = datos.impacto.map(i => `
      <div class="impacto-tarjeta">
        <h3>${escapeHTML(i.titulo)}</h3>
        <p>${escapeHTML(i.descripcion)}</p>
      </div>
    `).join('');
  }
}

// ---------- Rutas de recolección ----------
async function cargarRutas() {
  const cuerpo = document.getElementById('cuerpoTablaRutas');
  if (!cuerpo) return;

  try {
    const respuesta = await fetch('/api/rutas');
    if (!respuesta.ok) {
      throw new Error(`El servidor respondió ${respuesta.status}`);
    }

    const datos = await respuesta.json();
    if (!Array.isArray(datos.rutas)) {
      throw new Error('La información de rutas tiene un formato inesperado');
    }

    cuerpo.innerHTML = datos.rutas.length
      ? datos.rutas.map(ruta => `
        <tr>
          <td>${escapeHTML(ruta.barrio)}</td>
          <td>${escapeHTML(ruta.frecuencia)}</td>
          <td>${escapeHTML(ruta.horario)}</td>
        </tr>
      `).join('')
      : '<tr><td colspan="3">Todavía no hay rutas publicadas.</td></tr>';
  } catch (error) {
    console.error('Error cargando las rutas de recolección:', error);
  }
}

// ---------- Aliados ----------
async function cargarAliados() {
  const grid = document.getElementById('aliadosGrid');
  if (!grid) return;

  const datos = await (await fetch('/api/aliados')).json();

  grid.innerHTML = datos.tipos.map(a => `
    <div class="aliado">
      <img src="${escapeHTML(a.logo)}" alt="${escapeHTML(a.nombre)}">
      <h3>${escapeHTML(a.nombre)}</h3>
      <p>${escapeHTML(a.descripcion)}</p>
    </div>
  `).join('');

  document.getElementById('notaAliados').textContent = datos.nota;

  const listaEntidades = document.getElementById('listaEntidades');
  if (listaEntidades) {
    listaEntidades.innerHTML = datos.entidadesQueRegulan.map(e => `
      <div class="entidad">
        <h3>${escapeHTML(e.nombre)}</h3>
        <p>${escapeHTML(e.descripcion)}</p>
      </div>
    `).join('');
  }
}

// ---------- Contacto ----------
async function cargarContacto() {
  const sede = document.getElementById('sedeContacto');
  if (!sede) return;

  const respuesta = await fetch('/api/contenido');
  if (!respuesta.ok) {
    throw new Error(`El servidor respondió ${respuesta.status}`);
  }

  const datos = await respuesta.json();
  sede.textContent = datos.sede;
  document.getElementById('telefonoContacto').textContent = datos.telefono;
  document.getElementById('correoContacto').textContent = datos.correo;

  const telefonoEnlace = document.getElementById('telefonoContactoEnlace');
  if (telefonoEnlace) {
    telefonoEnlace.href = `tel:${datos.telefono.replace(/[^\d+]/g, '')}`;
  }

  const correoEnlace = document.getElementById('correoContactoEnlace');
  if (correoEnlace) {
    correoEnlace.href = `mailto:${datos.correo}`;
  }
}

// ---------- Formulario de contacto ----------
function configurarFormularios() {
  const formContacto = document.getElementById('formularioContacto');
  if (formContacto) {
    const estado = document.getElementById('estadoContacto');

    formContacto.addEventListener('submit', async evento => {
      evento.preventDefault();

      if (!formContacto.reportValidity()) return;

      const boton = formContacto.querySelector('[type="submit"]');
      boton.disabled = true;
      estado.textContent = 'Enviando información...';

      try {
        const respuesta = await fetch('/api/contacto', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(Object.fromEntries(new FormData(formContacto)))
        });
        const tipoContenido = respuesta.headers.get('content-type') || '';
        if (!tipoContenido.includes('application/json')) {
          throw new Error('El servidor no reconoce el envío directo todavía. Reinícialo e inténtalo de nuevo.');
        }

        const resultado = await respuesta.json();
        if (!respuesta.ok) {
          throw new Error(resultado.error || 'No se pudo enviar el mensaje.');
        }

        estado.textContent = resultado.mensaje;
        formContacto.reset();
      } catch (error) {
        console.error('Error enviando el mensaje de contacto:', error);
        estado.textContent = error.message || 'No se pudo enviar el mensaje. Inténtalo de nuevo más tarde.';
      } finally {
        boton.disabled = false;
      }
    });
  }
}

function configurarFormularioPQR() {
  const formulario = document.getElementById('formularioPQR');
  if (!formulario) return;

  const tarjetas = Array.from(document.querySelectorAll('.pqr-tarjeta[data-tipo-pqr]'));
  const tipoPQR = document.getElementById('tipoPQR');
  const titulo = document.getElementById('tituloFormularioPQR');
  const estado = document.getElementById('estadoFormularioPQR');

  tarjetas.forEach(tarjeta => {
    const boton = tarjeta.querySelector('.pqr-seleccionar');
    if (!boton) return;

    boton.addEventListener('click', () => {
      const tipo = tarjeta.dataset.tipoPqr;
      if (!tipo) return;

      tipoPQR.value = tipo;
      titulo.textContent = `Presentar ${tipo}`;
      estado.textContent = '';
      formulario.hidden = false;
      tarjetas.forEach(elemento => {
        const seleccionado = elemento === tarjeta;
        elemento.classList.toggle('seleccionada', seleccionado);
        elemento.querySelector('.pqr-seleccionar')?.setAttribute('aria-pressed', String(seleccionado));
      });
      formulario.scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.getElementById('nombrePQR').focus({ preventScroll: true });
    });
  });

  formulario.addEventListener('submit', async evento => {
    evento.preventDefault();
    if (!formulario.reportValidity()) return;

    try {
      const respuesta = await fetch('/api/contenido');
      if (!respuesta.ok) {
        throw new Error(`El servidor respondió ${respuesta.status}`);
      }

      const contenido = await respuesta.json();
      if (!contenido.correo) {
        throw new Error('No hay un correo de contacto configurado');
      }

      const datos = new FormData(formulario);
      const telefono = datos.get('telefono') || 'No indicado';
      const asunto = `${datos.get('tipoPQR')} - ${datos.get('asunto')}`;
      const cuerpo = [
        `Tipo de solicitud: ${datos.get('tipoPQR')}`,
        `Nombre: ${datos.get('nombre')}`,
        `Correo: ${datos.get('correo')}`,
        `Teléfono: ${telefono}`,
        '',
        'Descripción:',
        datos.get('detalle')
      ].join('\n');
      const enlaceCorreo = `mailto:${contenido.correo}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;

      estado.textContent = `Se abrirá tu aplicación de correo con la solicitud dirigida a ${contenido.correo}. Revisa los datos y envía el mensaje desde allí.`;
      window.location.href = enlaceCorreo;
    } catch (error) {
      console.error('Error preparando la solicitud PQR:', error);
      estado.textContent = 'No se pudo preparar el correo. Inténtalo de nuevo más tarde o contáctanos por otro medio.';
    }
  });
}

configurarIndicadorNav();
configurarRevelado();
configurarCarruselesMarcas();
configurarWhatsapp();
configurarBotonFlotante();
cargarHome();
cargarNosotros();
cargarQueHacemos();
cargarActividades();
cargarRutas();
cargarAliados();
cargarContacto();
configurarFormularios();
configurarFormularioPQR();