// ---------- Puzzle data ----------
var PUZZLES = {
  words: [
    {e:"🧈🦋", a:["butterfly"]}, {e:"🌧️🎀", a:["rainbow"]}, {e:"⚽🦶", a:["football"]},
    {e:"🌊🍉", a:["watermelon"]}, {e:"☀️🌻", a:["sunflower"]}, {e:"🍯🌙", a:["honeymoon"]},
    {e:"🐱🐟", a:["catfish"]}, {e:"🌙🚶", a:["moonwalk"]}
  ],
  bollywood: [
    {e:"3️⃣🤪", a:["3 idiots","three idiots"]}, {e:"💥🏍️", a:["dhoom"]}, {e:"🔥🔥🤠", a:["sholay"]},
    {e:"🏏🌾☀️", a:["lagaan"]}, {e:"🤼‍♀️🥇", a:["dangal"]}, {e:"🚂🌴", a:["chennai express"]},
    {e:"💪👑🌊", a:["baahubali","bahubali"]}, {e:"🛣️🎤👦", a:["gully boy"]},
    {e:"🚂👫🤝", a:["jab we met"]}, {e:"🐒🙏👧", a:["bajrangi bhaijaan"]},
    {e:"👻👩", a:["stree"]}, {e:"👽📻", a:["pk"]}, {e:"🪖🇮🇳", a:["jawan"]}
  ],
  movies: [
    {e:"🦁👑", a:["the lion king","lion king"]}, {e:"🐠🔍", a:["finding nemo","nemo"]},
    {e:"🚢🧊❤️", a:["titanic"]}, {e:"⛄❄️👸", a:["frozen"]},
    {e:"🧙‍♂️⚡👓", a:["harry potter"]},
    {e:"🤖🌱🗑️", a:["wall-e","wall e","walle"]}, {e:"🐼🥋", a:["kung fu panda"]},
    {e:"🕷️🧍‍♂️", a:["spider-man","spiderman","spider man"]}
  ],
  food: [
    {e:"🧈🍗", a:["butter chicken"]}, {e:"🍚🥘", a:["biryani"]}, {e:"🥟🌶️", a:["samosa"]},
    {e:"🌹🍇", a:["gulab jamun"]}, {e:"🍕🧀", a:["pizza"]}, {e:"💦🫓", a:["pani puri","golgappa"]},
    {e:"🥔🫓", a:["aloo paratha"]}
  ],
  places: [
    {e:"🕌❤️🇮🇳", a:["taj mahal"]}, {e:"🗼🇫🇷", a:["eiffel tower"]}, {e:"🗽🇺🇸", a:["statue of liberty"]},
    {e:"🇮🇳🚪", a:["india gate"]}, {e:"🔴🏰", a:["red fort"]}, {e:"🧱🇨🇳", a:["great wall of china","great wall"]},
    {e:"🔺🐪", a:["pyramids","pyramid"]}
  ],
  objects: [
    {e:"🌧️🛡️", a:["umbrella"]}, {e:"👓☀️", a:["sunglasses"]}, {e:"🪥🦷", a:["toothbrush"]},
    {e:"🍞🔥", a:["toaster"]}, {e:"🔦💡", a:["torch","flashlight"]}, {e:"🧊📦", a:["fridge","refrigerator"]},
    {e:"📱🔋🔌", a:["charger"]}, {e:"⏰🛏️", a:["alarm clock","alarm"]}
  ]
};
var LABELS = {words:"word", bollywood:"Bollywood movie", movies:"Hollywood movie", food:"food item", places:"place", objects:"object"};
var TOTAL_ROUNDS = 6, MAX_LIVES = 3;

// ---------- State ----------
var state = {queue:[], idx:0, score:0, lives:MAX_LIVES, left:25, limit:25, timer:null, hinted:false, active:false, sound:true};

// ---------- Helpers ----------
function $(id){ return document.getElementById(id); }
function norm(s){ return s.toLowerCase().replace(/[^a-z0-9]/g,""); }
function shuffle(arr){
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random()*(i+1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function loadHigh(){ try { return parseInt(localStorage.getItem("emojiGameHigh"),10) || 0; } catch(e){ return 0; } }
function saveHigh(v){ try { localStorage.setItem("emojiGameHigh", String(v)); } catch(e){} }

// ---------- Sound (Web Audio) ----------
var audioCtx = null;
function beep(freq, dur, type){
  if (!state.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    var o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type || "sine"; o.frequency.value = freq;
    g.gain.value = 0.08; o.connect(g); g.connect(audioCtx.destination);
    o.start(); g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.stop(audioCtx.currentTime + dur);
  } catch(e){}
}
function soundCorrect(){ beep(660,.12); setTimeout(function(){ beep(880,.18); },110); }
function soundWrong(){ beep(200,.3,"sawtooth"); }

// ---------- Game flow ----------
function buildQueue(){
  var cat = $("category").value, pool = [];
  if (cat === "mixed"){
    Object.keys(PUZZLES).forEach(function(k){
      PUZZLES[k].forEach(function(p){ pool.push({e:p.e, a:p.a, k:k}); });
    });
  } else {
    PUZZLES[cat].forEach(function(p){ pool.push({e:p.e, a:p.a, k:cat}); });
  }
  return shuffle(pool).slice(0, TOTAL_ROUNDS);
}

function startGame(){
  state.queue = buildQueue();
  state.idx = 0; state.score = 0; state.lives = MAX_LIVES;
  state.limit = parseInt($("difficulty").value, 10);
  state.active = true;
  $("setup").classList.add("hidden");
  $("result").style.display = "none";
  $("play").classList.remove("hidden");
  $("startBtn").classList.add("hidden");
  $("restartBtn").classList.remove("hidden");
  $("category").disabled = true; $("difficulty").disabled = true;
  showRound();
}

function showRound(){
  var p = state.queue[state.idx];
  state.hinted = false;
  $("emoji").textContent = p.e;
  $("emoji").classList.remove("pop","shake"); void $("emoji").offsetWidth; $("emoji").classList.add("pop");
  $("catlabel").textContent = "Guess the " + LABELS[p.k];
  $("pattern").textContent = pattern(p.a[0], false);
  $("guess").value = ""; $("guess").disabled = false; $("guess").focus();
  $("guessBtn").disabled = false; $("hintBtn").disabled = false; $("skipBtn").disabled = false;
  setMsg("", "");
  updateStats();
  startTimer();
}

function pattern(word, reveal){
  return word.split("").map(function(ch, i){
    if (ch === " ") return "\u00A0\u00A0";
    if (!/[a-z0-9]/i.test(ch)) return ch;
    return (reveal && i === 0) ? ch.toUpperCase() : "_";
  }).join(" ");
}

function startTimer(){
  clearInterval(state.timer);
  state.left = state.limit;
  var fill = $("timefill");
  fill.style.transition = "none"; fill.style.width = "100%"; fill.style.background = "var(--good)";
  void fill.offsetWidth; fill.style.transition = "";
  updateStats();
  state.timer = setInterval(function(){
    state.left--;
    updateStats();
    if (state.left <= 0){ clearInterval(state.timer); loseLife("Time is up! It was: " + cap(state.queue[state.idx].a[0])); }
  }, 1000);
}

function cap(s){ return s.replace(/\b\w/g, function(c){ return c.toUpperCase(); }); }

function updateStats(){
  $("score").textContent = state.score;
  $("round").textContent = Math.min(state.idx + 1, TOTAL_ROUNDS) + "/" + TOTAL_ROUNDS;
  var hearts = ""; for (var i = 0; i < MAX_LIVES; i++) hearts += i < state.lives ? "❤️" : "🖤";
  $("lives").textContent = hearts;
  $("time").textContent = Math.max(state.left, 0);
  var pct = Math.max(state.left, 0) / state.limit * 100;
  var fill = $("timefill"); fill.style.width = pct + "%";
  fill.style.background = pct < 30 ? "var(--bad)" : pct < 60 ? "var(--accent)" : "var(--good)";
}

function setMsg(text, cls){ var m = $("msg"); m.textContent = text; m.className = cls || ""; }

function checkGuess(){
  if (!state.active) return;
  var g = norm($("guess").value);
  if (!g){ setMsg("Type an answer first.", "bad"); return; }
  var p = state.queue[state.idx];
  var ok = p.a.some(function(a){ return norm(a) === g; });
  if (ok){
    clearInterval(state.timer);
    var gain = Math.max(10 + state.left - (state.hinted ? 5 : 0), 5);
    state.score += gain;
    soundCorrect();
    setMsg("Correct! +" + gain + " points", "good");
    lockInputs();
    updateStats();
    setTimeout(nextRound, 1100);
  } else {
    clearInterval(state.timer);
    loseLife("Wrong! The answer was: " + cap(p.a[0]));
  }
}

function lockInputs(){ $("guess").disabled = true; $("guessBtn").disabled = true; $("hintBtn").disabled = true; $("skipBtn").disabled = true; }

function loseLife(text){
  if (!state.active) return;
  state.lives--;
  soundWrong();
  $("emoji").classList.remove("pop","shake"); void $("emoji").offsetWidth; $("emoji").classList.add("shake");
  setMsg(text, "bad");
  $("pattern").textContent = cap(state.queue[state.idx].a[0]);
  lockInputs();
  updateStats();
  if (state.lives <= 0){ setTimeout(function(){ endGame(false); }, 2500); }
  else { setTimeout(nextRound, 2500); }
}

function nextRound(){
  if (!state.active) return;
  state.idx++;
  if (state.idx >= TOTAL_ROUNDS){ endGame(true); } else { showRound(); }
}

function useHint(){
  if (!state.active || state.hinted) return;
  state.hinted = true;
  $("pattern").textContent = pattern(state.queue[state.idx].a[0], true);
  setMsg("Hint used: first letter shown (-5 points).", "");
  $("hintBtn").disabled = true;
  $("guess").focus();
}

function endGame(won){
  state.active = false;
  clearInterval(state.timer);
  $("play").classList.add("hidden");
  var high = loadHigh(), newHigh = state.score > high;
  if (newHigh){ saveHigh(state.score); }
  var box = $("result");
  box.className = won ? "win" : "lose";
  box.style.display = "block";
  $("resultTitle").textContent = won ? "🎉 You Win!" : "💀 Game Over";
  $("resultText").textContent = "Final score: " + state.score + (newHigh && state.score > 0 ? ". New high score!" : ".");
  setMsg("", "");
  $("category").disabled = false; $("difficulty").disabled = false;
  $("setup").classList.remove("hidden");
  $("startBtn").classList.remove("hidden"); $("startBtn").textContent = "Play again";
  $("restartBtn").classList.add("hidden");
  $("high").textContent = loadHigh();
}

function restartGame(){ clearInterval(state.timer); state.active = false; startGame(); }

function resetAll(){
  clearInterval(state.timer);
  state.active = false; state.score = 0;
  saveHigh(0);
  $("high").textContent = 0;
  $("play").classList.add("hidden");
  $("result").style.display = "none";
  $("setup").classList.remove("hidden");
  $("startBtn").classList.remove("hidden"); $("startBtn").textContent = "Start game";
  $("restartBtn").classList.add("hidden");
  $("category").disabled = false; $("difficulty").disabled = false;
  setMsg("Game and high score reset.", "");
}

// ---------- Events ----------
$("startBtn").addEventListener("click", startGame);
$("restartBtn").addEventListener("click", restartGame);
$("resetBtn").addEventListener("click", resetAll);
$("guessBtn").addEventListener("click", checkGuess);
$("hintBtn").addEventListener("click", useHint);
$("skipBtn").addEventListener("click", function(){ if (state.active){ clearInterval(state.timer); loseLife("Skipped. It was: " + cap(state.queue[state.idx].a[0])); } });
$("guess").addEventListener("keydown", function(e){ if (e.key === "Enter") checkGuess(); });
$("soundBtn").addEventListener("click", function(){
  state.sound = !state.sound;
  this.textContent = "Sound: " + (state.sound ? "on" : "off");
  this.setAttribute("aria-pressed", String(state.sound));
});

$("high").textContent = loadHigh();
