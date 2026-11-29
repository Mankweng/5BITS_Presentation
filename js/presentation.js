'use strict';

// 01. DOM references and presentation state
const slides = [...document.querySelectorAll('.slide')];
const byId = (id) => document.getElementById(id);
const dots = byId('dots');
const overviewGrid = byId('ovgrid');
const overview = byId('overview');
const previousButton = byId('prev');
const nextButton = byId('next');
let currentSlide = 0;

const pad = (number) => String(number).padStart(2, '0');

// 02. Slide navigation
function goToSlide(index) {
    currentSlide = Math.max(0, Math.min(slides.length - 1, index));
    const activeSlide = slides[currentSlide];

    slides.forEach((slide, position) => {
        const isActive = position === currentSlide;
        slide.classList.toggle('active', isActive);
        slide.setAttribute('aria-hidden', String(!isActive));
        if (isActive) slide.scrollTop = 0;
    });

    [...dots.children].forEach((dot, position) => {
        const isActive = position === currentSlide;
        dot.classList.toggle('active', isActive);
        if (isActive) {
            dot.setAttribute('aria-current', 'step');
        } else {
            dot.removeAttribute('aria-current');
        }
    });

    byId('counter').textContent = `${pad(currentSlide + 1)} / ${pad(slides.length)}`;
    byId('sectionName').textContent = activeSlide.dataset.title;
    byId('progress').style.width = `${(currentSlide + 1) / slides.length * 100}%`;
    previousButton.disabled = currentSlide === 0;
    nextButton.disabled = currentSlide === slides.length - 1;
}

// 03. Generate navigation dots and overview cards from the HTML slides
function createNavigation() {
    slides.forEach((slide, index) => {
        const dot = document.createElement('button');
        dot.className = 'dot';
        dot.setAttribute('aria-label', `Slide ${index + 1}: ${slide.dataset.title}`);
        dot.addEventListener('click', () => goToSlide(index));
        dots.append(dot);

        const card = document.createElement('button');
        card.className = 'ovcard';
        const number = document.createElement('span');
        number.textContent = pad(index + 1);
        const title = document.createElement('b');
        title.textContent = slide.dataset.title;
        card.append(number, title);
        card.addEventListener('click', () => {
            toggleOverview(false);
            goToSlide(index);
        });
        overviewGrid.append(card);
    });
}

// 04. Slide overview
function toggleOverview(force) {
    const isOpen = typeof force === 'boolean' ? force : !overview.classList.contains('open');
    overview.classList.toggle('open', isOpen);
    if (isOpen) {
        byId('closeOverview').focus();
    } else {
        byId('overviewBtn').focus();
    }
}

// 05. Fullscreen mode
async function toggleFullscreen() {
    try {
        if (document.fullscreenElement) {
            await document.exitFullscreen();
        } else if (document.documentElement.requestFullscreen) {
            await document.documentElement.requestFullscreen();
        } else {
            alert('Use your browser’s fullscreen command (usually F11).');
        }
    } catch (error) {
        alert('Use your browser’s fullscreen command (usually F11).');
    }
}

// 06. Team photos: use the path in data-photo; keep initials if absent
function loadTeamPhotos() {
    document.querySelectorAll('.team-avatar').forEach((avatar) => {
        const initials = document.createElement('span');
        initials.className = 'initials';
        initials.textContent = avatar.textContent.trim();
        avatar.replaceChildren(initials);

        const photo = document.createElement('img');
        photo.alt = avatar.dataset.alt || '';
        photo.hidden = true;
        photo.addEventListener('load', () => {
            photo.hidden = false;
            initials.hidden = true;
        });
        photo.addEventListener('error', () => {
            photo.hidden = true;
            initials.hidden = false;
        });
        avatar.append(photo);
        photo.src = avatar.dataset.photo;
    });
}

// 07. Keyboard shortcuts
function handleKeyboard(event) {
    if (event.ctrlKey || event.altKey || event.metaKey) return;

    if (event.key === 'Escape') {
        if (overview.classList.contains('open')) toggleOverview(false);
        return;
    }

    switch (event.key.toLowerCase()) {
        case 'o':
            toggleOverview();
            return;
        case 'f':
            toggleFullscreen();
            return;
    }

    if (overview.classList.contains('open')) return;
    const forward = ['ArrowRight', 'ArrowDown', 'PageDown'];
    const backward = ['ArrowLeft', 'ArrowUp', 'PageUp'];

    if (forward.includes(event.key) || (event.key === ' ' && event.target.tagName !== 'BUTTON')) {
        event.preventDefault();
        goToSlide(currentSlide + 1);
    } else if (backward.includes(event.key)) {
        event.preventDefault();
        goToSlide(currentSlide - 1);
    } else if (event.key === 'Home') {
        event.preventDefault();
        goToSlide(0);
    } else if (event.key === 'End') {
        event.preventDefault();
        goToSlide(slides.length - 1);
    }
}

// 08. Bind controls and initialise (script is loaded with defer)
function initialisePresentation() {
    createNavigation();
    loadTeamPhotos();
    previousButton.addEventListener('click', () => goToSlide(currentSlide - 1));
    nextButton.addEventListener('click', () => goToSlide(currentSlide + 1));
    byId('overviewBtn').addEventListener('click', () => toggleOverview());
    byId('closeOverview').addEventListener('click', () => toggleOverview(false));
    byId('fullBtn').addEventListener('click', toggleFullscreen);
    document.addEventListener('keydown', handleKeyboard);
    goToSlide(0);
}

initialisePresentation();
