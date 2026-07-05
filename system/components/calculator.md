# Component: Calculator

## 1. Purpose
A simple arithmetic calculator library. Used to test the Forge
autonomous build pipeline. Deliberately simple so failures are
easy to diagnose.

## 2. Interfaces

### Input
- Two operands: int64_t a, int64_t b
- Operation enum: ADD, SUBTRACT, MULTIPLY, DIVIDE

### Output
- std::expected<int64_t, std::string>
- Error string on division by zero or overflow

## 3. Data Structures

```cpp
enum class Operation { ADD, SUBTRACT, MULTIPLY, DIVIDE };

struct CalcRequest {
    int64_t a;
    int64_t b;
    Operation op;
};

struct CalcResult {
    std::expected<int64_t, std::string> value;
};
```

## 4. Algorithms

### calculate(CalcRequest req) → CalcResult
- ADD: return a + b (check overflow)
- SUBTRACT: return a - b (check overflow)
- MULTIPLY: return a * b (check overflow)
- DIVIDE: if b == 0 return error("division by zero"), else return a / b

### Overflow detection
Use __builtin_add_overflow, __builtin_sub_overflow, __builtin_mul_overflow
for safe arithmetic. Return error("overflow") on overflow.

## 5. Error Handling
| Failure | Detection | Response |
|---|---|---|
| Division by zero | b == 0 for DIVIDE | Return error("division by zero") |
| Integer overflow | builtin overflow check | Return error("integer overflow") |

## 6. Performance Contracts
- All operations: < 1μs
- No heap allocation
- No exceptions

## 7. Files to Create
- src/calculator/calculator.hpp (header with CalcRequest, CalcResult, Operation, calculate())
- src/calculator/calculator.cpp (implementation)
- src/calculator/CMakeLists.txt (library target)
- tests/calculator/CMakeLists.txt (test target)

## 8. Test Scenarios

### Happy Path
- ADD: 2 + 3 = 5
- SUBTRACT: 10 - 7 = 3
- MULTIPLY: 6 * 7 = 42
- DIVIDE: 100 / 4 = 25

### Error Cases
- DIVIDE: 1 / 0 → error("division by zero")
- ADD: INT64_MAX + 1 → error("integer overflow")
- MULTIPLY: INT64_MAX * 2 → error("integer overflow")

### Boundary Cases
- ADD: 0 + 0 = 0
- MULTIPLY: anything * 0 = 0
- DIVIDE: 0 / 5 = 0
- SUBTRACT: 5 - 5 = 0
- ADD: -1 + 1 = 0
- MULTIPLY: -1 * -1 = 1
