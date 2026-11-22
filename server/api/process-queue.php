<?php
require_once '../config/database.php';

// Encabezados CORS
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Gestionar solicitud preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

// Obtener datos de entrada
$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (!$data || !isset($data['actions'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid JSON or missing actions']);
    exit;
}

$db = getDbConnection();
if (!$db) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed']);
    exit;
}

$actions = $data['actions'];
$processed = 0;
$errors = [];

function validateRecipe($recipe) {
    if (!is_array($recipe)) {
        return 'Recipe data is invalid';
    }

    if (!isset($recipe['title']) || !is_string($recipe['title']) || trim($recipe['title']) === '' || strlen($recipe['title']) > 255) {
        return 'Title is required and must contain at most 255 characters';
    }

    if (isset($recipe['description']) && (!is_string($recipe['description']) || strlen($recipe['description']) > 5000)) {
        return 'Description is invalid';
    }

    foreach (['ingredients', 'steps'] as $field) {
        if (!isset($recipe[$field]) || !is_array($recipe[$field]) || count($recipe[$field]) === 0) {
            return ucfirst($field) . ' must contain at least one item';
        }

        foreach ($recipe[$field] as $item) {
            if (!is_string($item) || trim($item) === '' || strlen($item) > 1000) {
                return ucfirst($field) . ' contain an invalid item';
            }
        }
    }

    return null;
}

foreach ($actions as $action) {
    if (!isset($action['recipe_id']) || !isset($action['action'])) {
        continue;
    }
    
    try {
        $recipeId = $action['recipe_id'];
        $actionType = $action['action'];
        
        switch ($actionType) {
            case 'insert':
                if (!isset($action['data'])) break;
                $recipe = $action['data'];
                $validationError = validateRecipe($recipe);
                if ($validationError) {
                    throw new InvalidArgumentException($validationError);
                }
                
                $sql = "INSERT INTO recipes (storage_id, title, description, steps, ingredients, imgBase64) 
                    VALUES (?, ?, ?, ?, ?, ?)
                    ON DUPLICATE KEY UPDATE
                        title = VALUES(title),
                        description = VALUES(description),
                        steps = VALUES(steps),
                        ingredients = VALUES(ingredients),
                        imgBase64 = VALUES(imgBase64)";
                $stmt = $db->prepare($sql);
                $stmt->execute([
                    $recipeId,
                    $recipe['title'],
                    $recipe['description'] ?? '',
                    json_encode($recipe['steps'] ?? []),
                    json_encode($recipe['ingredients'] ?? []),
                    $recipe['imgBase64'] ?? $recipe['imgUrl'] ?? null
                ]);
                break;
                
            case 'update':
                if (!isset($action['data'])) break;
                $recipe = $action['data'];
                $validationError = validateRecipe($recipe);
                if ($validationError) {
                    throw new InvalidArgumentException($validationError);
                }
                
                $sql = "UPDATE recipes SET title = ?, description = ?, steps = ?, ingredients = ?, imgBase64 = ? 
                        WHERE storage_id = ?";
                $stmt = $db->prepare($sql);
                $stmt->execute([
                    $recipe['title'],
                    $recipe['description'] ?? '',
                    json_encode($recipe['steps'] ?? []),
                    json_encode($recipe['ingredients'] ?? []),
                    $recipe['imgBase64'] ?? $recipe['imgUrl'] ?? null,
                    $recipeId
                ]);
                break;
                
            case 'delete':
                $sql = "DELETE FROM recipes WHERE storage_id = ?";
                $stmt = $db->prepare($sql);
                $stmt->execute([$recipeId]);
                break;
        }
        
        $processed++;
        
    } catch (Exception $e) {
        $errors[] = [
            'recipe_id' => $recipeId ?? 'unknown',
            'action' => $actionType ?? 'unknown',
            'error' => $e->getMessage()
        ];
    }
}

echo json_encode([
    'success' => empty($errors),
    'processed' => $processed,
    'errors' => $errors,
    'total_actions' => count($actions)
]);
?>
