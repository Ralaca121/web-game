const list = document.querySelectorAll('.list');
function activeLink(){
    list.forEach((item) =>
    item.classList.remove('active'));
    this.classList.add('active');
}
list.forEach((item) =>
item.addEventListener('click',activeLink));

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d', { alpha: true});

const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const rand = (min, max) => Math.random() * (max - min) + min;
const randLetter = () => letters[Math.floor(Math.random() * letters.length)];

// Dictionary class
class Dictionary {
    constructor() {
        this.words = ['apple', 'banana', 'orange', 'grape', 'melon', 'kiwi', 'peach', 'pear', 'plum', 'mango'].map(w => w.toUpperCase());
    }
    isValidWord(word) {
        return this.words.includes(word.toUpperCase());
    }
}

class Bubble {
    constructor(width, height) {
        this.spawn(width, height);
    }

    spawn(width, height) {
        this.r = rand(26, 58) * (Math.random() < 0.12 ? 1.6 : 1);
        const edge = Math.floor(Math.random() * 4);
        if (edge === 0) {
            this.x = rand(-100, width + 100); 
            this.y = -this.r - rand(0, 200); } 
        else if (edge === 1) {
            this.x = rand(-100, width + 100);
            this.y = height + this.r + rand(0, 200); } 
        else if (edge === 2) {
            this.x = -this.r - rand(0, 200);
            this.y = rand(-100, height + 100); } 
        else {
            this.x = width + this.r + rand(0, 200);
            this.y = rand(-100, height + 100); }
        // Floating bubbles towards center with some randomness
        const angle = Math.atan2(height / 2 - this.y, width / 2 - this.x) + rand(-0.8, 0.8);
        const speed = rand(0.2, 1.2) * (60 / this.r);
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;

        this.letter = randLetter();
        this.used = false;
        this.hue = Math.floor(rand(160, 300))
    }

     update(dt, width, height) {
        this.x += this.vx * dt + Math.sin((this.x + this.y) / 60) * 0.2;
        this.y += this.vy * dt + Math.cos((this.x - this.y) / 80) * 0.1;
        // Wrap around screen edges
        if(this.x < -200) this.x = width + 200;
        if(this.x > width + 200) this.x = -200;
        if(this.y < -200) this.y = height + 200;
        if(this.y > height + 200) this.y = -200;

     }   
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        // outside glow
        const grd = ctx.createRadialGradient(0, 0, this.r * 0.2, 0, 0, this.r);
        grd.addColorStop(0, `hsla(${this.hue}, 90%, 70%, 0.9)`);
        grd.addColorStop(0.6, `hsla(${this.hue}, 80%, 60%, 0.25)`);
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(0, 0, this.r, 0, Math.PI * 2);
        ctx.fill();
        
        // letters
        ctx.fillStyle = this.used ? 'rgba(255,255,255,0.25)' : 'white';
        ctx.font = `${Math.max(18, this.r*0.6)}px system-ui, Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.letter, 0, 0);

        // subtle ring
        ctx.strokeStyle = 'black)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, this.r - 4, 0, Math.PI * 2);
        ctx.stroke();

        ctx.restore();
    }
}

// Heads up display elements
class HUD {
    constructor(){
        this.scoreEl = document.getElementById('score-value');
        this.typedEl = document.getElementById('typed-word');
        this.startButton = document.getElementById('startButton');
        this.pauseButton = document.getElementById('pauseButton');
    }

    setScore(v){this.scoreEl.textContent = v;}
    setTyped(s){this.typedEl.textContent = s;}

    bindStart(fn) {this.startButton.addEventListener('click', fn);}
    bindPause(fn) {this.pauseButton.addEventListener('click', fn);} 
}

// Main game logic
class Game {
    constructor(canvas, ctx){
        this.canvas = canvas;
        this.ctx = ctx;
        this.W = canvas.width = innerWidth;
        this.H = canvas.height = innerHeight;

        this.hud = new HUD();
        this.dict = new Dictionary();

        this.bubbles = [];
        this.usedStack = [];
        this.spawnInterval = 700;
        this.lastSpawn = 0;
        this.lastTime = performance.now();
        this.typedWord = '';
        this.score = 0;
        this.running = false;

        this.maxBubbles = 30;

        this._bindEvents();
        this._warmup();

        // Expose for debugging
        window._game = {
            instance: this,
            bubbles: this.bubbles,
            getTyped: () => this.typedWord,
            resetTyped: () => { this.typedWord = ''; this.hud.setTyped(''); },
            validateWord: (w) => this.dict.isValidWord(w)
        };
    }
    _bindEvents(){
        this.hud.bindStart(() => this.start());
        this.hud.bindPause(() => this.pause());
        window.addEventListener('keydown', (e) => this._onKey(e));
        window.addEventListener('resize', () => {
            this.W = this.canvas.width = innerWidth;
            this.H = this.canvas.height = innerHeight;
        });
    }

    _warmup(){
        for(let i=0; i<12; i++) this._spawnBubble();
        this.hud.setScore(this.score);
        this.hud.setTyped(this.typedWord);
        this._renderOnce();
    }

    _spawnBubble(){
        const b = new Bubble(this.W, this.H);
        this.bubbles.push(b);
        if(this.bubbles.length > this.maxBubbles){
            this.bubbles.splice(0, this.bubbles.length - this.maxBubbles);
        }
    }

    _renderOnce() {
        this.ctx.clearRect(0, 0, this.W, this.H);
        for(const b of this.bubbles){
            b.draw(this.ctx);
        }
    }

    start(){
        if (this.running) return;
        this.running = true;
        this.lastTime = performance.now();
        this.lastSpawn = performance.now();
        requestAnimationFrame((t) => this._animate(t));
    }

    pause(){
        this.running = false;
    }

    _animate(now){
        const dtms = now - this.lastTime;
        const dt = dtms * 0.06;
        this.lastTime = now;
        
        this.ctx.clearRect(0, 0, this.W, this.H);

        if(this.running && now - this.lastSpawn > this.spawnInterval){
            this._spawnBubble();
            this.lastSpawn = now;
        }

        for (const b of this.bubbles) b.update(dt, this.W, this.H);
        for (const b of this.bubbles) b.draw(this.ctx);

        if(this.running) requestAnimationFrame((t) => this._animate(t));
    }

    _onKey(e){
        if(!this.running) return;
        const key = e.key;
        if(key === 'Backspace' ){
            this._handleBackspace();
            return;
        }
        if (key === 'Enter') {
            this._handleEnter();
            return;
        }
        const k = key.toUpperCase();
        if(k.length !==1 || k < 'A' || k > 'Z') return;
        this._consumeLetter(k);
    }

    _consumeLetter(k){
        const idx = this.bubbles.findIndex(b => !b.used && b.letter === k);
        if (idx === -1){ // Changed from !== -1 to === -1
            // no available letter
            this._flashTyped();
            return;
        }
        const bubble = this.bubbles.splice(idx, 1)[0];
        // keep record of used bubbles for possible undo
        this.usedStack.push({
            letter: bubble.letter,
            x: bubble.x,
            y: bubble.y,
            r: bubble.r,
            hue: bubble.hue,
            vx: bubble.vx,
            vy: bubble.vy
        });
        this.typedWord += bubble.letter.toLowerCase();
        this.hud.setTyped(this.typedWord);
        this.score += 10;
        this.hud.setScore(this.score);
    }

    _handleBackspace(){
        if (this.usedStack.length === 0) return;
        const last = this.usedStack.pop();
        //Recreating bubble
        const b = new Bubble(this.W, this.H);
        // Restore properties
        b.letter = last.letter;
        b.x = last.x;
        b.y = last.y;
        b.r = last.r;
        b.hue = last.hue;
        b.vx = last.vx;
        b.vy = last.vy;
        this.bubbles.push(b);
        this.typedWord = this.typedWord.slice(0, -1);
        this.hud.setTyped(this.typedWord);
    }

    _handleEnter(){
        if (this.typedWord.length === 0) return;
        const valid = this.dict.isValidWord(this.typedWord);
        if (valid){
            // Score formula:
            const gained = this.typedWord.length * 10;
            this.score += gained;
            this.hud.setScore(this.score);
            // Clearing stack permanently
            this.usedStack = [];
            this.typedWord = '';
            this.hud.setTyped(this.typedWord);
            this._flashScore('+ ' + gained, '#03c4fa');
        } else {
            // Penalize and restore bubbles
            const penalty = Math.min(5, Math.max(1, Math.floor(this.typedWord.length / 2)));
            this.score = Math.max(0, this.score - penalty);
            this.hud.setScore(this.score);
            // Restoring unused bubbles
            while(this.usedStack.length > 0){
                const last = this.usedStack.shift();
                const b = new Bubble(this.W, this.H);
                b.letter = last.letter;
                b.x = last.x;
                b.y = last.y;
                b.r = last.r;
                b.hue = last.hue;
                b.vx = last.vx;
                b.vy = last.vy;
                b.used = false;
                this.bubbles.push(b);
            }
            this.usedStack = [];
            this.typedWord = '';
            this.hud.setTyped(this.typedWord);
            this._flashScore('- ' + penalty, '#fa0303');
        }
    }

    _clearTyped(restore = true){
        if (restore){
            while(this.usedStack.length > 0){
                const last = this.usedStack.shift();
                const b = new Bubble(this.W, this.H);
                b.letter = last.letter;
                b.x = last.x;
                b.y = last.y;
                b.r = last.r;
                b.hue = last.hue;
                b.vx = last.vx;
                b.vy = last.vy;
                this.bubbles.push(b);
            }
            this.usedStack = [];
            this.typedWord = '';
            this.hud.setTyped(this.typedWord);
        }
    }

    _flashTyped(){
        const el = document.getElementById('typed-word');
        if(!el) return;
        el.style.transition = 'transform 0.12s ease';
        el.style.transform = 'translateX(-6px)';
        setTimeout(() => { el.style.transform = ''; }, 120);
    }

    _flashScore(text, color){
        // Temporary floating score indicator
        const scoreBox = document.getElementById('score-value');
        const note = document.createElement('div');
        note.textContent = text;
        note.style.position = 'absolute';
        note.style.color = color;
        note.style.fontWeight = '700';
        note.style.left = scoreBox.getBoundingClientRect().left + 'px';
        note.style.top = (scoreBox.getBoundingClientRect().top - 28) + 'px';
        note.style.pointerEvents = 'none';
        document.body.appendChild(note);
        setTimeout(() => note.remove(), 900);
    }
}
// Initialize game
const game = new Game(canvas, ctx);
export default game;







