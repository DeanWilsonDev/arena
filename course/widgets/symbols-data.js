window.SYMBOL_QUIZ = [
 {
  "kind": "fill",
  "prompt": "Describe only reads the enemy, and the caller keeps it. What type does the parameter need?",
  "code": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nDescribe :: (enemy: ___) -> i32 {\n    return enemy->health;\n}\n\nmain :: () -> i32 {\n    boss := Enemy { };\n    print(Describe(boss));\n    return 0;\n}\n",
  "options": [
   {
    "text": "Enemy*",
    "verdict": "right",
    "why": "A shared borrow: you may read through it, the caller keeps ownership, and it can be passed from any binding."
   },
   {
    "text": "Enemy~*",
    "verdict": "wrong",
    "why": "A mutable borrow demands mutable storage, and the caller's <code>boss</code> is not declared with <code>~</code>: <code>a mutable borrow 'Enemy~*' needs mutable storage, but 'boss' is immutable</code> (NOX0396). Ask for the least you need."
   },
   {
    "text": "Enemy*!",
    "verdict": "wrong",
    "why": "That takes ownership, so the function would have to delete it, and the caller's <code>boss</code> is just a local value."
   },
   {
    "text": "Enemy",
    "verdict": "wrong",
    "why": "A plain <code>Enemy</code> parameter is a copy, which is a value, not a pointer, so <code>-&gt;</code> is the wrong way to reach its field (it would be <code>enemy.health</code>)."
   }
  ]
 },
 {
  "kind": "fill",
  "prompt": "Hurt lowers the health of the caller's enemy. What type does the parameter need?",
  "code": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nHurt :: (enemy: ___, amount: i32) -> void {\n    enemy->health -= amount;\n}\n\nmain :: () -> i32 {\n    boss~ Enemy = Enemy { };\n    Hurt(boss, 1);\n    print(boss.health);\n    return 0;\n}\n",
  "options": [
   {
    "text": "Enemy~*",
    "verdict": "right",
    "why": "A mutable borrow. Changes made through it reach the caller's <code>boss</code>, which is why <code>boss</code> had to be declared with <code>~</code>."
   },
   {
    "text": "Enemy*",
    "verdict": "wrong",
    "why": "A shared borrow cannot be assigned through: the compiler says <code>'Enemy*' is a shared borrow, which can't change what it points to</code> (NOX0392)."
   },
   {
    "text": "Enemy",
    "verdict": "wrong",
    "why": "A copy would change only its own copy, and <code>-&gt;</code> does not apply to a value."
   },
   {
    "text": "Enemy*!",
    "verdict": "wrong",
    "why": "That would take ownership of something that is not heap allocated."
   }
  ]
 },
 {
  "kind": "fill",
  "prompt": "Bury takes the enemy, prints it and frees it. What type does the parameter need?",
  "code": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nBury :: (enemy: ___) -> void {\n    print(enemy->health);\n    delete enemy;\n}\n\nmain :: () -> i32 {\n    boss := new Enemy { health: 9 };\n    Bury(boss!);\n    return 0;\n}\n",
  "options": [
   {
    "text": "Enemy*!",
    "verdict": "right",
    "why": "An owner: a pointer to a heap <code>Enemy</code> that this function must <code>delete</code> or pass on. Only an owner may be deleted."
   },
   {
    "text": "Enemy~*",
    "verdict": "wrong",
    "why": "You cannot delete a borrow (NOX0443): only the owner frees the memory."
   },
   {
    "text": "Enemy*",
    "verdict": "wrong",
    "why": "A borrow cannot be deleted, and the caller moved <code>boss</code> away with <code>!</code>."
   },
   {
    "text": "Enemy",
    "verdict": "wrong",
    "why": "A value cannot be deleted, and <code>boss</code> is a pointer."
   }
  ]
 },
 {
  "kind": "fill",
  "prompt": "What goes after <code>boss</code> in the call so the function takes ownership?",
  "code": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nBury :: (enemy: Enemy*!) -> void {\n    print(enemy->health);\n    delete enemy;\n}\n\nmain :: () -> i32 {\n    boss := new Enemy { health: 9 };\n    Bury(boss___);\n    return 0;\n}\n",
  "options": [
   {
    "text": "!",
    "verdict": "right",
    "why": "Moving is marked at the call: <code>boss!</code> hands the allocation over, and <code>boss</code> cannot be used again until it is given a new value."
   },
   {
    "text": "(nothing)",
    "verdict": "wrong",
    "why": "Without the <code>!</code> the compiler refuses: an owner cannot be copied, so it has to be moved (NOX0442)."
   },
   {
    "text": "~",
    "verdict": "wrong",
    "why": "<code>~</code> means \"may change\", never \"move\"."
   },
   {
    "text": "*",
    "verdict": "wrong",
    "why": "<code>*</code> belongs in types, not on a value at a call."
   }
  ]
 },
 {
  "kind": "fill",
  "prompt": "Spawn builds an enemy on the heap and hands it to the caller. What is the return type?",
  "code": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nSpawn :: (health: i32) -> ___ {\n    enemy := new Enemy { health: health };\n    return enemy!;\n}\n\nmain :: () -> i32 {\n    boss := Spawn(5);\n    print(boss->health);\n    delete boss;\n    return 0;\n}\n",
  "options": [
   {
    "text": "Enemy*!",
    "verdict": "right",
    "why": "The caller receives an owner, and must delete it or move it on. <code>return enemy!;</code> moves it out."
   },
   {
    "text": "Enemy*",
    "verdict": "wrong",
    "why": "A borrow of something nobody owns any more would dangle."
   },
   {
    "text": "Enemy",
    "verdict": "wrong",
    "why": "That is a value, but the function returns a pointer from <code>new</code>."
   },
   {
    "text": "Enemy~*",
    "verdict": "wrong",
    "why": "Same problem as <code>Enemy*</code>: a mutable borrow still does not own anything."
   }
  ]
 },
 {
  "kind": "fill",
  "prompt": "The list of enemies grows while the game runs. What is the type of <code>enemies</code>?",
  "code": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nmain :: () -> i32 {\n    enemies~ ___ = [];\n    defer delete enemies;\n    enemies.push(Enemy { });\n    enemies.push(Enemy { health: 5 });\n    print(enemies.length());\n    return 0;\n}\n",
  "options": [
   {
    "text": "Array<Enemy>!",
    "verdict": "right",
    "why": "An owned, growable array: it holds a heap buffer, you <code>push</code> to it, and you delete it (here with <code>defer delete</code>)."
   },
   {
    "text": "Array<Enemy>",
    "verdict": "wrong",
    "why": "That is a view of elements someone else owns. A view cannot grow."
   },
   {
    "text": "Enemy[8]",
    "verdict": "wrong",
    "why": "A fixed array has a length fixed at compile time and no <code>push</code>."
   },
   {
    "text": "Array<Enemy*!>!",
    "verdict": "wrong",
    "why": "That is an array of owning pointers; pushing plain <code>Enemy</code> values into it does not type check."
   }
  ]
 },
 {
  "kind": "fill",
  "prompt": "TotalHealth only reads a list that its caller owns. What type is the parameter?",
  "code": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nTotalHealth :: (enemies: ___) -> i32 {\n    total~ i32 = 0;\n    for enemy in enemies {\n        total += enemy.health;\n    }\n    return total;\n}\n\nmain :: () -> i32 {\n    enemies~ Array<Enemy>! = [Enemy { }, Enemy { health: 5 }];\n    defer delete enemies;\n    print(TotalHealth(enemies));\n    return 0;\n}\n",
  "options": [
   {
    "text": "Array<Enemy>",
    "verdict": "right",
    "why": "A read-only view. An owned array lends one wherever a view is expected, so the function works for any array and the caller keeps ownership."
   },
   {
    "text": "Array<Enemy~>",
    "verdict": "works",
    "why": "This compiles, but it promises to change elements. A function that only looks should take the read-only view."
   },
   {
    "text": "Array<Enemy>!",
    "verdict": "wrong",
    "why": "That would take ownership of the array, so the caller would have to write <code>enemies!</code> and could not use it afterwards."
   },
   {
    "text": "Enemy*",
    "verdict": "wrong",
    "why": "That is one enemy, not a list."
   }
  ]
 },
 {
  "kind": "error",
  "prompt": "What is the fix?",
  "code": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nmain :: () -> i32 {\n    boss := new Enemy { health: 50 };\n    copyOfBoss := boss;\n    delete copyOfBoss;\n    return 0;\n}\n",
  "diagnostic": "error[NOX0442]: 'Enemy*!' owns its allocation, so it has to be moved, not copied\n --> copied-owner.nox:7:19\n  |\n7 |     copyOfBoss := boss;\n  |                   ^^^^\n  |\n  = help: move it with 'boss!'",
  "fixed": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nmain :: () -> i32 {\n    boss := new Enemy { health: 50 };\n    copyOfBoss := boss!;\n    delete copyOfBoss;\n    return 0;\n}\n",
  "options": [
   {
    "text": "Move it: <code>copyOfBoss := boss!;</code>",
    "verdict": "right",
    "why": "An owner cannot be copied, because two owners would mean two <code>delete</code>s. <code>!</code> moves it, and <code>boss</code> is then unusable. (If you only wanted to look at it, <code>view: Enemy* = boss;</code> borrows instead.)"
   },
   {
    "text": "Add <code>~</code> to <code>copyOfBoss</code>",
    "verdict": "wrong",
    "why": "Mutability has nothing to do with who owns the allocation."
   },
   {
    "text": "Delete <code>boss</code> first",
    "verdict": "wrong",
    "why": "Then <code>copyOfBoss</code> would point at freed memory."
   },
   {
    "text": "Wrap the line in <code>unsafe</code>",
    "verdict": "wrong",
    "why": "<code>unsafe</code> is only for C calls and raw pointers. It cannot make an ownership rule go away."
   }
  ]
 },
 {
  "kind": "error",
  "prompt": "What is the fix?",
  "code": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nHurt :: (enemy: Enemy~*) -> void {\n    enemy->health -= 1;\n}\n\nmain :: () -> i32 {\n    enemy: Enemy = Enemy { };\n    Hurt(enemy);\n    return 0;\n}\n",
  "diagnostic": "error[NOX0396]: a mutable borrow 'Enemy~*' needs mutable storage, but 'enemy' is immutable\n  --> immutable-lent-mutably.nox:11:10\n   |\n11 |     Hurt(enemy);\n   |          ^^^^^",
  "fixed": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nHurt :: (enemy: Enemy~*) -> void {\n    enemy->health -= 1;\n}\n\nmain :: () -> i32 {\n    enemy~ Enemy = Enemy { };\n    Hurt(enemy);\n    return 0;\n}\n",
  "options": [
   {
    "text": "Declare the variable with <code>~</code>: <code>enemy~ Enemy = Enemy { };</code>",
    "verdict": "right",
    "why": "A mutable borrow needs mutable storage to point at. The binding is where permission to change something begins."
   },
   {
    "text": "Change <code>Hurt</code> to take <code>Enemy*</code>",
    "verdict": "wrong",
    "why": "Then <code>Hurt</code> could not change the health, which is its whole job."
   },
   {
    "text": "Write <code>Hurt(enemy!)</code>",
    "verdict": "wrong",
    "why": "<code>!</code> moves an owner. <code>enemy</code> is a plain struct value."
   },
   {
    "text": "Write <code>Hurt(&amp;enemy)</code>",
    "verdict": "wrong",
    "why": "Nox has no <code>&amp;</code>. A borrow is made by passing a named value where a borrow type is expected."
   }
  ]
 },
 {
  "kind": "error",
  "prompt": "What is the fix?",
  "code": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nmain :: () -> i32 {\n    boss := new Enemy { health: 50 };\n    defer delete boss;\n    print(boss.health);\n    return 0;\n}\n",
  "diagnostic": "error[NOX0307]: 'Enemy*!' is a pointer, so reach its members with '->'\n --> dot-on-pointer.nox:8:11\n  |\n8 |     print(boss.health);\n  |           ^^^^^^^^^^^\n  |\n  = help: write '\u2026->health'",
  "fixed": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nmain :: () -> i32 {\n    boss := new Enemy { health: 50 };\n    defer delete boss;\n    print(boss->health);\n    return 0;\n}\n",
  "options": [
   {
    "text": "Write <code>boss-&gt;health</code>",
    "verdict": "right",
    "why": "<code>new</code> gives a pointer (an owner), and members are reached through any pointer with <code>-&gt;</code>. <code>.</code> is for values you hold directly."
   },
   {
    "text": "Write <code>boss^*.health</code>",
    "verdict": "works",
    "why": "This also works: <code>^*</code> follows the pointer to the whole value, then <code>.</code> reads a field. <code>-&gt;</code> is the usual spelling."
   },
   {
    "text": "Declare <code>boss~</code>",
    "verdict": "wrong",
    "why": "Mutability is not the problem here."
   },
   {
    "text": "Write <code>boss!.health</code>",
    "verdict": "wrong",
    "why": "<code>!</code> after a value is a move, not an unwrap."
   }
  ]
 },
 {
  "kind": "error",
  "prompt": "This is a warning, not an error. What does it want?",
  "code": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nmain :: () -> i32 {\n    boss := new Enemy { health: 50 };\n    print(boss->health);\n    return 0;\n}\n",
  "diagnostic": "warning[NOX0444]: 'boss' may still own its allocation here, and nothing deletes it\n --> forgot-delete.nox:8:5\n  |\n6 |     boss := new Enemy { health: 50 };\n  |     -------------------------------- 'boss' is declared here\n...\n8 |     return 0;\n  |     ^^^^^^^^^\n  |\n  = help: add 'defer delete boss;' after the allocation, or move it to a new owner with '!'",
  "fixed": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nmain :: () -> i32 {\n    boss := new Enemy { health: 50 };\n    defer delete boss;\n    print(boss->health);\n    return 0;\n}\n",
  "options": [
   {
    "text": "<code>defer delete boss;</code> straight after the <code>new</code>",
    "verdict": "right",
    "why": "Nox never frees anything when a scope ends. Putting the <code>defer</code> next to the allocation makes sure it is freed on every path out."
   },
   {
    "text": "Nothing: the program frees it when it exits",
    "verdict": "wrong",
    "why": "It may be true in practice, but a game that allocates every frame would leak all the way. Fix every warning."
   },
   {
    "text": "Change <code>new</code> to <code>new*</code>",
    "verdict": "wrong",
    "why": "There is no such form."
   },
   {
    "text": "Declare <code>boss</code> with <code>~</code>",
    "verdict": "wrong",
    "why": "Mutability does not free anything."
   }
  ]
 },
 {
  "kind": "error",
  "prompt": "What is the fix?",
  "code": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nmain :: () -> i32 {\n    enemies~ Array<Enemy>! = [Enemy { }];\n    defer delete enemies;\n    first: Enemy* = enemies[0];\n    enemies.push(Enemy { });\n    print(first->health);\n    return 0;\n}\n",
  "diagnostic": "error[NOX0459]: 'first' borrows 'enemies', but 'enemies.push' may move or free what 'first' points at\n  --> stale-borrow.nox:10:11\n   |\n 8 |     first: Enemy* = enemies[0];\n   |                     ---------- 'first' borrows 'enemies' here\n 9 |     enemies.push(Enemy { });\n   |     ------- 'enemies.push' may move or free 'enemies' here\n10 |     print(first->health);\n   |           ^^^^^ 'first' used here\n   |\n   = help: use 'first' before line 9, keep an index into 'enemies' instead of a borrow, copy the element out, or borrow the element again after line 9",
  "fixed": "Enemy :: struct {\n    health~ i32 = 3;\n}\n\nmain :: () -> i32 {\n    enemies~ Array<Enemy>! = [Enemy { }];\n    defer delete enemies;\n    enemies.push(Enemy { });\n    first: Enemy* = enemies[0];\n    print(first->health);\n    return 0;\n}\n",
  "options": [
   {
    "text": "Take the borrow after the <code>push</code> (or keep an index and look the element up when you need it)",
    "verdict": "right",
    "why": "<code>push</code> may move the whole buffer to make room, so every earlier borrow of an element could point at freed memory. The same goes for <code>remove</code>, <code>swapRemove</code> and <code>clear</code>."
   },
   {
    "text": "Put <code>unsafe</code> around the <code>print</code>",
    "verdict": "wrong",
    "why": "<code>unsafe</code> does not switch off the ownership checker."
   },
   {
    "text": "Make <code>first</code> mutable with <code>~</code>",
    "verdict": "wrong",
    "why": "That changes who may write, not whether the memory is still there."
   },
   {
    "text": "Use <code>pop</code> instead of <code>push</code>",
    "verdict": "wrong",
    "why": "<code>pop</code> may also invalidate the borrow."
   }
  ]
 },
 {
  "kind": "error",
  "prompt": "What is the fix?",
  "code": "main :: () -> i32 {\n    score := 10;\n    score = 20;\n    return 0;\n}\n",
  "diagnostic": "error[NOX0390]: 'score' is immutable, so it can't be assigned\n --> assign-immutable.nox:3:5\n  |\n3 |     score = 20;\n  |     ^^^^^\n  |\n  = help: declare it with '~' to make it mutable",
  "fixed": "main :: () -> i32 {\n    score~ i32 = 10;\n    score = 20;\n    return 0;\n}\n",
  "options": [
   {
    "text": "Declare it <code>score~ i32 = 10;</code>",
    "verdict": "right",
    "why": "<code>:=</code> and <code>:</code> make an immutable binding. <code>~</code> makes it mutable. Use <code>~</code> only where something is written."
   },
   {
    "text": "Write <code>score := 20;</code>",
    "verdict": "wrong",
    "why": "That declares a second variable called <code>score</code> in the same scope instead of assigning."
   },
   {
    "text": "Write <code>score!= 20;</code>",
    "verdict": "wrong",
    "why": "<code>!=</code> is \"not equal\"."
   },
   {
    "text": "Add <code>unsafe</code>",
    "verdict": "wrong",
    "why": "Writing to a local is not unsafe; it just needs <code>~</code>."
   }
  ]
 }
];
