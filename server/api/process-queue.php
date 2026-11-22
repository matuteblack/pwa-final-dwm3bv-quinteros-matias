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

if (!is_array($data) || !isset($data['actions']) || !is_array($data['actions'])) {
    http_response_code(400);
    echo json_encode(['error' => 'JSON inválido o faltan las acciones']);
    exit;
}

$db = getDbConnection();
if (!$db) {
    http_response_code(500);
    echo json_encode(['error' => 'No se pudo conectar con la base de datos']);
    exit;
}

$actions = $data['actions'];

const ALLOWED_ACTIONS = ['insert', 'update', 'delete'];
const TITLE_PATTERN = '/^[\p{L}\p{N} .,\'()\-]+$/u';
const IMAGE_PATTERN = '#^(data:image/[a-z0-9.+-]+;base64,|/img/)#i';

/**
 * Valida el contenido de una receta.
 * @return array Mensajes de error indexados por campo; vacío si la receta es válida
 */
function validateRecipe($recipe) {
    if (!is_array($recipe)) {
        return ['recipe' => 'Los datos de la receta no son válidos.'];
    }

    $errors = [];

    $title = isset($recipe['title']) && is_string($recipe['title']) ? trim($recipe['title']) : '';
    if ($title === '') {
        $errors['title'] = 'El título es obligatorio.';
    } elseif (mb_strlen($title) < 3 || mb_strlen($title) > 100) {
        $errors['title'] = 'El título debe tener entre 3 y 100 caracteres.';
    } elseif (!preg_match(TITLE_PATTERN, $title)) {
        $errors['title'] = "El título sólo admite letras, números, espacios y los signos . , ' ( ) -";
    }

    $description = $recipe['description'] ?? '';
    if (!is_string($description) || trim($description) === '') {
        $errors['description'] = 'La descripción es obligatoria.';
    } elseif (mb_strlen(trim($description)) > 1000) {
        $errors['description'] = 'La descripción no puede superar los 1000 caracteres.';
    }

    foreach (['ingredients' => [200, 'ingrediente'], 'steps' => [1000, 'paso']] as $field => [$maxLength, $label]) {
        $items = $recipe[$field] ?? null;
        if (!is_array($items) || count($items) === 0) {
            $errors[$field] = "Debe haber al menos un $label.";
            continue;
        }

        foreach ($items as $item) {
            if (!is_string($item) || trim($item) === '') {
                $errors[$field] = "Hay un $label vacío o inválido.";
                break;
            }
            if (mb_strlen(trim($item)) > $maxLength) {
                $errors[$field] = "Cada $label puede tener hasta $maxLength caracteres.";
                break;
            }
        }
    }

    $image = $recipe['imgBase64'] ?? $recipe['imgUrl'] ?? null;
    if ($image !== null && $image !== '' && (!is_string($image) || !preg_match(IMAGE_PATTERN, $image))) {
        $errors['image'] = 'La imagen no tiene un formato válido.';
    }

    return $errors;
}

/**
 * Valida la estructura de una acción de la cola.
 * @return array Mensajes de error indexados por campo; vacío si la acción es válida
 */
function validateAction($action) {
    if (!is_array($action)) {
        return ['action' => 'La acción no es válida.'];
    }

    $errors = [];
    $recipeId = $action['recipe_id'] ?? null;

    if (!(is_int($recipeId) || (is_string($recipeId) && ctype_digit($recipeId))) || (int) $recipeId <= 0) {
        $errors['recipe_id'] = 'El identificador de la receta no es válido.';
    }

    $type = $action['action'] ?? null;
    if (!is_string($type) || !in_array($type, ALLOWED_ACTIONS, true)) {
        $errors['action'] = 'El tipo de acción no es válido.';
    } elseif ($type !== 'delete') {
        $errors += validateRecipe($action['data'] ?? null);
    }

    return $errors;
}

$results = [];

foreach ($actions as $action) {
    $recipeId = is_array($action) ? ($action['recipe_id'] ?? null) : null;
    $actionType = is_array($action) ? ($action['action'] ?? null) : null;

    $result = [
        'recipe_id' => $recipeId,
        'action' => $actionType,
        'timestamp' => is_array($action) ? ($action['timestamp'] ?? null) : null,
        'status' => 'ok',
        'errors' => (object) []
    ];

    $validationErrors = validateAction($action);
    if (!empty($validationErrors)) {
        $result['status'] = 'rejected';
        $result['errors'] = $validationErrors;
        $results[] = $result;
        continue;
    }

    try {
        $recipe = $action['data'] ?? null;

        switch ($actionType) {
            case 'insert':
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
                    trim($recipe['title']),
                    trim($recipe['description']),
                    json_encode($recipe['steps']),
                    json_encode($recipe['ingredients']),
                    $recipe['imgBase64'] ?? $recipe['imgUrl'] ?? null
                ]);
                break;

            case 'update':
                $sql = "UPDATE recipes SET title = ?, description = ?, steps = ?, ingredients = ?, imgBase64 = ? 
                        WHERE storage_id = ?";
                $stmt = $db->prepare($sql);
                $stmt->execute([
                    trim($recipe['title']),
                    trim($recipe['description']),
                    json_encode($recipe['steps']),
                    json_encode($recipe['ingredients']),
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
    } catch (PDOException $e) {
        // Error transitorio del servidor: la acción debe reintentarse
        error_log('Queue action failed: ' . $e->getMessage());
        $result['status'] = 'failed';
        $result['errors'] = ['server' => 'No se pudo guardar el cambio en la base de datos.'];
    }

    $results[] = $result;
}

$processed = count(array_filter($results, fn($result) => $result['status'] === 'ok'));
$errors = array_values(array_filter($results, fn($result) => $result['status'] !== 'ok'));

echo json_encode([
    'success' => empty($errors),
    'processed' => $processed,
    'errors' => $errors,
    'results' => $results,
    'total_actions' => count($actions)
]);
?>
