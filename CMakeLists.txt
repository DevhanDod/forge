cmake_minimum_required(VERSION 3.28)
project(ForgeTest LANGUAGES CXX)
set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Google Test
include(FetchContent)
FetchContent_Declare(
    googletest
    GIT_REPOSITORY https://github.com/google/googletest.git
    GIT_TAG v1.14.0
)
FetchContent_MakeAvailable(googletest)
enable_testing()

# Components will be added by Forge agents
# add_subdirectory(src/calculator)
# add_subdirectory(tests/calculator)
