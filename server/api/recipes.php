<?php
require_once '../config/database.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$db = getDbConnection();
if (!$db) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed']);
    exit;
}

try {
    $stmt = $db->query('SELECT storage_id, title, description, steps, ingredients, imgBase64 FROM recipes ORDER BY updated_at DESC');
    $recipes = array_map(function ($recipe) {
        return [
            'id' => (int) $recipe['storage_id'],
            'title' => $recipe['title'],
            'description' => $recipe['description'],
            'steps' => json_decode($recipe['steps'], true) ?: [],
            'ingredients' => json_decode($recipe['ingredients'], true) ?: [],
            'imgBase64' => $recipe['imgBase64']
        ];
    }, $stmt->fetchAll());

    echo json_encode(['success' => true, 'recipes' => $recipes]);
} catch (Exception $exception) {
    http_response_code(500);
    echo json_encode(['error' => 'Could not retrieve recipes']);
}
?>