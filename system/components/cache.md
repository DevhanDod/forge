# Component: Cache

## 1. Purpose
A key-value cache with configurable eviction.

## 2. Interfaces
- get(key) → value or null
- set(key, value)
- delete(key)

## 3. Configuration
- Maximum entries (configurable)
- Eviction policy (NOT SPECIFIED — agent should ask)

## 4. Notes
- Thread safety requirements are unclear
- TTL behavior not defined
