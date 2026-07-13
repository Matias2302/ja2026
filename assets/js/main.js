$(window).scroll(function() {
    var scroll = $(window).scrollTop();

    if (scroll >= 50){
        $(".navbar").addClass("colorScroll");
        $(".dropdown-menu.show").addClass("colorScroll");
    } else {

        $(".navbar").removeClass("colorScroll");
    }
});

function addColor(){
    if($(".navbar").hasClass("colorScroll")){
        $(".navbar").removeClass("colorScroll");
    }
    else{
        $(".navbar").addClass("colorScroll");
    }

}

// Select all links with hashes
$('a[href*="#"][class*="smooth"]')
  // Remove links that don't actually link to anything
  .not('[href="#"]')
  .not('[href="#0"]')
  .click(function(event) {
    // On-page links
    if (
      location.pathname.replace(/^\//, '') == this.pathname.replace(/^\//, '')
      &&
      location.hostname == this.hostname
    ) {
      // Figure out element to scroll to
      var target = $(this.hash);
      target = target.length ? target : $('[name=' + this.hash.slice(1) + ']');
      // Does a scroll target exist?
      if (target.length) {
        // Only prevent default if animation is actually gonna happen
        event.preventDefault();
        $('html, body').animate({
          scrollTop: target.offset().top
        }, 1000, function() {
          // Callback after animation
          // Must change focus!
          var $target = $(target);
          $target.focus();
          if ($target.is(":focus")) { // Checking if the target was focused
            return false;
          } else {
            $target.attr('tabindex','-1'); // Adding tabindex for elements not focusable
            $target.focus(); // Set focus again
          };
        });
      }
    }
  });




  (function () {
    const video = document.getElementById('heroVideo');
    if (!video) return;

    // Respeta "prefers-reduced-motion"
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      video.removeAttribute('autoplay');
      video.pause();
      video.currentTime = 0;
      return;
    }

    // Ahorro de datos (si el navegador lo informa)
    const conn = navigator.connection || navigator.webkitConnection || navigator.mozConnection;
    if (conn && conn.saveData) {
      video.removeAttribute('autoplay');
      video.pause();
      video.currentTime = 0;
      return;
    }

    // Asegura autoplay silencioso (muted + playsinline)
    video.muted = true;
    video.playsInline = true;

    // Intenta reproducir y captura rechazos silenciosamente
    const tryPlay = () =>
      video.play().catch(() => {
        // Si falla, mantenemos el poster; el usuario puede iniciar con interacción si hicieras un botón.
      });

    if (document.readyState === 'complete') {
      tryPlay();
    } else {
      window.addEventListener('load', tryPlay, { once: true });
    }
  })();






/* =========================
    GALERÍA DE PDFs (con previa + modal)
   ========================= */



// 3.2) Render de tarjetas (4 columnas en desktop: col-lg-3)
function renderPdfGallery() {
  var $grid = $('#gallery-grid');
  if ($grid.length === 0) return;

  var html = pdfItems.map(function(item) {
    // Botones: Ver (modal), Abrir (pestaña), Descargar
    return (
      '<div class="col-6 col-md-4 col-lg-3 mb-4">' +
        '<div class="pdf-card card border-0">' +
          (item.thumb
            ? '<img class="pdf-thumb" src="' + item.thumb + '" alt="' + item.title + '" loading="lazy">'
            : '<div class="pdf-thumb d-flex align-items-center justify-content-center">' +
                '<i class="fas fa-file-pdf fa-3x text-danger"></i>' +
              '</div>') +
          '<div class="card-body p-2">' +
            '<div class="pdf-title" title="' + item.title + '">' + item.title + '</div>' +
            '<div class="pdf-actions d-flex align-items-center gap-2">' +
              '<button class="btn btn-outline-primary btn-sm mr-2" ' +
                      'data-toggle="modal" data-target="#pdfModal" ' +
                      'data-pdf="' + item.file + '" data-title="' + item.title + '">Ver</button>' +
              '<a class="btn btn-outline-secondary btn-sm mr-2" href="' + item.file + '" target="_blank" rel="noopener">Abrir</a>' +
              '<a class="btn btn-primary btn-sm ml-auto" href="' + item.file + '" download>Descargar</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }).join('');

  $grid.html(html);
}

// 3.3) Modal: setea iframe y botones cuando se abre; limpia al cerrar
function setupPdfModal() {
  var $modal = $('#pdfModal');
  var $viewer = $('#pdfViewer');
  var $open = $('#openInNewTab');
  var $dl = $('#downloadPdf');
  var $title = $('#pdfModalLabel');

  if ($modal.length === 0) return;

  // Carga diferida del PDF en el iframe
  $modal.on('show.bs.modal', function(ev) {
    var $btn = $(ev.relatedTarget);
    var file = $btn.data('pdf') || '';
    var title = $btn.data('title') || 'Ver PDF';

    // Tip: parámetros para ajustar visualización (#zoom / #view)
    $viewer.attr('src', file + '#zoom=page-fit&view=FitH');
    $open.attr('href', file);
    $dl.attr('href', file);
    $title.text(title);
  });

  // Limpia el iframe al cerrar (libera memoria/CPU en mobile)
  $modal.on('hidden.bs.modal', function() {
    $viewer.attr('src', '');
  });
}

// 3.4) Inicializar cuando el DOM esté listo
$(function() {
  renderPdfGallery();
  setupPdfModal();
});

/* =========================
   Visor PDF: grande + fallback móvil
   ========================= */
(function($){
  var $modal    = $('#pdfModal');
  var $viewer   = $('#pdfViewer');
  var $open     = $('#openInNewTab');
  var $download = $('#downloadPdf');
  var $title    = $('#pdfModalLabel');
  var $fallback = $('#pdfFallback');
  var $fbOpen   = $('#fallbackOpen');
  var $fbDown   = $('#fallbackDownload');

  function isIOS(){ return /iPad|iPhone|iPod/.test(navigator.userAgent); }
  function isSafari(){ return /^((?!chrome|android).)*safari/i.test(navigator.userAgent); }
  function canInlinePDF(){
    // Heurística: si hay mimeType de PDF o es Chrome/Edge/Firefox desktop
    var hasMime = !!(navigator.mimeTypes && navigator.mimeTypes['application/pdf']);
    var isDesktop = !/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    return !isIOS() && (hasMime || isDesktop);
  }

  function setViewer(file){
    var enc = encodeURI(file);
    // Si soporte inline => iframe; caso contrario => fallback
    if (canInlinePDF()){
      $viewer.attr('src', enc + '#zoom=page-fit&view=FitH');
      $viewer.removeClass('d-none');
      $fallback.addClass('d-none');

      // Si en 1s no hay render (casos raros), muestra fallback
      setTimeout(function(){
        if ($viewer[0] && $viewer[0].clientHeight < 50){
          $viewer.addClass('d-none');
          $fallback.removeClass('d-none');
        }
      }, 1000);
    } else {
      $viewer.addClass('d-none');
      $fallback.removeClass('d-none');
    }
  }

  // Abrir modal
  $modal.on('show.bs.modal', function(ev){
    var $btn  = $(ev.relatedTarget);
    var file  = ($btn && $btn.data('pdf'))  || $btn?.attr('href') || '';
    var title = ($btn && $btn.data('title'))|| 'Ver PDF';

    $open.attr('href', file);
    $download.attr('href', file);
    $fbOpen.attr('href', file);
    $fbDown.attr('href', file);
    $title.text(title);

    setViewer(file);
  });

  // Cerrar modal: liberar memoria/CPU
  $modal.on('hidden.bs.modal', function(){
    $viewer.attr('src','');
    $viewer.removeClass('d-none');
    $fallback.addClass('d-none');
  });
})(jQuery);
/* =========================
   GALERÍA con filtros por Departamento
   ========================= */

// 3.1) Etiquetas legibles para cada código de depto
var DEPT_LABELS = {
  'DE' : 'Departamento de Economía',
  'DCyT': 'Departamento de Contabilidad y Tributaria',
  'DCA': 'Departamento de Ciencias de la Administración',
  'DMC': 'Departamento de Métodos Cuantitativos'
};

// 3.2) Tus pósters (ejemplos). Agregá los tuyos aquí:

// 3.1) Lista de PDFs (título, ruta PDF, miniatura)
var pdfItems = [
  {
    title: 'La inteligencia artificial en la educación para el desarrollo humano sostenible: una mirada a latinoamérica en diálogo con experiencias globales',
    file: 'assets/posters/DE/poster-26.pdf',
    thumb: 'assets/posters/DE/thumbs/Poster-26.png',
    dept: 'DE'
  },
  {
    title: 'Calidad de empleo y pobreza infantil en los hogares uruguayos',
    file: 'assets/posters/DE/poster-27.pdf',
    thumb: 'assets/posters/DE/thumbs/Poster-27.png',
    dept: 'DE'
  },
  {
    title: 'NON - Monetary povertyt and deprivation: a capability apporach',
    file: 'assets/posters/DE/poster-28.pdf',
    thumb: 'assets/posters/DE/thumbs/Poster-28.png',
    dept: 'DE'
  },
  {
    title: 'Expansión urbana y accesiblilidad en el transporte público en América Latina',
    file: 'assets/posters/DE/poster-29.pdf',
    thumb: 'assets/posters/DE/thumbs/Poster-29.png',
    dept: 'DE'
  },
  {
    title: 'Políticas para la transición verde: las estrategias de Uruguay',
    file: 'assets/posters/DE/poster-30.pdf',
    thumb: 'assets/posters/DE/thumbs/Poster-30.png',
    dept: 'DE'
  },
  {
    title: 'Cárceles de latinoamérica en problemas',
    file: 'assets/posters/DE/poster-31.pdf',
    thumb: 'assets/posters/DE/thumbs/Poster-31.png',
    dept: 'DE'
  },
  {
    title: 'Desempleo en el Uruguay: Un análisis de las causas de sus fluctuaciones y los determinantes de su nivel de equilibrio',
    file: 'assets/posters/DE/poster-32.pdf',
    thumb: 'assets/posters/DE/thumbs/Poster-32.png',
    dept: 'DE'
  },
  {
    title: 'The Rich and the Poor: The construction of an affluence line from the poverty line',
    file: 'assets/posters/DE/poster-33.pdf',
    thumb: 'assets/posters/DE/thumbs/Poster-33.png',
    dept: 'DE'
  },
  {
    title: 'Midiendo el género en el desarrollo regional de América Latina',
    file: 'assets/posters/DE/poster-34.pdf',
    thumb: 'assets/posters/DE/thumbs/Poster-34.png',
    dept: 'DE'
  },
  {
    title: '¿Cómo impactan las remesas en la pobreza de los hogares receptores de México y Centroamérica?',
    file: 'assets/posters/DE/poster-35.pdf',
    thumb: 'assets/posters/DE/thumbs/Poster-35.png',
    dept: 'DE'
  },
  {
    title: 'Factores determinantes del impago de deuda de personas físicas en América Latina',
    file: 'assets/posters/DE/poster-36.pdf',
    thumb: 'assets/posters/DE/thumbs/Poster-36.png',
    dept: 'DE'
  },
  {
    title: 'Endeudamiento juvenil: una generación comprometida con el crédito',
    file: 'assets/posters/DE/poster-37.pdf',
    thumb: 'assets/posters/DE/thumbs/Poster-37.png',
    dept: 'DE'
  },
  {
    title: 'Gasto Tributario con Incidencia Ambiental en Uruguay',
    file: 'assets/posters/DCyT/poster-25.pdf',
    thumb: 'assets/posters/DCyT/thumbs/Poster-25.png',
    dept: 'DCyT'
  },
  {
    title: 'El futuro de la profesión en juego: Una experiencia lúdica de extensión sobre IA y Contabilidad',
    file: 'assets/posters/DCyT/poster-24.pdf',
    thumb: 'assets/posters/DCyT/thumbs/Poster-24.png',
    dept: 'DCyT'
  },
  {
    title: 'Evolución y desarrollo del Observatorio de Reportes de Sostenibilidad FCEA',
    file: 'assets/posters/DCyT/poster-23.pdf',
    thumb: 'assets/posters/DCyT/thumbs/Poster-23.png',
    dept: 'DCyT'
  },
  {
    title: 'Tratamiento contable del software en el sector tecnologías de la información en Uruguay',
    file: 'assets/posters/DCyT/poster-22.pdf',
    thumb: 'assets/posters/DCyT/thumbs/Poster-22.png',
    dept: 'DCyT'
  },
  {
    title: 'Declaración de cumplimiento de las normas contables adecuadas: evidencia empírica para el caso de Uruguay 2022 - 2023',
    file: 'assets/posters/DCyT/poster-21.pdf',
    thumb: 'assets/posters/DCyT/thumbs/Poster-21.png',
    dept: 'DCyT'
  },
  {
    title: 'Análisis multicriterio y optimización logóstigica para el tratamiento de residuos sanitarios peligrosos en instituciones de salud',
    file: 'assets/posters/DCyT/poster-20.pdf',
    thumb: 'assets/posters/DCyT/thumbs/Poster-20.png',
    dept: 'DCyT'
  },
  {
    title: '¿Puede la contabilidad medir activos no diseñados para ser valorados?',
    file: 'assets/posters/DCyT/poster-19.pdf',
    thumb: 'assets/posters/DCyT/thumbs/Poster-19.png',
    dept: 'DCyT'
  },
  {
    title: '¿El traspaso de personal entre sociedades comerciales se encuentra comprendido en el concepto de venta de establecimiento comercial?',
    file: 'assets/posters/DCyT/poster-18.pdf',
    thumb: 'assets/posters/DCyT/thumbs/Poster-18.png',
    dept: 'DCyT'
  },
  {
    title: 'Convenio FCEA - Socialab: 7 ediciones de diálogo con el sector social',
    file: 'assets/posters/DCyT/poster-17.pdf',
    thumb: 'assets/posters/DCyT/thumbs/Poster-17.png',
    dept: 'DCyT'
  },
  {
    title: 'Aplicaciones de Inteligencia Artificial en la Gestióm Empresarial',
    file: 'assets/posters/DCyT/poster-16.pdf',
    thumb: 'assets/posters/DCyT/thumbs/Poster-16.png',
    dept: 'DCyT'
  },
  {
    title: 'Régimen de teletrabajo en la post pandemia en la Udelar',
    file: 'assets/posters/DCA/poster-15.pdf',
    thumb: 'assets/posters/DCA/thumbs/Poster-15.png',
    dept: 'DCA'
  },
  {
    title: 'Suelo pegajoso, techo de cristal, segregación horizontal y vertical',
    file: 'assets/posters/DCA/poster-14.pdf',
    thumb: 'assets/posters/DCA/thumbs/Poster-14.png',
    dept: 'DCA'
  },
  {
    title: 'Tejiendo cultura en ANCAP: Liderazgos, vínculos y procesos que transforman',
    file: 'assets/posters/DCA/poster-13.pdf',
    thumb: 'assets/posters/DCA/thumbs/Poster-13.png',
    dept: 'DCA'
  },
  {
    title: 'Transformación cultural en TOP VAN',
    file: 'assets/posters/DCA/poster-12.pdf',
    thumb: 'assets/posters/DCA/thumbs/Poster-12.png',
    dept: 'DCA'
  },
  {
    title: 'Brecha de género en el sector de las tecnologías de la información en Uruguay',
    file: 'assets/posters/DCA/poster-11.pdf',
    thumb: 'assets/posters/DCA/thumbs/Poster-11.png',
    dept: 'DCA'
  },
  {
    title: 'Generación hidroeléctrica rincón del bonete',
    file: 'assets/posters/DMC/poster-10.pdf',
    thumb: 'assets/posters/DMC/thumbs/Poster-10.png',
    dept: 'DMC'
  },
  {
    title: 'Análisis espectral usando Wavelets y bases de Fourier. Una aplicación en análisis de audio',
    file: 'assets/posters/DMC/poster-9.pdf',
    thumb: 'assets/posters/DMC/thumbs/Poster-9.png',
    dept: 'DMC'
  },
  {
    title: 'Visualización de datos de alta dimensionalidad con t-SNE y UMAP',
    file: 'assets/posters/DMC/poster-8.pdf',
    thumb: 'assets/posters/DMC/thumbs/Poster-8.png',
    dept: 'DMC'
  },
  {
    title: 'Análisis y modelización del PBI nacional mediante series temporales',
    file: 'assets/posters/DMC/poster-7.pdf',
    thumb: 'assets/posters/DMC/thumbs/Poster-7.png',
    dept: 'DMC'
  },
  {
    title: 'Desarrollo de un modelo para la identificación de factores de riesgo de cáncer de mama en la población cubana',
    file: 'assets/posters/DMC/poster-6.pdf',
    thumb: 'assets/posters/DMC/thumbs/Poster-6.png',
    dept: 'DMC'
  },
  {
    title: 'Predicción de géneros musicales con datos de Spotify',
    file: 'assets/posters/DMC/poster-5.pdf',
    thumb: 'assets/posters/DMC/thumbs/Poster-5.png',
    dept: 'DMC'
  },
  {
    title: 'Análisis del comportamiento del tránsito y uso del transporte público de Montevideo',
    file: 'assets/posters/DMC/poster-4.pdf',
    thumb: 'assets/posters/DMC/thumbs/Poster-4.png',
    dept: 'DMC'
  },
  {
    title: 'Encuesta del uso del tiempo 2021 - 2022',
    file: 'assets/posters/DMC/poster-3.pdf',
    thumb: 'assets/posters/DMC/thumbs/Poster-3.png',
    dept: 'DMC'
  },
  {
    title: 'El Sistema de Transporte Metropolitano (STM) y los viajes estudiantiles por Av. Gonzalo Ramírez',
    file: 'assets/posters/DMC/poster-2.pdf',
    thumb: 'assets/posters/DMC/thumbs/Poster-2.png',
    dept: 'DMC'
  },
  {
    title: 'Ciclovía en Av. 18 de Julio',
    file: 'assets/posters/DMC/poster-1.pdf',
    thumb: 'assets/posters/DMC/thumbs/Poster-1.png',
    dept: 'DMC'
  },
  // 👉 Agregá más objetos { title, file, thumb } aquí
];
// 3.3) Estado del filtro actual
var currentFilter = 'all';

// 3.4) Construir barra de filtros con conteos
function renderFilters() {
  var $wrap = $('#gallery-filters');
  if (!$wrap.length) return;

  // conteos
  var counts = {};
  pdfItems.forEach(function(it){
    counts[it.dept] = (counts[it.dept] || 0) + 1;
  });

  // "Todos" primero
  var html = ''
    + '<button type="button" class="btn btn-sm btn-outline-secondary filter-btn'
    + (currentFilter === 'all' ? ' active' : '')
    + '" data-filter="all" aria-pressed="' + (currentFilter === 'all') + '">'
    + 'Todos <span class="badge badge-light">' + pdfItems.length + '</span></button>';

  // luego cada depto (en este orden)
  ['DE','DCyT','DCA','DMC'].forEach(function(code){
    var label = DEPT_LABELS[code] || code;
    var count = counts[code] || 0;
    html += ''
      + '<button type="button" class="btn btn-sm btn-outline-secondary filter-btn'
      + (currentFilter === code ? ' active' : '')
      + '" data-filter="' + code + '" aria-pressed="' + (currentFilter === code) + '">'
      + label + ' <span class="badge badge-light">' + count + '</span></button>';
  });

  $wrap.html(html);
}

// 3.5) Render de tarjetas según filtro (4 col en desktop)
function renderPdfGallery(filter) {
  var $grid = $('#gallery-grid');
  if (!$grid.length) return;

  currentFilter = filter || 'all';
  var list = (currentFilter === 'all')
    ? pdfItems
    : pdfItems.filter(function(it){ return it.dept === currentFilter; });

  if (list.length === 0) {
    $grid.html('<div class="col-12 text-center text-muted py-4">Sin pósters en esta temática.</div>');
    return;
  }

  var cards = list.map(function(item){
    // Si no tenés miniatura aún, podés omitir 'thumb' y aparecerá un ícono
    var thumbHtml = item.thumb
      ? '<img class="pdf-thumb" src="' + item.thumb + '" alt="' + item.title + '" loading="lazy">'
      : '<div class="pdf-thumb d-flex align-items-center justify-content-center">'
          + '<i class="fas fa-file-pdf fa-3x text-danger"></i>'
        + '</div>';

    return ''
      + '<div class="col-6 col-md-4 col-lg-3 mb-4">'
      +   '<div class="pdf-card card border-0">'
      +     thumbHtml
      +     '<div class="card-body p-2">'
      +       '<div class="pdf-title" title="' + item.title + '">' + item.title + '</div>'
      +       '<div class="d-flex align-items-center pdf-actions">'
      +         '<button class="btn btn-outline-primary btn-sm mr-2"'
      +                 ' data-toggle="modal" data-target="#pdfModal"'
      +                 ' data-pdf="' + item.file + '" data-title="' + item.title + '">Ver</button>'
      +         '<a class="btn btn-outline-secondary btn-sm mr-2" href="' + item.file + '" target="_blank" rel="noopener">Abrir</a>'
      +         '<a class="btn btn-primary btn-sm ml-auto" href="' + item.file + '" download>Descargar</a>'
      +       '</div>'
      +     '</div>'
      +   '</div>'
      + '</div>';
  }).join('');

  $grid.html(cards);
}

// 3.6) Click en filtros
$(document).on('click', '#gallery-filters .filter-btn', function(){
  var code = $(this).data('filter');

  // estado visual y accesible
  $('#gallery-filters .filter-btn').removeClass('active').attr('aria-pressed','false');
  $(this).addClass('active').attr('aria-pressed','true');

  // render
  renderPdfGallery(code);
});

// 3.7) Inicializar
$(function(){
  // TIP: si querés abrir ya una temática desde la URL ?dept=DE
  var params = new URLSearchParams(window.location.search);
  var initial = params.get('dept') || 'all';
  currentFilter = initial;

  renderFilters();
  renderPdfGallery(currentFilter);
});
