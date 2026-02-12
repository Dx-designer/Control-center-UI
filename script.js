document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. VARIABLES ---
    const slidebar = document.getElementById('infiniteSlidebar');
    const screen = document.getElementById('mainScreen');
    const notifBox = document.getElementById('notifBox');
    const sidePanel = document.getElementById('sidePanel');
    const brightFill = document.getElementById('brightFill');
    const volFill = document.getElementById('volFill');
    const brightTrack = document.getElementById('brightTrack');
    const volTrack = document.getElementById('volTrack');
    const brightnessOverlay = document.getElementById('brightnessOverlay');
    const audioPlayer = document.getElementById('audioPlayer');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const notifList = document.getElementById('notifList');
    const functionBox = document.getElementById('inlineFunctionBox');
    let currentActiveBtn = null; 

    // --- INJECT CUSTOM CSS FOR WAVE ANIMATION ---
    const styleSheet = document.createElement("style");
    styleSheet.innerText = `
        .wave-container { display: flex; justify-content: center; align-items: center; height: 50px; gap: 4px; }
        .wave-bar { width: 4px; height: 10px; background: #ff3b30; border-radius: 2px; animation: wave 1s ease-in-out infinite; }
        .wave-bar:nth-child(1) { animation-delay: 0.0s; }
        .wave-bar:nth-child(2) { animation-delay: 0.1s; }
        .wave-bar:nth-child(3) { animation-delay: 0.2s; }
        .wave-bar:nth-child(4) { animation-delay: 0.3s; }
        .wave-bar:nth-child(5) { animation-delay: 0.4s; }
        @keyframes wave {
            0%, 100% { height: 10px; opacity: 0.5; }
            50% { height: 30px; opacity: 1; }
        }
        .stop-mode { color: #ff3b30 !important; background: rgba(255, 59, 48, 0.15) !important; }
    `;
    document.head.appendChild(styleSheet);

    // --- 2. INFINITE SCROLL ---
    const content = slidebar.querySelector('.icon-group');
    if (slidebar && content) {
        const cloneTop = content.cloneNode(true);
        const cloneBottom = content.cloneNode(true);
        slidebar.appendChild(cloneTop);
        slidebar.appendChild(cloneBottom);
        const groupHeight = content.offsetHeight;
        slidebar.scrollTop = groupHeight;
        slidebar.addEventListener('scroll', () => {
            if (slidebar.scrollTop >= groupHeight * 2) slidebar.scrollTop = groupHeight;
            else if (slidebar.scrollTop <= 0) slidebar.scrollTop = groupHeight;
        });
    }

    // --- 3. SWIPE LOGIC ---
    let swipeState = 0; 
    let startX = 0;
    let isDraggingSlider = false;

    screen.addEventListener('touchstart', (e) => startX = e.changedTouches[0].screenX);
    screen.addEventListener('touchend', (e) => handleSwipe(e.changedTouches[0].screenX));
    screen.addEventListener('mousedown', (e) => startX = e.screenX);
    screen.addEventListener('mouseup', (e) => handleSwipe(e.screenX));

    function handleSwipe(endX) {
        if (isDraggingSlider) return;
        const threshold = 50; 
        const diff = endX - startX;

        if (diff < -threshold) { // Left
            if (swipeState === 0) {
                slidebar.classList.remove('hidden');
                sidePanel.classList.remove('hidden');
                swipeState = 1;
            } else if (swipeState === 1) {
                notifBox.classList.remove('hidden');
                notifBox.classList.add('visible');
                swipeState = 2;
            }
        } else if (diff > threshold) { // Right
            if (swipeState === 2) {
                notifBox.classList.remove('visible');
                swipeState = 1;
            } else if (swipeState === 1) {
                slidebar.classList.add('hidden');
                sidePanel.classList.add('hidden');
                swipeState = 0;
            }
        }
    }

    // --- 4. CLEAR NOTIFICATIONS ---
    clearAllBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifList.innerHTML = '<div class="empty-notif-msg" style="display:block;">No New Notifications</div>';
    });

    // --- 5. SLIDER LOGIC ---
    function handleSlider(event, track, fill, type) {
        isDraggingSlider = true;
        const rect = track.getBoundingClientRect();
        const clientX = event.touches ? event.touches[0].clientX : event.clientX;
        let percentage = (clientX - rect.left) / rect.width;
        percentage = Math.max(0, Math.min(1, percentage));
        
        fill.style.width = (percentage * 100) + '%';
        
        if (type === 'brightness') {
            brightnessOverlay.style.opacity = (1 - percentage) * 0.8;
        } else if (type === 'volume') {
            audioPlayer.volume = percentage;
        } else if (type === 'flash') {
            document.getElementById('flashLabel').innerText = `Intensity: ${Math.round(percentage * 100)}%`;
        }
    }

    function addSliderEvents(track, fill, type) {
        const moveHandler = (e) => handleSlider(e, track, fill, type);
        const stopHandler = () => {
            document.removeEventListener('mousemove', moveHandler);
            document.removeEventListener('touchmove', moveHandler);
            document.removeEventListener('mouseup', stopHandler);
            document.removeEventListener('touchend', stopHandler);
            setTimeout(() => { isDraggingSlider = false; }, 100);
        };
        const startHandler = (e) => {
            handleSlider(e, track, fill, type);
            document.addEventListener('mousemove', moveHandler);
            document.addEventListener('touchmove', moveHandler);
            document.addEventListener('mouseup', stopHandler);
            document.addEventListener('touchend', stopHandler);
        };
        track.addEventListener('mousedown', startHandler);
        track.addEventListener('touchstart', startHandler);
    }

    addSliderEvents(brightTrack, brightFill, 'brightness');
    addSliderEvents(volTrack, volFill, 'volume');
    audioPlayer.volume = 0.5; 

    // --- 6. MUSIC PLAYER ---
    const playlist = [
        { title: "Blinding Lights", artist: "The Weeknd", art: "linear-gradient(45deg, #ff00cc, #333399)" },
        { title: "Stay", artist: "Kid LAROI", art: "linear-gradient(45deg, #FF512F, #DD2476)" },
        { title: "As It Was", artist: "Harry Styles", art: "linear-gradient(45deg, #1FA2FF, #12D8FA)" }
    ];
    let currentTrack = 0;
    let isPlaying = false;

    const playBtn = document.getElementById('playBtn');
    const musicTitle = document.getElementById('musicTitle');
    const musicArtist = document.getElementById('musicArtist');
    const musicArt = document.getElementById('musicArt');

    function loadTrack(index) {
        musicTitle.innerText = playlist[index].title;
        musicArtist.innerText = playlist[index].artist;
        musicArt.style.background = playlist[index].art;
    }

    function togglePlay() {
        if (isPlaying) {
            audioPlayer.pause();
            playBtn.innerHTML = `<svg class="svg-icon mini" style="fill:black; stroke:none;" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"/></svg>`;
        } else {
            audioPlayer.play().catch(e => console.log("Audio play blocked"));
            playBtn.innerHTML = `<svg class="svg-icon mini" style="fill:black; stroke:none;" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`;
        }
        isPlaying = !isPlaying;
    }

    playBtn.addEventListener('click', togglePlay);
    document.getElementById('nextBtn').addEventListener('click', () => {
        currentTrack = (currentTrack + 1) % playlist.length;
        loadTrack(currentTrack);
        if(isPlaying) { isPlaying = false; togglePlay(); }
    });
    document.getElementById('prevBtn').addEventListener('click', () => {
        currentTrack = (currentTrack - 1 + playlist.length) % playlist.length;
        loadTrack(currentTrack);
        if(isPlaying) { isPlaying = false; togglePlay(); }
    });
    loadTrack(0);

    // --- 7. BUTTON LOGIC (Right Side) ---
    const ringerBtn = document.getElementById('ringerBtn');
    const autoBrightBtn = document.getElementById('autoBrightBtn');

    ringerBtn.addEventListener('click', () => {
        const states = ['ring', 'vibrate', 'silent'];
        const currentState = ringerBtn.dataset.mode || 'ring';
        const nextIndex = (states.indexOf(currentState) + 1) % states.length;
        const nextState = states[nextIndex];
        ringerBtn.dataset.mode = nextState;
        
        const iconContainer = ringerBtn;
        if(nextState === 'ring') iconContainer.innerHTML = `<svg class="svg-icon small btn-icon" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`;
        if(nextState === 'vibrate') iconContainer.innerHTML = `<svg class="svg-icon small btn-icon" viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="2"/><line x1="2" y1="18" x2="2" y2="6"/><line x1="22" y1="18" x2="22" y2="6"/></svg>`;
        if(nextState === 'silent') iconContainer.innerHTML = `<svg class="svg-icon small btn-icon" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/><line x1="2" y1="2" x2="22" y2="22"/></svg>`;
    });

    autoBrightBtn.addEventListener('click', () => {
        const current = autoBrightBtn.dataset.active === 'true';
        autoBrightBtn.dataset.active = !current;
        const text = !current ? 'A' : 'M'; 
        autoBrightBtn.innerHTML = `<svg class="svg-icon small" viewBox="0 0 24 24"><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41l-1.41 1.41"/><path d="M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z"/><text x="12" y="16" font-size="10" text-anchor="middle" fill="currentColor" stroke="none" font-weight="bold">${text}</text></svg>`;
    });

    // --- 8. FUNCTION BOX LOGIC ---
    
    // SVG strings
    const svgs = {
        'wifi': `<svg class="svg-icon" viewBox="0 0 24 24"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>`,
        'bluetooth': `<svg class="svg-icon" viewBox="0 0 24 24"><polyline points="6.5 6.5 17.5 17.5 12 23 12 1 17.5 6.5 6.5 17.5"/></svg>`,
        'cellular': `<svg class="svg-icon" viewBox="0 0 24 24"><path d="M12 22V8" /><circle cx="12" cy="5" r="3" /><path d="M17 10c2.21 0 4 2.01 4 4.5S19.21 19 17 19" /><path d="M7 10C4.79 10 3 12.01 3 14.5S4.79 19 7 19" /></svg>`,
        'airplane': `<svg class="svg-icon" viewBox="0 0 24 24"><path d="M2 12h20"/><path d="M14.5 9.5L20 12l-5.5 2.5"/><path d="M6 12l2-7h3l-2 7"/><path d="M6 12l2 7h3l-2-7"/></svg>`,
        'flashlight': `<svg class="svg-icon" viewBox="0 0 24 24"><path d="M10 2h4a2 2 0 0 1 2 2v2l2 3v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9l2-3V4a2 2 0 0 1 2-2z"/><line x1="12" y1="12" x2="12" y2="16"/></svg>`,
        'focus': `<svg class="svg-icon" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
        'mirroring': `<svg class="svg-icon" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
        'rotation': `<svg class="svg-icon" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/><circle cx="12" cy="16" r="1"/></svg>`,
        'scanner': `<svg class="svg-icon" viewBox="0 0 24 24"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><rect x="7" y="7" width="10" height="10" rx="1"/><line x1="2" y1="12" x2="22" y2="12" style="opacity:0.3"/></svg>`,
        'screenrec': `<svg class="svg-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/></svg>`,
        'voicememo': `<svg class="svg-icon" viewBox="0 0 24 24"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>`,
        'timer': `<svg class="svg-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
        'calculator': `<svg class="svg-icon" viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="16" y1="14" x2="16" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/></svg>`,
        'battery': `<svg class="svg-icon" viewBox="0 0 24 24"><rect x="1" y="6" width="18" height="12" rx="2" ry="2"/><line x1="23" y1="13" x2="23" y2="11"/></svg>`,
        'default': `<svg class="svg-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`
    };

    const scanData = {
        wifi: ['Home 5G', 'Starbucks WiFi', 'Office Guest', 'xfinitywifi'],
        bluetooth: ['AirPods Pro', 'Apple Watch', 'Keychron K2', 'MX Master 3'],
        mirroring: ['Living Room TV', 'Bedroom Apple TV', 'MacBook Pro']
    };

    const contentMap = {
        'wifi': { title: 'Wi-Fi', desc: 'Connect to local wireless networks.', icon: svgs['wifi'], html: `<div class="inline-list-item"><span>Home 5G</span><span>🔒</span></div>` },
        'bluetooth': { title: 'Bluetooth', desc: 'Connect accessories like headphones.', icon: svgs['bluetooth'], html: `<div class="inline-list-item"><span>AirPods</span><span>Connected</span></div>` },
        'cellular': { title: 'Mobile Data', desc: 'Manage mobile data usage.', icon: svgs['cellular'], html: `<div class="inline-list-item"><span>Sim 1</span><span>5G</span></div>` },
        'airplane': { title: 'Airplane Mode', desc: 'Disable all wireless radios.', icon: svgs['airplane'], html: `` },
        'flashlight': { title: 'Flashlight', desc: 'Toggle the rear LED light.', icon: svgs['flashlight'], html: `<div class="internal-slider-wrapper"><div class="internal-slider-track" id="flashTrack"><div class="internal-slider-fill" id="flashFill" style="width: 50%;"></div></div><div class="flash-level-label" id="flashLabel">Intensity: 50%</div></div>` },
        'focus': { title: 'Focus', desc: 'Silence notifications and distractions.', icon: svgs['focus'], html: `<div class="inline-list-item"><span>Do Not Disturb</span><span>On</span></div>` },
        'mirroring': { title: 'Screen Mirror', desc: 'Stream screen to Apple TV or AirPlay.', icon: svgs['mirroring'], html: `<div class="inline-list-item"><span>Apple TV</span><span>Living Room</span></div>` },
        'rotation': { title: 'Rotation Lock', desc: 'Prevent screen orientation changes.', icon: svgs['rotation'], html: `` },
        'scanner': { title: 'Scanner', desc: 'Scan QR codes and documents.', 
            icon: svgs['scanner'], 
            html: `<div class="scanner-ui">
                    <div class="scanner-frame" id="scannerFrame">
                        </div>
                   </div>` },
        'screenrec': { 
            title: 'Recorder', 
            desc: 'Record screen or audio memos.', 
            icon: svgs['screenrec'], 
            html: `<div class="inline-list-item"><span>Mic Only</span><span>Off</span></div>` 
        },
        'timer': { title: 'Timer', desc: 'Set a countdown timer.', icon: svgs['timer'], html: `<div class="inline-list-item"><span>Timer</span><span>05:00</span></div>` },
        'calculator': { title: 'Calculator', desc: 'Perform basic calculations.', icon: svgs['calculator'], html: `` },
        'battery': { title: 'Battery', desc: 'Reduce background activity to save power.', icon: svgs['battery'], html: `<div class="inline-list-item"><span>Low Power Mode</span><span>Off</span></div>` },
        'default': { title: 'Settings', desc: 'Manage system preferences.', icon: svgs['default'], html: `` }
    };

    function initScanLogic(type) {
        const scanBtn = document.getElementById('scanBtn');
        const contentArea = document.getElementById('scanContent');
        if(!scanBtn || !contentArea) return;

        scanBtn.addEventListener('click', () => {
            // --- RECORDER TOGGLE LOGIC ---
            if(type === 'screenrec') {
                if (scanBtn.innerText === 'Start') {
                    // START RECORDING
                    scanBtn.innerText = 'Stop';
                    scanBtn.classList.add('stop-mode');
                    contentArea.innerHTML = `
                        <div class="wave-container">
                            <div class="wave-bar"></div>
                            <div class="wave-bar"></div>
                            <div class="wave-bar"></div>
                            <div class="wave-bar"></div>
                            <div class="wave-bar"></div>
                        </div>
                        <div style="display:block; text-align:center; font-size:12px; color:#ff3b30; margin-top:10px;">Recording...</div>
                    `;
                } else {
                    // STOP RECORDING
                    scanBtn.innerText = 'Start';
                    scanBtn.classList.remove('stop-mode');
                    contentArea.innerHTML = `
                        <div class="inline-list-item"><span>New Recording</span><span>Saved</span></div>
                    `;
                }
                return; // Exit
            }

            // --- STANDARD SCANNER LOGIC ---
            if(type === 'scanner') {
                contentArea.innerHTML = `
                    <div class="scanner-ui">
                        <div class="scanner-frame"><div class="scanner-laser"></div></div>
                    </div>
                    <div style="display:block; text-align:center; font-size:12px; color:rgba(255,255,255,0.5); margin-top:10px;">Searching...</div>
                `;
            } else {
                contentArea.innerHTML = '<div class="loader">Scanning...</div>';
            }
            
            setTimeout(() => {
                let results = scanData[type] || [];
                let html = '';
                // Simulate Scanner finding a code
                if (type === 'scanner') {
                    html = `<div class="inline-list-item"><span>QR Code Found</span><span>🔗</span></div>`;
                } else {
                    results.forEach(item => {
                        html += `<div class="inline-list-item"><span>${item}</span><span>📶</span></div>`;
                    });
                }
                contentArea.innerHTML = html;
            }, 2000); 
        });
    }

 // UPDATED FUNCTION: Initialize Flashlight Slider
    function initFlashlightSlider() {
        const track = document.getElementById('flashTrack');
        const fill = document.getElementById('flashFill');
        if (track && fill) {
            addSliderEvents(track, fill, 'flash');
        }
    }

    function updateFunctionBoxDisplay(type, state) {
        let data = contentMap[type] || { ...contentMap['default'], title: type.charAt(0).toUpperCase() + type.slice(1) };
        const statusText = state === 'on' ? 'On' : 'Off';
        const statusColor = state === 'on' ? '#4cd964' : '#ff3b30';

        let dynamicContent = ''; 
        let bottomButtonsHTML = '';

        if (state === 'on') {
            dynamicContent = data.html; 
            
            // If scannable or recordable, wrap content and add Action button
            if(['wifi', 'bluetooth', 'mirroring', 'scanner', 'screenrec'].includes(type)) {
                dynamicContent = `<div id="scanContent">${data.html}</div>`;
                let btnLabel = type === 'screenrec' ? 'Start' : 'Scan';
                bottomButtonsHTML += `<button class="func-action-btn" id="scanBtn">${btnLabel}</button>`;
            }
        } else {
            dynamicContent = ''; // CLEAN EMPTY BOX WHEN OFF
        }

        // Add More Button (Always visible)
        bottomButtonsHTML += `<button class="func-action-btn" id="moreBtn">More</button>`;

        functionBox.innerHTML = `
            <div class="cylindrical-header-box">
                <span class="cylinder-title">${data.title}</span>
                <span class="cylinder-status" style="color: ${statusColor}">${statusText}</span>
            </div>
            <div class="function-desc">${data.desc}</div>
            <div class="inline-content">${dynamicContent}</div>
            <div class="bottom-btn-row">
                ${bottomButtonsHTML}
            </div>
        `;

        if(state === 'on') {
            if(['wifi', 'bluetooth', 'mirroring', 'scanner', 'screenrec'].includes(type)) {
                initScanLogic(type);
            }
            if(type === 'flashlight') {
                initFlashlightSlider();
            }
        }
    }

    slidebar.addEventListener('click', (e) => {
        const btn = e.target.closest('.qs-btn');
        if (!btn) return; 

        const currentState = btn.dataset.state;
        const newState = (currentState === 'on') ? 'off' : 'on';
        btn.dataset.state = newState;

        currentActiveBtn = btn;
        updateFunctionBoxDisplay(btn.dataset.type, newState);
    });
});