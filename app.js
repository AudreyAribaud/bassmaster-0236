// Song Database with simplified interactive tabs
const SONGS = [
  {
    id: "another-one-bites-the-dust",
    title: "Another One Bites the Dust",
    artist: "Queen",
    difficulty: "Débutant",
    difficultyColor: "emerald",
    bpm: 110,
    notes: [
      { string: 3, fret: 5, beat: 1.0 }, // E string, 5th fret
      { string: 3, fret: 5, beat: 1.5 },
      { string: 3, fret: 5, beat: 2.0 },
      { string: 3, fret: 5, beat: 2.75 },
      { string: 3, fret: 5, beat: 3.0 },
      { string: 3, fret: 5, beat: 3.5 },
      { string: 3, fret: 3, beat: 3.75 },
      { string: 3, fret: 5, beat: 4.0 },
      { string: 3, fret: 8, beat: 4.5 },
      { string: 3, fret: 5, beat: 5.0 },
      { string: 3, fret: 0, beat: 6.0 },
      { string: 3, fret: 0, beat: 6.5 },
      { string: 3, fret: 0, beat: 7.0 }
    ],
    totalBeats: 8
  },
  {
    id: "stand-by-me",
    title: "Stand by Me",
    artist: "Ben E. King",
    difficulty: "Débutant",
    difficultyColor: "emerald",
    bpm: 118,
    notes: [
      { string: 2, fret: 4, beat: 1.0 }, // A string, 4th fret (C#)
      { string: 2, fret: 4, beat: 2.0 },
      { string: 2, fret: 4, beat: 3.0 },
      { string: 2, fret: 4, beat: 3.5 },
      { string: 2, fret: 2, beat: 4.0 },
      { string: 2, fret: 0, beat: 5.0 }, // A string, open (A)
      { string: 2, fret: 0, beat: 6.0 },
      { string: 2, fret: 0, beat: 7.0 },
      { string: 2, fret: 0, beat: 7.5 },
      { string: 2, fret: 2, beat: 8.0 },
      { string: 2, fret: 4, beat: 9.0 },
      { string: 2, fret: 4, beat: 10.0 },
      { string: 2, fret: 4, beat: 11.0 },
      { string: 2, fret: 4, beat: 11.5 },
      { string: 2, fret: 2, beat: 12.0 }
    ],
    totalBeats: 12
  },
  {
    id: "come-as-you-are",
    title: "Come as You Are",
    artist: "Nirvana",
    difficulty: "Intermédiaire",
    difficultyColor: "amber",
    bpm: 120,
    notes: [
      { string: 3, fret: 0, beat: 1.0 },
      { string: 3, fret: 0, beat: 1.5 },
      { string: 3, fret: 1, beat: 2.0 },
      { string: 3, fret: 2, beat: 2.5 },
      { string: 2, fret: 0, beat: 3.0 },
      { string: 3, fret: 2, beat: 3.5 },
      { string: 2, fret: 0, beat: 4.0 },
      { string: 3, fret: 2, beat: 4.5 },
      { string: 3, fret: 2, beat: 5.0 },
      { string: 3, fret: 1, beat: 5.5 },
      { string: 3, fret: 0, beat: 6.0 },
      { string: 3, fret: 2, beat: 6.5 },
      { string: 2, fret: 2, beat: 7.0 },
      { string: 3, fret: 2, beat: 7.5 },
      { string: 3, fret: 2, beat: 8.0 }
    ],
    totalBeats: 8
  },
  {
    id: "feel-good-inc",
    title: "Feel Good Inc.",
    artist: "Gorillaz",
    difficulty: "Intermédiaire",
    difficultyColor: "amber",
    bpm: 139,
    notes: [
      { string: 3, fret: 2, beat: 1.0 },
      { string: 3, fret: 2, beat: 1.5 },
      { string: 3, fret: 5, beat: 2.0 },
      { string: 3, fret: 2, beat: 2.5 },
      { string: 2, fret: 5, beat: 3.0 },
      { string: 2, fret: 4, beat: 3.5 },
      { string: 2, fret: 2, beat: 4.0 },
      { string: 3, fret: 5, beat: 4.5 },
      { string: 3, fret: 0, beat: 5.0 },
      { string: 3, fret: 0, beat: 5.5 },
      { string: 3, fret: 3, beat: 6.0 },
      { string: 3, fret: 2, beat: 6.5 },
      { string: 3, fret: 0, beat: 7.0 },
      { string: 2, fret: 2, beat: 7.5 },
      { string: 3, fret: 2, beat: 8.0 }
    ],
    totalBeats: 8
  }
];

// Audio Context Setup for Synthesizer
let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
}

// Play a synthesized bass note
function playBassNote(frequency, duration = 0.4) {
  if (!audioCtx) return;
  
  // Resume context if suspended
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  const filter = audioCtx.createBiquadFilter();

  osc.type = 'triangle'; // Triangle wave gives a warm, bassy tone
  osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);

  // Low pass filter to cut high frequencies and make it sound like a real bass
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(150, audioCtx.currentTime);

  // Volume envelope (ADSR style)
  gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
  gainNode.gain.linearRampToValueAtTime(0.8, audioCtx.currentTime + 0.02); // Quick attack
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration); // Smooth decay

  osc.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

// Map string and fret to frequency (Standard Bass Tuning: E1=41.2Hz, A1=55Hz, D2=73.4Hz, G2=98Hz)
const STRING_BASE_FREQS = [
  98.00,  // G string (index 0)
  73.42,  // D string (index 1)
  55.00,  // A string (index 2)
  41.20   // E string (index 3)
];

function getFrequency(stringIndex, fret) {
  const baseFreq = STRING_BASE_FREQS[stringIndex];
  // Frequency doubles every 12 frets
  return baseFreq * Math.pow(2, fret / 12);
}

// State Management
let currentSong = SONGS[0];
let isPlaying = false;
let currentBeat = 1.0;
let playbackInterval = null;
let currentBpm = currentSong.bpm;

// DOM Elements
const songListContainer = document.getElementById('song-list');
const activeTitle = document.getElementById('active-title');
const activeArtist = document.getElementById('active-artist');
const activeDifficulty = document.getElementById('active-difficulty');
const btnPlay = document.getElementById('btn-play');
const btnStop = document.getElementById('btn-stop');
const playIcon = document.getElementById('play-icon');
const tempoSlider = document.getElementById('tempo-slider');
const tempoVal = document.getElementById('tempo-val');
const tabTrack = document.getElementById('tab-track');
const notesLayer = document.getElementById('notes-layer');
const playhead = document.getElementById('playhead');
const fretMarkersContainer = document.getElementById('fret-markers');
const btnTunerToggle = document.getElementById('btn-tuner-toggle');
const tunerCard = document.getElementById('tuner-card');
const closeTuner = document.getElementById('close-tuner');
const stopTunerBtn = document.getElementById('stop-tuner');

// Initialize App
window.addEventListener('DOMContentLoaded', () => {
  renderSongList();
  loadSong(currentSong);
  generateFretboardMarkers();
  lucide.createIcons();
  setupEventListeners();
});

// Render Song List
function renderSongList() {
  songListContainer.innerHTML = SONGS.map(song => `
    <div class="song-item p-3.5 rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 hover:border-indigo-500/50 cursor-pointer transition-all flex items-center justify-between group" data-id="${song.id}">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-lg bg-slate-900 flex items-center justify-center text-indigo-400 group-hover:text-indigo-300 transition-colors">
          <i data-lucide="music" class="w-5 h-5"></i>
        </div>
        <div>
          <h4 class="font-bold text-sm text-slate-200 group-hover:text-white">${song.title}</h4>
          <p class="text-xs text-slate-400">${song.artist}</p>
        </div>
      </div>
      <div class="text-right">
        <span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-${song.difficultyColor}-500/10 text-${song.difficultyColor}-400 border border-${song.difficultyColor}-500/20">${song.difficulty}</span>
        <p class="text-[10px] text-slate-500 mt-1">${song.bpm} BPM</p>
      </div>
    </div>
  `).join('');
  
  // Add click listeners to song items
  document.querySelectorAll('.song-item').forEach(item => {
    item.addEventListener('click', () => {
      const songId = item.getAttribute('data-id');
      const selectedSong = SONGS.find(s => s.id === songId);
      if (selectedSong) {
        loadSong(selectedSong);
      }
    });
  });
}

// Load Selected Song
function loadSong(song) {
  stopPlayback();
  currentSong = song;
  currentBpm = song.bpm;
  
  // Update UI
  activeTitle.textContent = song.title;
  activeArtist.textContent = song.artist;
  activeDifficulty.textContent = song.difficulty;
  
  // Reset difficulty badge color
  activeDifficulty.className = `px-2.5 py-0.5 rounded-full text-xs font-semibold bg-${song.difficultyColor}-500/10 text-${song.difficultyColor}-400 border border-${song.difficultyColor}-500/20`;
  
  tempoSlider.value = currentBpm;
  tempoVal.textContent = `${currentBpm} BPM`;
  
  renderTablature(song);
  resetPlayhead();
}

// Render Tablature Notes
function renderTablature(song) {
  notesLayer.innerHTML = '';
  
  // Calculate width based on total beats
  const trackWidth = song.totalBeats * 120; // 120px per beat
  tabTrack.style.width = `${trackWidth}px`;
  
  song.notes.forEach(note => {
    const noteEl = document.createElement('div');
    noteEl.className = 'tab-note-bubble absolute w-8 h-8 rounded-full bg-slate-800 border-2 border-indigo-500/50 flex items-center justify-center text-xs font-bold text-indigo-300 cursor-pointer hover:scale-110 transition-transform z-30';
    
    // Position note based on beat and string
    const leftPos = (note.beat - 1) * 120 + 20; // offset
    const topPos = note.string * 24 + 4; // 24px spacing between strings
    
    noteEl.style.left = `${leftPos}px`;
    noteEl.style.top = `${topPos}px`;
    noteEl.textContent = note.fret;
    
    // Play note on click
    noteEl.addEventListener('click', () => {
      initAudio();
      const freq = getFrequency(note.string, note.fret);
      playBassNote(freq);
      highlightFretboard(note.string, note.fret);
    });
    
    notesLayer.appendChild(noteEl);
  });
}

// Generate Fretboard Markers (0 to 12 frets)
function generateFretboardMarkers() {
  fretMarkersContainer.innerHTML = '';
  const totalFrets = 13; // 0 to 12
  
  for (let i = 0; i < totalFrets; i++) {
    const marker = document.createElement('div');
    marker.className = 'flex-1 flex flex-col justify-between items-center border-r border-slate-800/80 relative h-full';
    
    // Add fret number at the bottom
    const num = document.createElement('span');
    num.className = 'absolute -bottom-6 text-[10px] font-bold text-slate-500';
    num.textContent = i === 0 ? 'Nut' : i;
    marker.appendChild(num);
    
    // Add traditional fretboard dots on 3, 5, 7, 9, 12
    if ([3, 5, 7, 9].includes(i)) {
      const dot = document.createElement('div');
      dot.className = 'fret-marker-dot absolute top-1/2 -translate-y-1/2';
      marker.appendChild(dot);
    } else if (i === 12) {
      // Double dots for 12th fret
      const dotContainer = document.createElement('div');
      dotContainer.className = 'absolute top-1/2 -translate-y-1/2 flex flex-col gap-4';
      dotContainer.innerHTML = '<div class="fret-marker-dot"></div><div class="fret-marker-dot"></div>';
      marker.appendChild(dotContainer);
    }
    
    fretMarkersContainer.appendChild(marker);
  }
}

// Highlight Active Note on Fretboard
function highlightFretboard(stringIndex, fret) {
  // Remove previous highlights
  document.querySelectorAll('.fret-note-indicator').forEach(el => el.remove());
  
  const strings = document.querySelectorAll('.fretboard-string');
  const targetString = strings[stringIndex];
  if (!targetString) return;
  
  // Calculate horizontal position based on fret
  const fretWidthPercent = 100 / 13;
  const leftPosition = (fret * fretWidthPercent) + (fretWidthPercent / 2);
  
  const indicator = document.createElement('div');
  indicator.className = 'fret-note-indicator absolute w-5 h-5 rounded-full bg-indigo-500 border-2 border-white flex items-center justify-center text-[9px] font-bold text-white shadow-lg shadow-indigo-500/50 active-fret-note z-30';
  indicator.style.left = `calc(${leftPosition}% - 10px)`;
  indicator.textContent = fret;
  
  targetString.appendChild(indicator);
  
  // Auto remove after 800ms
  setTimeout(() => {
    indicator.remove();
  }, 800);
}

// Playback Engine
function startPlayback() {
  initAudio();
  isPlaying = true;
  playIcon.setAttribute('data-lucide', 'pause');
  lucide.createIcons();
  
  const beatDurationMs = (60 / currentBpm) * 1000;
  const stepMs = 50; // Update playhead every 50ms for smooth movement
  const beatsPerStep = stepMs / beatDurationMs;
  
  playbackInterval = setInterval(() => {
    currentBeat += beatsPerStep;
    
    // Loop playback
    if (currentBeat > currentSong.totalBeats + 1) {
      currentBeat = 1.0;
    }
    
    updatePlayheadPosition();
    checkAndPlayNotes();
  }, stepMs);
}

function stopPlayback() {
  isPlaying = false;
  playIcon.setAttribute('data-lucide', 'play');
  lucide.createIcons();
  if (playbackInterval) {
    clearInterval(playbackInterval);
  }
}

function resetPlayhead() {
  currentBeat = 1.0;
  updatePlayheadPosition();
}

function updatePlayheadPosition() {
  const leftPos = (currentBeat - 1) * 120 + 20;
  playhead.style.left = `${leftPos}px`;
  
  // Auto scroll tab container to keep playhead visible
  const container = document.getElementById('tab-container');
  const scrollOffset = leftPos - container.clientWidth / 2;
  container.scrollLeft = Math.max(0, scrollOffset);
}

// Keep track of played notes in current loop to avoid double triggering
let playedNotesMap = new Set();

function checkAndPlayNotes() {
  currentSong.notes.forEach((note, index) => {
    // Check if playhead is extremely close to the note beat
    const beatDiff = Math.abs(currentBeat - note.beat);
    const noteKey = `${index}-${currentBeat < note.beat ? 'prev' : 'next'}`;
    
    if (beatDiff < 0.1 && !playedNotesMap.has(index)) {
      playedNotesMap.add(index);
      
      // Play audio
      const freq = getFrequency(note.string, note.fret);
      playBassNote(freq);
      
      // Highlight fretboard
      highlightFretboard(note.string, note.fret);
      
      // Visual feedback on tab note
      const noteBubbles = document.querySelectorAll('.tab-note-bubble');
      if (noteBubbles[index]) {
        noteBubbles[index].classList.add('active');
        setTimeout(() => {
          noteBubbles[index].classList.remove('active');
        }, 300);
      }
    }
  });
  
  // Reset played notes map when looping back
  if (currentBeat < 1.1) {
    playedNotesMap.clear();
  }
}

// Setup Event Listeners
function setupEventListeners() {
  btnPlay.addEventListener('click', () => {
    if (isPlaying) {
      stopPlayback();
    } else {
      startPlayback();
    }
  });
  
  btnStop.addEventListener('click', () => {
    stopPlayback();
    resetPlayhead();
  });
  
  tempoSlider.addEventListener('input', (e) => {
    currentBpm = parseInt(e.target.value);
    tempoVal.textContent = `${currentBpm} BPM`;
    if (isPlaying) {
      stopPlayback();
      startPlayback();
    }
  });
  
  // Tuner Logic
  btnTunerToggle.addEventListener('click', () => {
    tunerCard.classList.toggle('hidden');
  });
  
  closeTuner.addEventListener('click', () => {
    tunerCard.classList.add('hidden');
  });
  
  let activeTunerOsc = null;
  let activeTunerGain = null;
  
  document.querySelectorAll('.tuner-pitch').forEach(button => {
    button.addEventListener('click', () => {
      initAudio();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      
      // Stop previous tuner sound if any
      if (activeTunerOsc) {
        activeTunerOsc.stop();
      }
      
      const freq = parseFloat(button.getAttribute('data-freq'));
      
      activeTunerOsc = audioCtx.createOscillator();
      activeTunerGain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();
      
      activeTunerOsc.type = 'sine'; // Pure tone for tuning
      activeTunerOsc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(200, audioCtx.currentTime);
      
      activeTunerGain.gain.setValueAtTime(0.5, audioCtx.currentTime);
      
      activeTunerOsc.connect(filter);
      filter.connect(activeTunerGain);
      activeTunerGain.connect(audioCtx.destination);
      
      activeTunerOsc.start();
      stopTunerBtn.classList.remove('hidden');
    });
  });
  
  stopTunerBtn.addEventListener('click', () => {
    if (activeTunerOsc) {
      activeTunerOsc.stop();
      activeTunerOsc = null;
    }
    stopTunerBtn.classList.add('hidden');
  });
}

// PWA Installation Prompt
let deferredPrompt;
const installBtn = document.getElementById('install-btn');

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.classList.remove('hidden');
});

installBtn.addEventListener('click', async () => {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      installBtn.classList.add('hidden');
    }
    deferredPrompt = null;
  }
});