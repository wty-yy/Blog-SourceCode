---
title: Python Study Notes
hide: true
lang: en
math: true
category:
  - coding
  - Python
abbrlink: 7875-en
date: 2021-10-06 16:16:34
index_img:
banner_img:
tags:
---

### References

> [1] Zhou, Yue. *Foundations and Advanced Artificial Intelligence (Python Programming)* [M]. Shanghai: Shanghai Jiao Tong University Press, 2020.

# Python Fundamentals

## Arithmetic Operations

```python
5/2 = 2.5 # 直接做除法
5//2 = 2 # 整除
2**10 = 1024 # 幂次

# 下面这三个都返回的是str
bin() # 转二进制
oct() # 转八进制
hex() # 转十六进制
```

## Conditional Statements (if)

### Logical Operators

Python uses `and, or, not` instead of `&&, ||, !`.

However, bitwise operators are still available: `&, |, ^, <<, >>`.

### if

Here is a quick example.

```python
a = int(input())
b = int(input())
if a > b:
	print('a > b')
elif a == b:
	print('a == b')
else:
	print('a < b')
```

### Ternary Expression

This differs considerably from C++.

```python
a = int(input())
b = int(input())
c = int(input())
mx = a if a > b else b # mx为a,b中两者较大值
print(mx)
# 在c++中就是: mx = (a > b) ? a : b;
# 当然了还是可以嵌套的
# 取三者中较大值（丑陋...
mx = a if a > (b if b > c else c) else (b if b > c else c)
print(mx)
```

## Input and Output

Standard format: `print(value,...,sep = ' ', end = '\n', file = sys.stdout, flush = False)`

`value` can be a direct number or string, or a formatted output such as `"%d %d %d\n %f %s"%(1, 2, 3, 2.5, 'abc')`

`sep` is the separator between the preceding `value` arguments; the default is a single space

`end` is a character printed after all `value` arguments have been output; the default is `'\n'`

`file` is the output destination; the default is standard output `stdout`

`flush` controls whether buffering is used; it defaults to `False`, which determines whether to flush the buffer. For details, see [Implementing dynamic loading effect with Python's print(flush=True)](https://blog.csdn.net/Granthoo/article/details/82880562)

Input in Python is much simpler: `input()` reads a string directly, which you can then convert, very similar to Java.

```
a = int(input())
b = float(input())
```

**Note:** Python does not have a `double` type; it appears to use double-precision floating point by default.

## Lists (list)

Equivalent to `vector` in C++.

```
l = [5, 3, 1, 2] # 初始化

len(l) # 返回l的长度

# 下面三个操作都要保证元素之间可以进行大小比较或者求和
max(l) # 返回l中的最大值
min(l) # 返回l中的最小值
sum(l) # 对l中元素求和

l[st : en] # 输出 l 中由 st 到 en-1 元素所构成的列表
l[:n] # 前n个
l[n:] # 从n到末尾
l[-n:] # 倒数的n个 等价于 l[len(l)-n:]
l[st:en:step] # 输出st到en-1每间隔step输出一个，很像matlab中的写法
```

**Note:** You can use the `dir()` function to inspect the **methods** under a corresponding **class**.

```
# 字符串
s = "aBcD"
s.upper(), l.lower() # 大小写 
s.title() # 第一个大写后面小写
# 列表
l.append() # 等价于v.insert()，在末尾加入元素
l.pop() # 等价于v.pop_back()
l.pop(n) # 删除l的第n个元素
l.remove(x) # 删除l中第一个值为x的元素
l.index(x) # 返回l中第一个值为x的索引值
l.count(x) # 返回l中值为x的出现次数
l.reverse() # 反转l
l.sort() # 从小到大排序
l.sort(reverse = True) # 从大到小排序
```

## Tuples (tuple)

An immutable `list`.

```
t = (1, 2, 3) # 初始化
# 注：一个元素的时候写成
t = (1, )
# 如果是 t=(1) 那么 t 就认为是int型
```

## The zip Function

`zip([iterable, ...])` takes multiple iterable objects as arguments, pairs up their elements by corresponding index into tuples, and returns an object (an `object`) composed of these tuples.

You can convert it to a list using `list()`, or traverse the `object` with a `for` loop to inspect the results.

Conversely, you can unzip it using `zip(*)`.

```python
a = ('stu1', 'stu2', 'stu3', 'stu4')
b = (1, 2, 3, 4, 5)
c = ('a', 'b', 'c')

for i in zip(a, b, c):
	print(i)

l = list(zip(a, b, c))
print(l)


for i in zip(*l):
    print(i)

a, b, c = zip(*l)

print(a, b, c, sep = '\n')
```

## Dictionaries (dict)

Equivalent to `map` in C++.

```python
d = {'ab': 1, 'bcd': 2, 'defg': 3} # 初始化，等价于 d['ab'] = 1, d['bcd'] = 2, d['defg'] = 3
del d['ab'] # 删除d中'ab'这个元素
d.get('ab') # 如果'ab'存在则返回其值，否则返回None
d.pop('ab', 'gg') # 如果'ab'存在，则删除'ab'，返回'gg'

d = dict.fromkeys(l, v) # 初始化一个字典，以列表l中的元素作为key，value全部初始化为v，若没有带参数v，则初始化为None
```

## Sets (set)

```
st = {1, 2, 3, 4} # 集合的初始化方法
```

Note: Elements in a set cannot be modified; a `list` cannot be an element of a set, whereas a `tuple` can.

| Operator | Description  |
| -------- | ------------ |
| &        | Intersection |
| \|       | Union        |
| -        | Difference   |
| ==       | Equal to     |
| !=       | Not equal to |
| in       | Member of    |
| not in   | Not in       |

### Methods

```
st.add(123) # 加入元素
st.clear() # 清空集合
st.remove(123) # 删除123，如果不存在则会报错
st.discard(123) # 删除123，如果不存在也不会报错
st.pop() # 随机删除一个元素
st.update(st1) # 将集合st1中的元素插入到st中
```

### Functions

```
len(st) # 求集合的大小
max(st), min(st) # 取出最大和最小元素
sorted(st) # 对集合进行排序，返回list
sum(st) # 对集合进行求和
```

### Frozen Sets (frozenset)

An immutable list is called a tuple, and an immutable set is called a frozen set.

```
fset = frozenset({1, 2, 3}) # 初始化
```

## Loops

### for

#### The range() Function

`range()` produces a sequence as a **range-type iterator** (similar to a generator; see [CSDN - Detailed Guide to yield in Python: The Simplest and Clearest Explanation](https://blog.csdn.net/mieleizhi0522/article/details/82142856)).

Explanation of iterators and generators: [Generators and Iterators (Detailed)](https://blog.csdn.net/baidu_32542573/article/details/84430785)

```python
range(n) # 产生[0,...,n-1]的序列
range(st, en) # 产生[st,...,en-1]的序列
range(st, en, step) # 以st为开始，en终止，step为间隔

l = list(range(5)) # 将序列转化为list
t = tuple(range(5)) # 将序列转化为tuple
st = set(range(5)) # 将序列转化为set
d = dict.fromkeys(range(5)) # 将序列转化为dict
```

Using the `range()` function, we can start writing `for` loops.

```python
for i in range(1, 5): # 等价于 for (int i = 1; i < 5; i++)
for i in st: # 等价于 for (auto i : st) 感觉这种写法已经和python差不多了
# 其他的数据结构都差不多了，list, tuple
# 字典有点不同，分为三种遍历
for i in d.items(): # 遍历 "键-值"，每一个i就是dict中的元素，也就是元组，i[0]相当于i.first,i[1]相当于i.second
for i in d.keys(): # 遍历键
for i in d.values(): # 遍历值
```

### while

Usage:

```
n = 0
odd = 0
while True:
    n += 1
    if n > 10: break
    if n % 2 == 0: continue
    odd += 1
print(odd)
```

There is a statement that does nothing at all, called `pass`, which is only used as a placeholder.

```
for i in range(5):
	pass # 比如这里，如果没有pass，是直接报错的，因为python使用tab来作为区分的，而非大括号
print('hi')
```

If you write nothing inside a function, you also have to add `pass`.

```
# 打个九九乘法表，感觉没有大括号很短呀~
for i in range(1, 10):
    for j in range(1, 10):
        if i >= j:
            print("%d*%d=%d\t"%(i, j, i*j), end='')
    print()
```

## Functions

There are two ways to write functions in Python: `def` and `lambda`.

### def

```python
def function(x, y, ...):
	# 写内容
	# 如果没有return，就默认return None，相当于void
	# 这里return可以返回多个参数，以元组形式返回
	return x
	return x, y, z
```

So I wrote a few recursive functions to try it out.

```python
def gcd(a, b):
    if b == 0: return a
    return gcd(b, a % b)
def ksm(a, b):
    ret = 1
    while b:
        if b & 1: ret = ret * a % P
        a = a * a % P
        b >>= 1
    return ret
# exgcd确实不用取地址了，但肯定慢了(
def exgcd(a, b, x, y):
    if b == 0:
        x = y = 1
        return a, x, y
    z = exgcd(b, a % b, x, y)
    x = z[2]
    y = z[1] - a // b * z[2]
    return z[0], x, y
P = 998244353
a = 32
b = 24
g, x, y = exgcd(a, b, 0, 0)
x = (x + b) % b
y = (y + b) % b

print(g, x, y)
```

### Global and Local Variables

In Python, any variable written at the top level (main scope) is treated as a global variable and can be referenced directly inside functions. So placing `P=998244353` below the functions above causes no problem at all.

**Note:** Local variables in Python are only variables that appear inside functions, not variables that appear inside `if, for, while` blocks in the main scope.

For example,

```python
for i in range(5):
    ans = i
print(ans)
```

is valid.

Whereas in C++,

```c++
for (int i = 0; i < 5; i++)
	int ans = i;
cout << ans << '\n';
```

is definitely an error.

If a local variable in a function shares the same name as a variable in the main scope, the function will prioritize calling the local variable.

```python
def fun():
    a = 1
    print(a)
a = 0
print(a)
fun()
print(a)
'''
输出
0
1
0
'''
```

### lambda

This function is named `lambda`, obviously from the mathematical symbol $\lambda$ (just kidding—actually it's for when you are too lazy to think of a name and the function is very short).

```python
lambda argument_list: expression # 构造，argument_list是参数列表，expression为表达式（函数内容）
# 当然你如果想出了一个函数名字，你就把赋值到这个名字上，然后就能和函数一样用它了，比如下面Gcd的例子
```

For example, GCD (greatest common divisor) can be written with it (much more concisely):

```python
Gcd = lambda a, b: Gcd(b, a % b) if b else a
# 等价于c++中: int Gcd(int a, int b) {return b ? Gcd(b, a % b) : a;}
# 当然也可以这样写
def GCD(a, b): return GCD(b, a % b) if b else a

print(Gcd(24, 32))
```

For more usage, you can refer to [Zhihu - Detailed Usage of Python's lambda Function](https://zhuanlan.zhihu.com/p/80960485)

## Object-Oriented Programming

**Object-oriented programming**, as I understand it, means creating a `class` for an object (which is just a thing, like a person, a cat, a school, etc.), adding the variables needed to describe that object (**attributes/properties**, some of which cannot be changed easily, such as game experience or date of birth, while others can be changed freely), and defining what that object can do (**behaviors**), which are the **methods** it possesses. In fact, **methods** are just **functions**, and of course methods can also exist between pairs of objects.

Therefore, Object = Attributes + Methods, which is `class = arguments + functions = variables + functions`.

### Interesting Class Methods

Python classes are very interesting: every function in a class automatically takes an extra argument in the first position, which is a reference to the currently instantiated class instance, corresponding to `this` in C++. For example:

```python
# 错误代码
class Dog():
	name = 'aa'
	def changeName(s):
		name = s
dog = Dog()
dog.changeName('abc')
```

This does not work and throws an error saying `changeName() takes 1 positional argument but 2 were given`—meaning two arguments were passed, even though we only gave the single argument `'abc'`! The reason is that it is actually passed as `changeName(dog, 'abc')`, because by default it passes the pointer to the current object, i.e., `dog`, as the first argument, which is why Python says there is an extra argument.

Let's verify:

```python
class Dog():
    def chk(self):
        print(self)
dog = Dog()

dog.chk()
print(dog)
# 两者的输出是一致的，说明上述理解应该没问题
```

Also, the name `self` can be chosen freely; naming it `self` is probably just a universal convention to make it easy to understand.

### Initialization

Unlike Java and C++, Python's initializer is not named after the class, but rather a function called `__init__`. It must be written this way, with two leading and two trailing underscores.

```python
class Dog():
	def __init__(self, name, birth):
		self.name = name # 其实这里就可以看出来和C++类似了，理解成 this->name = name;
		self.birth = birth
```

### Public and Private Members

In Python classes, members are only divided into public and private. Public attributes can be modified from outside the class (such as in the main scope), whereas private ones cannot be modified or accessed except through methods inside the class.

Public members are simple—just define the variables directly.

```python
class Dog():
	# 其实我觉得Python应该也有类变量和对象变量的区别
    country = 'CHINA'  # 比如country就是类变量
    def __init__(self, name, birth):
		# 下面这两个就是对象变量
        self.name = name
        self.birth = birth
	def chk(self):
		print(self)
dog = Dog('aa', '123')
dogg = Dog('bb', '321')
```

If you modify `Dog.country` directly, both `dog.country` and `dogg.country` will change accordingly—there seems to be an inheritance-like relationship here. However, if you modify `dog.country` first and then modify `Dog.country`, `dog.country` will no longer change; this follows the principle of prioritizing the instance/subclass variable (you can think of it that way).

Everything used above consists of public attributes and methods. Below are private attributes and methods—in fact, all you need to do is prepend **two underscores** to everything.

```python
class Dog():
    country = 'CHINA'
    def __init__(self, name, birth):
        self.__name = name
        self.__birth = birth
    def __cgname(self, name):
        self.__name = name
    def getname(self):
        return self.__name
'''
这样__name, __birth外部都无法访问，只能通过对象下的方法进行访问和修改
同样的__cgname()这个函数外部也是无法访问的，只能通过对象下的其他方法进行使用
'''
```

### Inheritance and Polymorphism

**Inheritance** means a subclass copies the methods and attributes of a parent class, so the subclass does not need to rewrite them—reducing duplication and saving effort.

Inheritance in Python is also super simple.

```python
class Animal():
    def __init__(self, name, birth):
        self.__name = name
        self.__birth = birth
    def getname(self): return self.__name
    def getbirth(self): return self.__birth
# 在这个括号中加上父类就行了
class Dog(Animal):
    def bark(self):
        print("Wang!Wang!")

dog = Dog('aa', '123')
print(dog.getname())
print(dog.getbirth())
dog.bark()
```

Just like in Java and C++, if a subclass and its parent class have an attribute or method with the same name, the subclass's version takes precedence.

**Polymorphism** refers to multiple different forms of implementation of a parent class. It is itself based on **inheritance**; overriding and extending the parent class's methods in subclasses is **polymorphism**.

## Reading and Writing Files

### Absolute and Relative Paths

On Linux systems, paths use forward slashes `/`; on Windows systems, note that they use backslashes `\`.

**Absolute path**: Starts from the root directory, e.g., `/home/yy/program/py/test.py`, or on Windows `D:\program\py\test.py`.

**Relative path**: Starts from the current directory. For example, if the current working directory where the program runs is `~/program/`, then the relative path to `test.py` is `./py/test.py`, where the leading `.` represents the full path `~/program/`. Windows works similarly.

### Reading

Use the `open(path)` function; both relative and absolute paths work.

```python
f = open('a.in') # 这里 ./a.in 的 ./ 可以省去
f = open('/home/yy/program/py/a.in') # 或者绝对路径，绝对路径home前面的 / 要保留
# 如果想用右斜杠注意转义，要打两个
s = f.read()
print(s)
f.close() # 用完文件后关闭
```

If you don't want to write `f.close()`, you can use the `with` keyword.

```python
with open('a.in') as f:
	s = f.read()
	print(s)
```

Below are several ways to read data listed together:

```python
with open('a.in') as f:
    s = f.read() # 使用read()函数，将整个文件全部读成一个字符串
    print(s)

with open('a.in') as f:
    for i in f:
        print(i, end = '') # i读取每一行，这里每一行末尾都包含'\n'的

with open('a.in') as f:
    tot = '' # tot用于存储整个没有换行符的文件，把每行都连在一起
    for i in f:
        print(i.rstrip(), end = '') # 通过rstrip()函数，去除末尾的所有空格和换行符，也就是' '和'\n'
        tot += i.rstrip()
    print()
    print(tot)

print()

with open('a.in') as f:
    l = f.readlines() # 将文件按行分隔开，放到列表中
    print(l)
```

### Writing

When reading, we simply wrote `open('path')`, which actually has a default parameter and is equivalent to `open('path', mod = 'r')`, the read-only mode.

Setting `mod = 'w'` gives write mode, while `mod = '+r'` gives read-write mode; Python will first clear the source file and then write into it.

There is also `mod = a` append mode, which appends characters to the end of the text instead of clearing the file completely first.

![Meaning of the mode parameter](https://img14.360buyimg.com/ddimg/jfs/t1/205941/16/11392/58937/61698ffcE2dfd38a9/ab574046d1da6012.png)

In write mode, if the target file in the directory does not exist, Python will directly create a new file and write to it.

To write, use the `write('content')` method on the **file object**. Note that **the content must be a string**; if it is a number, you must convert it with `str()` before writing.

```python
with open('b.in', mode = 'w') as f:
    f.write('HelloWorld')
    f.write(str(123)) # 注意只能写入字符串

with open('b.in', mode = 'a') as f:
    f.write('hi')
```

## Modules

A module is simply a `.py` program.

### Python System Path

Python searches for `module_name.py` in the **system paths** and the **current working directory**; if it finds the file, it imports the module (searching **system paths** first).

Therefore, if you want to create a custom module, you just need to put the `.py` files in the same directory.

### Importing Modules

For example, suppose there are two modules in the current working directory:

`Math.py`

```python
'''
说明文档
该模块中含有
函数gcd（求最小公倍数）
函数ksm(a,b)（求a^b，复杂度O(blogb)
复数类Complex
'''
P = 998244353
def gcd(a, b):
    if b == 0: return a
    return gcd(b, a % b)
def ksm(a, b):
    ret = 1
    while b:
        if b & 1: ret = ret * a % P
        a = a * a % P
        b >>= 1
    return ret
def exgcd(a, b, x, y):
    if b == 0:
        x = y = 1
        return a, x, y
    z = exgcd(b, a % b, x, y)
    x = z[2]
    y = z[1] - a // b * z[2]
    return z[0], x, y
def fun(a, b, c):
    return a, b, c
Gcd = lambda a, b: Gcd(b, a % b) if b else a
def GCD(a, b): return GCD(b, a % b) if b else a

class Complex():
    def __init__(self, l):
        self.a = l
    def __repr__(self):
        return str(self.a[0]) + "+" + str(self.a[1]) + "i"
    def __add__(x, y):
        return Complex([x.a[0] + y.a[0], x.a[1] + y.a[1]])
    def __mul__(x, y):
        return Complex([x.a[0]*y.a[0] - x.a[1]*y.a[1], x.a[0]*y.a[1] + x.a[1]*y.a[0]])

print(__name__)

# 在直接运行Math.py文件时，__name__ = __main__，当import Math时，__name__ = Math
# 这样就可以区别开什么时候是测试，什么时候是引用
if __name__ == '__main__':
    print("Running in Math") # 测试代码，要放在该if条件下，这样在import的时候不会运行
```

This mentions a **docstring** (documentation string), which is a multi-line comment written at the beginning of a program. It is used as follows:

```
import Math
print(Math.__doc__)
```

There is also **test code**, which needs to be placed under `if __name__ == '__main__'`; the principle is explained in the code comments as well.

`stu.py`

```python
class Student():
    def __init__(self, name, birth):
        self.__name = name
        self.__birth = birth
    def getname(self): return self.__name
    def getbirth(self): return self.__birth
```

Import the modules to use the classes and functions inside them.

#### First Syntax

Use `import module1 [as alias1], module2 [as alias2], ...`, then call functions via `module/alias.function_name` and access classes via `module/alias.ClassName`.

```python
import stu, Math
stu1 = stu.Student('aa', '123')
print(stu1.getname())
print(Math.gcd(24, 42))
```

#### Second Syntax

Import specific functions and classes from a module using `from module_name import member1 [as alias1], member2 [as alias2], ...`.

The advantage of this is that you can write the function names and class names directly.

```python
from Math import gcd, ksm as k, Complex as c

print(gcd(24, 32))
print(k(2, 10))
z1 = c([1, 2])
z2 = c([1, 2])
print(z1)
print(z1*z2)
```

You can also import all members from a module directly with `from module_name import *`, though this is not recommended because name conflicts can easily occur.

### Built-in Modules (Standard Library)

Use `help('modules')` to view available modules.

Use `help('module_name')` to view a module's **docstring, functions, classes, and variables**.

For example, using `help('Math')` displays the detailed information for our custom module above.

```python
Help on module Math:

NAME
    Math

DESCRIPTION
    说明文档
    该模块中含有
    函数gcd（求最小公倍数）
    函数ksm(a,b)（求a^b，复杂度O(blogb)
    复数类Complex

CLASSES
    builtins.object
        Complex

    class Complex(builtins.object)
     |  Complex(l)
     |
     |  Methods defined here:
     |
     |  __add__(x, y)
     |
     |  __init__(self, l)
     |      Initialize self.  See help(type(self)) for accurate signature.
     |
     |  __mul__(x, y)
     |
     |  __repr__(self)
     |      Return repr(self).
     |
     |  ----------------------------------------------------------------------
     |  Data descriptors defined here:
     |
     |  __dict__
     |      dictionary for instance variables (if defined)
     |
     |  __weakref__
     |      list of weak references to the object (if defined)

FUNCTIONS
    GCD(a, b)

    Gcd lambda a, b

    exgcd(a, b, x, y)

    fun(a, b, c)

    gcd(a, b)

    ksm(a, b)

DATA
    P = 998244353

FILE
    /home/yy/program/py/Math.py
```

#### The random Module

```python
randint(min, max) # 产生[min, max]之间的随机整数
choice(List) # 从List列表中随机选一个元素出来（抽签）
shuffle(List) # 打乱List的中元素的顺序（洗牌）
```

#### The time Module

```python
time() # 返回自1970年1月1日 00:00:00AM 以来的秒数
sleep(n) # 暂停程序n秒
asctime() # 输出当前系统时间
List = localtime() # 返回一个有关时间的列表
```

#### The sys Module

```python
sys.path # 查看Python系统路径
sys.stdin.readline() # 读取屏幕输入，遇到'\n'结束
sys.stdout.write(s) # 在屏幕上输出字符串s
```

### Installing Third-Party Libraries with pip

Useful libraries:

```python
pip install numpy # 数学运算，矩阵，线性代数
pip install scipy # 基于numpy，用于数学计算
pip install matplotlib # 2D绘图库
pip install scikit-learn # 机器学习库，包含学习算法、数据库
pip install pandas # 数据结构和数据分析工具
pip install pillow # 图形处理标准库
pip install requests # 访问网络资源，处理URL，爬虫
```

# Python Applications

## Data Visualization and Charting

Install the `matplotlib` library using `pip install matplotlib`.

Some usage examples:

```python
import matplotlib.pyplot as plt
 
plt.rcParams['font.family'] = 'SimSun' # 修改字体为宋体
x = [5, 3, 1, 6] # 设定第一段折线x坐标
y = [3, 5, 1, 2] # 设定第一段折线y坐标
x1 = [2, 5, 3, 1] # 设定第二段折线x坐标
y1 = [8, 2, 4, 1] # 设定第二段折线y坐标
plt.plot(x, y, 'r:s', x1, y1, 'g-*') # 绘制图像，'r:s'和'g-*'代表折线类型
plt.axis([0, 7, 0, 10]) # 固定x,y轴范围，[x.begin, x.end, y.begin, y.end]
plt.tick_params(axis = 'both', labelsize = 12, color = 'red') # 设定刻度字体的大小和颜色

plt.title('标题', fontsize = 20) # 设置标题
plt.xlabel('Value') # 设置x轴标题
plt.ylabel('Price') # 设置y轴标题
plt.savefig('fig.png') # 保存图片
plt.show() # 生成图片
```

![figure1](https://s4.ax1x.com/2022/01/05/TXWYoF.png)
