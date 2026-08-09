// --- AUDIO ENGINE (Web Audio API) ---
const AudioEngine = {
    ctx: null,
    activeOscillators: [],

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    },

    // Synthesize a realistic bass sound (lowpass filtered triangle wave with decay)
    playBassNote(frequency, duration = 1.5) {
        this.init();
        const ctx = this.ctx;
        
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        // Triangle wave gives a nice woody bass tone
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(frequency, ctx.currentTime);

        // Lowpass filter to cut harsh high frequencies and mimic bass body
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(180, ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + duration);

        // Volume envelope (Bass pluck: instant attack, gradual decay)
        gainNode.gain.setValueAtTime(0.8, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

        osc.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + duration);

        // Track active oscillators to allow stopping them
        const noteObj = { osc, gainNode, filter };
        this.activeOscillators.push(noteObj);
        setTimeout(() => {
            this.activeOscillators = this.activeOscillators.filter(o => o !== noteObj);
        }, duration * 1000);

        return noteObj;
    },

    stopAll() {
        this.activeOscillators.forEach(note => {
            try {
                note.osc.stop();
            } catch (e) {}
        });
        this.activeOscillators = [];
    },

    playClick(isDownbeat = false) {
        this.init();
        const ctx = this.ctx;
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(isDownbeat ? 1000 : 600, ctx.currentTime);
        
        gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);

        osc.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 0.1);
    }
};

// --- BASS DATA & LOGIC ---
const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

// Standard 4-String Bass tuning (E, A, D, G)
const BASS_STRINGS = [
    { label: 'G', baseNote: 'G', octave: 2, thickness: '1.8px' }, // 1st string (highest pitch)
    { label: 'D', baseNote: 'D', octave: 2, thickness: '2.4px' },
    { label: 'A', baseNote: 'A', octave: 1, thickness: '3.2px' },
    { label: 'E', baseNote: 'E', octave: 1, thickness: '4.2px' }  // 4th string (lowest pitch)
];

// Frequencies map for standard tuning notes
const NOTE_FREQS = {
    'E1': 41.20, 'F1': 43.65, 'F#1': 46.25, 'G1': 49.00, 'G#1': 51.91, 'A1': 55.00, 'A#1': 58.27, 'B1': 61.74,
    'C2': 65.41, 'C#2': 69.30, 'D2': 73.42, 'D#2': 77.78, 'E2': 82.41, 'F2': 87.31, 'F#2': 92.50, 'G2': 98.00,
    'G#2': 103.83, 'A2': 110.00, 'A#2': 116.54, 'B2': 123.47, 'C3': 130.81, 'C#3': 138.59, 'D3': 146.83,
    'D#3': 155.56, 'E3': 164.81, 'F3': 174.61, 'F#3': 185.00, 'G3': 196.00, 'G#3': 207.65, 'A3': 220.00
};

// Scale formulas (intervals in semitones)
const SCALES = {
    'major': [0, 2, 4, 5, 7, 9, 11],
    'minor': [0, 2, 3, 5, 7, 8, 10],
    'pentatonic-minor': [0, 3, 5, 7, 10],
    'blues': [0, 3, 5, 6, 7, 10]
};

// Helper to get note name and octave at a specific fret
function getNoteAtFret(stringBaseNote, baseOctave, fret) {
    const baseIndex = NOTES.indexOf(stringBaseNote);
    const targetIndex = (baseIndex + fret) % 12;
    const octaveOffset = Math.floor((baseIndex + fret) / 12);
    const targetOctave = baseOctave + octaveOffset;
    const noteName = NOTES[targetIndex];
    return {
        name: noteName,
        octave: targetOctave,
        fullName: `${noteName}${targetOctave}`,
        freq: NOTE_FREQS[`${noteName}${targetOctave}`] || (41.20 * Math.pow(2, (fret + baseIndex - 4) / 12)) // Fallback formula
    };
}

// Check if a note is in a scale
function isNoteInScale(noteName, rootNote, scaleType) {
    if (scaleType === 'none') return true;
    const scaleIntervals = SCALES[scaleType];
    if (!scaleIntervals) return false;

    const rootIndex = NOTES.indexOf(rootNote);
    const noteIndex = NOTES.indexOf(noteName);
    const diff = (noteIndex - rootIndex + 12) % 12;

    return scaleIntervals.includes(diff);
}

// --- UI GENERATION ---
function renderFretboard(containerId, isInteractive = true, onFretClick = null) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';

    const scaleRoot = document.getElementById('scale-root').value;
    const scaleType = document.getElementById('scale-type').value;

    // Standard fret markers on a bass (3, 5, 7, 9, 12, 15)
    const markers = [3, 5, 7, 9, 15];
    const doubleMarkers = [12];

    BASS_STRINGS.forEach((stringData, stringIdx) => {
        const stringEl = document.createElement('div');
        stringEl.className = 'string';
        stringEl.style.setProperty('--string-thickness', stringData.thickness);

        // 13 frets (0 to 12)
        for (let fret = 0; fret <= 12; fret++) {
            const fretEl = document.createElement('div');
            fretEl.className = 'fret';
            
            const noteInfo = getNoteAtFret(stringData.baseNote, stringData.octave, fret);
            const inScale = isNoteInScale(noteInfo.name, scaleRoot, scaleType);
            const isRoot = scaleType !== 'none' && noteInfo.name === scaleRoot;

            // Add fret markers visually on the D string space (middle of fretboard)
            if (stringIdx === 1) {
                if (markers.includes(fret)) {
                    const marker = document.createElement('div');
                    marker.className = 'fret-marker';
                    fretEl.appendChild(marker);
                }
                if (doubleMarkers.includes(fret)) {
                    const markerTop = document.createElement('div');
                    markerTop.className = 'fret-marker double-top';
                    const markerBottom = document.createElement('div');
                    markerBottom.className = 'fret-marker double-bottom';
                    fretEl.appendChild(markerTop);
                    fretEl.appendChild(markerBottom);
                }
            }

            // Note badge
            const badge = document.createElement('div');
            badge.className = 'note-badge';
            badge.textContent = noteInfo.name;

            if (scaleType !== 'none') {
                if (inScale) {
                    badge.classList.add(isRoot ? 'scale-root' : 'scale-active');
                } else {
                    badge.classList.add('dimmed');
                }
            }

            fretEl.appendChild(badge);

            // Click handler
            fretEl.addEventListener('click', () => {
                AudioEngine.playBassNote(noteInfo.freq);
                if (onFretClick) {
                    onFretClick(noteInfo, stringIdx, fret);
                }
            });

            stringEl.appendChild(fretEl);
        }

        container.appendChild(stringEl);
    });
}

// --- TUNER LOGIC ---
let tunerInterval = null;
function initTuner() {
    const pegs = document.querySelectorAll('.peg-btn');
    const stopBtn = document.getElementById('stop-tuner');

    pegs.forEach(peg => {
        peg.addEventListener('click', () => {
            AudioEngine.stopAll();
            pegs.forEach(p => p.classList.remove('playing'));
            
            const note = peg.dataset.note;
            const octave = parseInt(peg.dataset.octave);
            const noteKey = `${note}${octave}`;
            const freq = NOTE_FREQS[noteKey];

            peg.classList.add('playing');
            
            // Play continuous reference tone
            AudioEngine.playBassNote(freq, 3);
            
            clearInterval(tunerInterval);
            tunerInterval = setInterval(() => {
                AudioEngine.playBassNote(freq, 3);
            }, 2800);
        });
    });

    stopBtn.addEventListener('click', () => {
        clearInterval(tunerInterval);
        AudioEngine.stopAll();
        pegs.forEach(p => p.classList.remove('playing'));
    });
}

// --- METRONOME LOGIC ---
let metronomeInterval = null;
let isPlayingMetronome = false;
let bpm = 100;
let currentBeat = 0;

function initMetronome() {
    const toggleBtn = document.getElementById('metronome-toggle');
    const bpmSlider = document.getElementById('bpm-slider');
    const bpmValue = document.getElementById('bpm-value');
    const minusBtn = document.getElementById('bpm-minus');
    const plusBtn = document.getElementById('bpm-plus');
    const indicators = document.querySelectorAll('.beat-indicator');

    function updateBPM(newBpm) {
        bpm = Math.max(40, Math.min(220, newBpm));
        bpmSlider.value = bpm;
        bpmValue.textContent = bpm;
        if (isPlayingMetronome) {
            stopMetronome();
            startMetronome();
        }
    }

    bpmSlider.addEventListener('input', (e) => updateBPM(e.target.value));
    minusBtn.addEventListener('click', () => updateBPM(bpm - 1));
    plusBtn.addEventListener('click', () => updateBPM(bpm + 1));

    function playBeat() {
        indicators.forEach((ind, idx) => {
            ind.classList.toggle('active', idx === currentBeat);
            ind.classList.toggle('downbeat', idx === 0 && idx === currentBeat);
        });

        AudioEngine.playClick(currentBeat === 0);
        currentBeat = (currentBeat + 1) % 4;
    }

    function startMetronome() {
        isPlayingMetronome = true;
        toggleBtn.innerHTML = '<i class="fa-solid fa-pause"></i> Pause';
        toggleBtn.classList.replace('btn-primary', 'btn-danger');
        currentBeat = 0;
        playBeat();
        metronomeInterval = setInterval(playBeat, (60 / bpm) * 1000);
    }

    function stopMetronome() {
        isPlayingMetronome = false;
        toggleBtn.innerHTML = '<i class="fa-solid fa-play"></i> Démarrer';
        toggleBtn.classList.replace('btn-danger', 'btn-primary');
        clearInterval(metronomeInterval);
        indicators.forEach(ind => ind.classList.remove('active', 'downbeat'));
    }

    toggleBtn.addEventListener('click', () => {
        if (isPlayingMetronome) {
            stopMetronome();
        } else {
            startMetronome();
        }
    });
}

// --- QUIZ GAME LOGIC ---
const Quiz = {
    score: 0,
    questionCount: 0,
    targetNote: '',
    active: false,

    start() {
        this.score = 0;
        this.questionCount = 0;
        this.active = true;
        document.getElementById('quiz-start-screen').style.display = 'none';
        document.getElementById('quiz-end-screen').style.display = 'none';
        document.getElementById('quiz-game-screen').style.display = 'block';
        this.nextQuestion();
    },

    nextQuestion() {
        if (this.questionCount >= 10) {
            this.end();
            return;
        }
        this.questionCount++;
        document.getElementById('quiz-question-count').textContent = `${this.questionCount}/10`;
        document.getElementById('quiz-score').textContent = this.score;
        document.getElementById('quiz-feedback').textContent = '';
        document.getElementById('quiz-feedback').className = 'quiz-feedback';

        // Pick a random target note name
        this.targetNote = NOTES[Math.floor(Math.random() * NOTES.length)];
        document.getElementById('target-note-display').textContent = this.targetNote;

        // Render a clean quiz fretboard (no scale highlights)
        renderFretboard('quiz-fretboard', true, (clickedNote) => this.handleAnswer(clickedNote));
    },

    handleAnswer(clickedNote) {
        if (!this.active) return;
        
        const feedback = document.getElementById('quiz-feedback');
        if (clickedNote.name === this.targetNote) {
            this.score++;
            feedback.textContent = 'Excellent ! Correct ✅';
            feedback.className = 'quiz-feedback correct';
        } else {
            feedback.textContent = `Raté ! C'était un ${clickedNote.name} ❌`;
            feedback.className = 'quiz-feedback incorrect';
        }

        // Pause briefly before next question
        this.active = false;
        setTimeout(() => {
            this.active = true;
            this.nextQuestion();
        }, 1500);
    },

    end() {
        this.active = false;
        document.getElementById('quiz-game-screen').style.display = 'none';
        document.getElementById('quiz-end-screen').style.display = 'block';
        document.getElementById('final-score-val').textContent = this.score;
    }
};

function initQuiz() {
    document.getElementById('start-quiz-btn').addEventListener('click', () => Quiz.start());
    document.getElementById('restart-quiz-btn').addEventListener('click', () => Quiz.start());
}

// --- NAVIGATION & TABS ---
function initNavigation() {
    const navItems = document.querySelectorAll('.bottom-nav .nav-item');
    const tabs = document.querySelectorAll('.tab-content');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            // Stop any playing audio when switching tabs
            AudioEngine.stopAll();
            clearInterval(tunerInterval);
            document.querySelectorAll('.peg-btn').forEach(p => p.classList.remove('playing'));

            navItems.forEach(nav => nav.classList.remove('active'));
            tabs.forEach(tab => tab.classList.remove('active'));

            item.classList.add('active');
            const targetTab = item.dataset.tab;
            document.getElementById(targetTab).classList.add('active');

            // Re-render fretboard if switching to main tab
            if (targetTab === 'fretboard-tab') {
                renderFretboard('fretboard');
            }
        });
    });
}

// --- APP INITIALIZATION ---
window.addEventListener('DOMContentLoaded', () => {
    // Render initial fretboard
    renderFretboard('fretboard');

    // Listeners for scale selectors
    document.getElementById('scale-root').addEventListener('change', () => renderFretboard('fretboard'));
    document.getElementById('scale-type').addEventListener('change', () => renderFretboard('fretboard'));

    // Init modules
    initNavigation();
    initTuner();
    initMetronome();
    initQuiz();

    // PWA Install Button
    let deferredPrompt;
    const installBtn = document.getElementById('install-btn');

    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        installBtn.style.display = 'flex';
    });

    installBtn.addEventListener('click', async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            if (outcome === 'accepted') {
                installBtn.style.display = 'none';
            }
            deferredPrompt = null;
        }
    });
});

// Register Service Worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js')
            .then(reg => console.log('Service Worker enregistré !', reg.scope))
            .catch(err => console.log('Erreur d\'enregistrement du SW:', err));
    });
}
