# Dotfiles

phy's setup, the same on every machine where it can be: the editor, Claude
Code's status line, its instructions and house-style skill, and the settings
recommended for Claude Code. The inks in `claude/statusline.py`, and the
data colours in the skill, are the kit's, which `python3 tools/dark_sheet.py`
writes into them; the editor keeps Vim's own colours.

| file | on a machine |
|---|---|
| `vimrc` | linked as `~/.vimrc`: Vim 9.1 nearly as it comes, in its own `habamax` colours, with four-space indents and the undo and swap files kept private under `~/.local/state/vim/` |
| `claude/statusline.py` | linked as `~/.claude/statusline.py`: who, where, which model, and a meter for each limit |
| `claude/CLAUDE.md` | linked as `~/.claude/CLAUDE.md`, which every session loads: anything visual follows the style guide, through the skill |
| `claude/skills/phy-style/` | each file linked into `~/.claude/skills/phy-style/`: the skill a session loads before making anything visual or reporting to phy. `SKILL.md` says where the rules are, and how phy likes work done and reported; `phy_kit.py` caches the guide, the figures' styles and the face, and inlines the kit into a Claude artifact, whose policy blocks the published stylesheet; `template.src.html` is an artifact's starting page |
| `claude/settings.json` | not linked: the settings recommended for `~/.claude/settings.json` |

## Setting up a machine

Each machine keeps a clone of its own for these files, apart from any it works
in, so that a branch switched or a change half made there never reaches the
setup:

```sh
git clone --filter=blob:none --sparse https://github.com/rareone0602/phy_friends.git ~/.dotfiles
git -C ~/.dotfiles sparse-checkout set lib/dotfiles
~/.dotfiles/lib/dotfiles/install.sh
```

`install.sh` links each of them in place of the machine's own, which it
keeps as `<file>.before-dotfiles` unless it already matched. Run it again
after a pull that adds a file; anything already linked stays as it is. A
machine that keeps no clone, by choice, takes plain copies of the files
instead, and takes them again after a change.

## Claude Code's settings

`claude/settings.json` is a recommendation, not a link. Each machine keeps its
own `~/.claude/settings.json` and takes from it what its hardware and its work
need, by hand: the model and effort, the theme, the permissions and the
plugins. A setting worth having
everywhere goes into the recommendation, so that the next machine starts from
it. `python3 tools/pf.py test` fails while the recommendation does not parse,
or while a dotfile names one machine's home folder rather than `~`.

## Automatic compaction

Claude Code and Codex use a 400,000-token compaction default. Apply only these
settings, without changing permissions, models or other machine settings:

```sh
python3 ~/.dotfiles/lib/dotfiles/compact.py
```

The script keeps the original files as `settings.json.before-compaction` and
`config.toml.before-compaction`, once. It sets Claude Code's `autoCompactWindow`
and any existing per-model compaction overrides, and Codex's
`model_auto_compact_token_limit`. It never enlarges a model's context window.
A model with less context may compact earlier. Restart existing sessions after
applying. Environment, project or profile overrides may take precedence; the
script refuses conflicting compaction environment variables rather than
silently ignoring them. This command does not install either agent.

## What stays on each machine

The login (the Keychain on macOS, `~/.claude/.credentials.json` elsewhere),
`~/.claude.json` (the account, the folders trusted and any MCP servers),
`~/.claude/settings.json`, the history, the sessions and each project's
memory, which is kept under the machine's own paths. `~/.claude/CLAUDE.md` is
shared: an instruction one machine alone needs belongs in that machine's
project, not there.
