<?php
/**
 * index.php — DelphianLogic Portfolio Showcase
 * Renders the page shell; data is fetched by jQuery via AJAX → api/showcase.php
 */
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>DelphianLogic – Portfolio Showcase</title>

  <!-- Bootstrap 5 -->
  <link
    rel="stylesheet"
    href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css"
    integrity="sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH"
    crossorigin="anonymous">

  <!-- Custom styles -->
  <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>

<div class="container-xl py-0">

  <!-- ── Page Header ──────────────────────────────────── -->
  <header class="page-header">
    <h1 class="page-header__title">DelphianLogic in Action</h1>
    <p class="page-header__sub">
      Lorem ipsum dolor sit amet, consectetuer adipiscing elit. Aenean commodo
    </p>
  </header>

  <!-- ── Loading Spinner ──────────────────────────────── -->
  <div id="showcase-loader">
    <div class="dl-spinner"></div>
    <span>Loading portfolio&hellip;</span>
  </div>

  <!-- ── Error Message ────────────────────────────────── -->
  <div id="showcase-error" class="alert alert-danger text-center mx-auto" style="max-width:500px"></div>

  <!-- ── Desktop Three-Column Showcase ────────────────── -->
  <section id="showcase">
    <div class="showcase-inner">

      <!-- Column 1: Category Tabs -->
      <nav class="col-tabs" id="col-tabs" aria-label="Portfolio categories">
        <div id="tab-list">
          <!-- Populated by jQuery -->
        </div>
      </nav>

      <!-- Column 2: Slider -->
      <div class="col-slider" id="col-slider">
        <div id="slider-track">
          <!-- Populated by jQuery -->
        </div>
        <div class="slider-footer">
          <div id="slider-dots" class="slider-dots">
            <!-- Populated by jQuery -->
          </div>
        </div>
      </div>

      <!-- Column 3: Image Grid -->
      <div class="col-image">
        <div class="image-grid" id="image-grid">
          <!-- Populated by jQuery -->
        </div>
      </div>

    </div>
  </section>

  <!-- ── Mobile Accordion ─────────────────────────────── -->
  <section id="mobile-showcase">
    <div id="accordion-list">
      <!-- Populated by jQuery -->
    </div>
  </section>

  <section class="entry-manager" aria-labelledby="entry-manager-title">
    <div class="entry-manager__intro">
      <h2 id="entry-manager-title" class="entry-manager__title">Manage Category Entries</h2>
      <p class="entry-manager__text">Add, edit, or delete entries inside the existing categories only.</p>
    </div>

    <div class="entry-manager__actions">
      <button type="button" id="entry-manager-toggle" class="entry-manager__toggle">Add Entry</button>
    </div>

    <div id="entry-manager-panel" class="entry-manager__panel" hidden>
      <div id="entry-manager-flash" class="entry-manager__flash" role="status" aria-live="polite"></div>

      <form id="entry-form" class="entry-form">
        <input type="hidden" id="entry-id">

        <div class="entry-form__grid">
          <label class="entry-field">
            <span>Category</span>
            <select id="entry-category" required></select>
          </label>

          <!-- <label class="entry-field">
            <span>Sort Order</span>
            <input type="number" id="entry-sort-order" min="0" value="0">
          </label> -->

          <label class="entry-field">
            <span>Eyebrow</span>
            <input type="text" id="entry-eyebrow" maxlength="120" required>
          </label>

          <label class="entry-field entry-field--wide">
            <span>Title</span>
            <input type="text" id="entry-title" maxlength="255" required>
          </label>

          <label class="entry-field">
            <span>Link Label</span>
            <input type="text" id="entry-link-label" maxlength="80" value="Learn More">
          </label>

          <label class="entry-field">
            <span>Link URL</span>
            <input type="url" id="entry-link-url" value="#">
          </label>
        </div>

        <div class="entry-form__actions">
          <button type="submit" id="entry-submit" class="entry-btn entry-btn--primary">Save Entry</button>
          <button type="button" id="entry-reset" class="entry-btn entry-btn--secondary">Cancel</button>
        </div>
      </form>

      <div class="entry-list">
        <div class="entry-list__header">
          <h3 class="entry-list__title">Existing Entries</h3>
        </div>
        <div class="entry-list__body">
          <table class="entry-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Eyebrow</th>
                <th>Title</th>
                <th>Order</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="entry-table-body">
              <!-- Populated by jQuery -->
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>

</div><!-- /.container-xl -->

<!-- jQuery -->
<script
  src="https://code.jquery.com/jquery-3.7.1.min.js"
  integrity="sha256-/JqT3SQfawRcv/BIHPThkBvs0OEvtFFmqPF/lYI/Cxo="
  crossorigin="anonymous"></script>

<!-- Bootstrap 5 JS (bundle includes Popper) -->
<script
  src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"
  integrity="sha384-YvpcrYf0tY3lHB60NNkmXc4s9bIOgUxi8T/jzmkRhZEWER94JNaSVlUYgkVGx9LQ"
  crossorigin="anonymous"></script>

<!-- Showcase app -->
<script src="assets/js/showcase.js"></script>

</body>
</html>
