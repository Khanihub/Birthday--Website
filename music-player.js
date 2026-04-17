// music-player.js - Shared music player for all pages
(function() {
    'use strict';
    
    // Configuration
    const MUSIC_CONFIG = {
        src: 'song.mp3',
        defaultVolume: 0.7,
        storageKey: 'birthdayMusicState'
    };

    // Create audio element
    let audio = null;
    let isPlaying = false;
    let playPauseBtn = null;

    // Initialize music player
    function initMusicPlayer() {
        // Check if audio already exists (to prevent duplicates)
        if (document.getElementById('birthday-song')) {
            return;
        }

        // Create audio element
        audio = document.createElement('audio');
        audio.id = 'birthday-song';
        audio.loop = true;
        audio.preload = 'auto';
        
        const source = document.createElement('source');
        source.src = MUSIC_CONFIG.src;
        source.type = 'audio/mpeg';
        audio.appendChild(source);
        
        document.body.appendChild(audio);

        // Create controls
        createControls();

        // Set volume (fixed, no user control)
        audio.volume = MUSIC_CONFIG.defaultVolume;

        // Try to restore previous state
        restoreMusicState();

        // Auto-play attempt
        attemptAutoplay();

        // Save state when page unloads
        window.addEventListener('beforeunload', saveMusicState);
    }

    // Create audio controls (only play/pause button)
    function createControls() {
        // Remove existing controls if any
        const existingControls = document.querySelector('.audio-controls');
        if (existingControls) {
            existingControls.remove();
        }

        const controlsDiv = document.createElement('div');
        controlsDiv.className = 'audio-controls';
        controlsDiv.innerHTML = `
            <button id="play-pause"><i class="play-icon">🔇</i></button>
        `;
        
        document.body.appendChild(controlsDiv);

        // Get control elements
        playPauseBtn = document.getElementById('play-pause');

        // Add event listeners
        playPauseBtn.addEventListener('click', togglePlayPause);
        audio.addEventListener('play', onPlay);
        audio.addEventListener('pause', onPause);

        // Add styles if not already present
        addControlStyles();
    }

    // Add CSS styles for controls (volume slider CSS removed)
    function addControlStyles() {
        if (document.getElementById('music-player-styles')) {
            return;
        }

        const style = document.createElement('style');
        style.id = 'music-player-styles';
        style.textContent = `
            .audio-controls {
                position: fixed;
                bottom: 20px;
                right: 20px;
                background: rgba(255, 255, 255, 0.95);
                padding: 15px 20px;
                border-radius: 50px;
                display: flex;
                align-items: center;
                justify-content: center;
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
                z-index: 10000;
                backdrop-filter: blur(10px);
                transition: all 0.3s ease;
            }

            .audio-controls:hover {
                transform: translateY(-3px);
                box-shadow: 0 6px 25px rgba(0, 0, 0, 0.3);
            }

            .audio-controls button {
                background: linear-gradient(135deg, #ff6ec4 0%, #c471ed 100%);
                border: none;
                width: 45px;
                height: 45px;
                border-radius: 50%;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 25px;
                transition: all 0.3s ease;
                box-shadow: 0 2px 10px rgba(255, 110, 196, 0.3);
            }

            .audio-controls button:hover {
                transform: scale(1.1);
                box-shadow: 0 4px 15px rgba(255, 110, 196, 0.5);
            }

            .audio-controls button:active {
                transform: scale(0.95);
            }

            @media (max-width: 768px) {
                .audio-controls {
                    bottom: 10px;
                    right: 10px;
                    padding: 10px 15px;
                }

                .audio-controls button {
                    width: 40px;
                    height: 40px;
                    font-size: 16px;
                }
            }
        `;
        
        document.head.appendChild(style);
    }

    // Attempt to autoplay
    function attemptAutoplay() {
        const playPromise = audio.play();
        
        if (playPromise !== undefined) {
            playPromise
                .then(() => {
                    isPlaying = true;
                    updatePlayButton();
                    console.log('🎵 Music started automatically!');
                })
                .catch(error => {
                    console.log('Autoplay blocked:', error);
                    // Try to play on first user interaction
                    addInteractionListeners();
                });
        }
    }

    // Add listeners for user interaction
    function addInteractionListeners() {
        const startMusic = () => {
            if (!isPlaying) {
                audio.play()
                    .then(() => {
                        isPlaying = true;
                        updatePlayButton();
                        removeInteractionListeners();
                    })
                    .catch(e => console.log('Play failed:', e));
            }
        };

        document.addEventListener('click', startMusic);
        document.addEventListener('touchstart', startMusic);
        document.addEventListener('keydown', startMusic);

        // Store listeners for removal
        window._musicInteractionListeners = { click: startMusic, touchstart: startMusic, keydown: startMusic };
    }

    // Remove interaction listeners
    function removeInteractionListeners() {
        if (window._musicInteractionListeners) {
            document.removeEventListener('click', window._musicInteractionListeners.click);
            document.removeEventListener('touchstart', window._musicInteractionListeners.touchstart);
            document.removeEventListener('keydown', window._musicInteractionListeners.keydown);
            delete window._musicInteractionListeners;
        }
    }

    // Toggle play/pause
    function togglePlayPause(e) {
        e.stopPropagation();
        
        if (isPlaying) {
            audio.pause();
        } else {
            audio.play()
                .catch(error => console.log('Play failed:', error));
        }
    }

    // On play event
    function onPlay() {
        isPlaying = true;
        updatePlayButton();
        saveMusicState();
    }

    // On pause event
    function onPause() {
        isPlaying = false;
        updatePlayButton();
        saveMusicState();
    }

    // Update play button (🔊 = playing, 🔇 = paused)
    function updatePlayButton() {
        if (playPauseBtn) {
            playPauseBtn.innerHTML = isPlaying 
                ? '<i class="play-icon">🔊</i>' 
                : '<i class="play-icon">🔇</i>';
        }
    }

    // Save music state (volume removed)
    function saveMusicState() {
        try {
            const state = {
                isPlaying: isPlaying,
                currentTime: audio.currentTime
            };
            sessionStorage.setItem(MUSIC_CONFIG.storageKey, JSON.stringify(state));
        } catch (e) {
            console.log('Could not save music state:', e);
        }
    }

    // Restore music state (volume removed)
    function restoreMusicState() {
        try {
            const stateStr = sessionStorage.getItem(MUSIC_CONFIG.storageKey);
            if (stateStr) {
                const state = JSON.parse(stateStr);
                
                // Try to resume playback if it was playing
                if (state.isPlaying) {
                    audio.currentTime = state.currentTime || 0;
                    setTimeout(() => {
                        audio.play()
                            .then(() => {
                                isPlaying = true;
                                updatePlayButton();
                            })
                            .catch(e => {
                                console.log('Could not resume playback:', e);
                                addInteractionListeners();
                            });
                    }, 100);
                }
            }
        } catch (e) {
            console.log('Could not restore music state:', e);
        }
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initMusicPlayer);
    } else {
        initMusicPlayer();
    }

    // Also try on window load as backup
    window.addEventListener('load', function() {
        if (!audio) {
            initMusicPlayer();
        }
    });
})();