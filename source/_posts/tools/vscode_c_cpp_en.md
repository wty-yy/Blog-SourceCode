---
title: Setting Up a C/C++ Environment in VS Code
hide: true
lang: en
math: true
abbrlink: 40277-en
date: 2024-11-03 20:23:34
index_img:
banner_img:
category:
 - tools
tags:
---
> It has been two months since my last note—I need to keep writing instead of letting business trips, projects, and competitions get in the way 🫠

To prepare for an upcoming C/C++ course project, I need to learn multi-file compilation and CMake. Since I don't want to use Visual Studio (and it isn't available on Linux anyway), let's start by learning how to set up multi-file compilation in VS Code.

## Project Structure
Suppose our directory layout looks like this:
```vim
.
├── include
│   └── test.h
├── test.cpp
└── main.cpp
```

The contents of each file are:
{% spoiler test.h %}
```cpp
#include <iostream>

#ifndef TEST_H
#define TEST_H

class Test {
  public:
    Test(int, int);
    void build(int);
    friend std::ostream& operator << (std::ostream& out, Test& test) {
      out << test.a << ' ' << test.b;
      return out;
    }
  private:
    int a, b;
};

class A {
  public:
    A(int);
    int a = 10;
};
void hello();

#endif
```
{% endspoiler %}

{% spoiler test.cpp %}
```cpp
#include "test.h"

A::A(int a_):a(a_) {}

void hello() {std::printf("hello world\n");}
```
{% endspoiler %}

{% spoiler main.cpp %}
```cpp
#include "test.h"

Test::Test(int a_, int b_):a(a_),b(b_) {}
void Test::build(int a_) {this->a = a_;}

signed main() {
  A a(6);
  Test test(1,2);
  std::cout << test << '\n';
  std::cout << a.a << '\n';
  hello();
  return 0;
}
```
{% endspoiler %}

## VS Code Configuration
We will use the [C/C++ Runner](https://marketplace.visualstudio.com/items?itemName=franneck94.c-cpp-runner) extension. It installs Microsoft's C/C++ extension as a dependency, but provides a simpler execution workflow and makes linking multiple files much easier.

First, open your project folder. After installing the extension, click on any `.cpp` file and you will notice a `.vscode` directory is automatically generated, containing three files: `c_cpp_properties.json`, `launch.json`, and `settings.json`. `settings.json` is the configuration file for C/C++ Runner, where you can customize the `g++` build flags:

```yaml
  "C_Cpp_Runner.compilerArgs": [  // Compiler flags
    "-pthread",  // Cross-platform multithreading support
    "-O3",  // Speed and size optimization
  ],
  "C_Cpp_Runner.linkerArgs": [  // Linker flags
    "-Ipthread",  // Uppercase -I specifies include/library paths (often .so files)
  ],
  "C_Cpp_Runner.includePaths": [  // Header directories to include
    "include/",  // Point to our custom include directory
  ],
```

If you want to suppress compiler warnings, set `enableWarnings` to `false`:
```yaml
  "C_Cpp_Runner.enableWarnings": false,
```

There are two build modes:
1. Build a single file (`C_Cpp_Runner.buildSingleFile`), bound by default to `ctrl+alt+b` (recommended to remap to `alt+f5`). Here we must use the multi-file build below; otherwise `hello()` declared in `test.h` will be undefined.
2. Build the entire folder (`C_Cpp_Runner.buildFolder`), bound by default to `ctrl+k b` (recommended to remap to `f5`).

Once the multi-file build finishes, you can run or debug the program:
1. Run code (`C_Cpp_Runner.runCurrentSelection`), bound by default to `ctrl+alt+r` (recommended to remap to `ctrl+f5`).
2. Debug code (`C_Cpp_Runner.debugCurrentSelection`), bound by default to `ctrl+alt+d` (recommended to remap to `f8`).

So to run the example above, simply press `f5` and then `ctrl+f5`, and you should see the following output:
```vim
1 2
6
hello world
```

> If compilation fails, inspect the emitted build command to spot what went wrong. Here is the build command generated on my machine:
> ```bash
/usr/bin/zsh -c g++ -g3 -O0 -O3 -pthread -Iinclude  -c /home/yy/Coding/course/c++/code_struct_test/main.cpp -o ./build/Debug/main.o && g++  -g3 -O0 -O3 -pthread -Iinclude  -c /home/yy/Coding/course/c++/code_struct_test/test.cpp -o ./build/Debug/test.o && g++  -g3 -O0 -O3 -pthread -Iinclude   ./build/Debug/main.o ./build/Debug/test.o -o ./build/Debug/outDebug -Ipthread
> ```
