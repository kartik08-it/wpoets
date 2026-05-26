<?php
/**
 * API – Categories
 * Endpoints:
 *   GET    /api/categories.php          – list all
 *   GET    /api/categories.php?id=1     – get one
 *   POST   /api/categories.php          – create
 *   PUT    /api/categories.php?id=1     – update
 *   DELETE /api/categories.php?id=1     – delete
 */

require_once __DIR__ . '/../includes/config.php';
require_once __DIR__ . '/../includes/helpers.php';

setCORSHeaders();

$method = $_SERVER['REQUEST_METHOD'];
$id     = isset($_GET['id']) ? (int) $_GET['id'] : null;
$db     = getDB();

switch ($method) {

    // ── LIST / GET ONE ──────────────────────────────────────────────────────
    case 'GET':
        if ($id) {
            $stmt = $db->prepare('SELECT * FROM categories WHERE id = ?');
            $stmt->execute([$id]);
            $row = $stmt->fetch();
            $row ? jsonResponse($row) : jsonError('Category not found', 404);
        }

        $rows = $db->query(
            'SELECT * FROM categories ORDER BY sort_order ASC, id ASC'
        )->fetchAll();
        jsonResponse($rows);

    // ── CREATE ───────────────────────────────────────────────────────────────
    case 'POST':
        $body = getRequestBody();
        $name = trim($body['name'] ?? '');

        if ($name === '') {
            jsonError('Field "name" is required');
        }

        $stmt = $db->prepare(
            'INSERT INTO categories (name, sort_order) VALUES (?, ?)'
        );
        $stmt->execute([$name, (int) ($body['sort_order'] ?? 0)]);

        jsonResponse([
            'id'         => (int) $db->lastInsertId(),
            'name'       => $name,
            'sort_order' => (int) ($body['sort_order'] ?? 0),
        ], 201);

    // ── UPDATE ───────────────────────────────────────────────────────────────
    case 'PUT':
        if (!$id) jsonError('ID is required for update');

        $body = getRequestBody();
        $name = trim($body['name'] ?? '');

        if ($name === '') {
            jsonError('Field "name" is required');
        }

        $stmt = $db->prepare(
            'UPDATE categories SET name = ?, sort_order = ? WHERE id = ?'
        );
        $stmt->execute([$name, (int) ($body['sort_order'] ?? 0), $id]);

        if ($stmt->rowCount() === 0) {
            jsonError('Category not found or no changes made', 404);
        }

        jsonResponse(['id' => $id, 'name' => $name, 'sort_order' => (int) ($body['sort_order'] ?? 0)]);

    // ── DELETE ───────────────────────────────────────────────────────────────
    case 'DELETE':
        if (!$id) jsonError('ID is required for delete');

        $stmt = $db->prepare('DELETE FROM categories WHERE id = ?');
        $stmt->execute([$id]);

        $stmt->rowCount()
            ? jsonResponse(['deleted' => true, 'id' => $id])
            : jsonError('Category not found', 404);

    default:
        jsonError('Method not allowed', 405);
}
