# GitHub CLI Workflow

## One-time setup — Developer 1 only

Prerequisites: Git and GitHub CLI (`gh`) installed and authenticated.

```bash
gh auth status
git init
git add .
git commit -m "chore: initialize SpendWise AI project kit"
gh repo create spendwise-ai --public --source=. --remote=origin --push
git switch -c dev
git push -u origin dev
```

If the team wants a private repository, replace `--public` with `--private`.

Do not create the repository again if it already exists. Confirm the remote:
```bash
git remote -v
gh repo view --web
```

## Developer 2 setup

After Dev 1 has pushed the repository:
```bash
gh auth status
gh repo clone OWNER/spendwise-ai
cd spendwise-ai
git switch -c feat/ml-pipeline
```

If already cloned:
```bash
git fetch origin
git switch -c feat/ml-pipeline origin/dev
```

## Branch/PR workflow

- Dev 1: `feat/frontend-campaign-flow` and `feat/integration-release`.
- Dev 2: `feat/ml-pipeline`, then smaller branches for agents if needed.
- Merge into `dev` through PRs.
- Dev 1 alone coordinates `dev` → `main` release.

```bash
git add <specific-files>
git commit -m "feat: add point-in-time influencer features"
git push -u origin feat/ml-pipeline
gh pr create --base dev --title "feat: add point-in-time influencer model" --body "Summary, tests, screenshots/metrics, limitations."
```

After merge:
```bash
git switch dev
git pull --ff-only
```

## Final release

```bash
git switch main
git pull --ff-only
git merge --no-ff dev
git push origin main
git tag -a v1.0.0 -m "SpendWise AI hackathon prototype"
git push origin v1.0.0
```

Never force-push shared branches. Never commit `.env`, API keys, virtual environments, raw personal data or unreviewed generated files. Check `git status` and `git diff --staged` before every commit.

## Important

The prompts instruct agents to use `gh` and push work. The CLI must not expose tokens, bypass repository permissions, or push if authentication/permission fails. In that case, stop and report the exact manual action needed.
