# Working in phy_friends

Before making anything, read `STYLE.md` and, for anything with the fwiends in it,
`FWIENDS.md`.

1. **Consent comes from the cast.** `lib/fwiends/characters/cast.js` says
   which media each owner has agreed to and which owners know each other.
   Never put a friend in a medium its owner has not agreed to, and never give
   one a fact, a line or a relationship its owner did not give. Owners accept
   moderate changes to how their characters are drawn; consent does not move.
   An owner's decision about a character is recorded in its spec, in a
   comment beside the part it settles.
2. **Private material stays where it is.** Never copy, quote, describe or
   commit anything in `characters/*/examples/` or `characters/*/private/`, any
   untracked folder, or anything `CLAUDE.local.md` names. Owners' real names
   stay out of files; their handles are fine.
3. **Nothing comes in without its licence**
   beside it and its exception written into `README.md`'s Licence section.
4. **Commit or push only when phy asks**, and never rewrite history.
5. **Fix the shared structure, never one character.**
6. **One pass.** A change updates every document, page and derived value it
   touches. `style.html` is drawn by hand from `STYLE.md`
   and `FWIENDS.md`. Work
   is done when `python3 tools/render.py --test` passes.
7. **No CJK text in any file** but `STYLE.md` itself and the words of a page in `lang="zh-TW"`.
