<?php
/**
 * Database Configuration
 * Rename this file to config.php and update credentials before deploying.
 */

define('DB_HOST', 'localhost');
define('DB_NAME', 'wpoets_db');
define('DB_USER', 'admin');       // change to your MySQL user
define('DB_PASS', 'password');           // change to your MySQL password
define('DB_CHARSET', 'utf8mb4');

/**
 * Returns a PDO connection (singleton pattern).
 */
function db(): PDO
{
    static $pdo = null;

    if ($pdo === null) {
        $dsn = sprintf(
            'mysql:host=%s;dbname=%s;charset=%s',
            DB_HOST, DB_NAME, DB_CHARSET
        );
        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ];
        try {
            $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
        } catch (PDOException $e) {
            http_response_code(500);
            header('Content-Type: application/json');
            echo json_encode(['error' => 'Database connection failed.']);
            exit;
        }
    }

    return $pdo;
}
