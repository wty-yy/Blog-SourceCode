---
title: SQL Notes
hide: true
lang: en
math: true
abbrlink: 1234-en
date: 2024-03-03 21:24:59
index_img:
banner_img:
category:
 - SQL
tags:
---

> Based on Mick's *SQL Beginner's Tutorial*, these notes introduce SQL using [PostgreSQL](https://www.postgresql.org/).

## Prerequisites

### Background

First, what is the difference between a database (DB) and an Excel spreadsheet?

Explanation: Most databases used today are Relational Databases (RDB). Structurally, they look much like ordinary two-dimensional tables, except that each column enforces specific data format constraints. However, a Database Management System (DBMS) typically provides capabilities that spreadsheets lack: concurrent multi-user edits, efficient parallel querying, transaction rollback, and security. That is why banks use a DBMS rather than Excel to store customer records.

> Note: A management system built on relational data is called a **Relational Database Management System (RDBMS)**. There is also an older, non-tabular database model called a Hierarchical Database (HDB), which is rarely used today.

How you interact with a DBMS is similar to chatting with ChatGPT: you first connect to the DBMS server and send it commands; the DBMS processes those commands, retrieves the requested information from datasets stored on disk, and returns the results to you. In practice, using it feels much like working with an interpreted language (even though the machine interpreting your commands may not be your local computer).

**SQL (Structured Query Language)** is simply a **command standard for interacting with an RDBMS** (much like OpenCV, it is a specification), maintained by ANSI (American National Standards Institute) and ISO (International Organization for Standardization). In concrete DBMS implementations, standard commands alone can fall short, so database-specific extensions exist, though standard SQL is supported by most RDBMS engines.

Representative RDBMS engines include: Oracle Database, SQL Server (Microsoft), DB2 (IBM), PostgreSQL (Open Source), and MySQL (Open Source).

> Since the remainder of these notes focuses exclusively on Relational Databases (RDB), we will simply refer to them as DB.

### Basic SQL Concepts

In a DBMS, stored data structures are organized from largest to smallest as: **Database, Table, and Cell**. Each cell is uniquely identified by its **row** and **column**. In DBMS terminology, a **column** is also called a **field** or **attribute**, and a **row** is also called a **record**.

SQL keywords fall into three categories:

- **DDL (Data Definition Language)**: Used to create or delete databases and tables; commands include `CREATE, DROP, ALTER`, etc.
- **DML (Data Manipulation Language)**: Used to query or modify records; commands include `SELECT, INSERT, UPDATE, DELETE`, etc.
- **DCL (Data Control Language)**: Used to confirm or roll back previous changes and manage user permissions; commands include `COMMIT, ROLLBACK, GRANT, REVOKE`, etc.

> In practice, most SQL statements you write are DML.

#### Coding Conventions

**Every SQL statement ends with a semicolon.** Although SQL **keywords are case-insensitive** (`SELECT` equals `select`, though uppercase is the common convention), we will follow these rules:

- Write all keywords in UPPERCASE, capitalize the first letter of table names, and keep everything else in lowercase.

## Installing PostgreSQL

First, download the installer for your operating system. On Windows, the installer prompts you to enter a username and password during setup, so you do not need to create a user manually afterward.

For a local SQL deployment, you need to edit the configuration file. On Windows, it is located at `.\data\postgresql.conf` under the installation directory; on Linux, it is at `/etc/postgresql/<version>/main/postgresql.conf`. Open the file, find `listen_addresses = 'localhost'`, and uncomment it by removing the leading `#`.

Next, restart the PostgreSQL service. On Windows, press `Win + R` to open the Run dialog, enter `services.msc` and press Enter, find the service starting with `postgresql`, right-click it, and select **Restart**. On Linux, run `sudo systemctl restart postgresql.service`.

On Linux, after installing PostgreSQL via `sudo apt install postgresql`, you need `sudo` privileges to log in as the superuser `postgres`:

```shell
sudo -u postgres psql  # Enter the psql interactive shell
```

First, create a new superuser (after entering the interactive shell with the command above):

```sql
CREATE USER <user_name> WITH PASSWORD '<password>' SUPERUSER;  # Create a superuser with a password
ALTER ROLE <user_name> WITH SUPERUSER;  # Grant superuser privileges to an existing user
SELECT rolname FROM pg_authid;  # List all current usernames
```

Let's test this by creating a database with the superuser:

```sql
CREATE DATABASE <database_name>;  # Create a new database
SELECT datname FROM pg_database;  # List all current databases
\c <database_name>  # Switch to the database
\q  # Exit the interactive shell
```

Then log in from the shell as the newly created user:

```sql
psql -U <user_name> -d <database_name>  # Connect to the new database as the new user
```

One advantage of this setup is that you can install the [PostgreSQL](https://marketplace.visualstudio.com/items?itemName=ckolkman.vscode-postgres) extension in VS Code to write SQL commands more conveniently—the downside is that non-SQL meta-commands such as `\c`, `\q`, and `\d` cannot be run there.

### Comments in SQL
There are two ways to write **comments** in SQL:
1. `-- single-line comment`: two hyphens.
2. `/* multi-line comment */`: C-style multi-line comments.

## Creating Databases and Tables
### Creating a Database
Create a `DATABASE` named `shop`.
> Note: In SQL, all unquoted identifiers (database names, table names, column names) are automatically converted to lowercase unless enclosed in double quotes.
```sql
CREATE DATABASE shop;
CREATE DATABASE Shop;  -- Equivalent to the line above
CREATE DATABASE "Shop";  -- Creates a database named Shop
```
In PostgreSQL, the command to list existing databases is `\l`. There are two common ways to open a database:
- Specify it when starting the interactive shell: `psql -U <username> -d <database_name>`
- Switch to it inside the interactive shell: `\c <database_name>`
### Creating a Table
Create a table named `product` (unquoted names default to lowercase unless enclosed in double quotes):
```sql
-- Table creation syntax (created in the currently connected database; table names must be unique)
CREATE TABLE <table_name> (
  <column_name> <data_type> <condition>,
  <column_name> <data_type> <condition>,
  ...
  <table constraint condition>
);
```
```sql
CREATE TABLE product (
  product_id      CHAR(4)       NOT NULL,  -- Column name, data type, and column constraints
  product_name    VARCHAR(100)  NOT NULL,
  product_type    VARCHAR(32)   NOT NULL,
  sale_price      INTEGER,
  purchase_price  INTEGER,
  regist_date     DATE,
  PRIMARY KEY (product_id)  -- Table constraint (designates product_id as the primary key)
);
```
SQL data types:
- `INTEGER`: 32-bit integer
- `CHAR(n)`: Fixed-length string of length `n`; padded with spaces if shorter than `n`, and raises an error if longer than `n`
- `VARCHAR(n)`: Variable-length string of up to length `n`; not padded with spaces if shorter than `n`
- `DATE`: Date type in fixed `YYYY-MM-DD` format (e.g., `2024-03-05`, `2024-3-5`), with automatic date validation

### Renaming and Altering Tables
ALTER TABLE <table_name> TO <new_table_name>;  -- Rename a table
DROP TABLE <table_name>;  -- Delete a table
ALTER TABLE <table_name> ADD <column_name>;  -- Add a column
ALTER TABLE <table_name> DROP <column_name>;  -- Drop a column

### Inserting Data into a Table
A `TRANSACTION` block starts with `BEGIN` and ends with `COMMIT`. While inside a transaction block, you can use `ROLLBACK` to restore the database to its state at `BEGIN` (once `COMMIT` is executed, you can no longer use `ROLLBACK`).
```sql
BEGIN TRANSACTION;  -- Start a transaction in PostgreSQL for ROLLBACK support; you can also insert data directly without a transaction block
-- INSERT INTO <table_name>
INSERT INTO product VALUES ('0001', 'T恤' ,'衣服', 1000, 500, '2009-09-20');
INSERT INTO product VALUES ('0002', '打孔器', '办公用品', 500, 320, '2009-09-11');
INSERT INTO product VALUES ('0003', '运动T恤', '衣服', 4000, 2800, NULL);
INSERT INTO product VALUES ('0004', '菜刀', '厨房用具', 3000, 2800, '2009-09-20');
INSERT INTO product VALUES ('0005', '高压锅', '厨房用具', 6800, 5000, '2009-01-15');
INSERT INTO product VALUES ('0006', '叉子', '厨房用具', 500, NULL, '2009-09-20');
INSERT INTO product VALUES ('0007', '擦菜板', '厨房用具', 880, 790, '2008-04-28');
INSERT INTO product VALUES ('0008', '圆珠笔', '办公用品', 100, NULL, '2009-11-11');
COMMIT;
-- View all records in the table
SELECT * FROM product;
```
