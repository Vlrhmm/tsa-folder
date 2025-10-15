<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class LogApiRequests
{
    public function handle(Request $request, Closure $next): Response
    {
        // Skip logging during tests
        if (app()->runningUnitTests()) {
            return $next($request);
        }

        // Only log in development/debug mode
        if (!config('app.debug') || !config('logging.api_requests.enabled', true)) {
            return $next($request);
        }

        // Skip logging for certain endpoints to prevent recursion/noise
        $skipPaths = ['/health', '/logs', '/logs/', '/up'];
        foreach ($skipPaths as $skipPath) {
            if (str_starts_with($request->path(), ltrim($skipPath, '/'))) {
                return $next($request);
            }
        }

        $startTime = microtime(true);
        $startMemory = memory_get_usage(true);
        
        // Generate unique request ID
        $requestId = Str::uuid()->toString();
        $request->attributes->set('request_id', $requestId);

        // Capture request data
        $requestData = $this->captureRequestData($request, $requestId);
        
        // Process request
        $response = $next($request);
        
        // Calculate metrics
        $executionTime = round((microtime(true) - $startTime) * 1000, 2); // ms
        $memoryUsage = memory_get_usage(true) - $startMemory;
        
        // Capture response data
        $responseData = $this->captureResponseData($response, $executionTime, $memoryUsage);
        
        // Merge and log
        $logData = array_merge($requestData, $responseData);
        
        Log::channel('api-requests')->info('API Request', $logData);
        
        return $response;
    }

    private function captureRequestData(Request $request, string $requestId): array
    {
        $user = auth()->user();
        
        $data = [
            'request_id' => $requestId,
            'timestamp' => now()->toISOString(),
            'method' => $request->method(),
            'url' => $request->fullUrl(),
            'path' => $request->path(),
            'ip' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'user_id' => $user?->id,
            'user_type' => $user?->user_type,
        ];

        // Log headers (excluding sensitive ones)
        $sensitiveHeaders = ['authorization', 'cookie', 'x-api-key'];
        $headers = collect($request->headers->all())
            ->reject(function ($value, $key) use ($sensitiveHeaders) {
                return in_array(strtolower($key), $sensitiveHeaders);
            })
            ->toArray();
        
        if (!empty($headers)) {
            $data['headers'] = $headers;
        }

        // Log request body if enabled
        if (config('logging.api_requests.log_request_body', true)) {
            $requestBody = $this->getRequestBody($request);
            if (!empty($requestBody)) {
                $data['request_body'] = $requestBody;
            }
        }

        // Log file information for multipart requests
        if (count($request->allFiles()) > 0) {
            $data['files'] = $this->getFileInfo($request);
        }

        return $data;
    }

    private function captureResponseData(Response $response, float $executionTime, int $memoryUsage): array
    {
        $data = [
            'response_status' => $response->getStatusCode(),
            'execution_time_ms' => $executionTime,
            'memory_usage_bytes' => $memoryUsage,
        ];

        // Log response headers
        $responseHeaders = collect($response->headers->all())
            ->reject(function ($value, $key) {
                return in_array(strtolower($key), ['set-cookie']);
            })
            ->toArray();
            
        if (!empty($responseHeaders)) {
            $data['response_headers'] = $responseHeaders;
        }

        // Log response body if enabled
        if (config('logging.api_requests.log_response_body', true)) {
            $responseBody = $this->getResponseBody($response);
            if (!empty($responseBody)) {
                $data['response_body'] = $responseBody;
            }
        }

        return $data;
    }

    private function getRequestBody(Request $request): ?array
    {
        // Get all input except files
        $body = $request->except([]);
        
        // Remove sensitive fields
        $sensitiveFields = ['password', 'password_confirmation', 'token', 'api_key'];
        foreach ($sensitiveFields as $field) {
            if (isset($body[$field])) {
                $body[$field] = '[REDACTED]';
            }
        }

        return !empty($body) ? $body : null;
    }

    private function getFileInfo(Request $request): array
    {
        $files = [];
        
        foreach ($request->allFiles() as $key => $uploadedFiles) {
            if (is_array($uploadedFiles)) {
                $files[$key] = [];
                foreach ($uploadedFiles as $index => $file) {
                    $files[$key][$index] = [
                        'original_name' => $file->getClientOriginalName(),
                        'mime_type' => $file->getMimeType(),
                        'size' => $file->getSize(),
                    ];
                }
            } else {
                $files[$key] = [
                    'original_name' => $uploadedFiles->getClientOriginalName(),
                    'mime_type' => $uploadedFiles->getMimeType(),
                    'size' => $uploadedFiles->getSize(),
                ];
            }
        }

        return $files;
    }

    private function getResponseBody(Response $response): ?array
    {
        $content = $response->getContent();
        
        // Only log JSON responses
        if ($response->headers->get('content-type') && 
            str_contains($response->headers->get('content-type'), 'application/json')) {
            
            $decoded = json_decode($content, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                // Limit response size for logging
                if (strlen($content) > 10000) { // 10KB limit
                    return ['message' => 'Response too large to log', 'size' => strlen($content)];
                }
                return $decoded;
            }
        }

        return null;
    }
}