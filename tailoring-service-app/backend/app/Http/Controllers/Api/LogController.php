<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Carbon\Carbon;

class LogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        // Only allow in development mode
        if (!config('app.debug')) {
            return response()->json(['message' => 'Not available in production'], 403);
        }

        $request->validate([
            'date' => 'nullable|date_format:Y-m-d',
            'method' => 'nullable|string|in:GET,POST,PUT,PATCH,DELETE',
            'status' => 'nullable|integer|min:100|max:599',
            'search' => 'nullable|string|max:255',
            'page' => 'nullable|integer|min:1',
            'per_page' => 'nullable|integer|min:1|max:100',
        ]);

        $date = $request->input('date', now()->format('Y-m-d'));
        $method = $request->input('method');
        $status = $request->input('status');
        $search = $request->input('search');
        $page = $request->input('page', 1);
        $perPage = $request->input('per_page', 20);

        $logs = $this->readLogFile($date);
        
        if (empty($logs)) {
            return response()->json([
                'data' => [],
                'meta' => [
                    'current_page' => 1,
                    'per_page' => $perPage,
                    'total' => 0,
                    'total_pages' => 0,
                ],
                'available_dates' => $this->getAvailableDates(),
            ]);
        }

        // Apply filters
        $filteredLogs = $this->applyFilters($logs, $method, $status, $search);

        // Paginate
        $total = count($filteredLogs);
        $totalPages = ceil($total / $perPage);
        $offset = ($page - 1) * $perPage;
        $paginatedLogs = array_slice($filteredLogs, $offset, $perPage);

        return response()->json([
            'data' => $paginatedLogs,
            'meta' => [
                'current_page' => $page,
                'per_page' => $perPage,
                'total' => $total,
                'total_pages' => $totalPages,
            ],
            'available_dates' => $this->getAvailableDates(),
            'filters' => [
                'date' => $date,
                'method' => $method,
                'status' => $status,
                'search' => $search,
            ],
        ]);
    }

    public function show(Request $request, string $requestId): JsonResponse
    {
        // Only allow in development mode
        if (!config('app.debug')) {
            return response()->json(['message' => 'Not available in production'], 403);
        }

        $request->validate([
            'date' => 'nullable|date_format:Y-m-d',
        ]);

        $date = $request->input('date', now()->format('Y-m-d'));
        $logs = $this->readLogFile($date);

        $log = collect($logs)->firstWhere('request_id', $requestId);

        if (!$log) {
            return response()->json(['message' => 'Log entry not found'], 404);
        }

        return response()->json(['data' => $log]);
    }

    public function stats(Request $request): JsonResponse
    {
        // Only allow in development mode
        if (!config('app.debug')) {
            return response()->json(['message' => 'Not available in production'], 403);
        }

        $request->validate([
            'date' => 'nullable|date_format:Y-m-d',
        ]);

        $date = $request->input('date', now()->format('Y-m-d'));
        $logs = $this->readLogFile($date);

        if (empty($logs)) {
            return response()->json([
                'total_requests' => 0,
                'methods' => [],
                'status_codes' => [],
                'average_response_time' => 0,
                'endpoints' => [],
            ]);
        }

        $stats = [
            'total_requests' => count($logs),
            'methods' => [],
            'status_codes' => [],
            'average_response_time' => 0,
            'endpoints' => [],
        ];

        $totalResponseTime = 0;
        $methodCounts = [];
        $statusCounts = [];
        $endpointCounts = [];

        foreach ($logs as $log) {
            // Method stats
            $method = $log['method'] ?? 'UNKNOWN';
            $methodCounts[$method] = ($methodCounts[$method] ?? 0) + 1;

            // Status code stats
            $status = $log['response_status'] ?? 0;
            $statusCounts[$status] = ($statusCounts[$status] ?? 0) + 1;

            // Response time
            if (isset($log['execution_time_ms'])) {
                $totalResponseTime += $log['execution_time_ms'];
            }

            // Endpoint stats
            $path = $log['path'] ?? 'unknown';
            $endpointCounts[$path] = ($endpointCounts[$path] ?? 0) + 1;
        }

        $stats['methods'] = $methodCounts;
        $stats['status_codes'] = $statusCounts;
        $stats['average_response_time'] = count($logs) > 0 ? round($totalResponseTime / count($logs), 2) : 0;
        
        // Get top 10 endpoints
        arsort($endpointCounts);
        $stats['endpoints'] = array_slice($endpointCounts, 0, 10, true);

        return response()->json($stats);
    }

    private function readLogFile(string $date): array
    {
        $logPath = storage_path("logs/api-requests-{$date}.log");
        
        if (!File::exists($logPath)) {
            return [];
        }

        $content = File::get($logPath);
        $lines = explode("\n", trim($content));
        $logs = [];

        foreach ($lines as $line) {
            if (empty($line)) {
                continue;
            }

            // Parse Laravel log format: [timestamp] level: message context
            if (preg_match('/^\[([^\]]+)\] \w+\.\w+: (.+)$/', $line, $matches)) {
                $timestamp = $matches[1];
                $jsonPart = $matches[2];
                
                // Extract JSON from "API Request {json}"
                if (preg_match('/^API Request (.+)$/', $jsonPart, $jsonMatches)) {
                    $decoded = json_decode($jsonMatches[1], true);
                    if ($decoded !== null) {
                        $decoded['log_timestamp'] = $timestamp;
                        $logs[] = $decoded;
                    }
                }
            }
        }

        // Sort by timestamp descending (newest first)
        usort($logs, function ($a, $b) {
            return strcmp($b['timestamp'] ?? '', $a['timestamp'] ?? '');
        });

        return $logs;
    }

    private function applyFilters(array $logs, ?string $method, ?int $status, ?string $search): array
    {
        return array_filter($logs, function ($log) use ($method, $status, $search) {
            // Method filter
            if ($method && ($log['method'] ?? '') !== $method) {
                return false;
            }

            // Status filter
            if ($status && ($log['response_status'] ?? 0) !== $status) {
                return false;
            }

            // Search filter (in URL, path, or request body)
            if ($search) {
                $searchLower = strtolower($search);
                $searchableContent = strtolower(json_encode([
                    $log['url'] ?? '',
                    $log['path'] ?? '',
                    $log['request_body'] ?? [],
                    $log['response_body'] ?? [],
                ]));
                
                if (strpos($searchableContent, $searchLower) === false) {
                    return false;
                }
            }

            return true;
        });
    }

    private function getAvailableDates(): array
    {
        $logDir = storage_path('logs');
        $files = File::glob($logDir . '/api-requests-*.log');
        $dates = [];

        foreach ($files as $file) {
            if (preg_match('/api-requests-(\d{4}-\d{2}-\d{2})\.log$/', basename($file), $matches)) {
                $dates[] = $matches[1];
            }
        }

        rsort($dates); // Most recent first
        return $dates;
    }
}