<?php
/**
 * API – Slides
 * Endpoints:
 *   GET    /api/slides.php              – list all slides
 *   GET    /api/slides.php?id=1         – single slide
 *   POST   /api/slides.php              – create slide in an existing category
 *   PUT    /api/slides.php?id=1         – update slide
 *   DELETE /api/slides.php?id=1         – delete slide
 */

require_once __DIR__ . '/../includes/config.php';
require_once __DIR__ . '/../includes/helpers.php';

setCORSHeaders();

$db = db();
$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? (int) $_GET['id'] : 0;

function categoryExists(PDO $db, int $categoryId): bool
{
    $stmt = $db->prepare('SELECT 1 FROM categories WHERE id = ?');
    $stmt->execute([$categoryId]);
    return (bool) $stmt->fetchColumn();
}

function fetchSlide(PDO $db, int $id): array|false
{
    $stmt = $db->prepare(
        'SELECT s.*, c.name AS category_name
         FROM slides s
         JOIN categories c ON c.id = s.category_id
         WHERE s.id = ?'
    );
    $stmt->execute([$id]);
    return $stmt->fetch();
}

function nextSortOrder(PDO $db, int $categoryId): int
{
    $stmt = $db->prepare('SELECT COALESCE(MAX(sort_order), 0) + 1 FROM slides WHERE category_id = ?');
    $stmt->execute([$categoryId]);
    return (int) $stmt->fetchColumn();
}

switch ($method) {
    case 'GET':
        if ($id > 0) {
            $slide = fetchSlide($db, $id);
            $slide ? jsonResponse($slide) : jsonError('Slide not found', 404);
        }

        $rows = $db->query(
            'SELECT s.*, c.name AS category_name
             FROM slides s
             JOIN categories c ON c.id = s.category_id
             WHERE s.is_active = 1
             ORDER BY c.sort_order ASC, s.sort_order ASC, s.id ASC'
        )->fetchAll();

        jsonResponse($rows);

    case 'POST':
        $body = getRequestBody();
        $categoryId = (int) ($body['category_id'] ?? 0);
        $eyebrow = trim($body['eyebrow'] ?? '');
        $title = trim($body['title'] ?? '');
        $linkUrl = trim($body['link_url'] ?? '#');
        $linkLabel = trim($body['link_label'] ?? 'Learn More');
        $sortOrder = array_key_exists('sort_order', $body)
            ? (int) $body['sort_order']
            : nextSortOrder($db, $categoryId);

        if ($categoryId <= 0) jsonError('"category_id" is required');
        if ($eyebrow === '') jsonError('"eyebrow" is required');
        if ($title === '') jsonError('"title" is required');
        if (!categoryExists($db, $categoryId)) jsonError('Category not found', 404);

        $stmt = $db->prepare(
            'INSERT INTO slides (category_id, eyebrow, title, link_url, link_label, sort_order, is_active)
             VALUES (?, ?, ?, ?, ?, ?, 1)'
        );
        $stmt->execute([$categoryId, $eyebrow, $title, $linkUrl ?: '#', $linkLabel ?: 'Learn More', $sortOrder]);

        $created = fetchSlide($db, (int) $db->lastInsertId());
        jsonResponse($created, 201);

    case 'PUT':
        if ($id <= 0) {
            jsonError('ID is required for update');
        }

        $existingSlide = fetchSlide($db, $id);
        if (!$existingSlide) {
            jsonError('Slide not found', 404);
        }

        $body = getRequestBody();
        $categoryId = (int) ($body['category_id'] ?? 0);
        $eyebrow = trim($body['eyebrow'] ?? '');
        $title = trim($body['title'] ?? '');
        $linkUrl = trim($body['link_url'] ?? '#');
        $linkLabel = trim($body['link_label'] ?? 'Learn More');
        if (array_key_exists('sort_order', $body)) {
            $sortOrder = (int) $body['sort_order'];
        } elseif ((int) $existingSlide['category_id'] !== $categoryId) {
            $sortOrder = nextSortOrder($db, $categoryId);
        } else {
            $sortOrder = (int) $existingSlide['sort_order'];
        }

        if ($categoryId <= 0) jsonError('"category_id" is required');
        if ($eyebrow === '') jsonError('"eyebrow" is required');
        if ($title === '') jsonError('"title" is required');
        if (!categoryExists($db, $categoryId)) jsonError('Category not found', 404);

        $stmt = $db->prepare(
            'UPDATE slides
             SET category_id = ?, eyebrow = ?, title = ?, link_url = ?, link_label = ?, sort_order = ?
             WHERE id = ?'
        );
        $stmt->execute([$categoryId, $eyebrow, $title, $linkUrl ?: '#', $linkLabel ?: 'Learn More', $sortOrder, $id]);

        jsonResponse(fetchSlide($db, $id));

    case 'DELETE':
        if ($id <= 0) {
            jsonError('ID is required for delete');
        }

        $stmt = $db->prepare('DELETE FROM slides WHERE id = ?');
        $stmt->execute([$id]);

        if ($stmt->rowCount() === 0) {
            jsonError('Slide not found', 404);
        }

        jsonResponse(['deleted' => true, 'id' => $id]);

    default:
        jsonError('Method not allowed', 405);
}
