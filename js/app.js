const titleElement = document.getElementById('page-title');
const homeEyebrow = document.getElementById('home-eyebrow');
const messageElement = document.getElementById('message');
const statusElement = document.getElementById('status');
const guestNavigation = document.getElementById('guest-navigation');
const guestList = document.getElementById('guest-list');
const musicSection = document.getElementById('music-section');
const playerElement = document.getElementById('spotify-player');
const guestOrder = ['ton', 'jose', 'sonja', 'ramon', 'monique', 'arthur', 'brigit', 'tim', 'bob', 'joep', 'eva', 'sophie'];
const guestPortraits = {
    ton: 'images/sint-ton.jpg',
    jose: 'images/hoodpiet-jose.jpg',
    sonja: 'images/piet-sonja.jpg',
    monique: 'images/piet-monique.jpg',
    arthur: 'images/piet-arthur.jpg',
    ramon: 'images/piet-ramon.jpg',
    brigit: 'images/piet-brigit.jpg',
    tim: 'images/piet-tim.jpg',
    bob: 'images/piet-bob.jpg',
    joep: 'images/piet-joep.jpg',
    eva: 'images/piet-eva.jpg',
    sophie: 'images/piet-sophie.jpg',
    samen: 'images/samen.jpg'
};

function showStatus(text) {
    statusElement.textContent = text;
}

function startPortraitAnimations(videos) {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const failedVideos = new Set();
    let remainingVideos = [];
    let previousVideo = null;
    let activeVideo = null;

    function reset() {
        if (!activeVideo) return;
        const video = activeVideo;
        activeVideo = null;
        video.parentElement.classList.remove('is-playing');
        video.pause();
        video.currentTime = 0;
    }

    function play(video) {
        video.play().catch((error) => {
            if (activeVideo === video && !document.hidden && !motionPreference.matches) {
                fail(video, error);
            }
        });
    }

    function playNext() {
        if (activeVideo || document.hidden || motionPreference.matches) return;
        remainingVideos = remainingVideos.filter((video) => !failedVideos.has(video));
        if (!remainingVideos.length) {
            remainingVideos = videos.filter((video) => !failedVideos.has(video));
            for (let index = remainingVideos.length - 1; index > 0; index--) {
                const other = Math.floor(Math.random() * (index + 1));
                [remainingVideos[index], remainingVideos[other]] = [remainingVideos[other], remainingVideos[index]];
            }
            if (remainingVideos.length > 1 && remainingVideos[0] === previousVideo) {
                const other = 1 + Math.floor(Math.random() * (remainingVideos.length - 1));
                [remainingVideos[0], remainingVideos[other]] = [remainingVideos[other], remainingVideos[0]];
            }
        }
        const video = remainingVideos.shift();
        if (!video) return;
        activeVideo = video;
        previousVideo = video;
        play(video);
    }

    function playOnHover(video) {
        if (
            activeVideo === video
            || failedVideos.has(video)
            || document.hidden
            || motionPreference.matches
        ) return;

        const queuedIndex = remainingVideos.indexOf(video);
        if (queuedIndex === -1) return;

        if (activeVideo) {
            const interruptedVideo = activeVideo;
            interruptedVideo.pause();
            interruptedVideo.currentTime = 0;
            interruptedVideo.parentElement.classList.remove('is-playing');
            activeVideo = null;
            remainingVideos.unshift(interruptedVideo);
        }

        remainingVideos.splice(remainingVideos.indexOf(video), 1);
        activeVideo = video;
        previousVideo = video;
        play(video);
    }

    function fail(video, error) {
        if (failedVideos.has(video)) return;
        failedVideos.add(video);
        console.error('Portretvideo kon niet worden afgespeeld:', video.src, error);
        showStatus('Een portretvideo kon niet worden afgespeeld. De foto blijft zichtbaar.');
        if (activeVideo === video) {
            reset();
            playNext();
        }
    }

    for (const video of videos) {
        video.loop = videos.length === 1;
        video.parentElement.addEventListener('pointerenter', (event) => {
            if (event.pointerType === 'mouse') playOnHover(video);
        });
        video.addEventListener('playing', () => {
            if (activeVideo === video && !document.hidden && !motionPreference.matches) {
                video.parentElement.classList.add('is-playing');
            }
        });
        video.addEventListener('ended', () => {
            if (activeVideo !== video) return;
            reset();
            playNext();
        });
        video.addEventListener('error', () => fail(video, video.error));
    }

    function updatePlayback() {
        if (document.hidden || motionPreference.matches) {
            if (activeVideo) {
                activeVideo.pause();
                activeVideo.parentElement.classList.remove('is-playing');
            }
        } else if (activeVideo) {
            play(activeVideo);
        } else {
            playNext();
        }
    }

    document.addEventListener('visibilitychange', updatePlayback);
    motionPreference.addEventListener('change', updatePlayback);
    playNext();
}

function spotifyEmbedUrl(shareUrl) {
    try {
        const url = new URL(shareUrl);
        if (url.protocol !== 'https:' || url.hostname !== 'open.spotify.com') {
            return null;
        }

        const match = url.pathname.match(/\/(track|playlist|album|episode|show)\/([A-Za-z0-9]+)/);
        return match ? `https://open.spotify.com/embed/${match[1]}/${match[2]}` : null;
    } catch {
        return null;
    }
}

function applyGuestTheme(theme = {}) {
    const themeProperties = {
        backgroundColor: '--theme-bg',
        backgroundDeep: '--theme-bg-deep',
        glow: '--theme-glow',
        overlayTop: '--theme-overlay-top',
        overlayBottom: '--theme-overlay-bottom',
        card: '--theme-card',
        heading: '--theme-heading',
        text: '--theme-text',
        accent: '--theme-accent',
        border: '--theme-border'
    };

    for (const [key, property] of Object.entries(themeProperties)) {
        if (typeof theme[key] === 'string') {
            document.body.style.setProperty(property, theme[key]);
        }
    }

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta && theme.backgroundColor) {
        themeColorMeta.content = theme.backgroundColor;
    }

    if (typeof theme.backgroundImage === 'string' && theme.backgroundImage) {
        const imageUrl = new URL(theme.backgroundImage, document.baseURI);
        if (imageUrl.origin === window.location.origin && imageUrl.pathname.includes('/images/')) {
            document.body.style.setProperty('--theme-image', `url("${imageUrl.href}")`);
        }
    }
}

async function loadPersonalPage() {
    const guestId = new URLSearchParams(window.location.search).get('voor');
    const togetherOverview = document.body.dataset.overview === 'samen';

    if (!guestId) {
        document.body.dataset.page = 'home';
        homeEyebrow.hidden = false;
        titleElement.textContent = togetherOverview ? 'Een verrassing voor jullie' : 'Kies je naam';
    }

    try {
        const response = await fetch('data/gasten.json', { cache: 'no-store' });
        if (!response.ok) throw new Error('Gastenbestand niet beschikbaar');

        const guests = await response.json();

        if (!guestId) {
            document.title = `${titleElement.textContent} | Pakjesavond`;
            const visibleGuests = guests.filter((guest) =>
                togetherOverview ? guest.id === 'samen' : guest.showOnHome !== false
            );
            if (visibleGuests.length === 0) {
                showStatus('Er zijn nog geen gasten toegevoegd.');
                return;
            }

            const orderedGuests = [
                ...guestOrder.map((id) => visibleGuests.find((guest) => guest.id === id)).filter(Boolean),
                ...visibleGuests.filter((guest) => !guestOrder.includes(guest.id))
            ];
            let animations = {};
            try {
                const animationsResponse = await fetch('images/animations.json', { cache: 'no-store' });
                if (!animationsResponse.ok) throw new Error('Portretanimaties niet beschikbaar');
                animations = await animationsResponse.json();
            } catch (error) {
                console.error('Portretanimaties konden niet worden geladen:', error);
                showStatus('De portretanimaties konden niet worden geladen. De foto\'s blijven zichtbaar.');
            }
            const videos = [];

            for (const guest of orderedGuests) {
                const listItem = document.createElement('li');
                const link = document.createElement('a');
                link.href = `${togetherOverview ? './' : ''}?voor=${encodeURIComponent(guest.id)}`;

                if (guestPortraits[guest.id]) {
                    const portrait = document.createElement('img');
                    portrait.src = guestPortraits[guest.id];
                    portrait.alt = '';
                    portrait.loading = 'lazy';
                    portrait.decoding = 'async';
                    const portraitKey = guestPortraits[guest.id].split('/').pop().replace(/\.[^.]+$/, '');
                    const animation = animations[portraitKey] || animations[guest.id];
                    if (animation) {
                        const frame = document.createElement('div');
                        frame.className = 'guest-portrait';
                        portrait.src = animation.poster;
                        const video = document.createElement('video');
                        video.src = animation.video;
                        video.poster = animation.poster;
                        video.muted = true;
                        video.playsInline = true;
                        video.preload = 'auto';
                        video.setAttribute('aria-hidden', 'true');
                        frame.append(portrait, video);
                        link.append(frame);
                        videos.push(video);
                    } else {
                        link.append(portrait);
                    }
                }

                const name = document.createElement('span');
                name.textContent = guest.name;
                link.append(name);
                listItem.append(link);
                guestList.append(listItem);
            }
            guestNavigation.hidden = false;
            startPortraitAnimations(videos);
            return;
        }

        const guest = guests.find((item) => item.id === guestId.toLowerCase());

        if (!guest) {
            titleElement.textContent = 'Pagina niet gevonden';
            messageElement.textContent = 'Controleer de QR-code of vraag de organisator om hulp.';
            messageElement.hidden = false;
            return;
        }

        document.body.dataset.guest = guest.id;
        document.title = `${guest.name} | Pakjesavond`;
        applyGuestTheme(guest.theme);
        titleElement.textContent = `Lieve ${guest.name},`;

        try {
            const poemResponse = await fetch('data/rijmtekst.txt', { cache: 'no-store' });
            if (poemResponse.ok) {
                const poem = (await poemResponse.text()).trim();
                if (poem) {
                    messageElement.textContent = poem;
                    messageElement.hidden = false;
                }
            }
        } catch {
            showStatus('Het gezamenlijke rijm kon niet worden geladen.');
        }

        if (guest.spotifyUrl) {
            const embedUrl = spotifyEmbedUrl(guest.spotifyUrl);
            if (!embedUrl) {
                showStatus('De Spotify-link lijkt niet geldig. Controleer de link in data/gasten.json.');
                return;
            }

            musicSection.hidden = false;
            const iframe = document.createElement('iframe');
            const playerUrl = new URL(embedUrl);
            if (!playerUrl.searchParams.has('theme')) {
                playerUrl.searchParams.set('theme', '0');
            }
            iframe.src = playerUrl.toString();
            iframe.title = `Spotify-player voor ${guest.name}`;
            iframe.loading = 'eager';
            iframe.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
            iframe.allowFullscreen = true;
            playerElement.append(iframe);
        }
    } catch {
        titleElement.textContent = 'Oeps, de pagina kon niet laden';
        messageElement.textContent = 'Probeer het later nog eens of vraag de organisator om hulp.';
        messageElement.hidden = false;
    }
}

loadPersonalPage();