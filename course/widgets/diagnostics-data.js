window.DIAGNOSTIC_DATA = [
 {
  "code": "NOX0005",
  "title": "Every float literal needs an f",
  "program": "main :: () -> i32 {\n    speed := 7.0;\n    return 0;\n}",
  "diagnostic": "error[NOX0005]: float literal is missing its 'f' suffix\n --> float-missing-f.nox:2:14\n  |\n2 |     speed := 7.0;\n  |              ^^^ expected 'f' here\n  |\n  = note: the 'f' suffix marks a float literal; width comes from the annotation, and defaults to f32\n  = help: add the 'f' suffix: `7.0f`",
  "meaning": "Nox writes 7.0f, never 7.0. The suffix is what marks it as a float.",
  "fix": "Add the f: 7.0f."
 },
 {
  "code": "NOX0307",
  "title": "Dot on a pointer",
  "program": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nmain :: () -> i32 {\n    boss := new Enemy { health: 50 };\n    defer delete boss;\n    print(boss.health);\n    return 0;\n}",
  "diagnostic": "error[NOX0307]: 'Enemy*!' is a pointer, so reach its members with '->'\n --> dot-on-pointer.nox:8:11\n  |\n8 |     print(boss.health);\n  |           ^^^^^^^^^^^\n  |\n  = help: write '\u2026->health'",
  "meaning": "boss is a pointer (an owner here), and members behind a pointer are reached with ->.",
  "fix": "Write boss->health. Use . only on a value you hold directly."
 },
 {
  "code": "NOX0340",
  "title": "Integer meets float literal",
  "program": "Counter :: struct {\n    total~ i32 = 0;\n}\n\nmain :: () -> i32 {\n    count := 3;\n    ratio := count * 0.5f;\n    return 0;\n}",
  "diagnostic": "error[NOX0340]: a float literal can't be a 'i32'\n --> int-times-float.nox:7:22\n  |\n7 |     ratio := count * 0.5f;\n  |                      ^^^^\n  |\n  = help: write an integer literal, or convert with 'i32(\u2026)'",
  "meaning": "Numbers never convert on their own, so an integer variable cannot be multiplied by 0.5f.",
  "fix": "Convert explicitly: f32(count) * 0.5f."
 },
 {
  "code": "NOX0341",
  "title": "Mixed number types",
  "program": "main :: () -> i32 {\n    speed: f32 = 7.0f;\n    seconds: f64 = 0.016f;\n    moved := speed * seconds;\n    frames: u32 = 3;\n    distance := frames * speed;\n    return 0;\n}",
  "diagnostic": "error[NOX0341]: '*' mixes 'f32' and 'f64'\n --> mixed-number-types.nox:4:14\n  |\n4 |     moved := speed * seconds;\n  |              ^^^^^^^^^^^^^^^\n  |\n  = help: convert one side explicitly, such as 'f32(\u2026)'\n\nerror[NOX0341]: '*' mixes 'u32' and 'f32'\n --> mixed-number-types.nox:6:17\n  |\n6 |     distance := frames * speed;\n  |                 ^^^^^^^^^^^^^^\n  |\n  = help: convert one side explicitly, such as 'u32(\u2026)'",
  "meaning": "f32 and f64, or u32 and f32, cannot be combined without saying how.",
  "fix": "Convert one side: f32(seconds), or f32(frames)."
 },
 {
  "code": "NOX0390",
  "title": "Assigning an immutable",
  "program": "main :: () -> i32 {\n    score := 10;\n    score = 20;\n    return 0;\n}",
  "diagnostic": "error[NOX0390]: 'score' is immutable, so it can't be assigned\n --> assign-immutable.nox:3:5\n  |\n3 |     score = 20;\n  |     ^^^^^\n  |\n  = help: declare it with '~' to make it mutable",
  "meaning": "A binding made with := or : cannot be changed.",
  "fix": "Declare it with ~: score ~= 10; or score~ i32 = 10;"
 },
 {
  "code": "NOX0396",
  "title": "Lending an immutable mutably",
  "program": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nHurt :: (enemy: Enemy~*) -> void {\n    enemy->health -= 1;\n}\n\nmain :: () -> i32 {\n    enemy: Enemy = Enemy { };\n    Hurt(enemy);\n    return 0;\n}",
  "diagnostic": "error[NOX0396]: a mutable borrow 'Enemy~*' needs mutable storage, but 'enemy' is immutable\n  --> immutable-lent-mutably.nox:11:10\n   |\n11 |     Hurt(enemy);\n   |          ^^^^^",
  "meaning": "Hurt asks for Enemy~*, a promise to change it, but enemy was declared without ~.",
  "fix": "Declare the variable with ~ (enemy~ Enemy = ...), or take Enemy* if the function does not change it."
 },
 {
  "code": "NOX0415",
  "title": "when misses a variant",
  "program": "Phase :: enum {\n    Playing,\n    Intermission(secondsRemaining: f32),\n    GameOver(finalScore: i32),\n}\n\nLabel :: (phase: Phase) -> string {\n    return when phase {\n        Phase:::Playing -> \"playing\",\n        Phase:::GameOver(_) -> \"over\",\n    };\n}",
  "diagnostic": "error[NOX0415]: this 'when' doesn't cover every value of 'Phase'\n --> when-not-exhaustive.nox:8:12\n  |\n8 |     return when phase {\n  |            ^^^^^^^^^^^^\n  |\n  = note: missing 'Intermission'\n  = help: add the missing arms, or a '_' or 'default' arm",
  "meaning": "A when over an enum must cover every variant, so adding a variant later cannot be forgotten.",
  "fix": "Add the missing arm. A default arm also satisfies it, but then the compiler can no longer warn you about a new variant."
 },
 {
  "code": "NOX0439",
  "title": "C call outside unsafe",
  "program": "LibM :: foreign \"m\" {\n    sqrtf :: (value: f32) -> f32;\n}\n\nmain :: () -> i32 {\n    print(LibM:::sqrtf(16.0f));\n    return 0;\n}",
  "diagnostic": "error[NOX0439]: 'sqrtf' is a foreign function, so calling it needs an 'unsafe' block\n --> foreign-without-unsafe.nox:6:11\n  |\n6 |     print(LibM:::sqrtf(16.0f));\n  |           ^^^^^^^^^^^^^^^^^^^\n  |\n  = help: wrap the call in 'unsafe { \u2026 }', ideally inside a small safe function",
  "meaning": "Calling a foreign C function is something Nox cannot check.",
  "fix": "Wrap just that call in unsafe { }, ideally inside a small safe function. The course puts its SDL calls in unsafe blocks inside small safe functions such as Start and DrawFrame."
 },
 {
  "code": "NOX0442",
  "title": "Copying an owner",
  "program": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nmain :: () -> i32 {\n    boss := new Enemy { health: 50 };\n    copyOfBoss := boss;\n    delete copyOfBoss;\n    return 0;\n}",
  "diagnostic": "error[NOX0442]: 'Enemy*!' owns its allocation, so it has to be moved, not copied\n --> copied-owner.nox:7:19\n  |\n7 |     copyOfBoss := boss;\n  |                   ^^^^\n  |\n  = help: move it with 'boss!'",
  "meaning": "boss owns its heap allocation. Two owners would free it twice.",
  "fix": "Move it with boss!, or borrow it: copyOfBoss: Enemy* = boss;"
 },
 {
  "code": "NOX0444",
  "title": "Owner never deleted (warning)",
  "program": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nmain :: () -> i32 {\n    boss := new Enemy { health: 50 };\n    print(boss->health);\n    return 0;\n}",
  "diagnostic": "warning[NOX0444]: 'boss' may still own its allocation here, and nothing deletes it\n --> forgot-delete.nox:8:5\n  |\n6 |     boss := new Enemy { health: 50 };\n  |     -------------------------------- 'boss' is declared here\n...\n8 |     return 0;\n  |     ^^^^^^^^^\n  |\n  = help: add 'defer delete boss;' after the allocation, or move it to a new owner with '!'",
  "meaning": "The allocation is never freed on some path. This is a warning, but it is a leak.",
  "fix": "defer delete boss; right after the new, or move the owner on with !."
 },
 {
  "code": "NOX0447",
  "title": "Borrow outlives its owner",
  "program": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nmain :: () -> i32 {\n    boss := new Enemy { health: 50 };\n    view: Enemy* = boss;\n    delete boss;\n    print(view->health);\n    return 0;\n}",
  "diagnostic": "error[NOX0447]: 'view' borrows the allocation 'boss' owns, which was deleted\n --> use-after-delete.nox:9:11\n  |\n7 |     view: Enemy* = boss;\n  |                    ---- 'view' borrows the allocation 'boss' owns here\n8 |     delete boss;\n  |     ------------ 'boss' deleted here\n9 |     print(view->health);\n  |           ^^^^ 'view' used here\n  |\n  = help: use 'view' before line 8, or keep 'boss' alive until after the last use of 'view'",
  "meaning": "view points into memory that boss owned and delete freed.",
  "fix": "Use view before the delete, or delete later."
 },
 {
  "code": "NOX0459",
  "title": "Borrow invalidated by push",
  "program": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nmain :: () -> i32 {\n    enemies~ Array<Enemy>! = [Enemy { }];\n    defer delete enemies;\n    first: Enemy* = enemies[0];\n    enemies.push(Enemy { });\n    print(first->health);\n    return 0;\n}",
  "diagnostic": "error[NOX0459]: 'first' borrows 'enemies', but 'enemies.push' may move or free what 'first' points at\n  --> stale-borrow.nox:10:11\n   |\n 8 |     first: Enemy* = enemies[0];\n   |                     ---------- 'first' borrows 'enemies' here\n 9 |     enemies.push(Enemy { });\n   |     ------- 'enemies.push' may move or free 'enemies' here\n10 |     print(first->health);\n   |           ^^^^^ 'first' used here\n   |\n   = help: use 'first' before line 9, keep an index into 'enemies' instead of a borrow, copy the element out, or borrow the element again after line 9",
  "meaning": "push may reallocate the array, so first may now point at freed memory.",
  "fix": "Take the borrow after the push, keep an index, or copy the element out."
 },
 {
  "code": "NOX0471",
  "title": "Changing an array inside its for loop",
  "program": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nmain :: () -> i32 {\n    enemies~ Array<Enemy>! = [Enemy { }, Enemy { health: 0 }];\n    defer delete enemies;\n    index~ usize = 0;\n    for enemy in enemies {\n        if enemy.health <= 0 {\n            enemies.swapRemove(index);\n        }\n        index += 1;\n    }\n    return 0;\n}",
  "diagnostic": "error[NOX0471]: 'enemies.swapRemove' may move or free 'enemies' while the loop borrows it\n  --> loop-removes-while-iterating.nox:11:13\n   |\n 9 |     for enemy in enemies {\n   |                  ------- the loop borrows 'enemies' here\n...\n11 |             enemies.swapRemove(index);\n   |             ^^^^^^^ 'enemies.swapRemove' may move or free 'enemies' here\n   |\n   = help: collect what to add or remove in another array and apply it after the loop, or loop over indices with a C-style 'for'",
  "meaning": "The for loop borrows the array. swapRemove may move its elements.",
  "fix": "Use an index while loop and do not advance after a removal, or collect and apply after the loop."
 },
 {
  "code": "NOX0921",
  "title": "Your name hides a library name (warning)",
  "program": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nArena :: namespace {\n    Count :: () -> i32 {\n        return 1;\n    }\n}\n\nmain :: () -> i32 {\n    print(Arena:::Count());\n    return 0;\n}",
  "diagnostic": "warning[NOX0921]: 'Arena' here is 'Arena', which hides 'Arena'\n  --> name-hides-library.nox:12:11\n   |\n 5 | Arena :: namespace {\n   | ----- 'Arena' is declared here\n...\n12 |     print(Arena:::Count());\n   |           ^^^^^\n   |\n   = help: write the full path of the one you mean, or rename 'Arena'",
  "meaning": "The program's own Arena shadows the library's Arena. This is why the course calls its namespace ArenaGame.",
  "fix": "Rename yours, or write the full path of the one you mean."
 }
];
