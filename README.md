# Emoji Guessing Game

**Assignment 2: Design and Development of Interactive Games Using HTML, CSS and JavaScript**

| | |
|---|---|
| Student name | Suhan Yadav |
| Enrollment number | _(add your enrollment number)_ |
| Course | B.Tech Computer Science, Indore Institute of Science and Technology |
| Game title | Emoji Guessing Game |

---

## 1. Game Introduction

**Concept.** The Emoji Guessing Game shows the player a short sequence of emojis that stand for a word, a Bollywood or Hollywood movie, a food item, a place or an everyday object. The player reads the emojis and types the answer. For example, 🧈🦋 stands for "butterfly" and 🦁👑 stands for "The Lion King".

**Objective.** The player must answer all 6 rounds before losing all 3 lives, and must beat the countdown timer in every round. The goal is to finish with the highest score possible.

**Learning objective.** The project demonstrates DOM manipulation, event handling, conditional statements, loops, functions and basic game logic in a browser using HTML, CSS and JavaScript.

---

## 2. Game Rules

1. Choose a category (Words, Bollywood Movies, Hollywood Movies, Food, Places, Objects or Mixed) and a difficulty, then press **Start game**.
2. Read the emojis shown, type the answer in the box and press **Guess** (or the Enter key).
3. Each game has 6 rounds, and the player starts with 3 lives (❤️❤️❤️).
4. A wrong answer, a skipped round or running out of time costs one life.
5. If all lives are lost, the game ends with **Game Over**. If all 6 rounds are completed, the player sees **You Win!**

**Scoring system**

| Event | Points |
|---|---|
| Correct answer | +10 |
| Time bonus | +1 for every second left on the timer |
| Hint used | -5 (the first letter is revealed) |
| Wrong answer, skip or timeout | 0 points and -1 life |

**Difficulty levels**

| Level | Time per round |
|---|---|
| Easy | 40 seconds |
| Medium | 25 seconds |
| Hard | 15 seconds |

The highest score is saved in the browser using Local Storage.

---

## 3. Game Interface Design

The interface is a single centred card on a soft sky-blue background, designed to work on both phones and desktops.

| Area | Contents |
|---|---|
| Header | Game title and the tagline "Guess words, movies or objects using emojis." |
| Setup panel | Rules list, category selector and difficulty selector |
| Stats bar | Score, round number, lives and seconds left |
| Timer bar | A coloured bar that shrinks and turns green, orange and red as time runs out |
| Play area | Large emoji display, blank-letter pattern (_ _ _ _), answer box and Guess button |
| Controls | Hint, Skip, Start, Restart, Reset high score and Sound on/off |
| Result panel | "You Win!" or "Game Over" message with the final score |

**Design choices**

- Rounded, friendly font (Fredoka) and large emojis so the puzzle is the focus.
- Orange for the main action, green for correct and red for wrong.
- Automatic light and dark theme support.
- Responsive layout: the stats bar and setup panel rearrange on small screens.
- Animations: the emojis pop in for each new round and shake on a wrong answer. These are switched off for users who prefer reduced motion.

---

## 4. Technology Used

| Technology | Purpose |
|---|---|
| HTML5 | Page structure: title, instructions, buttons and game area (`index.html`) |
| CSS3 | Layout, colours, animations and responsive design (`style.css`) |
| JavaScript (ES5 style) | Game logic, events and DOM updates (`script.js`) |
| Web Audio API | Sound effects for correct and wrong answers |
| Local Storage | Saving the high score |
| VS Code / browser | Development and testing |

---

## 5. Implementation

### 5.1 Puzzle data (arrays and objects)

Puzzles are stored in an object with one array per category. Each puzzle has the emojis (`e`) and a list of accepted answers (`a`).

```javascript
var PUZZLES = {
  words:   [ {e:"🧈🦋", a:["butterfly"]}, {e:"🌧️🎀", a:["rainbow"]} ],
  movies:  [ {e:"🦁👑", a:["the lion king","lion king"]} ],
  objects: [ {e:"🌧️🛡️", a:["umbrella"]}, {e:"👓☀️", a:["sunglasses"]} ]
};
```

Several accepted answers are allowed so that "Lion King" and "The Lion King" are both correct.

### 5.2 Shuffling puzzles (loop and function)

A `for` loop shuffles the puzzle list so every game is different.

```javascript
function shuffle(arr){
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--){
    var j = Math.floor(Math.random()*(i+1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
```

### 5.3 Checking the answer (conditional statements)

The typed answer is cleaned (lowercase, symbols removed) and compared with every accepted answer.

```javascript
function norm(s){ return s.toLowerCase().replace(/[^a-z0-9]/g,""); }

function checkGuess(){
  var g = norm($("guess").value);
  var p = state.queue[state.idx];
  var ok = p.a.some(function(a){ return norm(a) === g; });
  if (ok){
    var gain = Math.max(10 + state.left - (state.hinted ? 5 : 0), 5);
    state.score += gain;
    setMsg("Correct! +" + gain + " points", "good");
    setTimeout(nextRound, 1100);
  } else {
    loseLife("Wrong! The answer was: " + cap(p.a[0]));
  }
}
```

### 5.4 Countdown timer

`setInterval()` runs every second, reduces the time left and costs a life when it reaches zero.

```javascript
state.timer = setInterval(function(){
  state.left--;
  updateStats();
  if (state.left <= 0){
    clearInterval(state.timer);
    loseLife("Time is up!");
  }
}, 1000);
```

### 5.5 Event handling with addEventListener()

```javascript
$("startBtn").addEventListener("click", startGame);
$("restartBtn").addEventListener("click", restartGame);
$("resetBtn").addEventListener("click", resetAll);
$("guessBtn").addEventListener("click", checkGuess);
$("hintBtn").addEventListener("click", useHint);
$("guess").addEventListener("keydown", function(e){
  if (e.key === "Enter") checkGuess();
});
```

### 5.6 DOM manipulation

The game updates the page without reloading it. For example, `updateStats()` refreshes the score, round, lives and timer bar.

```javascript
function updateStats(){
  $("score").textContent = state.score;
  $("round").textContent = (state.idx + 1) + "/" + TOTAL_ROUNDS;
  var hearts = "";
  for (var i = 0; i < MAX_LIVES; i++) hearts += i < state.lives ? "❤️" : "🖤";
  $("lives").textContent = hearts;
  $("time").textContent = state.left;
  $("timefill").style.width = (state.left / state.limit * 100) + "%";
}
```

### 5.7 High score with Local Storage

```javascript
function loadHigh(){
  try { return parseInt(localStorage.getItem("emojiGameHigh"),10) || 0; }
  catch(e){ return 0; }
}
function saveHigh(v){
  try { localStorage.setItem("emojiGameHigh", String(v)); } catch(e){}
}
```

### 5.8 Game control and result

- **Start** builds a new queue of 6 puzzles and resets score and lives.
- **Restart** stops the timer and starts a fresh game with the same settings.
- **Reset** clears the game and the saved high score.
- **Result** is shown by `endGame(won)`, which displays "You Win!" or "Game Over" along with the final score.

---

## 6. Game Screenshots

_(Insert your own screenshots here after running the game.)_

| Screen | What to capture |
|---|---|
| Start screen | Rules, category and difficulty selectors, Start button |
| Gameplay | Emojis, timer bar, score, lives and answer box |
| Correct answer | Green "Correct! +points" message |
| Hint used | First letter revealed in the blank pattern |
| Winning screen | "🎉 You Win!" with final score |
| Losing screen | "💀 Game Over" with final score |

---

## 7. Conclusion

**What I learned**

- How to structure a browser game using HTML, CSS and JavaScript in separate files.
- How to use `addEventListener()` to respond to clicks and key presses.
- How to update the page dynamically using the DOM.
- How to use functions, conditions, loops, arrays and objects to build game logic.
- How to use timers (`setInterval`), Local Storage and the Web Audio API.
- How to make a layout responsive and add simple animations.

**Possible future improvements**

- Add more puzzles and categories (songs, food, places, Bollywood movies).
- Add a leaderboard shared between players.
- Add a "streak" bonus for consecutive correct answers.
- Add a daily puzzle mode.
- Add a two-player mode.
