<?php
/**
 * api/showcase.php
 * Returns all active categories, their slides, and gallery image as JSON.
 *
 * GET /api/showcase.php
 */

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

require_once __DIR__ . '/../includes/config.php';

try {
    $pdo = db();

    /* ── Fetch categories ───────────────────────────────── */
    $catSql = 'SELECT id, name, icon_svg, color, sort_order
               FROM categories
               WHERE is_active = 1
               ORDER BY sort_order ASC';

    $catStmt   = $pdo->query($catSql);
    $categories = $catStmt->fetchAll();

    if (empty($categories)) {
        echo json_encode(['success' => true, 'data' => []]);
        exit;
    }

    $catIds = array_column($categories, 'id');
    $placeholders = implode(',', array_fill(0, count($catIds), '?'));

    /* ── Fetch slides ───────────────────────────────────── */
    $slideSql = "SELECT id, category_id, eyebrow, title, link_url, link_label, sort_order
                 FROM slides
                 WHERE is_active = 1 AND category_id IN ($placeholders)
                 ORDER BY category_id ASC, sort_order ASC";

    $slideStmt = $pdo->prepare($slideSql);
    $slideStmt->execute($catIds);
    $allSlides = $slideStmt->fetchAll();

    /* ── Fetch gallery image ────────────────────────────── */
    $imgSql = "SELECT id, category_id, image_url, alt_text, sort_order
               FROM gallery_images
               WHERE is_active = 1 AND category_id IN ($placeholders)
               ORDER BY category_id ASC, sort_order ASC";

    $imgStmt = $pdo->prepare($imgSql);
    $imgStmt->execute($catIds);
    $allImages = $imgStmt->fetchAll();

    /* ── Index by category_id ───────────────────────────── */
    $slidesByCat = [];
    foreach ($allSlides as $s) {
        $slidesByCat[(int)$s['category_id']][] = $s;
    }

    $imageByCat = [];
    foreach ($allImages as $img) {
        $imageCatId = (int)$img['category_id'];
        if (!isset($imageByCat[$imageCatId])) {
            $imageByCat[$imageCatId] = $img;
        }
    }

    /* ── Build response ─────────────────────────────────── */
    $result = [];
    foreach ($categories as $cat) {
        $cid = (int)$cat['id'];
        $result[] = [
            'id'        => $cid,
            'name'      => $cat['name'],
            'icon_svg'  => $cat['icon_svg'],
            'color'     => $cat['color'],
            'slides'    => $slidesByCat[$cid] ?? [],
            'image'     => $imageByCat[$cid] ?? null,
        ];
    }

    echo json_encode(['success' => true, 'data' => $result], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
