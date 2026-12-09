---
title: Common Git Commands
hide: true
lang: en
math: true
category:
  - tools
abbrlink: 953-en
date: 2025-03-27 15:24:23
index_img:
banner_img:
tag:
---

As the most widely used version control system, `git` makes it easy to inspect every change made to a codebase, roll back safely whenever an edit goes wrong, and share open-source projects with a wider audience on [GitHub](https://github.com/) or [Gitee](https://gitee.com/). Even after using `git` for a long time, I still felt my mental model of its workflow was incomplete and prone to mistakes, so I put together this concise practical guide to using `git`.

Below is a handy cheat sheet of commonly used Git commands. At the end of this post, you will also find a [Command Summary](./#command-summary) covering every command used in the [Hands-On Walkthrough](./#hands-on-walkthrough).

![Common Git Commands Cheat Sheet](/figures/tools/git/git_cheat_sheet_EN.png)

# Hands-On Walkthrough

We will start with local Git repository workflows before moving on to pushing a local repository to a remote repository. **All commands below are executed on Linux**; on Windows, you can [install Git for Windows](https://git-scm.com/downloads/win) and run the same commands inside Git Bash.

## git init
Initialization: navigate to your workspace (the directory where your code lives) in a terminal and run `git init`. Once you see a `.git` directory created inside the workspace, the repository is initialized.

## git add . && git commit -m "msg"
To stage and commit changes, let's create a new file—for example, a Markdown file named `README.md`—and commit it:
```bash
cd <workspace-path>
echo "hi" > README.md
git add .  # Stage all modified, added, and deleted files in the workspace into the index (cache)
# git reset  # Unstage the changes above while keeping all modified files in the working tree
# git clean -df  # Force-delete all untracked files and directories to return to a clean commit state
git commit -m "First commit"  # Commit the staged changes with the message "First commit"
```
With that, the changes are committed.

## Reverting and Resetting Changes
Now that we have a commit, we can inspect it with the following command:
```bash
git log  # Press q to quit the pager
> commit 38a292910e07b483643576c67aff7a2bead265bc (HEAD -> master)
> Author: wty-yy <wty-yy@github.com>
> Date:   Thu Mar 27 15:40:09 2025 +0800
> 
>     First commit
```
Notice two key pieces of information here:
1. The `commit` hash `38a292910e07b483643576c67aff7a2bead265bc`—in practice, you usually only need the first 7 characters.
2. `HEAD -> master`: `HEAD` represents your current working checkout, and `master` is the default branch created by `git`, indicating that we are currently on the `master` branch.
> Branches are covered in detail below.

Next, let's add another file as a second commit to test rolling back changes. Create a file with `echo aa > a.txt`, commit it via `git add . && git commit -m "Second commit"`, and run `git log` to inspect both commits:
```bash
git --no-pager log --oneline  # Display compact commit logs without opening less
> d2e8708 (HEAD -> master) Second commit
> 38a2929 First commit
```
### git reset (Removing Subsequent Commits)
Earlier we saw that `git reset` can unstage changes added by `git add .`. Below, we look at how `git reset` rolls back entire commits.

Suppose you realize more edits are needed after committing—for example, you want to undo commit `d2e8708` while keeping your file changes (the newly added `a.txt`). You can move back to the earlier commit using `git reset --soft <ID>`:
```bash
git reset --soft 38a2929  # Roll back to 38a2929 while keeping current file changes
# git reset --hard 38a2929  # Force-reset without keeping any local changes
git --no-page log --oneline
> 38a2929 (HEAD -> master) First commit  # Only the first commit remains
```

If the target commit conflicts with your current edits (modifying the same file), you can inspect the differences using `git diff`. For example:
```bash
echo "HELLO" > README.md  # Modify README.md
git add . && git commit -m "Add HELLO to README.md"
git reset --soft 38a2929
# Because --soft leaves the differences staged in the index (cache), pass --cached to view them
git diff --cached  # Inspect the differences
# Resolve any conflicts and commit again
```

#### Removing a Commit
What if you accidentally committed a large number of files in an earlier commit and want to remove that commit without losing subsequent code changes?
Suppose you mistakenly committed a dataset, then continued modifying code in a later commit, and only discovered the mistake afterward. How do you clean this up? Let's reproduce the scenario:
```bash
touch {a..z}.txt  # Create 26 empty files: a.txt through z.txt
git add . && git commit -m "Error commit"
echo "print('HI')" > code.py  # Suppose we write some code afterward
git add . && git commit -m "Add code"
rm -rf *.txt  # Realize the dataset was committed by mistake and remove it
git add . && git commit -m "Remove error files"

git --no-pager log --oneline  # Resulting commit log
> c4869da (HEAD -> master) Remove error files
> 6934f21 Add code
> 106656e Error commit
> 38a2929 First commit
```
Although the unwanted files are deleted on the current branch, commit `106656e` still preserves them inside the `.git/` directory. Anyone who runs `git clone` on your repository will still have to download a massive amount of data because those accidental files remain stored in Git's history. To fix this properly, we reset back to `38a2929` and recommit while preserving `code.py`:
```bash
git reset --soft 38a2929  # Reset to the commit before the accidental data commit
ls  # Notice code.py is still present while the dataset files are gone
git add . && git commit -m "Add code"  # Recommit

git --no-pager log --oneline  # Cleaned-up commit log
> f0a9878 (HEAD -> master) Add code
> 38a2929 First commit
```
Now anyone cloning the repository will no longer download the cached data from the accidental commit.

#### When Subsequent Commits Have Branches or Tags
This raises an important question: if other branches or tags exist after the commit we `reset` to, will those branches or tags disappear? (See [creating branches](./#creating-and-merging-branches) and [creating tags](./#creating-tags) below.) The answer is no—see the branch example below (you can try the tag case yourself as well).

```bash
# Suppose the branch history currently looks like this
git --no-pager log --oneline --all --graph  # --graph displays the branch graph
* b0967da (HEAD -> dev) Add a.txt
| * 66f7a63 (master) Add HELLO in code.py
|/
* f8b8ef4 Add HI in code.py
* 38a2929 First commit

# If master is reset back to 38a2929, will dev disappear?
git checkout master
git reset --hard 38a2  # Reset master to 38a2

# Only 66f7a63 is dropped; the dev branch remains intact
git --no-pager log --oneline --all --graph  # --all shows commits across all branches
* b0967da (dev) Add a.txt
* f8b8ef4 Add HI in code.py
* 38a2929 (HEAD -> master) First commit

git branch -D dev  # Delete the dev branch
# Inspecting all commits again leaves only 38a2929
git --no-pager log --oneline --all
> 38a2929 (HEAD -> master) First commit
```
As this example demonstrates, when other branches point past the commit you reset to, subsequent commits are only removed if they no longer belong to any branch or tag. Otherwise, they simply stop appearing on the current branch while remaining intact on the other branches.

In short, a commit is only dropped once it is no longer reachable from any branch or tag (including remote branches).

### git revert
Another way to roll back changes is to revert only the modifications introduced by a specific commit. For example:
```bash
# Modify README.md and code.py
echo "HELLO" > README.md && echo "print('HI')" > code.py
git add . && git commit -m "Add HELLO in README.md and Add HI in code.py"
echo "print('HELLO')" > code.py
git add . && git commit -m "Add HELLO in code.py"

git --no-pager log --oneline
> 72fa98e (HEAD -> master) Add HELLO in code.py
> 9ba1079 Add HELLO in README.md and Add HI in code.py
> 38a2929 First commit
```
If we want to undo the earlier change to `README.md`—that is, undo commit `9ba1079`—while preserving subsequent commits (`git reset --soft 38a2929` would rewrite history and remove later commits, which can cause issues if collaborators have already built on top of them), we run:
```bash
git revert 9ba1079  # Triggers a merge conflict because reverting 9ba1079 deletes code.py, which we modified later
# Fundamentally, git revert performs a merge: it combines the inverse of 9ba1079 with all subsequent changes
> CONFLICT (modify/delete): code.py deleted in parent of 9ba1079 (Add HELLO in README.md and Add HI in code.py) and modified in HEAD.  Version HEAD of code.py left in tree.
> error: could not revert 9ba1079... Add HELLO in README.md and Add HI in code.py
git --no-pager diff  # Inspect the conflict
* Unmerged path code.py  # code.py cannot be merged automatically
```
There are two ways to resolve this file conflict:
```bash
# 1. Delete the file
rm code.py
git revert --continue
# 2. Or keep the file
git add code.py
git revert --continue

git --no-pager log --oneline  # Notice that git revert creates a new commit
# This commit represents merging the inverse of 9ba1079 with all subsequent commits
> a8069cf (HEAD -> master) Revert "Add HELLO in README.md and Add HI in code.py"
> 72fa98e Add HELLO in code.py
> 9ba1079 Add HELLO in README.md and Add HI in code.py
> 38a2929 First commit
```

## Creating and Merging Branches
By default, Git gives us a branch named `master`, as we saw in `git log` earlier. When you want to develop another feature in parallel, you can fork a new branch from any commit (just like a tree branch):
```bash
# Currently there is only one commit on the master branch
git --no-pager log --oneline --all
> 38a2929 (HEAD -> master) First commit

echo "print('HI')" > code.py
git add . && git commit -m "Add HI in code.py"

# Modify code.py again on the master branch
echo "print('HELLO')" > code.py
git add . && git commit -m "Add HELLO in code.py"

git --no-pager log --oneline --all --graph
* 65d4669 (HEAD -> master) Add HELLO in code.py
* 1f2eeec Add HI in code.py
* 38a2929 First commit

# To develop starting from the "HI" commit, check out 1f2ee and create a branch named beta
git checkout -b beta 1f2ee
# Rename the current branch from beta to dev
git branch -m dev
# We can now see the new dev branch pointing to 1f2eeec
git --no-pager log --oneline --all --graph
* 65d4669 (master) Add HELLO in code.py
* 1f2eeec (HEAD -> dev) Add HI in code.py
* 38a2929 First commit

# Make a commit on the dev branch
echo "print('HELLO dev')" > code.py
git add . && git commit -m "Add HELLO dev in code.py"

# The commit graph now shows a diverging branch
git --no-pager log --oneline --all --graph
* c7c9a11 (HEAD -> dev) Add HELLO dev in code.py
| * 65d4669 (master) Add HELLO in code.py
|/
* 1f2eeec Add HI in code.py
* 38a2929 First commit

# You can also list existing branches with git branch --all
git --no-pager branch --all
* dev
  master
```

Now let's merge `master` and `dev` to integrate our feature into the main branch:
```bash
# Switch back to the main branch
git checkout master
# Merge dev into master
git merge dev
> Auto-merging code.py  # Merge fails because both branches modified code.py
> CONFLICT (content): Merge conflict in code.py
> Automatic merge failed; fix conflicts and then commit the result.
# Inspect the diff
git diff
# The conflicting section in code.py looks like this:
# <<<<<<< HEAD
# print('HELLO')  # Original content on master
# =======
# print('HELLO dev')  # Conflicting content from dev
# >>>>>>> dev
# Edit the file manually to keep the content you want

# Stage and commit the resolution
git add .
git commit  # Git pre-fills a default commit message listing the conflicted files

# The branches are now merged!
git --no-pager log --oneline --all --graph
*   cc84921 (HEAD -> master) Merge branch 'dev'
|\
| * c7c9a11 (dev) Add HELLO dev in code.py
* | 65d4669 Add HELLO in code.py
|/
* 1f2eeec Add HI in code.py
* 38a2929 First commit

# Note that dev still exists; you can keep working on it, or delete it if it is no longer needed
git branch -d dev
git branch -D dev  # Force-delete (required if dev has unmerged commits)
```

## Pushing to a Remote Repository
Below, we use GitHub as an example to walk through remote repository workflows.

To initialize a remote repository on GitHub, click the `+` icon to the left of your avatar and select `New repository`:
1. Enter a `Repository name`, such as `test`.
2. Add a `Description` if desired; it appears on the right sidebar of the repository homepage.
3. Choose the repository visibility: `Public` (visible to everyone) or `Private` (visible only to you and collaborators you grant access to).
4. Optionally add a `README` file, which creates an initial `README.md` on the default branch (you can skip this and add one manually later).
5. Optionally add a `.gitignore` file, which sits alongside `.git/` and causes `git add` to automatically ignore matching paths (you can also add this manually later).
6. Optionally add a `license`—I usually pick the MIT License, a general-purpose permissive open-source license, which automatically adds a `LICENSE` file to the default branch (recommended).
7. Click the button in the bottom right to create the repository.

### First-Time Git Setup
If this is your first time using Git, configure your user identity first:
```bash
git config --global user.name "your-github-username"
git config --global user.email "your-github-email"
```

On your first `git push`, Git will prompt for your remote username and password. On GitHub, HTTPS uploads require a Personal Access Token rather than your account password. To create one:

1. Click your avatar and select `Settings` from the menu on the right.
2. Scroll down to `Developer settings` in the left sidebar.
3. Under `Personal access tokens`, open `Tokens (classic)`.
4. Click `Generate new token` in the top-right corner and select `Generate new token (classic)`.
5. Enter a `Note` describing the token (such as which machine uses it) and choose an `Expiration` date.
6. Check the scopes you need below (or all available checkboxes for full access), then click `Generate token` at the bottom to generate your token string.

For convenience, we usually configure Git to remember remote credentials so we do not have to re-enter the token every time:
```bash
git config --global credential.helper store
```
Once you enter your token during `git push`, it is saved in `~/.git-credentials` for future pushes. Note that storing credentials in plain text makes them easier to leak, so weigh the trade-off.

### Linking Local and Remote Branches
Once the repository is initialized, open its homepage, click the `Code` button in the top right, select `HTTPS`, and copy the URL `https://github.com/wty-yy-mini/test.git`. There are two ways to populate it:

Run `git clone https://github.com/wty-yy-mini/test.git` to clone the empty repository and copy your files into it. This automatically links local `master` to `origin/master`, so you can push updates directly with `git push`. To understand how that branch tracking works under the hood, see the manual setup below.

Linking an existing local repository:
```bash
cd <local-repo>  # Using the local repository created earlier
# Add the remote URL; the conventional default remote name is origin
git remote add origin https://github.com/wty-yy-mini/test.git
git remote -v  # Confirm the remote repository is configured
> origin	https://github.com/wty-yy-mini/test.git (fetch)
> origin	https://github.com/wty-yy-mini/test.git (push)
# Pull from the remote master branch and integrate with --rebase
# Rebase places your local commits on top of the remote commits
git pull origin master --rebase

# Resulting commit graph
git --no-pager log --oneline --all --graph
* c99faba (HEAD -> master) First commit
* 74b6441 (origin/master) Initial commit

# Push local master to origin/master
git push origin master
# However, local master is not yet bound to origin/master, so running `git push origin master` every time is tedious
git branch -vv  # -vv (very verbose) shows local-to-remote branch tracking relationships
* master c99faba First commit
# Configure tracking between master and origin/master (making origin/master the upstream branch of master)
git push -u origin master
git branch -vv  # Check tracking relationships again
* master c99faba [origin/master] First commit  # Now linked to origin/master
git remote show origin  # Inspect detailed remote information, including branch tracking
```

At this point, opening the remote repository—for example [GitHub - test](https://github.com/wty-yy/test)—displays your pushed updates. Because `README.md` exists in the repository root, GitHub renders it automatically on the homepage. It provides detailed usage documentation and is essential for every repository; reading `README.md` is usually the quickest way to understand what a project does.

### Creating Remote Branches
Following the steps in [creating local branches](./#creating-and-merging-branches), create a local branch first. For example:
```bash
# Suppose your local commit history looks like this
git --no-pager log --all --graph --oneline
* b2e90c6 (HEAD -> master) add b.txt
| * f3bdedc (dev) add a.txt
|/
* c99faba (origin/master, origin/HEAD) First commit
* 74b6441 Initial commit

# Since master is already bound to origin/master, a plain git push updates it
git push
# Switch to the dev branch
git checkout dev
# Push local dev and bind it to remote origin/dev
git push -u origin dev

# Both branches are now pushed to the remote
git --no-pager log --all --graph --oneline
* b2e90c6 (origin/master, origin/HEAD, master) add b.txt
| * f3bdedc (HEAD -> dev, origin/dev) add a.txt
|/
* c99faba First commit
* 74b6441 Initial commit

# List all remote-tracking branches
git --no-pager branch -r
>   origin/HEAD -> origin/master
>   origin/dev
>   origin/master
```

Refresh the GitHub page and click the `master` button in the top left; `dev` now appears in the dropdown so you can switch to view it.

If you want `dev` to be the default branch displayed on the remote, `origin/HEAD` needs to point to `origin/dev`. This cannot be changed from the local side alone: open the repository's `Settings` page on GitHub, locate `Default branch`, click the second button on the right (`Switch to another branch`), select `dev`, and click `Update`.

### Creating Tags
A tag marks a specific commit with a short alias, making it easy to reference particular points in history—most commonly software release versions. For example:
```bash
git --no-pager log --graph --oneline
* f3bdedc (HEAD -> dev, origin/dev) add a.txt
* c99faba First commit
* 74b6441 Initial commit
```
Suppose we want to tag the current commit as `v1.1.0` and tag `c99faba` as our initial release `v1.0.0`:
```bash
git tag v1.0.0 c99faba  # Tag commit c99faba as v1.0.0
git tag v1.1.0  # Defaults to tagging the current commit

git --no-pager log --graph --oneline  # Verify the tags in the log
* f3bdedc (HEAD -> dev, tag: v1.1.0, origin/dev) add a.txt
* c99faba (tag: v1.0.0) First commit
* 74b6441 Initial commit

git --no-pager tag  # List local tags
> v1.0.0
> v1.1.0

git push origin v1.0.0  # Push local tags to the remote
git push origin v1.1.0
```
Refresh the GitHub page, click the `master` button (`Switch branches/tags`), and select the `Tags` tab to see all pushed tags. Below is how to delete a tag:
```bash
# Delete a remote tag
git push origin -d v1.0.0  # Delete the specified tag on origin
# Delete a local tag
git tag -d v1.0.0
```

### Recovering from Mistakes Using the Remote Repository
If you accidentally delete a branch or tag locally while the remote repository has not been altered, you can restore it by fetching from the remote with `git fetch`:
```bash
# Suppose we currently have branches dev and origin/dev, plus tag v1.1.0
git --no-pager log --graph --oneline --all
* 717918d (HEAD -> dev, origin/dev) Add dev.txt
* f3bdedc (tag: v1.1.0) add a.txt
| * 7044173 (origin/master, origin/HEAD, master) update test-submodule
| * 2e55b26 add b.txt
| * 9b5ed7e update submodule
| * b2e90c6 add b.txt
|/
* c99faba First commit
* 74b6441 (HEAD, tag: v0) Initial commit

git checkout v0
git tag -d v1.1.0  # Delete the tag
git branch -D dev  # Delete the local branch
git branch -D --remote origin/dev  # Delete the remote-tracking branch origin/dev

# Inspect the Git log again
git --no-pager log --graph --oneline --all
* 7044173 (origin/master, origin/HEAD, master) update test-submodule
* 2e55b26 add b.txt
* 9b5ed7e update submodule
* b2e90c6 add b.txt
* c99faba First commit
* 74b6441 (HEAD, tag: v0) Initial commit

# Since origin/dev and v1.1.0 still exist on the remote, fetch them again
git fetch
> From https://github.com/wty-yy-mini/test
>  * [new branch]      dev        -> origin/dev
>  * [new tag]         v1.1.0     -> v1.1.0

# Inspect the log again: the deleted remote branch and tag are back
git --no-pager log --graph --oneline --all
* 717918d (origin/dev) Add dev.txt
* f3bdedc (tag: v1.1.0) add a.txt
| * 7044173 (origin/master, origin/HEAD, master) update test-submodule
| * 2e55b26 add b.txt
| * 9b5ed7e update submodule
| * b2e90c6 add b.txt
|/
* c99faba First commit
* 74b6441 (HEAD, tag: v0) Initial commit

# Recreate the local dev branch from origin/dev
git branch dev origin/dev

# Back to the original state
git --no-pager log --graph --oneline --all
* 717918d (origin/dev, dev) Add dev.txt
* f3bdedc (tag: v1.1.0) add a.txt
| * 7044173 (origin/master, origin/HEAD, master) update test-submodule
| * 2e55b26 add b.txt
| * 9b5ed7e update submodule
| * b2e90c6 add b.txt
|/
* c99faba First commit
* 74b6441 (HEAD, tag: v0) Initial commit
```
Note that `git fetch` only downloads remote data (branches, commits, and tags) without automatically merging them into your local branches—merging is done manually afterward.

## Submodules
Git supports submodules, allowing one repository to include another repository and fetch it when cloning. For example, if you maintain a dedicated repository whose branches store different shared datasets, you can include a specific branch as a submodule in other projects—avoiding duplicated storage and simplifying management.

Let's create another test repository `test-submodule` at `https://github.com/wty-yy-mini/test-submodule.git` and commit a `README.md` to it:
```bash
cd ..
git clone https://github.com/wty-yy-mini/test-submodule.git
echo "This is a submodule." > README.md
git add . && git commit -m "add README.md"
git push -u origin master
```

Return to the `test` workspace and add `test-submodule` as a submodule:
```bash
cd ../test
# Add test-submodule as a submodule under test-submodule/ and track its master branch
git submodule add -b master https://github.com/wty-yy-mini/test-submodule.git test-submodule
# Notice two new entries appear: .gitmodules and test-submodule
ls -a
> .  ..  b.txt  .git  .gitmodules  LICENSE  README.md  test-submodule

cat .gitmodules  # Stores all submodule configuration
> [submodule "test-submodule"]
> 	path = test-submodule
> 	url = https://github.com/wty-yy-mini/test-submodule.git
> 	branch = master
```

After adding the submodule, checking `.git/modules/` reveals a `test-submodule` directory holding the submodule's `.git` metadata. Meanwhile, `./test-submodule/.git` is no longer a directory but a plain file containing:
```bash
cat test-submodule/.git
> gitdir: ../.git/modules/test-submodule
```
This confirms that the submodule's `.git` data is stored under the parent repository's `.git/modules/` directory. In addition, when you `cd` into the submodule directory, `git log` shows the submodule's history, and running `git push` pushes to the submodule repository. Now let's test updating the submodule repository:
```bash
cd ../test-submodule  # Enter the standalone submodule repository
touch subfile.txt  # Add a commit on its master branch
git add . && git commit -m "add subfile.txt"
git push
cd ../test  # The submodule inside the parent repository is not updated yet
git submodule update --remote  # Update the submodule
```

Note: a submodule itself is pinned to a specific commit rather than continuously tracking a branch, and the parent repository records that commit hash. Running `git submodule update --remote` advances the submodule to the new commit, which shows up as a file modification in the parent repository and requires an additional `git add . && git commit -m "Update submodule to new commit"`.

### Cloning a Repository Along with Its Submodules

```bash
cd ..
# Simply pass --recurse-submodules
git clone --recurse-submodules https://github.com/wty-yy-mini/test.git test2
```

```bash
# If you forgot the flag, initialize and update the submodules afterward
git submodule update --init --recursive
```

Pulling future updates:
```bash
git pull  # Update the parent repository
# Note that updating the parent repository does not automatically update submodules; run manually:
git submodule update --remote  # Update submodules
```

### Adding a Submodule Without Cloning Its Full History
If a submodule repository is very large and you only need a single commit, branch, or tag, you can shallow-clone it into the target folder first and then register it with `submodule add`:
```bash
# Using the master branch of test-submodule as an example
# Shallow-clone only the latest commit on master
git clone --depth 1 --branch master https://github.com/wty-yy-mini/test-submodule.git
# Register it as a submodule
git submodule add -b master https://github.com/wty-yy-mini/test-submodule.git test-submodule
```
This avoids downloading the entire history of `test-submodule`.

# Command Summary
> A summary of the commands covered above, generated with DeepSeek-R1.

## Initialization and Basic Operations
1. **`git init`**
    Initialize the current directory as a Git repository and create the `.git` directory.

2.  **`git add <file/dir>`**
    Stage file or directory changes into the staging area:
    - `git add .`: Stage all changes.
    - `git add <filename>`: Stage a specific file.

3.  **`git commit -m "commit message"`**
    Commit staged changes to the local repository with a commit message.

4.  **`git reset`**
    Unstage changes (preserving working tree files) or move the current branch back:
    - `git reset`: Unstage all staged changes.
    - `git reset --soft <commit-ID>`: Reset to the specified commit while keeping working tree changes.
    - `git reset --hard <commit-ID>`: Force-reset to the specified commit and discard all changes.

5.  **`git revert <commit-ID>`**
    Undo the changes from a specific commit by creating a new commit (useful when subsequent commits must be preserved).

6. **`git clean -df`**
    Delete all untracked files and directories, cleanly restoring the working tree to the initial state of the current commit.

## Inspection and Logs
1. **`git log`**
    Inspect commit history:
    - `git log --oneline`: Display each commit in compact one-line format.
    - `git log --graph --all`: Display a graphical view of all branches and merges.

2. **`git diff`**
    View differences between the working tree and the staging area:
    - `git diff --cached`: View differences between the staging area and the latest commit.
    - `git diff <branch1> <branch2>`: Compare two branches.

## Branch Management
1. **`git branch`**
    Manage branches:
    - `git branch`: List local branches.
    - `git branch <branch-name> [ID]`: Create a new branch at the current commit, or at the specified commit ID.
    - `git branch -m <new-branch-name>`: Rename the current branch.
    - `git branch -d/-D <branch-name>`: Delete a branch (`-D` force-deletes an unmerged branch).

2. **`git checkout`**
    - `git checkout <branch-name/commit-ID/tag-name>`: Switch branches or check out a specific commit or tag.
    - `git checkout -b <new-branch-name>`: Create and switch to a new branch.

3. **`git merge <branch-name>`**
   Merge the specified branch into the current branch (manual conflict resolution may be required).

## Tag Management
1. **`git tag`**
    Manage tags:
    - `git tag`: List local tags.
    - `git tag <tag-name> [ID]`: Create a tag on the current commit, or on the specified commit ID.
    - `git tag -d <tag-name>`: Delete a local tag.

## Cloning (Downloading) Remote Repositories
1. **`git clone <remote-URL> [local-path]`**
    Clone all branches of a remote repository.

2. **`git clone --branch <branch-or-tag-name> --depth 1 <repo-URL> [local-path]`**
    Shallow-clone only a single branch or tag.

3. Clone only a specific commit ID:
    ```bash
    git init <repo-name>
    cd <repo-name>
    git remote add origin <repo-URL>
    git fetch --depth 1 origin <full-commit-ID>
    git checkout FETCH_HEAD
    ```

## Remote Repository Operations
1. **`git remote`**
    Manage remote repositories:
    - `git remote add origin <remote-URL>`: Add a remote repository.
    - `git remote -v`: View configured remote URLs.

2. **`git push`**
    Push local branches or tags to a remote repository (assuming the default remote name `origin`):
    - `git push origin <branch-or-tag-name>`: Push a specific branch or tag.
    - `git push -u origin <branch-name>`: Bind a local branch to a remote branch (set upstream).
    - `git push -d origin <branch-or-tag-name>`: Delete a remote branch or tag.

3. **`git pull`**
    Fetch from a remote branch and integrate it into the local branch:
    - `git pull --rebase`: Pull using rebase (avoids merge commits).

4. **`git fetch`**
    Fetch remote branches and updates without merging them.

## Submodule Management
1. **`git submodule add -b <branch> <repo-URL> [local-path]`**
    Add a submodule and specify the branch to track.

2. **`git submodule update --remote`**
    Update submodules to the latest remote commit.

3. **`git clone --recurse-submodules <repo-URL>`**
    Clone the main repository and recursively clone all submodules.

4. **`cat .gitmodules` or `git submodule`**
    Inspect the submodules configured in the current repository.

## Configuration and Utilities
1. **`git config`**
    Configure Git user settings or behavior:
    - `git config --global user.name "username"`
    - `git config --global user.email "email"`
    - `git config --global credential.helper store`: Save remote repository credentials locally.

2. **`git branch -vv`**
    View tracking relationships between local and remote branches.


## Other Useful Commands
1. **`git rm <file>`**
    Delete a file and stage the removal.

2. **`git tag`**
    Manage version tags (for example, `git tag v1.0` creates a tag).

3. **`git stash`**
    Temporarily stash uncommitted changes (useful when switching branches).
