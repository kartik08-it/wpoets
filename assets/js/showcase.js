/**
 * DelphianLogic — Portfolio Showcase  |  showcase.js
 * Requires: jQuery 3.x
 */

(function ($) {
  'use strict';

  var ACCORDION_ICON_PLUS = 'https://raw.githubusercontent.com/WPoets/full-stack-test/660525b4b3bc42c631bda6ef774a92268142a89b/files/images/plus-01.svg';
  var ACCORDION_ICON_MINUS = 'https://raw.githubusercontent.com/WPoets/full-stack-test/660525b4b3bc42c631bda6ef774a92268142a89b/files/images/minus-01.svg';

  /* ── State ─────────────────────────────────────────── */
  let categories    = [];
  let activeCatIdx  = 0;
  let activeMobileCatIdx = 0;
  let activeSlideIdx = 0;
  let autoTimer     = null;

  /* ── Init ──────────────────────────────────────────── */
  $(function () {
    initEntryManager();
    fetchShowcase();
    bindResize();
  });

  /* ── AJAX: fetch all data ───────────────────────────── */
  function fetchShowcase() {
    var hadCategories = categories.length > 0;
    var currentCatId = categories[activeCatIdx] ? categories[activeCatIdx].id : null;
    var currentMobileCatId = categories[activeMobileCatIdx] ? categories[activeMobileCatIdx].id : null;
    var currentSlideIndex = activeSlideIdx;

    $.ajax({
      url: 'api/showcase.php',
      method: 'GET',
      dataType: 'json',
      success: function (res) {
        if (res.success && res.data.length) {
          categories = res.data;
          activeCatIdx = findCategoryIndex(currentCatId);
          activeSlideIdx = clampSlideIndex(activeCatIdx, currentSlideIndex);
          if (hadCategories && activeMobileCatIdx === null) {
            activeMobileCatIdx = null;
          } else if (currentMobileCatId !== null) {
            activeMobileCatIdx = findCategoryIndex(currentMobileCatId);
          } else {
            activeMobileCatIdx = activeCatIdx;
          }
          buildUI();
          applyLayout();
          startAutoAdvance();
          renderEntryManager();
        } else {
          showError('No showcase data found.');
        }
      },
      error: function (xhr) {
        showError('Failed to load showcase. Please try again later.');
        console.error(xhr.responseText);
      },
      complete: function () {
        $('#showcase-loader').hide();
      }
    });
  }

  /* ── Build all UI from data ─────────────────────────── */
  function buildUI() {
    buildDesktopTabs();
    buildDesktopSlider();
    buildDesktopImageGrid();
    buildMobileAccordion();
    $('#showcase').fadeIn(300);
  }

  /* ── Desktop: Category Tabs ─────────────────────────── */
  function buildDesktopTabs() {
    var $list = $('#tab-list').empty();

    $.each(categories, function (i, cat) {
      var iconHtml = renderCategoryIcon(cat.icon_svg, cat.name);
      var $btn = $('<button>', {
        class: 'tab-btn' + (i === activeCatIdx ? ' active' : ''),
        'data-index': i,
        'aria-label': cat.name
      }).html(
        '<div class="tab-icon">' + iconHtml + '</div>' +
        '<span class="tab-label">' + escHtml(cat.name) + '</span>'
      );

      $btn.on('click', function () {
        switchCategory(i);
      });

      $list.append($btn);
    });
  }

  /* ── Desktop: Slider ────────────────────────────────── */
  function buildDesktopSlider() {
    var cat     = categories[activeCatIdx];
    var $track  = $('#slider-track').empty();
    var $dots   = $('#slider-dots').empty();

    $.each(cat.slides, function (i, slide) {
      var $slide = $('<div>', {
        class: 'slide' + (i === activeSlideIdx ? ' active' : '')
      }).html(
        '<span class="slide-eyebrow">' + escHtml(slide.eyebrow) + '</span>' +
        '<h2 class="slide-title">'    + escHtml(slide.title)   + '</h2>' +
        '<a class="slide-cta" href="' + escHtml(slide.link_url) + '">' +
          '<span class="cta-text">' + escHtml(slide.link_label) + '</span>' +
          '<span>&nbsp;→</span>' +
        '</a>'
      );
      $track.append($slide);

      var $dot = $('<button>', {
        class: 'dot' + (i === activeSlideIdx ? ' active' : ''),
        'aria-label': 'Slide ' + (i + 1)
      }).on('click', function () {
        goToSlide(i);
      });
      $dots.append($dot);
    });

    // Update slider background colour
    $('#col-slider').css('background-color', cat.color);
  }

  /* ── Desktop: Image Grid ────────────────────────────── */
  function buildDesktopImageGrid() {
    var cat   = categories[activeCatIdx];
    var $grid = $('#image-grid').empty();
    var img   = cat.image;

    if (!img) {
      $grid.append('<div class="image-cell" style="grid-column:1/-1;grid-row:1/-1"></div>');
      return;
    }

    var $cell = $('<div>', { class: 'image-cell image-cell--single' });
    var $img  = $('<img>', {
      src:     img.image_url,
      alt:     img.alt_text || '',
      loading: 'lazy'
    });
    $cell.append($img);
    $grid.append($cell);
  }

  /* ── Mobile: Accordion ──────────────────────────────── */
  function buildMobileAccordion() {
    var $list = $('#accordion-list').empty();

    $.each(categories, function (i, cat) {
      var isOpen = i === activeMobileCatIdx;
      var itemClass = 'accordion-item' + (isOpen ? ' open' : '');
      var $item = $('<div>', { class: itemClass });
      var iconHtml = renderCategoryIcon(cat.icon_svg, cat.name);
      var toggleIcon = isOpen ? ACCORDION_ICON_MINUS : ACCORDION_ICON_PLUS;

      var $header = $('<button>', { class: 'accordion-header' }).html(
        '<div class="accordion-icon">' + iconHtml + '</div>' +
        '<span class="accordion-label">' + escHtml(cat.name) + '</span>' +
        '<span class="accordion-toggle">' +
          '<img src="' + toggleIcon + '" alt="" aria-hidden="true">' +
        '</span>'
      );

      var $body = $('<div>', {
        class: 'accordion-body',
        html: isOpen ? buildMobilePanel(cat) : ''
      });

      $header.on('click', function () {
        if (i === activeMobileCatIdx) {
          activeMobileCatIdx = null;
          buildMobileAccordion();
          return;
        }
        switchCategory(i);
      });

      $item.append($header, $body);
      $list.append($item);
    });
  }

  function buildMobilePanel(cat) {
    var slide = cat.slides[activeSlideIdx] || cat.slides[0];
    var imageStyle = '';
    var dotsHtml = '';

    if (!slide) {
      return '';
    }

    if (cat.image && cat.image.image_url) {
      imageStyle = ' style="background-image: linear-gradient(rgba(100, 180, 200, 0.84), rgba(100, 180, 200, 0.84)), url(\'' +
        escAttr(cat.image.image_url) + '\');"';
    }

    $.each(cat.slides, function (index) {
      dotsHtml +=
        '<button class="accordion-dot' + (index === activeSlideIdx ? ' active' : '') + '"' +
        ' data-index="' + index + '"' +
        ' aria-label="Slide ' + (index + 1) + '">' +
        '</button>';
    });

    return (
      '<div class="accordion-panel"' + imageStyle + '>' +
        '<div class="accordion-panel__content">' +
          '<span class="accordion-slide-eyebrow">' + escHtml(slide.eyebrow) + '</span>' +
          '<h2 class="accordion-slide-title">' + escHtml(slide.title) + '</h2>' +
          '<a class="accordion-slide-cta" href="' + escHtml(slide.link_url) + '">' +
            '<span class="cta-text">' + escHtml(slide.link_label) + '</span>' +
            '<span>&nbsp;→</span>' +
          '</a>' +
        '</div>' +
        '<div class="accordion-slide-dots">' + dotsHtml + '</div>' +
      '</div>'
    );
  }

  /* ── Switch Category ────────────────────────────────── */
  function switchCategory(index) {
    activeCatIdx   = index;
    activeMobileCatIdx = index;
    activeSlideIdx = 0;
    stopAutoAdvance();
    buildDesktopTabs();
    buildDesktopSlider();
    buildDesktopImageGrid();
    buildMobileAccordion();
    startAutoAdvance();
  }

  /* ── Go to Slide ────────────────────────────────────── */
  function goToSlide(index) {
    var total = categories[activeCatIdx].slides.length;
    if (index < 0)      index = total - 1;
    if (index >= total) index = 0;
    activeSlideIdx = index;

    $('.slide').removeClass('active').eq(index).addClass('active');
    $('.dot').removeClass('active').eq(index).addClass('active');
    buildMobileAccordion();
  }

  /* ── Auto-advance ───────────────────────────────────── */
  function startAutoAdvance() {
    stopAutoAdvance();
    autoTimer = setInterval(function () {
      goToSlide(activeSlideIdx + 1);
    }, 5000);
  }

  function stopAutoAdvance() {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
  }

  $('#col-slider')
    .on('mouseenter', stopAutoAdvance)
    .on('mouseleave', startAutoAdvance);

  /* ── Keyboard Navigation ────────────────────────────── */
  $(document).on('keydown', function (e) {
    if (e.key === 'ArrowRight') goToSlide(activeSlideIdx + 1);
    if (e.key === 'ArrowLeft')  goToSlide(activeSlideIdx - 1);
  });

  $(document).on('click', '.accordion-dot', function () {
    var index = parseInt($(this).attr('data-index'), 10);
    if (!Number.isNaN(index)) {
      goToSlide(index);
    }
  });

  /* ── Touch Swipe ────────────────────────────────────── */
  var touchStartX = 0;
  $('#col-slider')
    .on('touchstart', function (e) {
      touchStartX = e.originalEvent.touches[0].clientX;
    })
    .on('touchend', function (e) {
      var dx = e.originalEvent.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) goToSlide(activeSlideIdx + (dx < 0 ? 1 : -1));
    });

  /* ── Responsive Layout ──────────────────────────────── */
  function applyLayout() {
    var isMobile = $(window).width() <= 640;
    $('#showcase').toggle(!isMobile);
    $('#mobile-showcase').toggle(isMobile);
  }

  function bindResize() {
    var resizeTimer;
    $(window).on('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(applyLayout, 150);
    });
  }

  /* ── Error Display ──────────────────────────────────── */
  function showError(msg) {
    $('#showcase-error').text(msg).fadeIn();
  }

  function initEntryManager() {
    $('#entry-manager-toggle').on('click', function () {
      var $panel = $('#entry-manager-panel');
      var isHidden = $panel.prop('hidden');

      $panel.prop('hidden', !isHidden);
      $(this).text(isHidden ? 'Close Entry Manager' : 'Add Entry');

      if (isHidden) {
        renderEntryManager();
      }
    });

    $('#entry-reset').on('click', function () {
      resetEntryForm();
    });

    $('#entry-form').on('submit', function (e) {
      e.preventDefault();
      saveEntry();
    });

    $('#entry-table-body')
      .on('click', '.entry-action--edit', function () {
        editEntry(parseInt($(this).attr('data-id'), 10));
      })
      .on('click', '.entry-action--delete', function () {
        deleteEntry(parseInt($(this).attr('data-id'), 10));
      });
  }

  function renderEntryManager() {
    populateEntryCategorySelect();
    renderEntryTable();
  }

  function populateEntryCategorySelect() {
    var $select = $('#entry-category').empty();

    $.each(categories, function (_, cat) {
      $('<option>', {
        value: cat.id,
        text: cat.name
      }).appendTo($select);
    });

    if (categories[activeCatIdx]) {
      $select.val(String(categories[activeCatIdx].id));
    }
  }

  function renderEntryTable() {
    var $tbody = $('#entry-table-body').empty();
    var rows = flattenSlides();

    if (!rows.length) {
      $tbody.append(
        '<tr><td colspan="5" class="entry-table__empty">No entries found.</td></tr>'
      );
      return;
    }

    $.each(rows, function (_, row) {
      $tbody.append(
        '<tr>' +
          '<td>' + escHtml(row.category_name) + '</td>' +
          '<td>' + escHtml(row.eyebrow) + '</td>' +
          '<td>' + escHtml(row.title) + '</td>' +
          '<td>' + escHtml(String(row.sort_order)) + '</td>' +
          '<td class="entry-table__actions">' +
            '<button type="button" class="entry-action entry-action--edit" data-id="' + row.id + '">Edit</button>' +
            '<button type="button" class="entry-action entry-action--delete" data-id="' + row.id + '">Delete</button>' +
          '</td>' +
        '</tr>'
      );
    });
  }

  function flattenSlides() {
    var rows = [];

    $.each(categories, function (_, cat) {
      $.each(cat.slides || [], function (_, slide) {
        rows.push({
          id: slide.id,
          category_id: cat.id,
          category_name: cat.name,
          eyebrow: slide.eyebrow,
          title: slide.title,
          link_url: slide.link_url || '#',
          link_label: slide.link_label || 'Learn More',
          sort_order: slide.sort_order || 0
        });
      });
    });

    return rows;
  }

  function editEntry(id) {
    var entry = findEntryById(id);
    if (!entry) {
      return;
    }

    $('#entry-id').val(String(entry.id));
    $('#entry-category').val(String(entry.category_id));
    $('#entry-eyebrow').val(entry.eyebrow);
    $('#entry-title').val(entry.title);
    $('#entry-link-url').val(entry.link_url || '#');
    $('#entry-link-label').val(entry.link_label || 'Learn More');
    $('#entry-submit').text('Update Entry');
    showEntryFlash('Entry loaded for editing.', 'info');
    openEntryManager();
  }

  function resetEntryForm() {
    $('#entry-form')[0].reset();
    $('#entry-id').val('');
    $('#entry-link-label').val('Learn More');
    $('#entry-link-url').val('#');
    $('#entry-submit').text('Save Entry');

    if (categories[activeCatIdx]) {
      $('#entry-category').val(String(categories[activeCatIdx].id));
    }
  }

  function openEntryManager() {
    var $panel = $('#entry-manager-panel');
    if ($panel.prop('hidden')) {
      $panel.prop('hidden', false);
      $('#entry-manager-toggle').text('Close Entry Manager');
    }
  }

  function saveEntry() {
    var entryId = $('#entry-id').val();
    var payload = {
      category_id: parseInt($('#entry-category').val(), 10) || 0,
      eyebrow: $.trim($('#entry-eyebrow').val()),
      title: $.trim($('#entry-title').val()),
      link_url: $.trim($('#entry-link-url').val()) || '#',
      link_label: $.trim($('#entry-link-label').val()) || 'Learn More'
    };

    if (!payload.category_id || !payload.eyebrow || !payload.title) {
      showEntryFlash('Category, eyebrow, and title are required.', 'error');
      return;
    }

    $.ajax({
      url: 'api/slides.php' + (entryId ? '?id=' + encodeURIComponent(entryId) : ''),
      method: entryId ? 'PUT' : 'POST',
      contentType: 'application/json; charset=utf-8',
      dataType: 'json',
      data: JSON.stringify(payload),
      success: function () {
        showEntryFlash(entryId ? 'Entry updated successfully.' : 'Entry added successfully.', 'success');
        resetEntryForm();
        fetchShowcase();
      },
      error: function (xhr) {
        var response = xhr.responseJSON || {};
        showEntryFlash(response.error || 'Could not save entry.', 'error');
      }
    });
  }

  function deleteEntry(id) {
    if (!id || !window.confirm('Delete this entry?')) {
      return;
    }

    $.ajax({
      url: 'api/slides.php?id=' + encodeURIComponent(id),
      method: 'DELETE',
      dataType: 'json',
      success: function () {
        showEntryFlash('Entry deleted successfully.', 'success');
        resetEntryForm();
        fetchShowcase();
      },
      error: function (xhr) {
        var response = xhr.responseJSON || {};
        showEntryFlash(response.error || 'Could not delete entry.', 'error');
      }
    });
  }

  function showEntryFlash(message, type) {
    $('#entry-manager-flash')
      .removeClass('is-success is-error is-info')
      .addClass(type === 'success' ? 'is-success' : (type === 'info' ? 'is-info' : 'is-error'))
      .text(message)
      .stop(true, true)
      .fadeIn(150)
      .delay(2500)
      .fadeOut(250);
  }

  function findEntryById(id) {
    var rows = flattenSlides();
    var match = null;

    $.each(rows, function (_, row) {
      if (row.id === id) {
        match = row;
        return false;
      }
    });

    return match;
  }

  function findCategoryIndex(categoryId) {
    var index = 0;

    if (!categoryId) {
      return index;
    }

    $.each(categories, function (i, cat) {
      if (cat.id === categoryId) {
        index = i;
        return false;
      }
    });

    return index;
  }

  function clampSlideIndex(categoryIndex, index) {
    var slides = categories[categoryIndex] ? categories[categoryIndex].slides || [] : [];

    if (!slides.length) {
      return 0;
    }

    if (index < 0) {
      return 0;
    }

    if (index >= slides.length) {
      return slides.length - 1;
    }

    return index;
  }

  function renderCategoryIcon(iconValue, categoryName) {
    var icon = (iconValue || '').trim();

    if (!icon) {
      return '';
    }

    if (icon.slice(0, 4).toLowerCase() === '<svg') {
      return icon;
    }

    return '<img src="' + escHtml(icon) + '" alt="' + escHtml(categoryName) + ' icon">';
  }

  /* ── Utility: escape HTML ───────────────────────────── */
  function escHtml(str) {
    return $('<div>').text(str || '').html();
  }

  function escAttr(str) {
    return escHtml(str).replace(/'/g, '&#39;');
  }

}(jQuery));
