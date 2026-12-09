---
title: Effective Modern C++ Notes
hide: true
lang: en
math: true
abbrlink: 33835-en
date: 2025-04-28 10:30:31
index_img:
banner_img:
category:
 - coding
 - C++
tags:
---

Sample code can be found at [GitHub - BartVandewoestyne/Effective-Modern-Cpp](https://github.com/BartVandewoestyne/Effective-Modern-Cpp). These notes collect the points I found most important and interesting; the examples I implemented myself for this post are available at [GitHub - wty-yy-mini/effective-modern-cpp-examples](https://github.com/wty-yy-mini/effective-modern-cpp-examples).

*Effective Modern C++* covers C++11 and C++14 features and is well suited for developers transitioning from C or C++98 to modern C++. Since I want to improve my C++ productivity when working with ROS, I decided to study this book as well.

My environment is Ubuntu 24.04 with g++ 13.2.0 (desktop) and 11.4.0 (laptop).

## Common Fundamentals
### Viewing Deduced Types
Learning how to inspect the deduced types of arguments and parameters makes Modern C++ much easier to understand—see [Item 4: Three Ways to View Deduced Types](./#item-4-three-ways-to-view-deduced-types). Below is a helper header `my_show_type.hpp` whose utilities are used in later examples to print types. Pass `g++ -I <path-to-hpp-dir> ...` when compiling so the compiler can locate it:
{% spoiler my_show_type.hpp %}
```cpp
// my_show_type.hpp 用于显示模板形参的型别
#pragma once

#include <iostream>
#include <boost/type_index.hpp>
using std::cout;
using boost::typeindex::type_id_with_cvr;

#define PRINT_TYPE(x) (cout << type_id_with_cvr<decltype(x)>() << '\n')

template<typename T> void show_type_copy(T x) { cout << type_id_with_cvr<decltype(x)>() << '\n'; }
template<typename T> void show_type_lref(T &x) { cout << type_id_with_cvr<decltype(x)>() << '\n'; }
template<typename T> void show_type_rref(T &&x) { cout << type_id_with_cvr<decltype(x)>() << '\n'; }
```
{% endspoiler %}

### Terminology
| Term | Meaning |
| - | - |
| type | The data type of a variable or parameter |
| parameter | A parameter declared in a function definition |
| argument | The actual value passed when calling a function |
| lvalue | An object with a persistent address on which the address-of operator `&x` can be applied |
| rvalue | A temporary object without a persistent address, such as `1+2` or `x*2` |
| proxy class | A programming pattern that injects control logic before or after accessing an underlying value—for example, `std::vector<bool>::reference` acting as a proxy for a `bool` element |

### Placement of CV-Qualifiers
In C++, the qualifiers `const` and `volatile` can be placed either before or after the type:
```cpp
// 如下定义的x, y型别都一致
const char x;
char const x;
volatile char const y;
char const volatile y;
// 指向const char的const指针
char const* const ptr;
const char* const ptr;
```

## Personal Notes & Refresher
Since there were still some C++ fundamentals I was unfamiliar with, this section collects several concepts that were new to me and turned out to be useful.

### Using typename as a Type Specifier
Since C++11, `typename` is preferred as a type parameter specifier, although the following two declarations are equivalent:
```cpp
template<typename T> class TD;
template<class T> class TD;
```
In addition, `typename` is used to explicitly indicate a type. As discussed in [Item 9](./#item-9-prefer-using-to-typedef), when referring to a nested type that depends on a template parameter, you must precede it with `typename`.

### Template Specialization
```cpp
#include <my_show_type.hpp>

template<typename T>
void func(T x) { cout << "HI! "; PRINT_TYPE(x); }

template<>  // 对bool的特化
void func<bool>(bool x) { cout << "HI! You are bool!" << '\n'; }

template<typename T>
void func(T* x) { cout << "HI ptr! "; PRINT_TYPE(x); }

template<>  // 对bool*的特化
void func<bool>(bool* x) { cout << "HI ptr! You are bool ptr!" << '\n'; }

int main() {
    int x = 10;
    bool flag = false;
    func(x);
    func(true);
    func(&x);
    func(&flag);
    return 0;
}
```

### Operator Overloading in Classes
#### Overloading ++
```cpp
#include <iostream>
using std::cout;

class Foo {
public:
    int a;
    Foo(int a=0): a(a) { }
    Foo& operator++(){ ++a; return *this; }  // 前置++
    Foo operator++(int) {  // 后置++
        Foo tmp = *this;
        ++a;
        return tmp;
    }
    void show() { cout << "a=" << a << '\n'; }
};

int main() {
    Foo foo(10);
    (foo++).show();     // a=10
    foo.show();         // a=11
    (++foo).show();     // a=12
    foo.show();         // a=12
    return 0;
}
```
#### Overloading Binary Operators
```cpp
#include <iostream>
#include <cstdio>
using std::cout;

class Foo {
public:
    int a{1};
    Foo() { }
    Foo(int a, int b, int c): a(a), b(b), c(c) {}
    // 重载二元运算符时, 友元函数会将this传入到低一个位置, 类似python中的self
    friend Foo operator+(const Foo& self, const Foo& other) {
        return Foo(self.a+other.a, self.b+other.b, self.c+other.c);
    }
    Foo operator*(const Foo& other) {  // 也可以不用友元函数
        return Foo(this->a*other.a, this->b*other.b, this->c*other.c);
    }
    // 友元函数可以访问类中的私有变量
    friend void friend_can_write_outside(Foo&);
    void show() { printf("%d %d %d\n", a, b, c); }

private:
    int b{2}, c{3};
};

void friend_can_write_outside(Foo& foo) {
    printf("Private b=%d, c=%d\n", foo.b, foo.c);
}

int main() {
    Foo foo, foo2;
    (foo + foo2).show(); // 2 4 6
    (foo * foo2).show(); // 1 4 9
    friend_can_write_outside(foo); // Private b=2, c=3
    return 0;
}
```
### Class Properties
#### const Member Functions
```cpp
#include <my_show_type.hpp>

class Foo {
public:
    int a{10};
    void foo() const {
        // a = 20;  // 不能对成员变量修改
        // hi();  // 只能调用常量成员函数
        foo2();  // OK
    }
    void foo2() const { cout << a << '\n'; }
    void hi() { cout << "HI" << '\n'; }
} foo;

int main() { foo.foo(); return 0; }
```

#### Function Overriding and Overloading
Function overriding (`override`) is covered in detail in [Item 12: Declare Overriding Functions with override](./#item-12-declare-overriding-functions-with-override).

| Keyword | Meaning | Where Used | Explanation |
| - | - | - | - |
| `virtual` | Virtual function | Base class | Creates a vtable; once overridden in a derived class, calling the function through a base-class pointer still dispatches to the derived class's override |
| `... = 0` | Pure virtual function | Base class | Must be overridden by any concrete derived class; otherwise the vtable cannot be completed |
| `override` | Explicitly overrides a base-class virtual function | Derived class | Recommended; enforces compile-time checking that the function name, parameter types, return type, `const`-ness, and reference qualifiers match the base class |
| `final` | Final override | Derived class | Prevents any further derived classes from overriding the function |

> The compiler only checks whether the vtable is completely populated when the class is instantiated.
```cpp
#include <memory>

class Foo {
    /* ------------------------------ overload ------------------------------ */
    void hi();  // 相同函数名, 不同形参的型别
    void hi(int a);
    void hi(double a);
    /* ------------------------------ override ------------------------------ */
    virtual void func() const = 0;  // 如果没有=0就报错没有vtable, 因为所有virtual都需要实现
};
class Bar: public Foo {
    /* ------------------------------ override ------------------------------ */
    void func() const override final { };  // 在子类中继承重写
};
class Derived: public Bar {
    // void func() const override { };  // 不能再重写final函数了
};

int main() {
    // Foo foo;  // error: cannot declare variable ‘foo’ to be of abstract type ‘Foo’
    Foo* foo = new Bar;
    std::unique_ptr<Foo> foo2 = std::make_unique<Bar>();  // 推荐用智能指针
    Bar bar;
    return 0;
}
```

#### Access Specifiers
| Keyword | Access Level |
| - | - |
| `public` | Accessible from anywhere |
| `private` | Accessible only within the class itself |
| `protected` | Accessible within the class itself and its derived classes |

### explicit Constructors
Placed before a constructor declaration, `explicit` disallows implicit type conversions:
```cpp
class Foo {
public:
    Foo(double x): a(static_cast<int>(x)) { }
    explicit Foo(int x): a(x) { }
private:
    int a;
};

int main() {
    // 无法隐式转换
    // Foo foo = 5;  // error: conversion from ‘int’ to non-scalar type ‘Foo’ requested
    Foo foo2{5};
    Foo foo3 = 5.0;  // 没有explicit可以隐式转换
    return 0;
}
```

### Distinguishing Lvalue and Rvalue Function Arguments
To start with the takeaway, the standard overloads for accepting lvalue and rvalue arguments are:
```cpp
void func(const T& x)  // 接受: 左值, const左值, const右值
void func(T&& x)  // 接受: 右值
```
Accordingly, in constructors `const T&` is typically used for copy construction and `T&&` for move construction. For an example with `std::string`, see [lvalue vs. rvalue initialization of std::string in Item 23](./#item-23-stdmove-and-stdforward).

The code below demonstrates the overload resolution priority for each parameter type:

| Argument Type | Parameter Overload Priority |
| - | - |
| `const T&&` | `const T&&`, `const T&` |
| `T&&` | `T&&`, `const T&&`, `const T&` |

> If a pass-by-value overload taking `T` exists, no other `T`-reference overload can coexist with it (even if `T` and `T&` are both declared, calling the function causes an ambiguity error because the compiler cannot determine which overload to invoke).

{% spoiler Type Overload Priority Test %}
```cpp
#include <my_show_type.hpp>

// void func(int) { cout << "HI int" << '\n'; }
// 这个const int定义完全没有意义和int相同, 因为按值传递会自动忽略修饰词const
// void func(const int) { cout << "HI cont int" << '\n'; }

// void func(int&) { cout << "HI int&" << '\n'; }
void func(int&&) { cout << "HI int&&" << '\n'; }
void func(const int&) { cout << "HI const int&" << '\n'; }
// void func(const int&&) { cout << "HI const int&&" << '\n'; }

// const T&&索引优先级: const T&&, const T&
// int索引优先级: int&&, const int&&, const int& (注意这里不能放到int&上, 如果有int其他的型别也都不存在)
// 当const T&和T&&存在时, T&&接受非const右值, cosnt T&接受除去非const右值以外的所有值(左值,const左值,const右值)

int main() {
    func(123);
    int a{123};
    func(a);
    // func(std::move(a));
    const int b{123};
    // func(std::move(b));
    func(b);
    return 0;
}
```
{% endspoiler %}

## Key Items
This section follows the item ordering of *Effective Modern C++*, distilling the key takeaways along with my own test cases. All examples are available at [GitHub - wty-yy-mini/effective-modern-cpp-examples](https://github.com/wty-yy-mini/effective-modern-cpp-examples).

### Item 1: Template Type Deduction
- During template type deduction, reference arguments are treated as non-references—that is, the `&` reference portion of the argument's type is ignored.
- When a template parameter is a universal reference (URef) `&&`, lvalue arguments are deduced as lvalue references.
    ```cpp
#include <iostream>
#include <boost/type_index.hpp>
using boost::typeindex::type_id_with_cvr;
using std::cout;

template<typename T>
void f(T&& param) {
  cout << type_id_with_cvr<T>() << ", ";
  cout << type_id_with_cvr<decltype(param)>() << '\n';
}

int main()
{
  int x = 27;
  const int cx = x;
  const int& rx = x;

  f(x);                   // x is lvalue, so T is int&,
                          // param's type is also int&

  f(cx);                  // cx is lvalue, so T is const int&,
                          // param's type is also const int&

  f(rx);                  // rx is lvalue, so T is const int&,
                          // param's type is also const int&

  f(27);                  // 27 is rvalue, so T is int,
                          // param's type is therefore int&&
}
    ```
- When a template parameter is passed by value, cvr (`const`, `volatile`, reference) qualifiers are ignored and the underlying type is deduced directly. Note that for `const char* const`, only the `const`-ness of the **pointer itself** is dropped, yielding `const char*`.
- During template type deduction, arrays and functions decay to pointers when **passed by value**, but do **not** decay when **passed by reference**.
    ```cpp
#include <iostream>
#include <boost/type_index.hpp>
using std::cout;
using boost::typeindex::type_id_with_cvr;

// 模板按值传递 (发生退化)
template<typename T> void func(T x) { cout << type_id_with_cvr<decltype(x)>() << ", "; }
// 模板引用形参 (不会退化)
template<typename T> void func2(T &x) { cout << type_id_with_cvr<decltype(x)>() << '\n'; }
// 模板传递数组模板 (获取数组大小N)
template<typename T, size_t N> decltype(auto) arraySize(T (&s)[N]) { return N; }

void call_func(void (&f)()) { f(); }  // 指定的函数引用
template<size_t N>  // 必须手动获取数组大小 N
void show_array_size(char (&s)[N]) { cout << "array=" << s << ", size=" << N << '\n'; }

void foo() { cout << "foo!" << '\n'; }
void bar(int a) { cout << "bar!" << '\n'; }

int main() {
    auto a = 1;
    func(foo), func2(foo);  // void (*)(), void (&)()
    call_func(foo);  // foo!
    // call_func(bar);  // 报错
    func(bar), func2(bar);  // void (*)(int), void (&)(int)
    char s[] = "abc123def";
    cout << type_id_with_cvr<decltype(s)>() << '\n';  // char [10]
    func(s), func2(s);  // char*, char (&) [10]
    show_array_size(s);  // array=abc123def, size=10
    const char* const ptr = s;
    func(ptr), func2(ptr);  // char const*, char const* const
    cout << arraySize(s) << '\n';  // 10
    // cout << arraySize(ptr) << '\n';  // 报错
    return 0;
}
    ```

### Item 2: auto Type Deduction
- `auto` type deduction works identically to template type deduction, with two exceptions:
    - `auto` assumes that a braced initializer represents a `std::initializer_list<T>`, whereas template type deduction does not.
    - `auto` in a function return type or a lambda parameter uses template type deduction rather than `auto` type deduction.
```cpp
#include <my_show_type.hpp>

int main() {
    auto x = {1, 2, 3};
    auto func = [](auto x) { cout << x.size() << '\n'; };
    func(x);  // 3
    show_type_lref(x);  // std::initializer_list<int>&
}
```

### Item 3: decltype Type Deduction
- `decltype` directly yields the exact type of a variable or expression, with one exception:
    - Wrapping a variable name in parentheses—such as `(x)` or `(((x)))`—turns it into an lvalue expression, causing `decltype` to deduce `T&`.
    ```cpp
#include <my_show_type.hpp>

decltype(auto) func() {
    int x = 1;
    return x;  // int ()
    // 加上括号会返回引用
    // return (x);  // int& ()
    // return ((x));  // int& ()
}

int main() {
    cout << type_id_with_cvr<decltype(func)>() << '\n';
    return 0;
}
    ```
- C++14 supports `decltype(auto)`, which deduces the type using `decltype` rules rather than `auto` rules.

### Item 4: Three Ways to View Deduced Types
There are three common methods:
1. IDE type inference: hovering the cursor over an expression reveals the deduced type (e.g., in VS Code with a C++ extension), though it can be slow.
2. Compiler diagnostics: deliberately triggering a compile error lets you inspect the deduced type directly in the compiler's error message.
    ```cpp
template<class> class TD;  // Type Display

template<typename FuncType, typename ValueType>
decltype(auto) call(FuncType func, ValueType value) {
    // error: ‘TD<void (*)(int)> FuncTypeDebug’ has incomplete type
    TD<FuncType> FuncTypeDebug;
    return func(value);
}

void hi(int a);

int main() {
    call(hi, 5);
    auto a{5};
    auto* b = &a;
    // error: aggregate ‘TD<int> TypeADisplay’ has incomplete type and cannot be defined
    TD<decltype(a)> TypeADisplay;
    // error: aggregate ‘TD<int*> TypeBDisplay’ has incomplete type and cannot be defined
    TD<decltype(b)> TypeBDisplay;
    // error: aggregate ‘TD<void> TypeCallDisplay’ has incomplete type and cannot be defined
    TD<decltype(call(hi, 5))> TypeCallDisplay;
    return 0;
}
    ```
3. (Recommended) Printing types with `boost::typeindex::type_id_with_cvr`: this function template returns a `boost::typeindex::type_index` object, whose `pretty_name()` member produces a human-readable `std::string`, or you can stream it directly with `cout <<`.
    ```cpp
#include <iostream>
#include <boost/type_index.hpp>
using std::cout;
using boost::typeindex::type_id_with_cvr;

template<typename FuncType, typename ValueType>
decltype(auto) call(FuncType func, ValueType value) {
    cout << type_id_with_cvr<FuncType>() << '\n';
    return func(value);
}

void hi(int a) {};

int main() {
    call(hi, 5);  // void (*)(int)
    auto a{5};
    auto* b = &a;
    char c[] = "abc";
    auto s{"abc"};
    auto& s2{"abc"};
    cout << type_id_with_cvr<decltype(a)>().pretty_name() << '\n';  // int
    cout << type_id_with_cvr<decltype(b)>() << '\n';                // int*
    cout << type_id_with_cvr<decltype(call(hi, 5))>() << '\n';      // void
    cout << type_id_with_cvr<decltype(c)>() << '\n';                // char [4]
    cout << type_id_with_cvr<decltype(s)>() << '\n';                // char const*
    cout << type_id_with_cvr<decltype(s2)>() << '\n';               // char const (&) [4]
    return 0;
}
    ```

### Items 5 & 6: Prefer auto
- Initializing variables with `auto` avoids uninitialized variables and saves typing.
- Proxy classes can cause `auto` to deduce an unexpected type, such as `std::vector<bool>::reference`.
```cpp
#include <my_show_type.hpp>
#include <vector>
using std::vector;

int main() {
    vector<bool> vb(5);
    auto a = vb[0];
    PRINT_TYPE(a);  // std::_Bit_reference
    bool b = vb[0];
    PRINT_TYPE(b);  // bool
    auto c = static_cast<bool>(vb[0]);  // 强调进行了型别变换
    PRINT_TYPE(c);  // bool

    auto x = 0.9;
    PRINT_TYPE(x);  // double
    auto y = static_cast<float>(x);  // 强调进行型别变换
    PRINT_TYPE(y);  // float
    return 0;
}
```

### Item 7: Creating Objects with {}

- Advantages of creating objects with `{}`: narrowing conversions (such as `float`/`double` to `int`) are rejected at compile time; and when default-constructing an object with no arguments, `Foo foo();` is parsed as a function declaration, whereas `Foo foo{};` still constructs the object (though why not just write `Foo foo;`?).
- Disadvantage: if a class has a constructor taking `std::initializer_list<T>` and the passed arguments can be converted to `std::initializer_list<T>`, braced initialization will always pick that overload, ignoring other constructors.
- With `std::vector`, using `{}` always invokes `std::initializer_list` initialization.
```cpp
#include <my_show_type.hpp>
#include <vector>

class First {
    public:
    First(int a) { cout << "init 1-1" << '\n'; }
};

class Second {
    public:
    Second(int a, int b) { cout << "init 2-1" << '\n'; }
    // 如果存在可转换数据类型的std::initializer_list, 大括号就一定会调用该函数
    Second(std::initializer_list<int> x) { cout << "init 2-2" << '\n'; }
    Second(std::string a, int b) { cout << "init 2-3" << '\n'; }
};

class Third {
    public:
    Third(std::string a, float b) { cout << "init 3-1" << '\n'; }
    Third(std::initializer_list<std::string> x) { cout << "init 3-2" << '\n'; }
};

int main() {
    First a(4.0);  // init 1-1
    // First a2{4.0};  // 报错, 无法进行窄化变化(narrowing conversion), 从double->int会损失精度
    First a2{static_cast<int>(4.0)};  // init 1-1
    First a3(true);  // init 1-1, bool -> int不会丢失精度

    Second b(1, 2);  // init 2-1
    // 存在转化为initializer_list<int>可能, 则会优先
    Second b2{1, 2};  // init 2-2, 存在可能就会调用形参为initializer_list
    Second b3{"HI", 2};  // init 2-3
    // 存在转为initializer_list<int>可能, 但是需要将double->int, 由于无法窄化变换, 报错
    // Second b4{1.0, 2};

    Third c{"HI", 1};  // init 3-1, 不存在转为initializer_list<std::string>可能
    Third c2{"HI", 1.0};  // init 3-1, 从double变化到float不算窄化
    Third c3{"HI", "OK"};  // init 3-2

    std::vector<int> v{10, 20};  // 使用了initializer_list创建方法
    cout << v.size() << '\n';  // 2
    std::vector<int> v2(10, 20);  // 创建了长度为10, 每个值都是20的vector
    cout << v2.size() << '\n';  // 10
    return 0;
}
```

### Item 8: Prefer nullptr
- Compared to passing `0` or `NULL` as a null pointer, `nullptr` works properly when passed through templates.
```cpp
#include <my_show_type.hpp>
template<typename FuncType, typename PtrType>
void func(FuncType& func, PtrType ptr) { func(ptr); }

void foo(int* a) { cout << "foo! " << a << '\n'; }

int main() {
    // 可以但是不清晰
    foo(0);
    foo(NULL);
    foo(nullptr);

    // 使用模板会直接导致报错, 仅有nullptr可行
    // func(foo, 0);  // error: invalid conversion from ‘int’ to ‘int*’
    // func(foo, NULL);  // error: invalid conversion from ‘long int’ to ‘int*’
    func(foo, nullptr);  // int*
    return 0;
}
```

### Item 9: Prefer using to typedef
- Alias declarations (`using T = ...`) support templatization, whereas achieving the same with `typedef` requires awkward `struct` wrappers.

#### Basic Usage of Alias Declarations and Templates
```cpp
#include <my_show_type.hpp>

// 定义型别映射
using ll = long long;
typedef long long LL;

// 定义函数指针型别的两种方法
using func_ptr = void (*)(ll);  // 更加清晰
typedef void (*func_ptr2)(LL);  // 注意型别名称位置

void func(func_ptr f, ll a) { f(a); }
void func2(func_ptr2 f, ll a) { f(a); }
void foo(ll a) { cout << a << '\n'; }

int main() {
    func(foo, 42ll);
    func2(foo, 30ll);
}
```
#### Why Alias Templates Work Better
```cpp
#include <map>
#include <vector>
#include <my_show_type.hpp>
using std::map;
using std::vector;

/* ---------------------------------- 别名模板 ---------------------------------- */
template<typename T>
using MyMap = map<T, std::vector<T>>;

template<typename T>
struct Foo { MyMap<T> mp; };

/* ------------------------------ typedef创建型别模板 ----------------------------- */
template<typename T>  // 通过构造struct, 将别名赋值到type上
struct MyMap2 {
    typedef map<T, std::vector<T>> type;
};

template<typename T>  // 使用时需引用::type并声明为typename
struct Foo2 { typename MyMap2<T>::type mp; };

template<template<typename> typename T>  // T是模板类型支持一个型别参数传入
void run() {
    T<int> foo;
    PRINT_TYPE(foo);
    foo.mp[4] = {1,2,3,4};
    foo.mp[1] = {3,4};
    for (auto x : foo.mp) {
        cout << "key=" << x.first << ", value=";
        PRINT_TYPE(x.second);
        for (auto y : x.second) { cout << y << ' '; }
        cout << '\n';
    }
}

int main() {
    run<Foo>();
    run<Foo2>();
    return 0;
}

/* --------------------------------- Return ---------------------------------
Foo<int>
key=1, value=std::vector<int, std::allocator<int> >
3 4
key=4, value=std::vector<int, std::allocator<int> >
1 2 3 4
Foo2<int>
key=1, value=std::vector<int, std::allocator<int> >
3 4
key=4, value=std::vector<int, std::allocator<int> >
1 2 3 4
-------------------------------------------------------------------------- */
```

### Item 10: Prefer Scoped Enums
- C++98-style `enum Color { black, white, red };` is an **unscoped** enum, which introduces `black`, `white`, and `red` into the enclosing scope (making them global names if defined at global scope).
- C++11 introduced **scoped** enums (`enum class Color { black, white, red };`), which avoid leaking names into the surrounding scope—enumerators must be accessed through the enum's scope.
- Scoped enumerators require an explicit cast such as `static_cast<int>(Color::red)` to convert to other types, whereas unscoped enumerators implicitly convert to integral types (and from there to other numeric types).
- Scoped enums can be forward-declared (e.g., in header files) because their default underlying type is `int`, whereas unscoped enums require specifying an underlying type in order to be forward-declared, such as `enum Color2: int;`.

The example below provides the header `enum_header.hpp` and the corresponding `enum_scoped_with_unscoped.cpp` to illustrate these differences:

{% spoiler enum_header.hpp %}
```cpp
#pragma once
#include <my_show_type.hpp>

// 无法前置声明, 在创建时才自动推理出底层型别
// enum Color2;  // error: use of enum ‘Color2’ without previous declaration
enum Color2: int;  // 必须指定底层型别
// 可以前置声明, 默认底层型别为int
enum class Color;

void hello_color(Color x) {
    cout << "hello: " << static_cast<int>(x) << '\n';
}
```
{% endspoiler %}

{% spoiler enum_scoped_with_unscoped.cpp %}
```cpp
#include <header.hpp>
#include <my_show_type.hpp>

enum class Color { red, white, black };
enum Color2 { red, white, black };

// 默认的enum class类型为int最大到0x7fffffff
enum class Status { foo=100, bar=0x7fffffff };
// 指定enum class类型
enum class Status2: uint64_t { bar=0xffffffffffffffff };
// 不限范围枚举是自动推理底层型别的, 这意味着修改Status3就需要重新编译整个代码
enum Status3 { bar=0xffffffffffffffff };

int main() {
    cout << red << '\n';  // 0
    // 注意限定作用域枚举必须强制转化类型
    cout << static_cast<int>(Color::red) << '\n';  // 0
    PRINT_TYPE(Color::red);  // Color
    PRINT_TYPE(red);  // Color2
    hello_color(Color::red);  // hello: 0, 调用前置声明中的函数
    // 查看底层型别
    PRINT_TYPE_DIRECT(std::underlying_type_t<Color>);  // int
    PRINT_TYPE_DIRECT(std::underlying_type_t<Status2>); // unsigned long
    PRINT_TYPE_DIRECT(std::underlying_type_t<Status3>); // unsigned long
    return 0;
}
```
{% endspoiler %}

### Item 11: Prefer Deleted Functions (= delete)
When a class has a member function that you do not want callers to invoke—for example, an unwanted function inherited from a base class—there are two ways to remove it:
- Declare the function as `private`, though member functions and friends can still attempt to call it, resulting in awkward errors.
- Append `= delete` to the function declaration to explicitly delete it.

Advantages of `= delete`:
- It can delete any function: member functions, non-member functions, and specific template instantiations (disabling particular specializations).

#### Deleting Inherited Member Functions in a Derived Class
```cpp
#include <my_show_type.hpp>

class Foo {
public:
    int a{10};
    Foo& operator++(){ ++a; return *this; }  // 前置++
    Foo operator++(int) {  // 后置++
        Foo tmp = *this;
        ++a;
        return tmp;
    }
    void hi() { cout << "hi! empty" << '\n'; }
    void hi(int a) { cout << "hi! int a" << '\n'; }
    void hi(double a) { cout << "hi! double a" << '\n'; }
    void show() { PRINT_TYPE(this); }
};

class Bar: public Foo {
public:
    // 注意: 只要子类重定义了同名函数, 所有父类函数都被隐藏, 除非用using显示引入子类
    using Foo::operator++;  // 手动引入++, 否则删除后两个++都无法找到
    Bar& operator++() = delete;  // 删除前置++
    using Foo::hi;  // 手动引入hi, 否则hi(int), hi(double)无法找到
    Bar& hi() = delete;  // 删除空形参hi
// private:  // 或者使用private隐藏函数, 也可做到相同效果
//     Bar& hi();
};

int main() {
    Bar bar;
    bar++;  // OK
    // ++bar;  // 报错, 已被删除
    // bar.hi();  // 报错
    bar.hi(1);  // hi! int a
    bar.hi(1.0);  // hi! double a
    return 0;
}
```

#### Disabling Specific Template Instantiations
Simply mark the corresponding template specializations as `= delete`:
```cpp
#include <my_show_type.hpp>

template<typename T>
void show(T x) { PRINT_TYPE(x); }

template<> void show<double>(double x) = delete;
template<> void show<std::string>(std::string x) = delete;
template<> void show<void*>(void* x) = delete;
template<> void show<nullptr_t>(nullptr_t x) = delete;

int main() {
    int x{123};
    show(x);  // int
    show("123");  // const char*
    show(static_cast<float>(x));  // float
    // show(static_cast<double>(x));  // error: use of deleted function
    // show(std::to_string(x));  // error: use of deleted function
    // show(nullptr);  // error: use of deleted function
    show(&x);  // double*
    // show(static_cast<void*>(&x));  // error: use of deleted function
    return 0;
}
```

### Item 12: Declare Overriding Functions with override
- Always add `override` when overriding virtual functions in derived classes.
- Reference qualifiers (`&` and `&&`) let you distinguish calls made on lvalue objects from those made on rvalue objects.

The example below tests overriding `void f() const`, `data_type& get()`, `data_type& get_v() &`, and `data_type get_v() &&`, examining how member functions behave on lvalue vs. rvalue objects and how returning a `std::unique_ptr` avoids dangling pointers by making a copy of the rvalue data.

For a reference on `virtual`, `override`, `final`, and `... = 0`, see [Function Overriding and Overloading](./#function-overriding-and-overloading).

```cpp
#include <vector>
#include <memory>
#include <my_show_type.hpp>

class Foo {
public:
    using data_type = std::vector<double>;
    virtual void f() const { cout << "HI Foo" << '\n'; }
    virtual data_type& get() = 0;  // 不分左右值调用
    virtual data_type& get_v() & = 0;  // 左值对象调用函数 Bar bar; bar.get_v();
    virtual data_type get_v() && = 0;  // 右值对象调用函数 Bar().get_v();
protected:
    data_type v{1,2,3};
};

class Bar: public Foo {
public:
    void f() const override { cout << "HI Bar" << '\n'; }
    data_type& get() override { return v; }
    data_type& get_v() & override { printf("Call Left\n"); return v; }
    data_type get_v() && override { printf("Call right\n"); return std::move(v); }
};

Foo::data_type* get_rv(bool use_get=true) {
    using dt = Foo::data_type;
    dt* ret;
    if (use_get) {
        auto rv = Bar().get();
        ret = &rv;  // 由于是右值, 出if作用域就会被释放, 产生悬空指针
        printf("get_rv in use_get {}, values=");
        for (auto x: *ret) cout << x << ' '; cout << '\n';
    }
    else {
        static auto v = Bar().get_v();  // Call right
        ret = &v;
    }
    printf("get_rv return, values=");
    for (auto x: *ret) cout << x << ' '; cout << '\n';
    return ret;
}

/* ------------------ 使用智能指针由于将右值拷贝, 所以没有问题 ------------------- */
std::unique_ptr<Foo::data_type> get_rv_smart_ptr() {
    using dt = Foo::data_type;
    std::unique_ptr<dt> ret;
    auto rv = Bar().get();
    ret = std::make_unique<dt>(rv);  // 将右值拷贝一份, ret指向拷贝后的地址
    printf("get_rv_smart_ptr in use_get {}, values=");
    for (auto x: *ret) cout << x << ' '; cout << '\n';
    return ret;
}

int main() {
    std::unique_ptr<Foo> foo = std::make_unique<Bar>();
    foo->f();  // HI Bar, 调用子类重写后的函数
    auto v = foo->get_v();  // Call Left, 纯虚函数, 使用子类重写的函数
    cout << v.size() << '\n';  // 3
    putchar('\n');

    auto rv = get_rv(true);  // 获取右值指针
    for (auto x: *rv) cout << x << ' ';  // 输出乱码
    cout << "\n\n";

    rv = get_rv(false);  // 通过声明全局变量所以正确
    for (auto x: *rv) cout << x << ' ';  // 1 2 3
    cout << "\n\n";

    auto rv_smart = get_rv_smart_ptr();  // 通过智能指针返回默认拷贝所以正确
    for (auto x: *rv_smart) cout << x << ' ';  // 1 2 3
    cout << "\n";
    return 0;
}
```

### Item 18: std::unique_ptr
- When only a single pointer should own an address, use `std::unique_ptr` instead of a raw pointer. The `unique_ptr<T>` object is created on the stack; when it goes out of scope, it is automatically destroyed and invokes its deleter to release the heap memory, preventing memory leaks.
- Custom deleters can be specified by declaring `unique_ptr<T, decltype(&func)>` (or a function pointer type) or `unique_ptr<T, decltype(lambda_func)>`.
```cpp
#include <memory>  // 包含各种智能指针
#include <my_show_type.hpp>

struct Animal {
    std::string name;
    Animal(std::string name): name(name) { }
    ~Animal() { cout << "Destruct: " << name << '\n'; }
};

void del_func2(Animal* ptr) {
    cout << "Call delete func2!\n";
    delete ptr;
}

int main() {
    {  // 定义作用域
    // 两种创建智能指针的方法, 在无需制定删除函数时, 优先使用make_unique
    auto uptr = std::make_unique<Animal>("Dog");
    auto uptr2 = std::unique_ptr<Animal>(new Animal("Cat"));
    // 调用指针方法和普通指针没有区别
    cout << "Unique point animal name: " << uptr->name << '\n';
    }  // 从栈上删除uptr, uptr2, 输出两个(先析构Cat) "Destruct: Cat", "Destruct: Dog"

    // 自定义lambda删除函数
    auto del_func = [](Animal* ptr) {
        cout << "Call delete function!\n";
        delete ptr;
    };
    auto uptr3 = std::unique_ptr<Animal, decltype(del_func)>(new Animal("Horse"), del_func);
    // uptr3.release();  // 将uptr3中的指针以裸指针返回, 该UniquePtr不再对其进行管理
    uptr3.reset();  // 将uptr3中的指针删除, 可重置为另一个Animal*
    // 删除指针时调用del_func, 输出 "Call delete function!", 再调用析构函数

    // 自定义删除函数 (函数指针)
    auto uptr4 = std::unique_ptr<Animal, void (*)(Animal*)>(new Animal("Piggy"), del_func2);
    auto uptr5 = std::unique_ptr<Animal, decltype(&del_func2)>(new Animal("Fox"), del_func2);
    uptr4.reset();  // 调用删除函数del_func2
    uptr5.reset();  // 调用删除函数del_func2
    cout << "END\n";
    return 0;
}
```

### Item 19: std::shared_ptr
![Diagram of std::shared_ptr structure](/figures/coding/cpp/effective_modern_cpp/shared_ptr_struct.png)
- `std::shared_ptr` allows multiple pointers to share ownership of the same address by maintaining a **Control Block** containing a `reference count` of live pointers. Every new `shared_ptr` pointing to that address **must share the same Control Block**; otherwise, the memory will be freed multiple times, causing undefined behavior. `std::weak_ptr` (covered next) helps manage `shared_ptr`-owned objects by creating new `shared_ptr` instances guaranteed to share the same Control Block.
- Note that `std::shared_ptr` also supports custom deleters, but unlike `std::unique_ptr`, the deleter does not need to be declared in the template type—it is stored inside the Control Block. Consequently, all `shared_ptr` instances share the same deleter, which is invoked once when `reference count` reaches `0`.
```cpp
#include <memory>
#include <my_show_type.hpp>

int main() {
    auto del_func = [](int* ptr) {
        cout << "Call delete func!" << '\n';
        delete ptr;
    };
    // 构建带有删除函数的, 无法使用make_shared
    // 注意: shared_ptr类型中不和删除函数绑定, 这与unique_ptr不同
    {
        std::shared_ptr<int> sptr(new int(8), del_func);
        cout << "sptr.use_count=" <<  sptr.use_count() << '\n';
        {
            std::shared_ptr<int> sptr2(sptr);  // sptr2和sptr共用相同的control block
            cout << "sptr sptr2.use_count=" << sptr.use_count() << ' ' << sptr2.use_count() << '\n';  // 2 2
        }  // 退出作用于, 自动析构栈上sptr2, use_count -= 1
        cout << "sptr.unique=" << (sptr.unique() ? "True" : "False") << '\n';  // 判断是否是唯一的
        sptr.reset();  // reset同样会释放指针, 当use_count=0时, 调用删除函数删除堆上内存
        cout << "RESET" << '\n';
    }

    // 也可以使用make_shared通过构造函数创建, 使用默认删除函数
    auto sptr = std::make_shared<int>(123);

    {
        // 不推荐创建裸指针, 不要对同一指针创建两个control block, 否则可能被重复删除两次, 导致未定义错误
        auto ptr = new int(8);
        sptr = std::shared_ptr<int>(ptr);  // 使用shared_ptr可以从指针构建
        // auto sptr2 = std::shared_ptr<int>(ptr);  // 产生两个control block
        // cout << sptr.use_count() << ' ' << sptr2.use_count() << '\n';  // 1 1
    }  // 在退出时, ptr会被连续释放两次, 导致报错!
    cout << "RETURN 0" << '\n';
    return 0;
}
```
The example below shows how to inherit from `std::enable_shared_from_this<T>` to create a `std::shared_ptr` from within a member function:
{% spoiler Creating shared_ptr Inside a Class %}
```cpp
#include <memory>
#include <vector>
#include <my_show_type.hpp>

struct AnimalSingle {
    void add_one(std::vector<std::shared_ptr<AnimalSingle>>& v) { v.emplace_back(this); }
};

void test1() {
    // auto a = AnimalSingle();  // 这是一个栈上对象, 不能用delete来删除, 需要自动释放
    auto a = new AnimalSingle();  // 在堆上创建一个对象, 这样就可以被delete释放了
    std::vector<std::shared_ptr<AnimalSingle>> v;
    a->add_one(v);
    a->add_one(v);
    a->add_one(v);
    cout << v.size() << '\n';  // 3
    for (auto& x: v) cout << x.use_count() << ' ';  // 1 1 1
    cout << '\n';
    // 最后释放会重复在一个地址释放3次, 报错
}

struct Animal: public std::enable_shared_from_this<Animal> {
    void add_one(std::vector<std::shared_ptr<Animal>>& v) {
        v.emplace_back(shared_from_this());
    }
};

void test2() {
    auto del_func = [](Animal* ptr) {
        cout << "Delete animal" << '\n';
        delete ptr;
    };
    auto a = std::shared_ptr<Animal>(new Animal(), del_func);  // 创建第一个control block, 删除函数也只能在这里声明
    // auto a = new Animal();  // 不能这样创建, 否则没有第一个control block
    std::vector<std::shared_ptr<Animal>> v;
    a->add_one(v);
    a->add_one(v);
    a->add_one(v);
    cout << v.size() << '\n';  // 3
    for (auto& x: v) cout << x.use_count() << ' ';  // 4 4 4
    cout << '\n';
}

class Animal2: public std::enable_shared_from_this<Animal2> {
public:
    static auto create() {  // 使用工厂函数初始化类, 保证必定有一个control block
        auto del_func = [](Animal2* ptr) {
            cout << "Delete Animal2" << '\n';
            delete ptr;
        };
        return std::shared_ptr<Animal2>(new Animal2(), del_func);
    }
    void add_one(std::vector<std::shared_ptr<Animal2>>& v) {
        v.emplace_back(shared_from_this());
    }
private:
    Animal2() { }
};

void test3() {
    auto a = Animal2::create();  // 通过工厂函数创建, 保证有第一个control block
    std::vector<std::shared_ptr<Animal2>> v;
    a->add_one(v);
    a->add_one(v);
    a->add_one(v);
    cout << v.size() << '\n';  // 3
    for (auto& x: v) cout << x.use_count() << ' ';  // 4 4 4
    cout << '\n';
}

int main() {
    // test1();  // 直接用this创建shared_ptr, 导致创建多个control block, 释放报错
    // test2();  // 手动创建第一个control block
    test3();  // 最好的写法, 用工厂函数创建第一个control block, 把初始化函数用private保护起来, 更保险
    return 0;
}
```
{% endspoiler %}

### Item 20: std::weak_ptr
- `std::weak_ptr` can be used to obtain a `std::shared_ptr`, inspect how many `shared_ptr` instances currently share ownership, and check whether the heap-allocated object has already been freed.
- Common applications: caches, observer lists, and breaking `std::shared_ptr` reference cycles.

```cpp
#include <memory>
#include <my_show_type.hpp>

int main() {
    // 可以说先有sptr再有wptr, 通过wptr来管理全部sptr的存在性
    auto sptr = std::make_shared<int>(123);
    auto wptr = std::weak_ptr<int>(sptr);
    {
        cout << sptr.use_count() << '\n';  // 1
        auto sptr2 = wptr.lock();  // 可以用weak ptr来创建shared ptr并且在多线程中保证原子性
        auto sptr3 = wptr.lock();
        auto sptr4 = wptr.lock();
        cout << sptr4.use_count() << '\n';  // 4
    }
    cout << sptr.use_count() << '\n';  // 1
    auto test_lock = [wptr]() {
        // 创建指向同一地址的shared ptr对象, 并且可以检查是否存在
        if (auto sptr2 = wptr.lock()) {
            cout << "sptr2=" << *sptr2 << '\n';
            PRINT_TYPE(sptr2);
        } else {
            cout << "Ptr is NULL" << '\n';
        }
        // 或者通过unexpired检查指针是否释放
        cout << (wptr.expired() ? "Is expired" : "Unexpired") << '\n';
    };
    {
        test_lock();  // sptr2=123, Unexpired
    }
    sptr.reset();
    test_lock();  // Ptr is NULL, Is expired
    return 0;
}
```

### Item 23: std::move and std::forward
- `std::move`: unconditionally casts any variable to an rvalue. Note that it does **not** copy, move, or create a new object—the resulting rvalue has the exact same memory address as the original variable, merely with an rvalue cast applied. In most cases, its purpose is to treat an object as an rvalue when passing it to another function so that move semantics can be used instead of copying (since lvalues typically trigger copies).
- `std::forward`: inside a function template taking a universal reference, the parameter `x` is itself always an lvalue even if it was originally passed as an rvalue. `std::forward<T>(x)` uses the deduced type `T` (whether it is an lvalue reference `T&` or a non-reference type) to restore `x` to its original value category when forwarding it to another function.


{% spoiler Testing std::string and std::move Performance %}
```cpp
#include <my_show_type.hpp>

class Annotation {
public:
    explicit Annotation(std::string& text): value(std::move(text)) { }  // 对左值处理, const T& 是一个例外可以接收右值
    explicit Annotation(std::string&& text): value(std::move(text)) { } // 对右值处理
private:
    std::string value;
};

class Annotation2 {
public:
    explicit Annotation2(std::string& text): value(text) { }
    explicit Annotation2(std::string&& text): value(text) { }
private:
    std::string value;
};

class Annotation3 {
public:
    explicit Annotation3(std::string text): value(std::move(text)) { }  // 左右值均可处理
private:
    std::string value;
};

class Annotation4 {
public:
    explicit Annotation4(const std::string text): value(std::move(text)) { }
    // 上式等价于下式, 因为对于常量无法转为右值, 还是按照左值复制处理
    // explicit Annotation4(std::string text): value(text) { }
private:
    std::string value;
};

template<typename T>
decltype(auto) calc_time_used(int mode) {
    MyTimer timer; timer.start();
    auto s = std::string(static_cast<size_t>(1e5), 'A');
    for (int i = 0; i < static_cast<int>(1e5); ++i) {
        if (mode == 0) T a(s);
        else if (mode == 1) T a(std::string(static_cast<size_t>(1e5), 'A'));
        else if (mode == 2) {
            s = std::string(static_cast<size_t>(1e5), 'A');
            T a(s);
        }
    }
    cout << "Time used: " << timer.get_milliseconds() << "ms\n";
}

// 1. create rvalue std::string(static_cast<size_t>(1e5), 'A')
// 2. copy arg `s` to constructor param `text`
// 3. std::move to Annotation::text
// 4. copy param `text` to Annotation::text

// cmd      time_used       create_times        copy_times (s->text)    copy_times (text->Annotation::text)
// 1+3      90 ms           1e5                 0                       0
// 2+3      144 ms          0                   1e5                     0
// 3        0.9 ms          1                   0                       0
// 4        144 ms          0                   0                       1e5
// 1+4      3500 ms         1e5                 0                       1e5
// 2+4      3500 ms         1                   1e5                     1e5
// 1+2+4    3800 ms         1e5                 1e5                     1e5

int main() {
    calc_time_used<Annotation>(1);    // Time used: 90ms
    calc_time_used<Annotation3>(0);   // Time used: 144ms
    calc_time_used<Annotation>(0);    // Time used: 0.9ms
    calc_time_used<Annotation2>(0);   // Time used: 144ms
    calc_time_used<Annotation2>(1);   // Time used: 3500ms
    calc_time_used<Annotation4>(0);   // Time used: 3500ms
    calc_time_used<Annotation4>(2);   // Time used: 3800ms
    return 0;
}
```
{% endspoiler %}

{% spoiler Testing Whether std::move Changes the Object Address %}
```cpp
#include <memory>
#include <my_show_type.hpp>

class Widget {
public:
    int* a;
    int val;
    Widget(const int& x) { val = x; a = &val; }
    Widget(int&& x) { a = &x; }
};

// class Widget {  // 使用智能指针无法做到
// public:
//     std::unique_ptr<int> a;
//     Widget(const int& x) { a = std::make_unique<int>(int(x)); }
//     Widget(int&& x) { a = std::make_unique<int>(x); }
// };

int main() {
    int a = 10;
    Widget w(a);  // 左值复制
    *w.a = 20;
    cout << a << ' ' << *w.a << '\n';  // 10 20
    Widget w2(std::move(a));  // 转为右值传入移动
    *w2.a = 20;
    cout << a << ' ' << *w2.a << '\n';  // 20 20
    return 0;
}
```
{% endspoiler %}


{% spoiler Testing Whether std::forward Preserves Value Categories %}
```cpp
#include <memory>
#include <my_show_type.hpp>

class Widget {
public:
    int* a;
    int val;
    Widget(const int& x) { val = x; a = &val; }
    Widget(int&& x) { a = &x; }
};

// class Widget {  // 使用智能指针无法做到
// public:
//     std::unique_ptr<int> a;
//     Widget(const int& x) { a = std::make_unique<int>(int(x)); }
//     Widget(int&& x) { a = std::make_unique<int>(x); }
// };

int main() {
    int a = 10;
    Widget w(a);  // 左值复制
    *w.a = 20;
    cout << a << ' ' << *w.a << '\n';  // 10 20
    Widget w2(std::move(a));  // 转为右值传入移动
    *w2.a = 20;
    cout << a << ' ' << *w2.a << '\n';  // 20 20
    return 0;
}
```
{% endspoiler %}

The standard library's `std::string` is heavily affected by this: for a string `a`, `auto b{std::move(a)}` and `auto b = a` invoke the rvalue (move) and lvalue (copy) constructors, respectively.

{% spoiler Lvalue vs. Rvalue Initialization of std::string %}
```cpp
#include <my_show_type.hpp>

int main() {
    std::string a{"abcd"};
    cout << a.size() << '\n';  // 4
    auto b{std::move(a)};
    cout << a.size() << '\n';  // 0
    cout << b.size() << '\n';  // 4
    return 0;
}
```
{% endspoiler %}
