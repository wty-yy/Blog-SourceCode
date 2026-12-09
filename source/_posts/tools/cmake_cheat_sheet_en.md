---
title: CMake Cheat Sheet
hide: true
lang: en
math: true
abbrlink: 63366-en
date: 2026-02-08 16:03:53
index_img:
banner_img:
category:
tags:
---

A systematic walkthrough is covered in [Introduction to CMake](/posts/50507-en/). This cheat sheet focuses on standalone examples and documents the exact usage of the CMake functions involved.

> [Modern CMake CN](https://modern-cmake-cn.github.io/Modern-CMake-zh_CN/)

# Configuring CMake in VS Code

Default C++ include path resolution in VS Code is often inaccurate. You can generate a `compile_commands.json` file via CMake to supply exact compilation paths:

```bash
cmake -DCMAKE_BUILD_TYPE=Release -DCMAKE_EXPORT_COMPILE_COMMANDS=on -B build
```

The generated compilation database can be found at `build/compile_commands.json`. Press `Ctrl+Shift+P` and run `Edit Configuration JSON` to generate a configuration template, then add the `compileCommands` array with the relative paths to your generated files. Here is an example template:

```json
{
    "configurations": [
        {
            "name": "Linux",
            "defines": [],
            "compilerPath": "/usr/bin/clang",  // Optional: gcc; clang generally offers slightly faster IntelliSense parsing if installed
            "intelliSenseMode": "linux-clang-x64",
            "cppStandard": "c++17",
            "compileCommands": [  // Add paths to the generated compile_commands.json files
                "${workspaceFolder}/deploy/robots/g1_bfm/build/compile_commands.json",
                "${workspaceFolder}/deploy/robots/g1/build/compile_commands.json",
                "${workspaceFolder}/deploy/robots/go2/build/compile_commands.json"
            ]
        }
    ],
    "version": 4
}
```

# Demo1 - Simple

A minimal standalone project demonstrating library creation, structured as follows:
```bash
❯ tree
.
├── CMakeLists.txt
├── include
│   ├── gdb.hpp
│   └── mylib.hpp
└── src
    ├── main.cpp
    └── mylib.cpp
```

{% spoiler "Simple Proj" %}
**CMakeLists.txt**
```cmake
cmake_minimum_required(VERSION 3.15)
set(CMAKE_CXX_STANDARD 20)

project(
    Simple
    VERSION 1.0
    LANGUAGES CXX
    DESCRIPTION "Project 2 Example"
)

# INTERFACE library produces no library artifact; compiled directly into the executable
add_library(MyMath INTERFACE)
target_include_directories(MyMath INTERFACE include)

# MyLib builds a static library (STATIC is the default)
add_library(MyLib STATIC src/mylib.cpp)
# add_library(MyLib SHARED src/mylib.cpp)
target_include_directories(MyLib PRIVATE include)

# Executable
add_executable(simple src/main.cpp)
# Link libraries
target_link_libraries(simple PRIVATE MyMath MyLib)
```

**main.cpp**
```cpp
#include <cstdio>
#include <iostream>

#include "gdb.hpp"
#include "mylib.hpp"


int main() {
    int a = 32;
    int b = 24;

    int g(gcd(a, b)), l(lcm(a, b));
    printf("gcd(%d, %d) = %d\n", a, b, g);
    printf("lcm(%d, %d) = %d\n", a, b, l);

    printf("%d + %d = %d\n", a, b, mylib::add(a, b));

    return 0;
}
```
**mylib.cpp**
```cpp
#include "mylib.hpp"

template<typename T>
T mylib::add(T a, T b) {
    return a + b;
}

// Explicit template instantiation
template int mylib::add<int>(int a, int b);
template double mylib::add<double>(double a, double b);
```

**gdb.hpp**
```cpp
#pragma once

template<typename T>
T gcd(T a, T b) {
    return b == 0 ? a : gcd(b, a % b);
}

template<typename T>
T lcm(T a, T b) {
    return (a / gcd(a, b)) * b;
}
```

**mylib.hpp**
```cpp
#pragma once

namespace mylib {
    template<typename T>
    T add(T a, T b);
}
```
{% endspoiler %}
