$(function () {
  let cars = [];
  let selectedBrand = 'All';
  let selectedCategory = 'All';

  const inr = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
  const fallbackImage = 'assets/images/placeholder.jpg';

  function bindImageFallbacks(root) {
    $(root).find('img').each(function () {
      const image = this;
      image.removeAttribute('onerror');
      $(image).off('error').on('error', function () {
        if (image.dataset.fallbackApplied === 'true') return;
        image.dataset.fallbackApplied = 'true';
        $(image).attr('src', fallbackImage);
      });
    });
  }

  function carImageStyle(car) {
    return car.imageFit === 'contain' ? 'object-fit:contain;background:#101214;' : '';
  }

  function imageCredit(car) {
    if (!car.imageCredit || !car.imageSource) return '';
    return `<a class="image-credit" href="${car.imageSource}" target="_blank" rel="noopener noreferrer" style="display:block;color:#a8aaad;font-size:.68rem;line-height:1.35;margin-top:5px;text-decoration:none">${car.imageCredit}</a>`;
  }

  function imageReviewNote(car) {
    if (car.imageVerified === true) return '';
    return '<small class="image-review-note" role="note" style="display:block;color:#e8cf9a;font-size:.68rem;line-height:1.35;margin-top:5px">Model-matched photo is pending verification.</small>';
  }

  $.ajax({
    url: 'cars.json',
    dataType: 'json',
    timeout: 10000
  }).done(function (data) {
    cars = data;
    $('#loadingIndicator').addClass('d-none');
    renderCars();
    renderPerformance();
    renderGallery();
  }).fail(function (xhr, status) {
    $('#loadingIndicator').addClass('d-none');
    const message = status === 'timeout'
      ? 'The car catalog timed out. Please refresh and try again.'
      : 'Unable to load cars.json. Run the project through VS Code Live Server.';
    $('#carError').removeClass('d-none').text(message);
  });

  $.ajax({ url: 'warranty.json', dataType: 'json', timeout: 10000 })
    .done(renderWarranty)
    .fail(function () {
      $('#warrantyGrid').html('<div class="col-12"><div class="alert alert-danger" role="alert">Unable to load warranty.json. Run the project through VS Code Live Server.</div></div>');
    });

  $.ajax({ url: 'finance.json', dataType: 'json', timeout: 10000 })
    .done(renderFinance)
    .fail(function () {
      $('#financeGrid').html('<div class="col-12"><div class="alert alert-danger" role="alert">Unable to load finance.json. Run the project through VS Code Live Server.</div></div>');
    });

  function filteredCars() {
    const query = ($('#carSearch').val() || '').trim().toLowerCase();
    return cars.filter(car => {
      const brandMatch = selectedBrand === 'All' || car.brand === selectedBrand;
      const searchMatch = !query || car.brand.toLowerCase().includes(query) || car.model.toLowerCase().includes(query);
      return brandMatch && searchMatch;
    });
  }

  function renderCars() {
    const list = filteredCars();
    const grid = $('#carGrid').empty();
    if (!list.length) {
      grid.html('<div class="col-12"><div class="alert alert-dark text-center">No vehicles match your search.</div></div>');
      return;
    }
    list.forEach(car => {
      grid.append(`
        <div class="col-sm-6 col-lg-4 col-xl-3">
          <article class="car-card reveal">
            <div class="car-image" role="button" tabindex="0" data-car-id="${car.id}">
              <img src="${car.image}" alt="${car.brand} ${car.model}" style="${carImageStyle(car)}">
              <span class="car-badge">${car.category}</span>
            </div>
            <div class="car-body">
              <span class="car-brand">${car.brand}</span>
              <h3>${car.model}</h3>
              <span class="car-year">${car.year} Model</span>
              ${imageReviewNote(car)}
              ${imageCredit(car)}
              <div class="car-price">${inr(car.price)}</div>
              <div class="car-specs">
                <span><i class="bi bi-speedometer2"></i>${car.engine}</span>
                <span><i class="bi bi-fuel-pump"></i>${car.fuel}</span>
                <span><i class="bi bi-gear-wide-connected"></i>${car.transmission}</span>
                <span><i class="bi bi-award"></i>${car.category}</span>
              </div>
              <button class="btn btn-gold w-100 view-details" data-car-id="${car.id}">View Details <i class="bi bi-arrow-right"></i></button>
            </div>
          </article>
        </div>`);
    });
    bindImageFallbacks(grid);
    observeReveal();
  }

  $('#brandFilters').on('click', '.filter-btn', function () {
    $('#brandFilters .filter-btn').removeClass('active');
    $(this).addClass('active');
    selectedBrand = $(this).data('brand');
    renderCars();
    $('html, body').animate({ scrollTop: $('#cars').offset().top - 70 }, 500);
  });

  $('#performanceFilters').on('click', '.filter-btn', function () {
    $('#performanceFilters .filter-btn').removeClass('active');
    $(this).addClass('active');
    selectedCategory = $(this).data('category');
    renderPerformance();
  });

  $('#carSearch').on('input', renderCars);

  function renderPerformance() {
    const list = selectedCategory === 'All' ? cars : cars.filter(car => car.category === selectedCategory);
    const grid = $('#performanceGrid').empty();
    list.slice(0, 16).forEach(car => {
      grid.append(`
        <div class="col-sm-6 col-lg-3">
          <article class="car-card reveal">
            <div class="car-image" data-car-id="${car.id}" role="button" tabindex="0"><img src="${car.image}" alt="${car.brand} ${car.model}" style="${carImageStyle(car)}"><span class="car-badge">${car.category}</span></div>
            <div class="car-body"><span class="car-brand">${car.brand}</span><h3>${car.model}</h3>${imageReviewNote(car)}${imageCredit(car)}<div class="car-price">${inr(car.price)}</div><button class="btn btn-gold w-100 view-details" data-car-id="${car.id}">View Details</button></div>
          </article>
        </div>`);
    });
    bindImageFallbacks(grid);
    observeReveal();
  }

  $(document).on('click', '[data-car-id]', function (event) {
    event.preventDefault();
    openCarModal($(this).data('car-id'));
  });
  $(document).on('keydown', '.car-image', function (event) {
    if (event.key === 'Enter' || event.key === ' ') openCarModal($(this).data('car-id'));
  });

  function openCarModal(id) {
    const car = cars.find(item => item.id === id);
    if (!car) return;
    $('#carModalBody').html(`
      <div class="detail-grid">
        <div class="detail-image"><img src="${car.image}" alt="${car.brand} ${car.model}" style="${carImageStyle(car)}"></div>
        <div class="detail-copy">
          <span class="car-brand">${car.brand} · ${car.category}</span>
          <h2 id="carModalLabel">${car.model}</h2>
          <div class="detail-price">${inr(car.price)}</div>
          ${imageReviewNote(car)}
          ${imageCredit(car)}
          <div class="detail-specs">
            <div><span>Model Year</span><strong>${car.year}</strong></div><div><span>Engine</span><strong>${car.engine}</strong></div>
            <div><span>Horsepower</span><strong>${car.horsepower} hp</strong></div><div><span>Transmission</span><strong>${car.transmission}</strong></div>
            <div><span>Fuel</span><strong>${car.fuel}</strong></div><div><span>Mileage / Range</span><strong>${car.mileage}${car.fuel === 'Electric' ? ' km range' : ' km/l'}</strong></div>
            <div><span>Top Speed</span><strong>${car.topSpeed} km/h</strong></div><div><span>Dealer</span><strong>Mumbai</strong></div>
          </div>
          <div class="detail-features"><div><strong>Interior</strong><br>${car.interior.join(', ')}</div><div><strong>Exterior</strong><br>${car.exterior.join(', ')}</div><div><strong>Safety</strong><br>${car.safety.join(', ')}</div></div>
          <p class="mt-3 mb-1"><small>${car.dealerLocation}</small></p><p><small>Contact: ${car.contact}</small></p>
          <div class="detail-actions"><button class="btn btn-gold" id="modalBook">Book Now</button><button class="btn btn-outline-light" id="modalEnquire">Enquire Now</button></div>
        </div>
      </div>`);
    bindImageFallbacks($('#carModalBody'));
    new bootstrap.Modal(document.getElementById('carModal')).show();
  }

  $(document).on('click', '#modalBook, #modalEnquire', function () {
    bootstrap.Modal.getInstance(document.getElementById('carModal'))?.hide();
    $('html, body').animate({ scrollTop: $('#contact').offset().top - 70 }, 600);
  });

  function renderWarranty(schemes) {
    $('#warrantyGrid').html(schemes.map((scheme, i) => `
      <div class="col-sm-6 col-lg-3"><article class="warranty-card reveal"><span class="car-brand">Brand Protection ${i + 1}</span><h3>${scheme.brand}</h3><div class="warranty-duration">${scheme.coverage}</div><ul class="warranty-list"><li><span>Engine Warranty</span><strong>${scheme.engine}</strong></li><li><span>Parts Warranty</span><strong>${scheme.parts}</strong></li><li><span>Free Servicing</span><strong>${scheme.services}</strong></li></ul><small>Terms and conditions apply. Sample dealership information subject to manufacturer verification.</small></article></div>`).join(''));
    observeReveal();
  }

  function renderFinance(offers) {
    $('#financeGrid').html(offers.map(offer => {
      const downPayment = offer.price * offer.downPaymentRate;
      return `<div class="col-md-6"><article class="finance-card reveal"><span class="model">${offer.brand}</span><h4>${offer.model}</h4><div class="finance-data"><div>Vehicle Price<strong>${inr(offer.price)}</strong></div><div>Down Payment<strong>${inr(downPayment)}</strong></div><div>Interest Rate<strong>${offer.interestRate}%</strong></div><div>Duration<strong>${offer.durationMonths} months</strong></div></div><button class="btn btn-gold w-100 finance-apply" data-price="${offer.price}" data-down-payment="${downPayment}" data-interest-rate="${offer.interestRate}" data-loan-months="${offer.durationMonths}">Apply Now</button></article></div>`;
    }).join(''));
    observeReveal();
  }

  $(document).on('click', '.finance-apply', function () {
    $('#carPrice').val($(this).data('price'));
    $('#downPayment').val($(this).data('down-payment'));
    $('#interestRate').val($(this).data('interest-rate'));
    $('#loanMonths').val($(this).data('loan-months'));
    calculateEMI();
    $('html, body').animate({ scrollTop: $('#emiCardTop').length ? $('#emiCardTop').offset().top : $('.emi-card').offset().top - 70 }, 500);
  });

  function calculateEMI() {
    const price = Math.max(0, Number($('#carPrice').val()) || 0);
    const down = Math.min(price, Math.max(0, Number($('#downPayment').val()) || 0));
    const annualRate = Math.max(0, Number($('#interestRate').val()) || 0);
    const months = Math.max(1, Number($('#loanMonths').val()) || 1);
    const principal = price - down;
    const monthlyRate = annualRate / 100 / 12;
    let emi = 0;
    if (monthlyRate === 0) emi = principal / months;
    else emi = principal * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1);
    const total = emi * months;
    const interest = Math.max(0, total - principal);
    $('#loanAmount').text(inr(principal)); $('#monthlyEmi').text(inr(emi)); $('#totalInterest').text(inr(interest)); $('#totalPayment').text(inr(total));
  }
  $('#carPrice,#downPayment,#interestRate,#loanMonths').on('input', calculateEMI);
  calculateEMI();

  function renderGallery() {
    const featuredCars = cars.filter(car => car.imageVerified === true).slice(0, 12);
    $('#galleryGrid').html(featuredCars.map((car, i) => `
      <figure class="gallery-item" data-gallery-index="${i}">
        <img src="${car.image}" alt="${car.brand} ${car.model}">
        <figcaption style="color:#e1e1e1;font-size:.75rem;padding:6px 2px">${car.brand} ${car.model}${imageCredit(car)}</figcaption>
      </figure>`).join(''));
    bindImageFallbacks($('#galleryGrid'));
  }
  $(document).on('click', '.gallery-item', function (event) {
    if ($(event.target).closest('a.image-credit').length) return;
    $('#galleryModalImage').attr('src', $(this).find('img').attr('src')).attr('alt', $(this).find('img').attr('alt'));
    new bootstrap.Modal(document.getElementById('galleryModal')).show();
  });

  $('#contactForm').on('submit', function (event) {
    event.preventDefault();
    const form = this;
    let valid = true;
    $(form).find('[required]').each(function () {
      const $field = $(this); const value = $field.val().trim();
      const emailValid = $field.attr('type') !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      const phoneValid = $field.attr('type') !== 'tel' || /^[+()?\d\s-]{7,}$/.test(value);
      if (!value || !emailValid || !phoneValid) { $field.addClass('is-invalid'); valid = false; } else $field.removeClass('is-invalid');
    });
    if (!valid) { $('#formStatus').html('<span class="text-danger">Please complete all fields correctly.</span>'); return; }
    $('#formStatus').html('<span class="text-info">This demo form is not connected to a message service. Your enquiry was not sent.</span>');
  });
  $('#contactForm input,#contactForm textarea').on('input', function () { $(this).removeClass('is-invalid'); });

  function updateTicker() {
    const now = new Date();
    $('#tickerDate').text(now.toLocaleDateString(undefined, { weekday:'short', year:'numeric', month:'short', day:'numeric' }));
    $('#tickerTime').text(now.toLocaleTimeString());
  }
  updateTicker(); setInterval(updateTicker, 1000);
  if ('geolocation' in navigator) {
    navigator.geolocation.getCurrentPosition(position => {
      $('#tickerLocation').text(`Lat ${position.coords.latitude.toFixed(4)}, Long ${position.coords.longitude.toFixed(4)}`);
    }, error => {
      const messages = {1:'Location permission denied',2:'Location unavailable',3:'Location request timed out'};
      $('#tickerLocation').text(messages[error.code] || 'Location unavailable');
    }, { enableHighAccuracy:false, timeout:10000, maximumAge:300000 });
  } else $('#tickerLocation').text('Geolocation unavailable on this browser');

  function updateVisitorCount() {
    let count = 1;
    try {
      count = Number(localStorage.getItem('carrioVisitorCount')) || 0;
      count += 1; localStorage.setItem('carrioVisitorCount', count);
    } catch (e) { count = 1; }
    $('#visitorCount').text(count.toLocaleString());
  }
  updateVisitorCount();

  $('.navbar-nav .nav-link, .sitemap-links a').on('click', function () {
    $('.navbar-collapse').collapse('hide');
  });
  $(document).on('click', 'a[href^="#"]', function (event) {
    const target = $($(this).attr('href'));
    if (target.length) { event.preventDefault(); $('html,body').animate({scrollTop:target.offset().top - 68},650); }
  });
  $(window).on('scroll', function () {
    $('#mainNav').toggleClass('scrolled', $(window).scrollTop() > 40);
    $('#backToTop').toggleClass('show', $(window).scrollTop() > 600);
  });
  $('#backToTop').on('click', () => $('html,body').animate({scrollTop:0},650));

  function observeReveal() {
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('visible'); }), {threshold:.12}) : null;
    $('.reveal:not(.visible)').each(function () { observer ? observer.observe(this) : $(this).addClass('visible'); });
  }
  observeReveal();

  function animateCounters() {
    $('.counter').each(function () {
      const el = this, target = Number($(el).data('target')); let current = 0;
      const step = Math.max(1, Math.ceil(target / 60));
      const timer = setInterval(() => { current += step; if (current >= target) { current = target; clearInterval(timer); } el.textContent = current + (target === 8000 ? '+' : ''); }, 22);
    });
  }
  if ('IntersectionObserver' in window) {
    const statsObserver = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { animateCounters(); statsObserver.disconnect(); } }), {threshold:.4});
    const stats = document.querySelector('.stats-row'); if (stats) statsObserver.observe(stats);
  }

  $('#copyrightYear').text(new Date().getFullYear());
  $('[data-footer-brand]').on('click', function () {
    const brand = $(this).data('footer-brand');
    const $button = $(`#brandFilters [data-brand="${brand}"]`);
    if ($button.length) $button.trigger('click');
  });
  bindImageFallbacks(document);

  const heroVideo = document.querySelector('.hero-video');
  if (heroVideo) {
    heroVideo.muted = true;
    heroVideo.setAttribute('muted', '');
    const playPromise = heroVideo.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => heroVideo.pause());
    }
  }
});
