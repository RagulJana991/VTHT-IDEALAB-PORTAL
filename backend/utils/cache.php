<?php
/**
 * AICTE IDEA Lab - High Performance Cache Utility
 * Supports APCu (Shared Memory) with fallback to ultra-fast JSON File Cache.
 */

if (!defined('CACHE_DIR')) {
    define('CACHE_DIR', __DIR__ . '/../cache/');
}

if (!file_exists(CACHE_DIR)) {
    @mkdir(CACHE_DIR, 0777, true);
}

class CacheEngine {
    /**
     * Get item from cache
     */
    public static function get($key) {
        $cleanKey = preg_replace('/[^a-zA-Z0-9_\-]/', '_', $key);
        
        // 1. Check APCu cache if available
        if (function_exists('apcu_fetch')) {
            $success = false;
            $data = apcu_fetch($cleanKey, $success);
            if ($success) {
                return $data;
            }
        }
        
        // 2. File-based cache fallback
        $filePath = CACHE_DIR . $cleanKey . '.cache';
        if (file_exists($filePath)) {
            $content = @file_get_contents($filePath);
            if ($content) {
                $payload = @json_decode($content, true);
                if (is_array($payload) && isset($payload['expires_at']) && isset($payload['data'])) {
                    if (time() < $payload['expires_at']) {
                        return $payload['data'];
                    } else {
                        @unlink($filePath); // Expired cache file
                    }
                }
            }
        }
        
        return null;
    }

    /**
     * Set item in cache
     */
    public static function set($key, $data, $ttlSeconds = 300) {
        $cleanKey = preg_replace('/[^a-zA-Z0-9_\-]/', '_', $key);
        
        // 1. APCu cache
        if (function_exists('apcu_store')) {
            @apcu_store($cleanKey, $data, $ttlSeconds);
        }
        
        // 2. File-based cache fallback
        $filePath = CACHE_DIR . $cleanKey . '.cache';
        $payload = [
            'expires_at' => time() + $ttlSeconds,
            'created_at' => time(),
            'data' => $data
        ];
        
        @file_put_contents($filePath, json_encode($payload, JSON_UNESCAPED_UNICODE), LOCK_EX);
        return true;
    }

    /**
     * Remove key or clear all cache
     */
    public static function delete($key = null) {
        if ($key === null) {
            // Clear all
            if (function_exists('apcu_clear_cache')) {
                @apcu_clear_cache();
            }
            $files = glob(CACHE_DIR . '*.cache');
            if ($files) {
                foreach ($files as $file) {
                    @unlink($file);
                }
            }
            return true;
        }

        $cleanKey = preg_replace('/[^a-zA-Z0-9_\-]/', '_', $key);
        if (function_exists('apcu_delete')) {
            @apcu_delete($cleanKey);
        }
        $filePath = CACHE_DIR . $cleanKey . '.cache';
        if (file_exists($filePath)) {
            @unlink($filePath);
        }
        return true;
    }

    /**
     * Get from cache or execute callback to fetch and store
     */
    public static function remember($key, $ttlSeconds, callable $callback) {
        $cached = self::get($key);
        if ($cached !== null) {
            return $cached;
        }

        $freshData = call_user_func($callback);
        if ($freshData !== null) {
            self::set($key, $freshData, $ttlSeconds);
        }
        return $freshData;
    }
}
