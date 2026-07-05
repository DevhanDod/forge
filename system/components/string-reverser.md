# Component: String Reverser

## 1. Purpose
Reverse strings with special handling for UTF-8 multi-byte characters.

## 2. Interfaces
### Input
- std::string_view input

### Output
- std::string (reversed)

## 3. Algorithm
Reverse the string at the CHARACTER level, not the BYTE level.
For ASCII strings, byte-level and character-level are the same.
For UTF-8, a single character may be 1-4 bytes. Reversing bytes
would corrupt multi-byte characters.

## 4. Error Handling
- Invalid UTF-8 input: return the input unchanged (don't crash)

## 5. Test Scenarios
- "hello" → "olleh"
- "" → ""
- "a" → "a"
- "café" → "éfac" (the é is 2 bytes in UTF-8)
- "\xc3\x28" → "\xc3\x28" (invalid UTF-8 → return unchanged)

## 6. Files to Create
- src/string_reverser/reverser.hpp
- src/string_reverser/reverser.cpp
- src/string_reverser/CMakeLists.txt
