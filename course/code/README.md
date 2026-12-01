# Course code

One folder per step of the course. Each is the whole program as it stands at the end of that lesson.

- `step01` a window (lesson 1)
- `step02` the first drawn frame (lesson 2)
- `step03` time (lesson 3)
- `step04` the first cube (lesson 5), `step05` many boxes (lesson 6)
- `step06` a player that moves (lesson 7)
- `step07` enemies (lesson 8), `step08` shooting (lesson 9), `step09` waves (lesson 10)
- `step10` the finished game, with `tests/Game.test.nox` (lesson 11)
- `snippets/` small programs that print what the lessons quote
- `errors/` programs that fail on purpose, each with the diagnostic `nox check` printed
- `step05` and later also have `shaders/` with the two GLSL sources

There is no `nox.json` here. Use the one in your own project, which lists `src` and the SDL3 package. Put `main.nox` in the folder your project's `nox.json` names as `main` (in a project from `mist new`, `app/`), and the other `.nox` files in `src/`.
