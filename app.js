/* Ayousha's birthday page. Plain ES5, no framework, no build step. */
(function () {
    'use strict';

    var STEPS = 11;
    var THEMES = ['olive', 'brown', 'brown', 'olive', 'brown', 'brown', 'olive', 'brown', 'olive', 'brown', 'olive'];
    var NO_LINES = ['Nice try.', 'Wrong answer, habibi.', 'You are not fooling anyone.', 'It is definitely you. Try YES.'];
    var CONFETTI = ['#E9E1CB', '#D9B26A', '#C9A227', '#F2EAD3', '#8FA06A', '#E4C89A'];
    var SONG = 'assets/song.mp3';

    var state = {
        step: 0,
        no: 0,
        noLetter: 0,
        blown: [false, false, false, false, false],
        sound: 'idle',
        elapsed: 0,
        duration: 0
    };

    var root = document.getElementById('app');
    var stage;
    var audio = null;
    var soundBtn = null;
    var soundNote = null;

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) { node.className = className; }
        if (text !== undefined && text !== null) { node.appendChild(document.createTextNode(text)); }
        return node;
    }

    function html(node, markup) {
        node.innerHTML = markup;
        return node;
    }

    function clear(node) {
        while (node.firstChild) { node.removeChild(node.firstChild); }
    }

    /* ---------------------------------------------------------------- audio */

    function ensureAudio() {
        if (audio) { return audio; }
        audio = document.createElement('audio');
        audio.setAttribute('preload', 'none');
        audio.setAttribute('loop', 'loop');
        audio.src = SONG;
        audio.volume = 0.9;
        audio.addEventListener('timeupdate', function () {
            state.elapsed = audio.currentTime || 0;
            updateSongBar();
        });
        audio.addEventListener('loadedmetadata', function () {
            state.duration = audio.duration || 0;
            updateSongBar();
        });
        document.body.appendChild(audio);
        return audio;
    }

    function playMusic() {
        var a = ensureAudio();
        var played;
        try {
            a.muted = false;
            a.volume = 0.9;
            played = a.play();
        } catch (err) {
            setSound('blocked');
            return;
        }
        if (played && played.then) {
            played.then(function () { setSound('playing'); }, function () { setSound('blocked'); });
        } else {
            setSound('playing');
        }
    }

    function setSound(next) {
        state.sound = next;
        if (soundBtn) {
            if (next === 'blocked') { soundBtn.className = 'ay-icon-btn ay-sound is-blocked'; }
            else { soundBtn.className = 'ay-icon-btn ay-sound'; }
            clear(soundBtn);
            soundBtn.appendChild(iconSpeaker(next === 'playing'));
        }
        if (next === 'blocked' && !soundNote) {
            soundNote = el('button', 'ay-sound-note', 'Music did not start. Tap here for sound.');
            soundNote.setAttribute('type', 'button');
            soundNote.onclick = function () { playMusic(); };
            root.appendChild(soundNote);
        } else if (next !== 'blocked' && soundNote) {
            root.removeChild(soundNote);
            soundNote = null;
        }
        var vinyl = document.getElementById('vinyl');
        if (vinyl) {
            if (next === 'playing') { vinyl.className = 'ay-vinyl is-spinning'; }
            else { vinyl.className = 'ay-vinyl'; }
        }
    }

    function iconSpeaker(on) {
        var wrap = document.createElement('span');
        wrap.style.display = 'block';
        wrap.style.lineHeight = '0';
        wrap.innerHTML = on
            ? '<svg viewBox="0 0 24 24" width="17" height="17"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"></path><path d="M16 8.5a5 5 0 0 1 0 7" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"></path></svg>'
            : '<svg viewBox="0 0 24 24" width="17" height="17"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"></path><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"></path></svg>';
        return wrap;
    }

    function toggleSound() {
        var a = ensureAudio();
        if (a.paused) { playMusic(); return; }
        a.pause();
        setSound('paused');
    }

    /* ----------------------------------------------------------------- chrome */

    function buildShell() {
        clear(root);
        audio = null;
        soundBtn = null;
        soundNote = null;

        var shell = el('div', 'ay-root');
        var panel = el('div', 'ay-panel ay-' + THEMES[state.step]);
        panel.id = 'panel';

        var progress = el('div', 'ay-progress');
        var fill = el('span', 'ay-progress-fill');
        fill.id = 'progress-fill';
        progress.appendChild(fill);
        panel.appendChild(progress);

        panel.appendChild(stars());
        panel.appendChild(grain());

        var hud = el('div', 'ay-hud');
        if (state.step > 0) {
            var back = el('button', 'ay-icon-btn', '\u2039');
            back.setAttribute('type', 'button');
            back.setAttribute('aria-label', 'Back one step');
            back.onclick = function () { go(state.step - 1); };
            hud.appendChild(back);
        } else {
            hud.appendChild(el('span', '', ''));
        }
        soundBtn = el('button', 'ay-icon-btn ay-sound');
        soundBtn.setAttribute('type', 'button');
        soundBtn.setAttribute('aria-label', 'Music on or off');
        soundBtn.onclick = toggleSound;
        soundBtn.appendChild(iconSpeaker(state.sound === 'playing'));
        hud.appendChild(soundBtn);
        panel.appendChild(hud);

        stage = el('div', 'ay-stage');
        if (state.step === 0) { stage.className = 'ay-stage ay-center'; }
        panel.appendChild(stage);

        shell.appendChild(panel);
        root.appendChild(shell);
        ensureAudio();
        if (state.sound === 'playing') { setSound('playing'); }
        else if (state.sound === 'blocked') { setSound('blocked'); }
        updateProgress();
    }

    function stars() {
        var wrap = document.createElement('div');
        wrap.className = 'ay-stars';
        wrap.innerHTML = '<svg width="100%" height="100%" aria-hidden="true">'
            + '<defs><pattern id="ay-stars-pattern" width="140" height="140" patternUnits="userSpaceOnUse">'
            + '<g fill="#E9E1CB" fill-opacity="0.5">'
            + '<circle cx="12" cy="24" r="1"></circle><circle cx="48" cy="8" r="0.9"></circle><circle cx="92" cy="30" r="1.1"></circle>'
            + '<circle cx="124" cy="12" r="0.8"></circle><circle cx="28" cy="62" r="0.9"></circle><circle cx="72" cy="74" r="1"></circle>'
            + '<circle cx="110" cy="58" r="0.8"></circle><circle cx="8" cy="104" r="1"></circle><circle cx="56" cy="118" r="0.9"></circle>'
            + '<circle cx="98" cy="108" r="1"></circle><circle cx="132" cy="92" r="0.8"></circle><circle cx="36" cy="132" r="0.8"></circle>'
            + '</g><g fill="#E9E1CB" fill-opacity="0.65">'
            + '<path d="M70 22 l0.9 2.6 2.6 0.9 -2.6 0.9 -0.9 2.6 -0.9 -2.6 -2.6 -0.9 2.6 -0.9 Z"></path>'
            + '<path d="M18 86 l0.8 2.3 2.3 0.8 -2.3 0.8 -0.8 2.3 -0.8 -2.3 -2.3 -0.8 2.3 -0.8 Z"></path>'
            + '<path d="M112 122 l0.9 2.5 2.5 0.9 -2.5 0.9 -0.9 2.5 -0.9 -2.5 -2.5 -0.9 2.5 -0.9 Z"></path>'
            + '</g></pattern></defs>'
            + '<rect width="100%" height="100%" fill="url(#ay-stars-pattern)"></rect></svg>';
        return wrap;
    }

    function grain() {
        var wrap = document.createElement('div');
        wrap.className = 'ay-grain';
        wrap.innerHTML = '<svg width="100%" height="100%" aria-hidden="true">'
            + '<filter id="ay-grain-filter"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch"></feTurbulence>'
            + '<feColorMatrix type="saturate" values="0"></feColorMatrix></filter>'
            + '<rect width="100%" height="100%" filter="url(#ay-grain-filter)"></rect></svg>';
        return wrap;
    }

    function updateProgress() {
        var fill = document.getElementById('progress-fill');
        if (fill) { fill.style.width = ((state.step + 1) / STEPS * 100) + '%'; }
    }

    function go(next) {
        if (next < 0) { next = 0; }
        if (next > STEPS - 1) { next = STEPS - 1; }
        state.step = next;
        buildShell();
        render();
    }

    /* ------------------------------------------------------------------ steps */

    function render() {
        clear(stage);
        var step = state.step;
        if (step === 0) { renderCover(); }
        else if (step === 1) { renderWho(); }
        else if (step === 2) { renderDay(); }
        else if (step === 3) { renderGirl(); }
        else if (step === 4) { renderAsk(); }
        else if (step === 5) { renderLetter(); }
        else if (step === 6) { renderMemories(); }
        else if (step === 7) { renderWish(); }
        else if (step === 8) { renderHome(); }
        else if (step === 9) { renderSong(); }
        else { renderFinal(); }
    }

    function title(markup) {
        return html(el('h2', 'ay-title'), markup);
    }

    function nextButton(label) {
        var b = el('button', 'ay-next', label || 'Next \u203a');
        b.setAttribute('type', 'button');
        b.onclick = function () { go(state.step + 1); };
        return b;
    }

    function renderCover() {
        var box = el('div', 'ay-step');
        box.appendChild(el('p', 'ay-kicker', 'A little something for'));
        box.appendChild(html(el('h1', 'ay-cover-title'), 'Happy<br>Birthday'));
        box.appendChild(el('p', 'ay-cover-name', 'Ayousha'));
        var b = el('button', 'ay-btn ay-btn-primary ay-start', 'Tap to start');
        b.setAttribute('type', 'button');
        b.onclick = function () {
            playMusic();
            go(1);
        };
        box.appendChild(b);
        stage.appendChild(box);
    }

    function choiceStep(heading, counterKey) {
        var box = el('div', 'ay-step');
        box.appendChild(title(heading));
        var row = el('div', 'ay-choices');
        var yes = el('button', 'ay-btn ay-btn-primary', 'Yes');
        yes.setAttribute('type', 'button');
        yes.onclick = function () { go(state.step + 1); };
        var no = el('button', 'ay-btn ay-btn-ghost', 'No');
        no.setAttribute('type', 'button');
        var reply = el('p', 'ay-reply', '');
        no.onclick = function () {
            state[counterKey] = state[counterKey] + 1;
            var line = NO_LINES[Math.min(state[counterKey] - 1, NO_LINES.length - 1)];
            reply.firstChild ? (reply.firstChild.nodeValue = line) : reply.appendChild(document.createTextNode(line));
            reply.className = 'ay-reply is-shown';
        };
        row.appendChild(yes);
        row.appendChild(no);
        box.appendChild(row);
        box.appendChild(reply);
        stage.appendChild(box);
    }

    function renderWho() { choiceStep('Are You Really<br><em>Ayousha?</em>', 'no'); }
    function renderAsk() { choiceStep('Do You Want To<br><em>Read My Letter?</em>', 'noLetter'); }

    function renderDay() {
        var box = el('div', 'ay-step');
        box.appendChild(title('Today<br><em>It\u2019s</em> Your Day'));

        var card = el('div', 'ay-cal');
        card.appendChild(html(el('div', 'ay-cal-head'), '<span class="ay-cal-month">January</span><span class="ay-cal-weekday">Friday</span>'));
        card.appendChild(el('div', 'ay-cal-day', '15'));

        var grid = el('div', 'ay-cal-grid');
        var letters = el('div', 'ay-cal-row ay-cal-letters');
        var names = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
        for (var i = 0; i < names.length; i += 1) { letters.appendChild(el('span', '', names[i])); }
        grid.appendChild(letters);

        // January 2027: the 1st is a Friday, so the 15th lands in the Friday column.
        var offset = 4;
        var day = 1;
        for (var row = 0; row < 5; row += 1) {
            var line = el('div', 'ay-cal-row');
            for (var col = 0; col < 7; col += 1) {
                var index = row * 7 + col;
                if (index < offset || day > 31) {
                    line.appendChild(el('span', 'ay-cal-empty', ''));
                } else {
                    if (day === 15) {
                        var mark = el('span', 'ay-cal-mark');
                        mark.appendChild(el('span', 'ay-cal-heart', '15'));
                        line.appendChild(mark);
                    } else {
                        line.appendChild(el('span', '', String(day)));
                    }
                    day += 1;
                }
            }
            grid.appendChild(line);
        }
        card.appendChild(grid);
        box.appendChild(card);
        box.appendChild(nextButton());
        stage.appendChild(box);
    }

    function photoShape(path, viewBox, src, label, align) {
        var wrap = document.createElement('div');
        wrap.className = 'ay-shape-wrap';
        wrap.innerHTML = '<svg class="ay-shape" viewBox="' + viewBox + '" role="img" aria-label="' + label + '">'
            + '<defs><clipPath id="ay-clip-' + path.length + '"><path d="' + path + '"></path></clipPath></defs>'
            + '<image href="' + src + '" xlink:href="' + src + '" x="0" y="0" width="100" height="100" preserveAspectRatio="' + (align || 'xMidYMid') + ' slice" clip-path="url(#ay-clip-' + path.length + ')"></image>'
            + '</svg>';
        return wrap;
    }

    var HEART_PATH = 'M50 91 C50 91 3 62 3 31 C3 12 17 3 30 3 C40 3 47 9 50 15 C53 9 60 3 70 3 C83 3 97 12 97 31 C97 62 50 91 50 91 Z';
    var HOUSE_PATH = 'M50 3 L96 34 L96 96 L4 96 L4 34 Z';

    function renderGirl() {
        var box = el('div', 'ay-step');
        box.appendChild(title('Birthday <em>Girl</em>'));
        var shape = photoShape(HEART_PATH, '0 0 100 95', 'assets/heart.jpg', 'Ayousha in a white dress', 'xMidYMid');
        shape.className = 'ay-shape-wrap ay-heart-wrap';
        box.appendChild(shape);
        box.appendChild(nextButton());
        stage.appendChild(box);
    }

    function renderHome() {
        var box = el('div', 'ay-step');
        box.appendChild(title('<em>You\u2019re</em> my home'));
        var shape = photoShape(HOUSE_PATH, '0 0 100 100', 'assets/house.jpg', 'Ayousha inside a house shape', 'xMidYMid');
        shape.className = 'ay-shape-wrap ay-house-wrap';
        box.appendChild(shape);
        box.appendChild(nextButton());
        stage.appendChild(box);
    }

    function renderLetter() {
        var box = el('div', 'ay-step');
        var envelope = el('div', 'ay-envelope');
        var note = el('div', 'ay-note');
        note.appendChild(el('p', '', 'Happy birthday, Ayousha.'));
        note.appendChild(el('p', '', 'Some people make the whole year feel lighter just by being in it. You\u2019re one of them.'));
        note.appendChild(el('p', '', 'I hope every wish you make tonight comes true.'));
        envelope.appendChild(note);
        var body = el('div', 'ay-envelope-body');
        body.appendChild(el('span', 'ay-envelope-flap', ''));
        body.appendChild(el('span', 'ay-envelope-seam', ''));
        envelope.appendChild(body);
        box.appendChild(envelope);
        box.appendChild(nextButton());
        stage.appendChild(box);
    }

    function frame(cls, src, alt) {
        var fig = el('figure', 'ay-frame ' + cls);
        var img = document.createElement('img');
        img.src = src;
        img.alt = alt;
        img.setAttribute('loading', 'lazy');
        img.setAttribute('decoding', 'async');
        fig.appendChild(img);
        fig.appendChild(el('span', 'ay-tape', ''));
        return fig;
    }

    function renderMemories() {
        var box = el('div', 'ay-step');
        box.appendChild(title('Our <em>Memories</em>'));
        var wall = el('div', 'ay-collage');
        wall.appendChild(frame('ay-frame-1', 'assets/face.jpg', 'Ayousha as a child'));
        wall.appendChild(frame('ay-frame-2', 'assets/main.jpg', 'Ayousha sitting on a chair'));
        wall.appendChild(frame('ay-frame-3', 'assets/full.jpg', 'Ayousha with the photo border'));
        wall.appendChild(frame('ay-frame-4', 'assets/face.jpg', 'Ayousha smiling'));
        wall.appendChild(frame('ay-frame-5', 'assets/main.jpg', 'Ayousha in her white dress'));
        box.appendChild(wall);
        box.appendChild(nextButton());
        stage.appendChild(box);
    }

    function renderWish() {
        var box = el('div', 'ay-step');
        box.appendChild(title('Make <em>A Wish</em>'));

        var cake = el('div', 'ay-cake');
        var glow = el('div', 'ay-cake-glow');
        cake.appendChild(glow);

        var candles = el('div', 'ay-candles');
        for (var i = 0; i < 5; i += 1) {
            (function (index) {
                var c = el('button', 'ay-candle');
                c.setAttribute('type', 'button');
                c.setAttribute('aria-label', 'Blow out candle ' + (index + 1));
                c.appendChild(el('span', 'ay-flame', ''));
                c.appendChild(el('span', 'ay-smoke', ''));
                c.appendChild(el('span', 'ay-wick', ''));
                if (state.blown[index]) { c.className = 'ay-candle is-out'; }
                c.onclick = function () { blow(index); };
                candles.appendChild(c);
            }(i));
        }
        cake.appendChild(candles);
        cake.appendChild(html(el('div', 'ay-tier ay-tier-top'), '<span class="ay-drip"></span>'));
        var mid = html(el('div', 'ay-tier ay-tier-mid'), '<span class="ay-drip"></span><span class="ay-cake-age">23</span>');
        cake.appendChild(mid);
        cake.appendChild(html(el('div', 'ay-tier ay-tier-bottom'), '<span class="ay-drip"></span>'));
        cake.appendChild(el('div', 'ay-plate'));
        box.appendChild(cake);

        var out = 0;
        for (var k = 0; k < 5; k += 1) { if (state.blown[k]) { out += 1; } }
        cake.style.setProperty('--ay-lit', String(5 - out));

        if (out === 5) {
            box.appendChild(confetti(46));
            box.appendChild(el('p', 'ay-wish-done', 'Wish made.'));
            box.appendChild(nextButton());
        } else {
            box.appendChild(el('p', 'ay-hint', out > 0 ? 'Keep going.' : 'Tap the candles to blow them out.'));
        }
        stage.appendChild(box);
    }

    function blow(index) {
        if (state.blown[index]) { return; }
        state.blown[index] = true;
        render();
    }

    function confetti(count) {
        var wrap = el('span', 'ay-confetti');
        for (var i = 0; i < count; i += 1) {
            var seed = ((i * 9301 + 49297) % 233280) / 233280;
            var bit = el('span', 'ay-bit');
            bit.style.left = ((i / count) * 100 + seed * 2) + '%';
            bit.style.top = (-(18 + (i % 7) * 34)) + 'px';
            bit.style.background = CONFETTI[i % CONFETTI.length];
            bit.style.width = (5 + seed * 5) + 'px';
            bit.style.height = (9 + seed * 8) + 'px';
            bit.style.animationDelay = (seed * 0.5) + 's';
            bit.style.animationDuration = (2.1 + seed * 1.7) + 's';
            bit.style.setProperty('--ay-drift', ((seed - 0.5) * 90) + 'px');
            bit.style.setProperty('--ay-spin', (200 + seed * 520) + 'deg');
            wrap.appendChild(bit);
        }
        return wrap;
    }

    function renderSong() {
        var box = el('div', 'ay-step');
        var heading = title('A Song<br><em>Remember Me Of You</em>');
        heading.className = 'ay-title ay-song-title';
        box.appendChild(heading);
        var row = el('div', 'ay-song');

        var vinyl = el('div', 'ay-vinyl' + (state.sound === 'playing' ? ' is-spinning' : ''));
        vinyl.id = 'vinyl';
        vinyl.appendChild(el('span', 'ay-vinyl-grooves', ''));
        vinyl.appendChild(html(el('span', 'ay-vinyl-label'), '<span>Ayousha</span>'));
        vinyl.appendChild(el('span', 'ay-vinyl-hole', ''));
        row.appendChild(vinyl);

        var card = el('div', 'ay-song-card');
        card.appendChild(el('span', 'ay-song-label', 'Song'));
        card.appendChild(el('strong', 'ay-song-name', 'Akolk Menin Ya Batta'));
        card.appendChild(el('span', 'ay-song-artist', 'Haifa Wehbe'));
        var bar = el('span', 'ay-song-bar');
        var fill = el('span', '');
        fill.id = 'song-fill';
        fill.style.width = '0%';
        bar.appendChild(fill);
        card.appendChild(bar);
        var times = el('span', 'ay-song-times');
        var a = el('span', '', formatTime(state.elapsed));
        a.id = 'song-elapsed';
        var b = el('span', '', formatTime(state.duration));
        b.id = 'song-duration';
        times.appendChild(a);
        times.appendChild(b);
        card.appendChild(times);
        row.appendChild(card);

        box.appendChild(row);
        box.appendChild(nextButton());
        stage.appendChild(box);
        updateSongBar();
    }

    function formatTime(seconds) {
        if (!seconds || seconds < 0) { return '0:00'; }
        var total = Math.floor(seconds);
        var mins = Math.floor(total / 60);
        var secs = total % 60;
        return mins + ':' + (secs < 10 ? '0' : '') + secs;
    }

    function updateSongBar() {
        var fill = document.getElementById('song-fill');
        if (!fill) { return; }
        var pct = state.duration ? Math.min(100, state.elapsed / state.duration * 100) : 0;
        fill.style.width = pct + '%';
        var left = document.getElementById('song-elapsed');
        var right = document.getElementById('song-duration');
        if (left && left.firstChild) { left.firstChild.nodeValue = formatTime(state.elapsed); }
        if (right && right.firstChild) { right.firstChild.nodeValue = formatTime(state.duration); }
    }

    function renderFinal() {
        var box = el('div', 'ay-step');
        box.appendChild(confetti(26));
        var t = title('Happy Birthday,<br><em>Ayousha</em>');
        t.className = 'ay-title ay-final-title';
        box.appendChild(t);
        box.appendChild(el('p', 'ay-sign', 'From Your Bestie'));
        var again = el('button', 'ay-btn ay-btn-ghost ay-replay', 'Play it again');
        again.setAttribute('type', 'button');
        again.onclick = function () {
            state.blown = [false, false, false, false, false];
            state.no = 0;
            state.noLetter = 0;
            go(0);
        };
        box.appendChild(again);
        stage.appendChild(box);
    }

    /* ------------------------------------------------------------------- boot */

    function measure() {
        var h = window.innerHeight || document.documentElement.clientHeight || 640;
        document.documentElement.style.setProperty('--ay-vh', h + 'px');
    }
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('orientationchange', measure);

    var boot = document.getElementById('boot');
    if (boot && boot.parentNode) { boot.parentNode.removeChild(boot); }
    buildShell();
    render();
}());
