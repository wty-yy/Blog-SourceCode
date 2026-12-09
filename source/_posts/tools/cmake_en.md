---
title: Getting Started with CMake
hide: true
lang: en
math: true
category:
  - tools
abbrlink: 50507-en
date: 2024-11-04 20:44:35
index_img:
banner_img:
tags:
---

# Getting Started with CMake
> Reference tutorials: [YouTube-Simplified CMake Tutorial](https://www.youtube.com/watch?v=mKZ-i-UfGgQ&t=932s), [Codevion vimwiki-Modern Simple CMake Tutorial](https://codevion.github.io/#!cpp/cmake.md). All code used in these notes is bundled in [GitHub - cmake_tutorial.7z](/file/tools/cmake_tutorial.7z).

CMake can handle the build process for complex projects. Building a C++ project typically involves:
1. A main entry point containing `main()`;
2. Multiple `*.cpp` source files compiled together (implementing the declarations from header files);
3. Multiple `*.h` header files;
4. Multiple shared/static libraries (`*.so`);
5. Compiler flags such as `-pthread`, `-O2`, `-O3`, etc.
Below, we will walk through each of these step by step in VS Code on Ubuntu 22.04:

## Compiling a Single File
First, create an empty folder and add a `main.cpp` file inside it:
```cpp
#include <iostream>

int main() {
  std::cout << "Hello world\n";
  return 0;
}
```

The simplest way to compile and run it is directly in the terminal with `g++`:
```bash
g++ main.cpp -o main && ./main
```

Now let's accomplish the same thing with CMake. Create a `CMakeLists.txt` file in the same directory as `main.cpp`:
```cmake
cmake_minimum_required(VERSION 3.10)  # Minimum required CMake version
set(CMAKE_CXX_STANDARD 17)  # C++ standard to use
set(CMAKE_CXX_STANDARD_REQUIRED ON)

project(hello VERSION 1.0)  # Project name and version number
add_executable(hi main.cpp)  # Executable name (target) and source files [file1, file2, ...]
```

The single line doing the actual work specifies the output executable name and the `.cpp` files to compile together:
```cmake
add_executable(hi main.cpp)  # Executable name (target) and source files [file1, file2, ...]
```

There are two ways to build with CMake:
1. VS Code extensions: Install the CMake, CMake Tools, and CMake Highlight extensions in VS Code. Pressing `ctrl+f5` prompts you to choose a `g++` compiler—pick one, and press `ctrl+f5` again. CMake creates a `build` folder containing the compiled `hi` executable, and the program output appears at the bottom. (By default, CMake opens the Output panel in the right Workbench sidebar, which can be annoying. You can drag the Output icon from the top of the right sidebar down into the bottom Panel so it doesn't pop up on the right every time.)
2. Terminal: First create a new directory with `mkdir my_build`, navigate into it with `cd my_build`, and run `cmake ..` to generate the build cache files. Then run `make` to compile, which produces the `hi` executable that you can run with `./hi`:
```bash
mkdir my_build
cd my_build
cmake .. && make && ./hi  # Configure CMake cache, compile, and run
```

## Adding Header Files
Create an `include/` folder next to `main.cpp`, and create an `include/bar.h` header file inside it:
```cpp
#pragma once
#include <iostream>

class Bar {
  public:
    inline void foo() {
      std::cout << "Foo!\n";
    }
};
```
In `CMakeLists.txt`, add the following line right below `add_executable(hi main.cpp)`:
```cmake
target_include_directories(hi PUBLIC ${CMAKE_CURRENT_SOURCE_DIR}/include)  # Target, visibility, header directory
```
Here, `PUBLIC` specifies the visibility of the header files for the current target. There are three options (this generally only matters for multi-level target dependencies; for most cases, `PUBLIC` is all you need):
1. `PRIVATE`: Only the target's `*.cpp` implementation files use the headers;
2. `INTERFACE`: Only the target's `*.h` header files (and downstream consumers) use the headers;
3. `PUBLIC`: Both use them.

After updating `CMakeLists.txt`, update `main.cpp` as follows:
```cpp
#include <iostream>
#include "bar.h"

int main() {
  std::cout << "Hello world\n";
  Bar().foo();
  return 0;
}
```

Compiling and running with `ctrl+f5` works, though VS Code's IntelliSense might still fail to locate `#include "bar.h"`. To configure the include path manually, press `ctrl+shift+p`, type `c/c++ ui`, and open `C/C++: Edit Configurations (UI)`. Under Include path, you'll see `${workspaceFolder}/**` is already added, which recursively searches for header files inside the workspace (if headers live outside the workspace, you'll need to add their paths manually).

## Adding Libraries
### Creating a Library Manually
Let's create a new `bar/` folder, move `include/bar.h` into it, and add `bar/bar.cpp` to define the declared member function. The directory layout looks like this:
```bash
.
├── bar
│   ├── bar.cpp
│   ├── CMakeLists.txt
│   └── include
│       └── bar.h
└── main.cpp
```
Here are the contents of each file:
{% spoiler "bar.cpp" %}
```cpp
#include "bar.h"

void Bar::show() {
  std::cout << "print in bar.cpp\n";
}
```
{% endspoiler %}

{% spoiler "bar.h" %}
```cpp
#pragma once
#include <iostream>

class Bar {
  public:
    inline void foo() {
      std::cout << "Foo!\n";
    }
    void show();
};
```
{% endspoiler %}

{% spoiler "main.cpp" %}
```cpp
#include <iostream>
#include "bar.h"

int main() {
  std::cout << "Hello world\n";
  Bar().foo();
  Bar().show();
  return 0;
}
```
{% endspoiler %}

We want to compile the contents of `bar/` as a standalone `.so` or `.a` library for `main.cpp` to link against, so we also need a `bar/CMakeLists.txt` inside that directory:
```cmake
add_library(ba STATIC bar.cpp)  # Create library: target (outputs libba.a), library type (STATIC), source1, source2, ...
target_include_directories(ba PUBLIC ${CMAKE_CURRENT_SOURCE_DIR}/include)  # Required header directory
```

Now we can link against the generated library when building `main.cpp`. Update the root `CMakeLists.txt` as follows:
```cmake
cmake_minimum_required(VERSION 3.10)  # Minimum required CMake version
set(CMAKE_CXX_STANDARD 17)  # C++ standard to use
set(CMAKE_CXX_STANDARD_REQUIRED ON)

project(hello VERSION 1.0)  # Project name and version number

add_subdirectory(bar)  # Build subdirectory (compiles bar into a library)

add_executable(hi main.cpp)  # Executable name (target) and source files [file1, file2, ...]
# Previously we used target_include_directories for headers; now that the headers are bundled with the library, we just link the library directly
target_link_libraries(hi PUBLIC ba)  # Link libraries: target, visibility, lib1 (note: use the target name from bar/CMakeLists.txt, not the folder name), lib2, ...
```
Press `ctrl+f5` from `main.cpp` to build and run.

### Using External Libraries
Next, we'll link against four external libraries: SFML, the Python-backed `matplotlib-cpp`, `tensorboard_logger`, and PyTorch's native C++ library `libtorch`.

#### SFML
Using the SFML windowing and graphics library as an example, install SFML via:
```bash
sudo apt install libsfml-dev
```
Installing SFML places the required headers under `/usr/include/SFML/`, the shared library files `libsfml-*.so.x.x` under `/usr/lib/x86_64-linux-gnu/`, and `SFMLConfig.cmake` under `/usr/lib/x86_64-linux-gnu/cmake/SFML/` for `find_package` to locate the package. Because it is installed in the system `/usr/lib` path, you don't even need to call `find_package`—the linker finds the libraries automatically. Create `sfml.cpp` and `CMakeLists.txt` as follows:

{% spoiler "sfml.cpp" %}
```cpp
#include <SFML/Graphics.hpp>

int main() {
    // 创建一个窗口
    sf::RenderWindow window(sf::VideoMode(800, 600), "SFML Simple Demo");

    // 创建一个矩形形状
    sf::RectangleShape rectangle(sf::Vector2f(100, 50)); // 宽100，高50
    rectangle.setFillColor(sf::Color::Green); // 设置填充颜色为绿色
    rectangle.setPosition(350, 275); // 设置初始位置在窗口中心

    // 矩形移动速度
    float speed = 0.1f;

    while (window.isOpen()) {
        sf::Event event;
        while (window.pollEvent(event)) {
            if (event.type == sf::Event::Closed)
                window.close(); // 关闭窗口事件
        }

        // 移动矩形
        if (sf::Keyboard::isKeyPressed(sf::Keyboard::Left)) {
            if (rectangle.getPosition().x > 0) { // 检查左边界
                rectangle.move(-speed, 0); // 向左移动
            }
        }
        if (sf::Keyboard::isKeyPressed(sf::Keyboard::Right)) {
            if (rectangle.getPosition().x + rectangle.getSize().x < window.getSize().x) { // 检查右边界
                rectangle.move(speed, 0); // 向右移动
            }
        }
        if (sf::Keyboard::isKeyPressed(sf::Keyboard::Up)) {
            if (rectangle.getPosition().y > 0) { // 检查上边界
                rectangle.move(0, -speed); // 向上移动
            }
        }
        if (sf::Keyboard::isKeyPressed(sf::Keyboard::Down)) {
            if (rectangle.getPosition().y + rectangle.getSize().y < window.getSize().y) { // 检查下边界
                rectangle.move(0, speed); // 向下移动
            }
        }

        // 清空窗口
        window.clear(sf::Color::Black); // 清空为黑色
        // 绘制矩形
        window.draw(rectangle);
        // 显示窗口内容
        window.display();
    }

    return 0;
}

```
{% endspoiler %}

{% spoiler "CMakeLists.txt" %}
```cmake
cmake_minimum_required(VERSION 3.10)  # Minimum required CMake version
set(CMAKE_CXX_STANDARD 17)  # C++ standard to use
set(CMAKE_CXX_STANDARD_REQUIRED ON)

project(hello VERSION 1.0)  # Project name and version number

add_executable(sfml sfml.cpp)  # Executable name (target) and source files [file1, file2, ...]

target_link_libraries(sfml PUBLIC sfml-graphics sfml-window sfml-system)
```
{% endspoiler %}

Running with `ctrl+f5` opens a window with a green rectangle that you can move around using the arrow keys.

#### matplotlib
This example requires Python and `matplotlib` installed via `pip install matplotlib`. Using [GitHub - matplotlib-cpp](https://github.com/lava/matplotlib-cpp), you can call Matplotlib's Python API directly from C++ through a single header file, `matplotlibcpp.h`. It requires the `python` and `numpy` headers plus the `python` shared library. Set it up as follows:
1. Create `matplotlib.cpp`, download [`matplotlibcpp.h`](https://github.com/lava/matplotlib-cpp/blob/master/matplotlibcpp.h), create an `include` folder alongside the `.cpp` file, and place `matplotlibcpp.h` inside it;
2. Run `which python` to locate your Python executable. For example, mine is at `/home/wty/Programs/mambaforge/envs/yy/bin/python`, which gives the corresponding paths:
  1. Python headers: `/home/wty/Programs/mambaforge/envs/yy/include/python3.11`, denoted `PYTHON_INCLUDE_DIR`;
  2. NumPy headers: `/home/wty/Programs/mambaforge/envs/yy/lib/python3.11/site-packages/numpy/core/include`, denoted `NUMPY_INCLUDE_DIR`;
  3. Python library directory: `/home/wty/Programs/mambaforge/envs/yy/lib`, denoted `PYTHON_LINK_DIR`;

To support rendering Chinese text and math formulas, I modified the `rcparams` function in `matplotlibcpp.h`:

{% spoiler "rcparams function in matplotlibcpp.h" %}
```cpp
inline void rcparams(const std::map<std::string, std::string>& keywords = {}) {
    detail::_interpreter::get();
    PyObject* args = PyTuple_New(0);
    PyObject* kwargs = PyDict_New();
    for (auto it = keywords.begin(); it != keywords.end(); ++it) {
        if ("text.usetex" == it->first)
          PyDict_SetItemString(kwargs, it->first.c_str(), PyLong_FromLong(std::stoi(it->second.c_str())));
        else PyDict_SetItemString(kwargs, it->first.c_str(), PyString_FromString(it->second.c_str()));
    }

    PyDict_SetItemString(kwargs, "font.family", Py_BuildValue("[ss]", "serif", "SimSun"));
    PyDict_SetItemString(kwargs, "mathtext.fontset", Py_BuildValue("s", "cm"));
    PyDict_SetItemString(kwargs, "axes.unicode_minus", Py_False);

    PyObject * update = PyObject_GetAttrString(detail::_interpreter::get().s_python_function_rcparams, "update");
    PyObject * res = PyObject_Call(update, args, kwargs);
    if(!res) throw std::runtime_error("Call to rcParams.update() failed.");
    Py_DECREF(args);
    Py_DECREF(kwargs);
    Py_DECREF(update);
    Py_DECREF(res);
}
```
{% endspoiler %}
Then, right below `rcparams`, I added a `fontsize` helper to adjust the font size easily while ensuring the above settings are applied whenever it is called:
```cpp
inline void fontsize(const int &x) {
    rcparams(std::map<std::string, std::string>({{"font.size", std::to_string(x)}}));
}
```

The project structure is:
```bash
.
├── CMakeLists.txt
├── include
│   └── matplotlibcpp.h
└── matplotlib.cpp
```

Edit each file as follows:
{% spoiler "matplotlib.cpp" %}
```cpp
#include <cmath>
#include "matplotlibcpp.h"
#define kwargs std::map<std::string, std::string>

using namespace std;
namespace plt = matplotlibcpp;

int main1()
{
    // Prepare data.
    int n = 5000; // number of data points
    vector<double> x(n),y(n);
    for(int i=0; i<n; ++i) {
        double t = 2*M_PI*i/n;
        x.at(i) = 16*sin(t)*sin(t)*sin(t);
        y.at(i) = 13*cos(t) - 5*cos(2*t) - 2*cos(3*t) - cos(4*t);
    }

    // plot() takes an arbitrary number of (x,y,format)-triples.
    // x must be iterable (that is, anything providing begin(x) and end(x)),
    // y must either be callable (providing operator() const) or iterable.
    plt::plot(x, y, "r-", x, [](double d) { return 12.5+abs(sin(d)); }, "k-");


    // show plots
    plt::show();
    return 0;
}

int main2() {
  plt::fontsize(18);

  int n = 5000;
  std::vector<double> x(n), y(n), z(n), w(n, 2);
  for (int i = 0; i < n; i++) {
    x[i] = i * i;
    y[i] = sin(2 * M_PI * i / 360);
    z[i] = log(i);
  }
  plt::figure_size(1200, 780);
  plt::plot(x, y);
  plt::plot(x, w, kwargs({{"c", "r"}, {"ls", "--"}, {"label", "$\\sin(2\\pi/360)$"}}));
  plt::named_plot("$\\log(x)$", x, z);
  std::map<std::string, std::string> m = {{"string", "123"}, {"a", "aa"}};
  std::cout << m["string"] << ' ' << m["a"] << '\n';
  plt::xlim(0.0, 1e6);
  plt::legend(kwargs({{"loc", "upper left"}}));
  plt::title("标题");
  plt::show();
  return 0;
}

int main() {
  plt::fontsize(18);
  plt::figure_size(600, 500);
  int n = 5e3;
  vector<double> x(n), y(n);
  for (int i = 0; i < n; ++i) {
    double t = 2 * M_PI * i / n;
    x[i] = 16 * pow(sin(t), 3);
    y[i] = 13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t);
  }
  auto y_func = [](double d) {return 3.5 + abs(sin(d));};
  plt::text(-8, 5, "Tom");
  plt::text(5, 5, "Jerry");
  plt::fontsize(12);
  plt::plot(vector<double>(x.begin()+1200, x.end()-1200), y_func, "k-");
  plt::plot(x, y, "r-");
  plt::text(-11.0, -2.0, "$x=16\\sin(t)^3,$\n$y=13\\cos(t)-5\\cos(2t)-2\\cos(3t)-\\cos(4t))$");
  // plt::plot(x, y, "r-", x, [](double d) { return 12.5+abs(sin(d)); }, "k-");
  // plt::legend();
  plt::save("love.png", 300);
  plt::tight_layout();
  plt::show();
}
```
{% endspoiler %}
{% spoiler "CMakeLists.txt" %}
```cmake
cmake_minimum_required(VERSION 3.10)  # Minimum required CMake version
set(CMAKE_CXX_STANDARD 17)  # C++ standard to use
set(CMAKE_CXX_STANDARD_REQUIRED ON)

project(hello VERSION 1.0)  # Project name and version number

add_executable(matplotlib matplotlib.cpp)  # Executable name (target) and source files [file1, file2, ...]

target_include_directories(matplotlib PUBLIC ${CMAKE_CURRENT_SOURCE_DIR}/include)

set(PYTHON_INCLUDE_DIR /home/wty/Programs/mambaforge/envs/yy/include/python3.11)  # change
set(NUMPY_INCLUDE_DIR /home/wty/Programs/mambaforge/envs/yy/lib/python3.11/site-packages/numpy/core/include)  # change
target_include_directories(matplotlib PUBLIC ${PYTHON_INCLUDE_DIR})
target_include_directories(matplotlib PUBLIC ${NUMPY_INCLUDE_DIR})
set(PYTHON_LINK_DIR /home/wty/Programs/mambaforge/envs/yy/lib)  # change
target_link_directories(matplotlib PUBLIC ${PYTHON_LINK_DIR})
target_link_libraries(matplotlib PUBLIC python3.11)  # Replace with your Python version; find the matching libpython3.xx.so in PYTHON_LINK_DIR
```
{% endspoiler %}

Running `matplotlib.cpp` generates `./build/love.png`, producing the following plot (identical to Python—after all, it is calling Python underneath 😂):

<div align="center">
<img src=/figures/tools/cmake/cmake_matplotlib_love.png alt="matplotlib.cpp love.png" width=50%/>
</div>

#### tensorboard
Here we use [GitHub - tensorboard_logger](https://github.com/RustingSword/tensorboard_logger), a standalone library that can be used directly after building and installing:
```bash
sudo apt install protobuf-compiler  # Install protobuf
git clone https://github.com/RustingSword/tensorboard_logger.git
cd tensorboard_logger
mkdir build
cd build
cmake .. && make
sudo cmake --install  # Install system-wide
```
Once installed, you can test various logging methods using [`test_tensorboard_logger.cc`](https://github.com/RustingSword/tensorboard_logger/blob/master/tests/test_tensorboard_logger.cc) from the official repository (note: when testing image logging, copy the `assets/` folder from the repo into your project's `./build/` directory, otherwise the assets won't be found). The project layout is:
```bash
.
├── build
│   └── assets  # Copy /assets/ from the official repository here
├── CMakeLists.txt
├── tensorboard.cpp
└── test_tensorboard_logger.cc  # From /tests/ in the official repository
```
Edit the files as follows:
{% spoiler "tensorboard.cpp (testing curve plotting with add_scalar only)" %}
```cpp
#include <tensorboard_logger.h>
#include <cmath>

int main() {
  TensorBoardLogger logger("./demo/tfevents_scale.pb");
  const int N = 100;
  for (int i = 0; i < N; i++) {
    double x = 2.0 * M_PI * i / N;
    logger.add_scalar("test/sin", i, std::sin(x));
    logger.add_scalar("test/cos", i, std::cos(x));
  }
  google::protobuf::ShutdownProtobufLibrary();
  std::cout << "draw scaler, finished!\n";
  return 0;
}
```
{% endspoiler %}
{% spoiler "CMakeLists.txt" %}
```cmake
cmake_minimum_required(VERSION 3.10)  # Minimum required CMake version
set(CMAKE_CXX_STANDARD 17)  # C++ standard to use
set(CMAKE_CXX_STANDARD_REQUIRED ON)

project(hello VERSION 1.0)  # Project name and version number

# add_executable(tensorboard tensorboard.cpp)  # Build custom demo
add_executable(tensorboard test_tensorboard_logger.cc)  # Build official demo

find_package(tensorboard_logger REQUIRED)
target_link_libraries(tensorboard PUBLIC tensorboard_logger protobuf)
```
{% endspoiler %}

By editing `CMakeLists.txt`, you can compile and run either `tensorboard.cpp` or `test_tensorboard_logger.cc`, which writes log files into `./build/demo/`. Install TensorBoard in Python via `pip install tensorboard`, run `tensorboard --logdir ./build/demo`, and open `localhost:6006` to view the logged plots:

![Scalars in TensorBoard](/figures/tools/cmake/cmake_tensorboard.png)

#### libtorch
Finally, let's try `libtorch`, PyTorch's underlying C++ library. There are two ways to obtain it (we'll use the CPU version here and cover CUDA later):
1. Python installation: Install PyTorch via `conda install pytorch` (if using `conda`, otherwise `pip install`), then run `python -c 'import torch; print(torch.utils.cmake_prefix_path)'` inside that environment's terminal to print the CMake path—for example, `/home/wty/Programs/mambaforge/envs/jax/lib/python3.11/site-packages/torch/share/cmake`;
2. Direct download: On the [PyTorch official website](https://pytorch.org/get-started/locally/), select `LibTorch` along with the corresponding `CUDA` or `CPU` build, download the archive, and locate the extracted `.../libtorch/` directory.

Record the path containing `TorchConfig.cmake` as `TORCH_PATH`. You only need two files, `torch_tensor.cpp` and `CMakeLists.txt`, edited as follows:
{% spoiler "torch_tensor.cpp" %}
```cpp
#include <torch/torch.h>

using namespace torch;

int main() {
  double avg_time = 0;
  for (int i = 0; i < 100; i++) {
    Tensor a = torch::rand({1024, 4096});
    Tensor b = torch::rand({4096, 1024});
    auto t1 = std::chrono::high_resolution_clock::now();
    Tensor c = a.mm(b);
    auto t2 = std::chrono::high_resolution_clock::now();
    auto duration_milli = std::chrono::duration_cast<std::chrono::milliseconds>(t2-t1);
    avg_time += ((double)duration_milli.count() - avg_time) / (i + 1);
    std::cout << c[0][0] << '\n';
  }
  std::cout << avg_time << "ms\n";
}
```
{% endspoiler %}
{% spoiler "CMakeLists.txt" %}
```cmake
cmake_minimum_required(VERSION 3.10)  # Minimum required CMake version
set(CMAKE_CXX_STANDARD 17)  # C++ standard to use
set(CMAKE_CXX_STANDARD_REQUIRED ON)

project(hello VERSION 1.0)  # Project name and version number
# Replace with the path containing TorchConfig.cmake
set(TORCH_PATH /home/wty/Programs/mambaforge/envs/jax/lib/python3.11/site-packages/torch/share/cmake)
find_package(Torch REQUIRED PATHS ${TORCH_PATH})

add_executable(torch_tensor torch_tensor.cpp)  # Executable name (target) and source files [file1, file2, ...]
target_link_libraries(torch_tensor ${TORCH_LIBRARIES})
```
{% endspoiler %}

If VS Code cannot find the `libtorch` headers, simply add the following two paths under Include path in `C/C++: Edit Configurations (UI)` (you can find the corresponding directories inside your `libtorch` installation as well):
```vim
/home/wty/Programs/mambaforge/envs/jax/lib/python3.11/site-packages/torch/include/torch/csrc/api/include
/home/wty/Programs/mambaforge/envs/jax/lib/python3.11/site-packages/torch/include
```

The `torch_tensor.cpp` snippet above benchmarks the average time over 100 iterations of multiplying a $1024\times4096$ matrix by a $4096\times 1024$ matrix (measured on an AMD 4800U CPU):
1. libtorch (C++): $44.7ms$
2. pytorch (Python): $84.29ms$
3. numpy (Python): $134.83ms$
> GPU benchmark to be added

As you can see, C++ is significantly faster. Here is the Python benchmark code used for comparison:
{% spoiler "torch_tensor.py (PyTorch benchmark)" %}
```py
import torch
from time import time

avg_time = 0
for i in range(100):
  start_time = time()
  a = torch.rand(1024, 4096)
  b = torch.rand(4096, 1024)
  c = a @ b
  duration = time() - start_time
  avg_time += (duration - avg_time) / (i + 1)
  print(c[0,0])
print(f"avg time used: {avg_time*1000}ms")
```
{% endspoiler %}

{% spoiler "numpy.py (NumPy benchmark)" %}
```py
import numpy as np
from time import time

avg_time = 0
for i in range(100):
  start_time = time()
  a = np.random.rand(1024, 4096)
  b = np.random.rand(4096, 1024)
  c = a @ b
  duration = time() - start_time
  avg_time += (duration - avg_time) / (i + 1)
  print(c[0,0])
print(f"avg time used: {avg_time*1000:.2f}ms")
```
{% endspoiler %}

### Compiling Multiple Projects
Across the sections above, we created 5 separate `*.cpp`/`*.h` examples along with their `CMakeLists.txt` files. We can compile all of them together from a single root `CMakeLists.txt` and choose any one target to run. The directory layout is:
```bash
.
├── CMakeLists.txt
├── libtorch
│   ├── CMakeLists.txt
│   ├── numpy_tensor.py
│   ├── torch_tensor.cpp
│   └── torch_tensor.py
├── main
│   ├── bar
│   │   ├── bar.cpp
│   │   ├── CMakeLists.txt
│   │   └── include
│   ├── CMakeLists.txt
│   └── main.cpp
├── matplotlib
│   ├── CMakeLists.txt
│   ├── include
│   │   └── matplotlibcpp.h
│   └── matplotlib.cpp
├── sfml
│   ├── CMakeLists.txt
│   └── sfml.cpp
└── tensorboard
    ├── CMakeLists.txt
    ├── tensorboard.cpp
    └── test_tensorboard_logger.cc
```
In `./CMakeLists.txt`, you simply add each project via `add_subdirectory(...)`:
```cmake
add_subdirectory(main)
add_subdirectory(sfml)
add_subdirectory(matplotlib)
add_subdirectory(tensorboard)
add_subdirectory(libtorch)
```
There are two ways to build and run a target:
1. VS Code: Click the CMake icon in the left Activity Bar. Under Project Status on the left, you can configure:
  1. Build target: Choose `ALL` to build everything, or select a specific project to build only that target;
  2. Launch/debug target: Pick whichever of the 5 executables you want to run, then press `ctrl+f5` to launch it.
2. Terminal:
  ```bash
# Run from the root directory
mkdir my_build  # Create build directory
cmake -B my_build  # Generate CMake cache
# Optional --target flag specifies the target to build (omitting it builds everything)
# Note: --target takes the executable target name, not the folder name
cmake --build my_build --target [main|sfml|matplotlib|tensorboard|torch_tensor]
# Example: running torch_tensor
./my_build/libtorch/torch_tensor
  ```

All example code is bundled in [GitHub - cmake_tutorial.7z](/file/tools/cmake_tutorial.7z).
