/* ArquiTechB2B · Sitio oficial — estimador en pasos, CTA fijo por sección y campo «micelio en materia oscura».
   Sin dependencias. Los textos viven en index.html; aquí solo hay comportamiento y las cifras con su fuente. */
(function () {
  'use strict';

  var nf = null;
  try { nf = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 0 }); } catch (e) { nf = null; }
  var numero = function (n) { return nf ? nf.format(Math.round(n)) : String(Math.round(n)); };
  var formato = function (n) { return 'MXN ' + numero(n); };
  var porId = function (id) { return document.getElementById(id); };
  var cada = function (lista, fn) { Array.prototype.forEach.call(lista, fn); };

  /* ---------- Estimador en cuatro pasos: tipo, tamaño, tus números y resumen ----------
     Traducción a HTML, CSS y JS del «Multi-Step Setup Wizard» de olewandowski1 (21st.dev).
     Fuentes aprobadas el 23-nov-2026. Si cambia una cifra, cambia también la línea de fuentes en index.html.
     - Rangos de tamaño: INEGI, Censos Económicos 2024.
     - Gasto de referencia: mediana global de Zylo 2026, US$9,455 por persona al año,
       al tipo de cambio FIX de Banxico del 23-nov-2026 (19.1648 pesos por dólar).
     - Parte que no se usa: 36 % de licencias sin uso (Zylo 2026). */
  var ZYLO_USD_POR_PERSONA = 9455;
  var FIX_BANXICO = 19.1648;
  var OCIOSO_ZYLO = 36;
  var POR_PERSONA = ZYLO_USD_POR_PERSONA * FIX_BANXICO;
  var TOPE_GRANDE = 250000000; // tope de diseño del control para más de 250 personas; no es un dato
  var TAMANOS = {
    micro: { rango: 'Hasta 10', personas: 'hasta 10 personas', min: 1, max: 10 },
    pequena: { rango: '11 a 50', personas: '11 a 50 personas', min: 11, max: 50 },
    mediana: { rango: '51 a 250', personas: '51 a 250 personas', min: 51, max: 250 },
    grande: { rango: 'Más de 250', personas: 'más de 250 personas', min: 251, max: 0 }
  };

  var tarjeta = porId('calcula');
  var gasto = porId('gasto');
  var ocioso = porId('ocioso');
  if (tarjeta && gasto && ocioso && tarjeta.querySelector('.asistente-panel')) {
    var paneles = tarjeta.querySelectorAll('.asistente-panel');
    var saltos = tarjeta.querySelectorAll('[data-ir]');
    var atras = porId('asistente-atras');
    var siguiente = porId('asistente-siguiente');
    var cierre = porId('asistente-final');
    var anuncio = porId('estimador-anuncio');
    var TOTAL = 4;
    var paso = 1;
    var eleccion = { tipo: '', tamano: '' };

    var alcanzable = function (n) {
      if (n <= 1) return true;
      if (n === 2) return !!eleccion.tipo;
      return !!(eleccion.tipo && eleccion.tamano);
    };

    var calcular = function () {
      var g = Number(gasto.value);
      var o = Number(ocioso.value);
      var fuga = g * o / 100;
      porId('gasto-txt').textContent = formato(g);
      porId('ocioso-txt').textContent = o + ' %';
      gasto.setAttribute('aria-valuetext', formato(g));
      ocioso.setAttribute('aria-valuetext', o + '%');
      porId('fuga-txt').textContent = formato(fuga);
      porId('fuga-mes-txt').textContent = formato(fuga / 12);
      return fuga;
    };

    // Al soltar un control se anuncia el resultado una sola vez a los lectores de pantalla.
    var anunciar = function () {
      var fuga = calcular();
      if (anuncio) anuncio.textContent = 'Lo que se va al año: ' + formato(fuga) + '. ' + formato(fuga / 12) + ' al mes.';
    };

    // Al elegir tamaño: el gasto se mueve dentro del rango de referencia y arranca en su extremo bajo, para no inflar la cifra.
    var preparar = function () {
      var t = TAMANOS[eleccion.tamano];
      var gMin = Math.round(t.min * POR_PERSONA);
      var gMax = t.max ? Math.round(t.max * POR_PERSONA) : TOPE_GRANDE;
      var fMin = gMin * OCIOSO_ZYLO / 100;
      gasto.min = gMin;
      gasto.max = gMax;
      gasto.step = (gMax - gMin) / 100;
      gasto.value = gMin;
      ocioso.value = OCIOSO_ZYLO;
      porId('ref-tamano').textContent = t.personas;
      porId('ref-gasto').textContent = t.max ? formato(gMin) + ' a ' + numero(gMax) : 'desde ' + formato(gMin);
      porId('ref-fuga').textContent = t.max ? formato(fMin) + ' a ' + numero(gMax * OCIOSO_ZYLO / 100) : 'desde ' + formato(fMin);
      calcular();
    };

    var resumir = function () {
      var t = TAMANOS[eleccion.tamano];
      var fuga = calcular();
      porId('res-tipo').textContent = eleccion.tipo;
      porId('res-tamano').textContent = t.rango;
      porId('res-gasto').textContent = formato(Number(gasto.value));
      porId('res-ocioso').textContent = ocioso.value + ' %';
      porId('res-fuga').textContent = formato(fuga);
      porId('res-mes').textContent = formato(fuga / 12);
    };

    var ir = function (n, enfocar) {
      if (n < 1 || n > TOTAL || !alcanzable(n)) return;
      paso = n;
      if (n === TOTAL) resumir();
      cada(paneles, function (p) { p.classList.toggle('activo', Number(p.getAttribute('data-paso')) === n); });
      cada(saltos, function (b) {
        var k = Number(b.getAttribute('data-ir'));
        b.disabled = !alcanzable(k);
        b.classList.toggle('hecho', k < n);
        if (k === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      var texto = 'Paso ' + n + ' de ' + TOTAL;
      var progreso = porId('asistente-progreso');
      porId('asistente-insignia').textContent = texto;
      progreso.setAttribute('aria-valuenow', String(n));
      progreso.setAttribute('aria-valuetext', texto);
      porId('asistente-barra').style.width = (n / TOTAL * 100) + '%';
      atras.disabled = n === 1;
      siguiente.hidden = n === TOTAL;
      cierre.hidden = n !== TOTAL;
      siguiente.textContent = n === TOTAL - 1 ? 'Ver resumen' : 'Siguiente';
      siguiente.disabled = !alcanzable(n + 1);
      if (enfocar) {
        var titulo = tarjeta.querySelector('.asistente-panel.activo .asistente-titulo');
        if (titulo) titulo.focus({ preventScroll: true });
      }
    };

    var marcar = function (selector, elegido) {
      cada(tarjeta.querySelectorAll(selector), function (b) { b.setAttribute('aria-pressed', b === elegido ? 'true' : 'false'); });
    };

    cada(tarjeta.querySelectorAll('[data-tipo]'), function (b) {
      b.addEventListener('click', function () {
        eleccion.tipo = b.getAttribute('data-tipo');
        marcar('[data-tipo]', b);
        ir(paso, false);
      });
    });
    cada(tarjeta.querySelectorAll('[data-tamano]'), function (b) {
      b.addEventListener('click', function () {
        var nuevo = b.getAttribute('data-tamano');
        if (nuevo !== eleccion.tamano) { eleccion.tamano = nuevo; preparar(); }
        marcar('[data-tamano]', b);
        ir(paso, false);
      });
    });
    cada(saltos, function (b) {
      b.addEventListener('click', function () { ir(Number(b.getAttribute('data-ir')), true); });
    });
    atras.addEventListener('click', function () { ir(paso - 1, true); });
    siguiente.addEventListener('click', function () { ir(paso + 1, true); });
    gasto.addEventListener('input', calcular);
    ocioso.addEventListener('input', calcular);
    gasto.addEventListener('change', anunciar);
    ocioso.addEventListener('change', anunciar);
    window.addEventListener('pageshow', function () { if (eleccion.tamano) calcular(); });
    ir(1, false);
  }

  /* ---------- Radiografía: cada mini interfaz se arma una vez, cuando su tarjeta entra en pantalla ---------- */
  var tarjetasBento = document.querySelectorAll('.bento-tarjeta');
  if (tarjetasBento.length) {
    var sinMovimiento = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (sinMovimiento || !('IntersectionObserver' in window)) {
      cada(tarjetasBento, function (t) { t.classList.add('en-vista'); });
    } else {
      var vigia = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (en) {
          if (!en.isIntersecting) return;
          en.target.classList.add('en-vista');
          vigia.unobserve(en.target);
        });
      }, { threshold: 0.4 });
      cada(tarjetasBento, function (t) { vigia.observe(t); });
    }
  }

  /* ---------- Método: lista que se marca ----------
     Traducción a HTML, CSS y JS del código de «Task Steps» de ddoemonn (21st.dev). Cuando la lista entra en pantalla,
     los seis documentos pasan de pendiente a en curso y a hecho, uno cada 800 ms; el demo del original avanza cada
     1.5 s y se repite, aquí corre una sola vez. Las marcas son decorativas (aria-hidden): la lista se lee completa desde
     el principio. Con movimiento reducido, o sin IntersectionObserver, aparece ya marcada. */
  var listaPasos = porId('metodo-docs');
  if (listaPasos) {
    var pasos = listaPasos.querySelectorAll('.paso');
    var MARCA_PASO = '<span class="paso-punto"></span>' +
      '<svg class="paso-giro" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6" stroke="currentColor" stroke-opacity=".25" stroke-width="2"/><path d="M8 2a6 6 0 0 1 6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
      '<span class="paso-hecho"><svg class="paso-palomita" viewBox="0 0 256 256" fill="none"><polyline points="216 72 104 184 48 128" stroke="currentColor" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
    var marcarPasos = function (actual) {
      cada(pasos, function (p, i) {
        p.classList.toggle('hecho', i < actual);
        p.classList.toggle('activo', i === actual);
        p.classList.toggle('pendiente', i > actual);
      });
    };
    cada(pasos, function (p) {
      var marca = document.createElement('span');
      marca.className = 'paso-marca';
      marca.setAttribute('aria-hidden', 'true');
      marca.innerHTML = MARCA_PASO;
      p.insertBefore(marca, p.firstChild);
    });
    var pasosQuietos = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (pasosQuietos || !('IntersectionObserver' in window)) {
      marcarPasos(pasos.length);
    } else {
      marcarPasos(-1);
      var vigiaPasos = new IntersectionObserver(function (entradas) {
        if (!entradas.some(function (en) { return en.isIntersecting; })) return;
        vigiaPasos.disconnect();
        var actual = 0;
        marcarPasos(actual);
        var reloj = setInterval(function () {
          actual += 1;
          marcarPasos(actual);
          if (actual >= pasos.length) clearInterval(reloj);
        }, 800);
      }, { threshold: 0.4 });
      vigiaPasos.observe(listaPasos);
    }
  }

  /* ---------- Pruebas públicas: luz que recorre el borde ----------
     Traducción a HTML, CSS y JS del código de «Border Beam Panel» de rmahammad (21st.dev), que viene de Motiq
     (motiq.dev, licencia MIT). Como en el original, el ángulo (--haz) avanza a 42°/s; al pasar el puntero o enfocar la
     tarjeta, la velocidad sube a 240°/s con un resorte (rigidez 30, amortiguamiento 11), así que los cometas aceleran y
     frenan sin saltos. Cada tarjeta arranca en otro ángulo y su ciclo se detiene cuando sale de pantalla o la pestaña se
     oculta. Con movimiento reducido no corre: el haz queda quieto a 40°, como en el CSS. */
  var tarjetasPrueba = document.querySelectorAll('.tarjeta-prueba');
  var hazQuieto = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (tarjetasPrueba.length && !hazQuieto && window.requestAnimationFrame) {
    cada(tarjetasPrueba, function (t, i) {
      var angulo = ((i + 1) * 137.508) % 360;
      var vel = { x: 42, v: 0, meta: 42 };
      var enVista = true;
      var ciclo = 0;
      var previo = 0;
      var pintar = function () { t.style.setProperty('--haz', (((angulo % 360) + 360) % 360).toFixed(2) + 'deg'); };
      var cuadro = function (ahora) {
        if (!previo) previo = ahora;
        var dt = Math.min(Math.max((ahora - previo) / 1000, 0), 0.05);
        previo = ahora;
        vel.v += (30 * (vel.meta - vel.x) - 11 * vel.v) * dt;
        vel.x += vel.v * dt;
        angulo += vel.x * dt;
        pintar();
        ciclo = requestAnimationFrame(cuadro);
      };
      var arrancar = function () {
        if (ciclo || !enVista || document.visibilityState === 'hidden') return;
        previo = 0;
        ciclo = requestAnimationFrame(cuadro);
      };
      var parar = function () { if (ciclo) { cancelAnimationFrame(ciclo); ciclo = 0; } };
      var acelerar = function () { vel.meta = 240; };
      var frenar = function () { vel.meta = 42; };
      t.addEventListener('pointerenter', acelerar);
      t.addEventListener('pointerleave', frenar);
      t.addEventListener('focus', acelerar);
      t.addEventListener('blur', frenar);
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'hidden') parar(); else arrancar();
      });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entradas) {
          enVista = entradas.some(function (en) { return en.isIntersecting; });
          if (enVista) arrancar(); else parar();
        }, { threshold: 0.05 }).observe(t);
      }
      pintar();
      arrancar();
    });
  }

  /* ---------- Confianza: frases resaltadas ----------
     Traducción a HTML, CSS y JS del código de «Text Highlighter» de danielpetho (21st.dev). Como en el original (se
     dispara al entrar en pantalla, una sola vez, con el 10 % de la frase visible), cada frase recibe la clase «puesto»
     y el CSS anima su resaltado. Con movimiento reducido, o sin IntersectionObserver, el resaltado aparece puesto. */
  var resaltados = document.querySelectorAll('.resalta');
  if (resaltados.length) {
    var resaltaQuieto = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (resaltaQuieto || !('IntersectionObserver' in window)) {
      cada(resaltados, function (r) { r.classList.add('puesto'); });
    } else {
      var vigiaResalta = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (en) {
          if (!en.isIntersecting) return;
          en.target.classList.add('puesto');
          vigiaResalta.unobserve(en.target);
        });
      }, { threshold: 0.1 });
      cada(resaltados, function (r) { vigiaResalta.observe(r); });
    }
  }

  /* ---------- Servicios: paneles ----------
     Siempre hay un panel abierto: el puntero (pointerenter), el toque o el clic (click) y el foco (focusin) abren el
     suyo y cierran los demás; nada cierra un panel sin abrir otro. El botón de cada panel lleva aria-expanded. Sin JS,
     el marcado deja los cinco abiertos y la lista se lee completa. */
  var listaServicios = porId('servicios-lista');
  if (listaServicios) {
    var servicios = listaServicios.querySelectorAll('.servicio');
    var abrirServicio = function (elegido) {
      cada(servicios, function (s) {
        var abierto = s === elegido;
        s.classList.toggle('abierto', abierto);
        var b = s.querySelector('.servicio-boton');
        if (b) b.setAttribute('aria-expanded', abierto ? 'true' : 'false');
      });
    };
    cada(servicios, function (s) {
      s.addEventListener('pointerenter', function () { abrirServicio(s); });
      s.addEventListener('focusin', function () { abrirServicio(s); });
      var b = s.querySelector('.servicio-boton');
      if (b) b.addEventListener('click', function () { abrirServicio(s); });
    });
    if (servicios.length) abrirServicio(listaServicios.querySelector('.servicio.abierto') || servicios[0]);
  }

  /* ---------- CTA fijo: toma texto y destino de la sección que cruza el centro de la pantalla ---------- */
  var cta = porId('cta-fijo');
  var secciones = document.querySelectorAll('[data-sec]');
  if (cta && secciones.length && 'IntersectionObserver' in window) {
    var actual = '';
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (!en.isIntersecting) return;
        var s = en.target;
        var id = s.getAttribute('data-sec');
        var texto = s.getAttribute('data-cta');
        var destino = s.getAttribute('data-cta-href');
        if (id === actual || !texto || !destino) return;
        actual = id;
        cta.textContent = texto;
        cta.setAttribute('href', destino);
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    cada(secciones, function (n) { observador.observe(n); });
  }

  /* ---------- Campo «micelio en materia oscura» ----------
     Partículas con profundidad; un atractor sigue al puntero con retraso y une a las cercanas con filamentos cian.
     Máximo 150 partículas y DPR 2. Con prefers-reduced-motion: un solo cuadro estático.
     Se detiene con la pestaña oculta o con el héroe fuera de pantalla. */
  var heroe = porId('inicio');
  var lienzo = porId('micelio');
  if (heroe && lienzo && lienzo.getContext) {
    var ctx = null, w = 0, h = 0, ps = [];
    var att = { x: 0, y: 0 };
    var ptr = { x: 0, y: 0, on: false };
    var raf = 0, soltarReloj = 0, enPantalla = true;
    var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var quieto = !!(mq && mq.matches);

    var nueva = function () {
      return { x: Math.random() * w, y: Math.random() * h, z: 0.2 + Math.random() * 0.8, vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25 };
    };

    var cuadro = function (still) {
      if (!ctx) return;
      var tx = ptr.on ? ptr.x : w * 0.62 + Math.cos(Date.now() / 5200) * w * 0.08;
      var ty = ptr.on ? ptr.y : h * 0.5 + Math.sin(Date.now() / 6100) * h * 0.08;
      var k = still ? 1 : 0.035;
      att.x += (tx - att.x) * k;
      att.y += (ty - att.y) * k;
      ctx.clearRect(0, 0, w, h);
      var cerca = [];
      for (var i = 0; i < ps.length; i++) {
        var q = ps[i];
        if (!still) {
          var dx = att.x - q.x, dy = att.y - q.y, d = Math.hypot(dx, dy);
          if (d < 260) { q.vx += dx * 0.00004 * q.z; q.vy += dy * 0.00004 * q.z; }
          q.vx *= 0.995; q.vy *= 0.995;
          q.x += q.vx * q.z; q.y += q.vy * q.z;
          if (q.x < -20) q.x = w + 20;
          if (q.x > w + 20) q.x = -20;
          if (q.y < -20) q.y = h + 20;
          if (q.y > h + 20) q.y = -20;
        }
        var d2 = Math.hypot(att.x - q.x, att.y - q.y);
        if (d2 < 240) cerca.push([q, d2]);
        ctx.fillStyle = 'rgba(226,232,240,' + (0.12 + q.z * 0.5) + ')';
        ctx.beginPath(); ctx.arc(q.x, q.y, 0.6 + q.z * 1.6, 0, 6.2832); ctx.fill();
      }
      cerca.sort(function (m, n) { return m[1] - n[1]; });
      for (var a = 0; a < cerca.length; a++) {
        var p = cerca[a][0];
        for (var b = a + 1; b < cerca.length; b++) {
          var r = cerca[b][0], dd = Math.hypot(p.x - r.x, p.y - r.y);
          if (dd < 120) {
            ctx.strokeStyle = 'rgba(0,224,255,' + (0.5 * (1 - dd / 120) * Math.min(p.z, r.z)) + ')';
            ctx.lineWidth = 0.6;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(r.x, r.y); ctx.stroke();
          }
        }
        if (a < 7) {
          ctx.strokeStyle = 'rgba(0,224,255,' + (0.35 * (1 - cerca[a][1] / 240)) + ')';
          ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.moveTo(att.x, att.y);
          ctx.quadraticCurveTo((att.x + p.x) / 2 + 18, (att.y + p.y) / 2 - 18, p.x, p.y);
          ctx.stroke();
        }
      }
      var g = ctx.createRadialGradient(att.x, att.y, 0, att.x, att.y, 90);
      g.addColorStop(0, 'rgba(0,224,255,0.16)');
      g.addColorStop(1, 'rgba(0,224,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(att.x, att.y, 90, 0, 6.2832); ctx.fill();
    };

    var detener = function () { if (raf) { cancelAnimationFrame(raf); raf = 0; } };
    var programar = function () {
      if (!raf && ctx && !quieto && enPantalla && !document.hidden) raf = requestAnimationFrame(bucle);
    };
    var bucle = function () { raf = 0; cuadro(false); programar(); };
    var arrancar = function () {
      detener();
      if (!ctx) return;
      if (quieto) { cuadro(true); return; }
      programar();
    };

    // Ajusta el lienzo a su tamaño real sin rehacer el campo: así no salta en móvil cuando cambia la barra del navegador.
    var ajustar = function () {
      var nw = lienzo.clientWidth, nh = lienzo.clientHeight;
      if (!nw || !nh) return;
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      lienzo.width = Math.round(nw * dpr);
      lienzo.height = Math.round(nh * dpr);
      ctx = lienzo.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (w && h) {
        var sx = nw / w, sy = nh / h;
        for (var i = 0; i < ps.length; i++) { ps[i].x *= sx; ps[i].y *= sy; }
        att.x *= sx; att.y *= sy;
      } else {
        att.x = nw * 0.62; att.y = nh * 0.5;
      }
      w = nw; h = nh;
      var n = Math.max(40, Math.min(150, Math.round(w * h / 11000)));
      while (ps.length > n) ps.pop();
      while (ps.length < n) ps.push(nueva());
      arrancar();
    };

    // Puntero y toque. Con el dedo, el atractor se queda un momento donde tocaste.
    var apuntar = function (e) {
      var rect = lienzo.getBoundingClientRect();
      ptr.x = e.clientX - rect.left;
      ptr.y = e.clientY - rect.top;
      ptr.on = true;
      if (soltarReloj) { clearTimeout(soltarReloj); soltarReloj = 0; }
    };
    var soltar = function (e) {
      if (e.pointerType === 'mouse') { ptr.on = false; return; }
      if (soltarReloj) clearTimeout(soltarReloj);
      soltarReloj = setTimeout(function () { ptr.on = false; soltarReloj = 0; }, 1800);
    };
    heroe.addEventListener('pointermove', apuntar, { passive: true });
    heroe.addEventListener('pointerdown', apuntar, { passive: true });
    heroe.addEventListener('pointerleave', soltar);
    heroe.addEventListener('pointercancel', soltar);
    heroe.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') soltar(e); });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) detener(); else programar();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entradas) {
        enPantalla = entradas[entradas.length - 1].isIntersecting;
        if (enPantalla) programar(); else detener();
      }).observe(heroe);
    }
    if (mq) {
      var alCambiar = function () { quieto = mq.matches; arrancar(); };
      if (mq.addEventListener) mq.addEventListener('change', alCambiar);
      else if (mq.addListener) mq.addListener(alCambiar);
    }
    if ('ResizeObserver' in window) {
      new ResizeObserver(function () { ajustar(); }).observe(lienzo);
    } else {
      window.addEventListener('resize', ajustar);
      ajustar();
    }
  }
})();
