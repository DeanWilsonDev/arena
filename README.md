# arena

A Nox project managed by Mist.

```sh
mist install      # fetch the dependencies in mist.json
mist run start    # build and run app/main.nox
mist run test     # build and run every test in tests/programs
mist run build    # build build/arena
```

- `src/` holds the code the program and its tests share.
- `app/main.nox` holds `main`.
- Each directory in `tests/programs/` is a test program: a `main.nox`, an `expected.txt` saying what it should
  print, and a `nox.json` that adds `src/` to its sources.
- Add a dependency to `mist.json`, run `mist install`, and name it in `nox.json`'s `sources` as `@name`.
