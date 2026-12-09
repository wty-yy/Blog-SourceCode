---
title: 2024 Kaiwu Agent Competition (Learning Phase)
hide: true
lang: en
math: true
category:
  - coding
  - Competitions
abbrlink: 13703-en
date: 2024-07-18 14:30:42
index_img:
banner_img:
tags:
---

## Launching the Environment

> To train and save models directly using `test_train.py` (which is more efficient than training through the client) and display the current image download speed, we recommend launching the container directly from the command line as follows.

Taking the Gorge Walk (maze navigation) codebase as an example:

1. In the Tencent Kaiwu app, set the workspace to `.../kaiwu2024/gorgewalk/` (choose your preferred path) and **Start Development Environment** (either CPU or GPU). Once **Container Check Completed** appears, you can stop the startup process.

2. Open `.../kaiwu2024/gorgewalk/dev/.docker-compose.yaml`, locate the `volumnes` entry under the `kaiwudrl` container (line 34, version 4.2.9), and add the following line:

```yaml
- '${KAIWU_CODE_FILE}/../train:/workspace/train'
```

3. Open a terminal and run:

```shell
docker compose -f {你的路径}/kaiwu2024/gorgewalk/dev/.docker-compose.yaml -p kaiwu-dev up -d
```

4. While you can use the web version of VS Code, the experience is quite poor. Instead, in local VS Code, install the `Remote Explorer` and `Dev Containers` extensions, click the remote window icon in the bottom-left corner (**Open a Remote Window**), select **Attach to Running Container**, and choose `.../win_gpu/...` to enter the container. Then open the `/data/projects/gorge_walk/` folder to access the same working directory.

5. Install VS Code extensions—we recommend installing `Python` and `Even Better TOML`.

## Notes

### Writing the diy Decision Model

You only need to override the three functions `exploit, save_model, load_model` in `diy/algorithm/agent.py`. The remaining `predict, learn` methods can simply be left as `pass` (though the default `wrapper` decorators are still required).

The save `id` used by `save_model, load_model` corresponds to the number of times the `learn` function has been called. **Even though we stubbed out `learn` with `pass`, the backend automatically tracks how many times `learn` is invoked, so we must call `agent.learn()` once every time the model is updated.** Additionally, the framework automatically calls `agent.save_model` whenever `id` reaches a multiple of `10000`.

### Training the Model (Without the Client)

After implementing your `diy` folder, **check the last two lines of `config/configure_app.toml` and remove `eval_model_cir, eval_model_id` if they are present (otherwise duplicate configuration entries will cause an error).** Then simply run `train_test.py` and wait for training to finish. Because we mounted `/workspace/train` earlier, you will find the packaged archive ready for upload directly in the `train/` directory under your local workspace.

> If you do not see the saved archive, check `/data/ckpt/gorge_walk_diy/` inside the Docker container to see whether your model was saved. If it shows `id=0`, you forgot to call `agent.learn()` when updating the model.
>
> If saved model parameters are present there, create the archive manually following the package format described in [Uploading the Model](#uploading-the-model).

### Local Model Verification (Checking Whether the Model Loads Properly)

1. Place the model weight files you want to load (`model.ckpt-[id].*`) into the `ckpt/` directory (make sure the filename format matches what `agent.load_model` expects).

2. Append the following two lines to the end of `config/configure_app.toml` (if these two lines already exist, verify that the model ID is correct):

```toml
eval_model_dir = "/data/projects/gorge_walk/ckpt"  # 模型存储的文件夹位置（无需修改）
eval_model_id = "1874992"  # 修改为你模型文件名中的id编号
```

Change `run_mode` on line 47 of `config/configure_app.toml` from `train` to `eval`, then run `train_test.py`. This will automatically invoke `agent.load_model` with `path=eval_model_dir, id=eval_model_id` to load the model weights and pass them into the `workflow(...)` function in `kaiwu_agent/gorge_walk/diy/eval_workflow.py` for evaluation.

> If you want to print custom model diagnostics during evaluation, edit `eval_workflow.py` directly. Keep in mind that this file is reset every time the Docker container restarts.

### Uploading the Model

After running `train_test.py`, the model weights are automatically saved under `/workspace/tarin/backup_model/`. The upload package only needs to contain three directories (`ckpt/, conf/, diy/`):

- `diy/`: corresponds to `code/diy` in your workspace (`diy` is the algorithm name; you can replace it with any of the five supported names).
- `conf/`: corresponds to `code/conf/` in your workspace.
- `ckpt/`: only needs to contain the model parameter files, which can be copied from `/data/ckpt/gorge_walk_diy/`. Make sure the ID matches `eval_model_id` on the last line of `config/configure_app.toml`.

### Self-Check When Evaluation Fails After Adding a Model

1. Check the last few lines of `config/configure_app.toml` inside your archive to ensure no variables are defined twice. The final two lines should look like this:

```toml
eval_model_dir = "/data/projects/gorge_walk/ckpt"
eval_model_id = "1234"  # 你的模型编号
```

2. Follow [Local Model Verification](#local-model-verification-checking-whether-the-model-loads-properly) to verify whether the evaluation process starts locally. If local evaluation fails, you can debug it locally—whereas if it fails after uploading, no logs will be available at all.

### Issue: Training Fails to Terminate

When you press `Ctrl+C` after running `train_test.py`, many lingering processes may remain alive and consume significant CPU and memory. You can open another terminal and run `pkill bash` and `pkill python3` to kill them (some stubborn processes may still refuse to exit for unclear reasons).
