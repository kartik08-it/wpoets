# wpoets — Portfolio Showcase
## PHP + MySQL + jQuery + Bootstrap 5

---

## Project Structure

```
wpoets-php/
├── index.php                  ← Page shell (Bootstrap 5 + jQuery)
├── database.sql               ← Schema + seed data
├── includes/
│   └── config.php             ← DB credentials & PDO helper
├── api/
│   └── showcase.php           ← JSON endpoint (categories, slides, images)
└── assets/
    ├── css/style.css          ← Custom styles
    └── js/showcase.js         ← jQuery AJAX + UI logic
```

---

## Quick Setup

### 1. Import the Database

```bash
mysql -u root -p < database.sql
```

Or paste `database.sql` into phpMyAdmin → Import.

### 2. Configure Database Credentials

Edit `includes/config.php`:

```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'wpoets');
define('DB_USER', 'your_mysql_user');
define('DB_PASS', 'your_mysql_password');
```

### 3. Deploy to Server

Copy the entire folder to your web root (e.g. `/var/www/html/wpoets/` or `htdocs/wpoets/`).

Requires:
- PHP 7.4+ with PDO + PDO_MySQL enabled
- MySQL 5.7+ or MariaDB 10.3+
- A web server (Apache / Nginx / XAMPP / Laragon / MAMP)

### 4. Open in Browser

```
http://localhost/wpoets-php/
```

---

## How It Works

| Layer | File | Role |
|-------|------|------|
| HTML shell | `index.php` | Renders page structure; Bootstrap 5 grid |
| Data API | `api/showcase.php` | Returns JSON: categories + slides + images |
| UI logic | `assets/js/showcase.js` | jQuery AJAX fetch → DOM build → interactions |
| Styles | `assets/css/style.css` | Custom dark-navy theme, 3-col grid, slider |
| DB | `database.sql` | Schema + seed; 3 categories, 9 slides, 12 images |

### API Response Format

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Learning",
      "icon_svg": "<svg .../>",
      "color": "#3ab4c8",
      "slides": [
        {
          "id": 1,
          "eyebrow": "Digital Learning Infrastructure",
          "title": "Usability enhancement and Training...",
          "link_url": "#",
          "link_label": "Learn More"
        }
      ],
      "images": [
        { "id": 1, "image_url": "https://...", "alt_text": "..." }
      ]
    }
  ]
}
```

---

## Adding Content (via SQL)

```sql
USE wpoets;

-- New category
INSERT INTO categories (name, icon_svg, color, sort_order)
VALUES ('Design', '<svg ...>', '#8e44ad', 4);

-- New slide for that category
INSERT INTO slides (category_id, eyebrow, title, link_url)
VALUES (4, 'UI/UX Design', 'Complete redesign of enterprise SaaS dashboard', '/projects/design-1');

-- New gallery image
INSERT INTO gallery_images (category_id, image_url, alt_text)
VALUES (4, 'assets/images/design-project.jpg', 'Dashboard redesign screenshot');
```

---

## Features

- **3-column desktop layout** — tabs | animated slider | 2×2 image grid
- **Mobile accordion** — auto-switches at ≤ 640 px
- **AJAX-driven** — zero PHP in templates; clean JSON API
- **Auto-advance** every 5 s (pauses on hover)
- **Keyboard navigation** — ← / → arrow keys
- **Touch swipe** — mobile-friendly
- **Fade animation** on slide change
- **Bootstrap 5** grid + alert components
- **PDO prepared statements** — SQL injection safe
