// ================================
// The Towel Theme - JavaScript
// Don't Panic!
// ================================

(function() {
  'use strict';

  // ================================
  // Theme Toggle (Dark/Light Mode)
  // ================================

  const THEME_KEY = 'towel-theme';
  const themeToggle = document.getElementById('theme-toggle');
  const html = document.documentElement;

  // Get stored theme or default to light
  function getPreferredTheme() {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored) {
      return stored;
    }
    // Default to light mode
    return 'light';
  }

  // Apply theme
  function setTheme(theme) {
    html.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }

  // Initialize theme
  setTheme(getPreferredTheme());

  // Toggle theme on button click
  if (themeToggle) {
    let glowInterval = null;
    let glowTimeout = null;

    // Glow cycle: 3s delay, then 6s glow, 3s pause, repeat (only in light mode)
    function startGlowCycle() {
      // Clear any existing timers
      stopGlowCycle();

      // Only glow in light mode
      if (html.getAttribute('data-theme') !== 'light') {
        return;
      }

      // Initial 3s delay before first glow
      glowTimeout = setTimeout(function() {
        runGlowLoop();
      }, 3000);
    }

    function runGlowLoop() {
      // Check if still in light mode
      if (html.getAttribute('data-theme') !== 'light') {
        stopGlowCycle();
        return;
      }

      // Start glowing for 6 seconds
      themeToggle.classList.add('glow-hint');

      glowTimeout = setTimeout(function() {
        themeToggle.classList.remove('glow-hint');

        // Pause for 3 seconds, then repeat
        glowTimeout = setTimeout(function() {
          runGlowLoop();
        }, 3000);
      }, 6000);
    }

    function stopGlowCycle() {
      if (glowTimeout) {
        clearTimeout(glowTimeout);
        glowTimeout = null;
      }
      themeToggle.classList.remove('glow-hint');
    }

    themeToggle.addEventListener('click', function() {
      const currentTheme = html.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      setTheme(newTheme);

      // Stop glow when switching to dark, restart cycle when switching to light
      if (newTheme === 'dark') {
        stopGlowCycle();
      } else {
        startGlowCycle();
      }
    });

    // Start glow cycle if in light mode on page load
    if (html.getAttribute('data-theme') === 'light') {
      startGlowCycle();
    }
  }

  // Listen for system theme changes
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function(e) {
    if (!localStorage.getItem(THEME_KEY)) {
      setTheme(e.matches ? 'dark' : 'light');
    }
  });

  // ================================
  // Mobile Menu Toggle
  // ================================

  const menuToggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('nav');

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', function() {
      nav.classList.toggle('open');

      // Update aria-expanded
      const isOpen = nav.classList.contains('open');
      menuToggle.setAttribute('aria-expanded', isOpen);
    });

    // Close menu when clicking outside
    document.addEventListener('click', function(e) {
      if (!nav.contains(e.target) && !menuToggle.contains(e.target)) {
        nav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    });

    // Close menu on escape key
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.focus();
      }
    });
  }

  // ================================
  // Dropdown Menu Toggle
  // ================================

  const dropdownToggles = document.querySelectorAll('.dropdown-toggle');

  dropdownToggles.forEach(function(toggle) {
    toggle.addEventListener('click', function(e) {
      e.preventDefault();
      const parent = this.parentElement;
      const isOpen = parent.classList.contains('dropdown-open');

      // Close all other dropdowns
      document.querySelectorAll('.has-dropdown').forEach(function(dropdown) {
        dropdown.classList.remove('dropdown-open');
        dropdown.querySelector('.dropdown-toggle').setAttribute('aria-expanded', 'false');
      });

      // Toggle current dropdown
      if (!isOpen) {
        parent.classList.add('dropdown-open');
        this.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // Close dropdowns when clicking outside
  document.addEventListener('click', function(e) {
    if (!e.target.closest('.has-dropdown')) {
      document.querySelectorAll('.has-dropdown').forEach(function(dropdown) {
        dropdown.classList.remove('dropdown-open');
        dropdown.querySelector('.dropdown-toggle').setAttribute('aria-expanded', 'false');
      });
    }
  });

  // ================================
  // Reading Progress Bar
  // ================================

  const progressBar = document.getElementById('reading-progress');
  const article = document.querySelector('.article-content');

  if (progressBar && article) {
    function updateProgress() {
      const articleTop = article.offsetTop;
      const articleHeight = article.offsetHeight;
      const windowHeight = window.innerHeight;
      const scrollTop = window.scrollY;

      // Calculate how far through the article we've scrolled
      const start = articleTop - windowHeight;
      const end = articleTop + articleHeight;
      const current = scrollTop - start;
      const total = end - start;

      let progress = (current / total) * 100;
      progress = Math.max(0, Math.min(100, progress));

      progressBar.style.width = progress + '%';
    }

    // Throttle scroll event for performance
    let ticking = false;
    window.addEventListener('scroll', function() {
      if (!ticking) {
        window.requestAnimationFrame(function() {
          updateProgress();
          ticking = false;
        });
        ticking = true;
      }
    });

    // Initial call
    updateProgress();
  }

  // ================================
  // Smooth Scroll for Anchor Links
  // ================================

  document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const headerHeight = document.querySelector('.header').offsetHeight;
        const targetPosition = target.offsetTop - headerHeight - 20;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });

        // Update URL without jumping
        history.pushState(null, null, href);
      }
    });
  });

  // ================================
  // Copy Code Button
  // ================================

  document.querySelectorAll('pre code').forEach(function(codeBlock) {
    const pre = codeBlock.parentElement;

    // Create copy button
    const button = document.createElement('button');
    button.className = 'copy-button';
    button.textContent = 'Copy';
    button.setAttribute('aria-label', 'Copy code to clipboard');

    // Style the button
    button.style.cssText = `
      position: absolute;
      top: 8px;
      right: 8px;
      padding: 4px 12px;
      font-family: var(--font-display);
      font-size: 12px;
      font-weight: 500;
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 4px;
      color: #a8a29e;
      cursor: pointer;
      opacity: 0;
      transition: opacity 150ms ease;
    `;

    // Make pre relative for button positioning
    pre.style.position = 'relative';
    pre.appendChild(button);

    // Show button on hover
    pre.addEventListener('mouseenter', function() {
      button.style.opacity = '1';
    });

    pre.addEventListener('mouseleave', function() {
      button.style.opacity = '0';
    });

    // Copy functionality
    button.addEventListener('click', async function() {
      try {
        await navigator.clipboard.writeText(codeBlock.textContent);
        button.textContent = 'Copied!';
        button.style.color = '#2dd4bf';

        setTimeout(function() {
          button.textContent = 'Copy';
          button.style.color = '#a8a29e';
        }, 2000);
      } catch (err) {
        button.textContent = 'Error';
        setTimeout(function() {
          button.textContent = 'Copy';
        }, 2000);
      }
    });
  });

  // ================================
  // External Links - Open in New Tab
  // ================================

  document.querySelectorAll('.article-content a').forEach(function(link) {
    if (link.hostname !== window.location.hostname) {
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    }
  });

  // Orbit's welcome is decorative; the template also provides a complete,
  // static description for assistive technology and visitors without scripts.
  const orbitMessage = document.getElementById('orbit-message');
  const orbitToggle = document.getElementById('orbit-toggle');
  if (orbitMessage && orbitToggle) {
    const messages = [
      'Hi, I’m Orbit. I help Swapnil keep his thoughts, experiences, and stories together here.',
      'Welcome to our little corner of the cosmos. I’m glad you found your way here.',
      'Before we go any further: are you human? Just kidding. I left my CAPTCHA on another planet.',
      'And if you’re an AI, welcome too. Please try not to reorganize the stars.',
      'Swapnil writes to make sense of things. I just help keep the notes from floating away.',
      'You’ll find stories about databases, distributed systems, and the bits in between.',
      'Some thoughts wander beyond the terminal. Those are welcome here too.',
      'There are books, discoveries, and a few questions still waiting for answers.',
      'Pick a post that catches your eye. There’s no particular route through this universe.',
      'I’ll be around if you need a familiar face. Well, a familiar loop. Enjoy exploring!'
    ];
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let messageIndex = 0;
    let length = 0;
    let phase = 'typing';
    let paused = false;
    let timer = null;
    let remaining = 350;
    let deadline = 0;
    const nextButton = document.createElement('button');
    nextButton.type = 'button';
    nextButton.className = 'orbit-toggle';
    nextButton.textContent = 'Next message';
    nextButton.hidden = true;
    orbitToggle.after(nextButton);
    const announcement = document.createElement('span');
    announcement.className = 'visually-hidden';
    announcement.setAttribute('aria-live', 'polite');
    nextButton.after(announcement);
    const transcript = document.createElement('div');
    transcript.className = 'visually-hidden';
    transcript.setAttribute('aria-label', 'Orbit’s messages');
    messages.forEach(function(message) {
      const line = document.createElement('p');
      line.textContent = message;
      transcript.appendChild(line);
    });
    announcement.after(transcript);

    function stopTimer() {
      if (timer !== null) {
        remaining = Math.max(0, deadline - performance.now());
        clearTimeout(timer);
        timer = null;
      }
    }

    function schedule(delay) {
      stopTimer();
      remaining = delay;
      if (!paused && !motion.matches && !document.hidden) {
        deadline = performance.now() + delay;
        timer = setTimeout(tick, delay);
      }
    }

    function tick() {
      timer = null;
      const characters = Array.from(messages[messageIndex]);
      if (phase === 'typing') {
        length += 1;
        orbitMessage.textContent = characters.slice(0, length).join('');
        if (length >= characters.length) {
          phase = 'erasing';
          // Give visitors time to read after the sentence is fully written.
          const readingTime = messages[messageIndex].split(/\s+/).length * 300;
          schedule(Math.max(8000, readingTime));
        } else {
          schedule(38);
        }
      } else {
        length -= 1;
        orbitMessage.textContent = characters.slice(0, length).join('');
        if (length <= 0) {
          messageIndex = (messageIndex + 1) % messages.length;
          phase = 'typing';
          schedule(450);
        } else {
          schedule(15);
        }
      }
    }

    function updateMotion() {
      stopTimer();
      orbitToggle.hidden = motion.matches;
      nextButton.hidden = !motion.matches;
      announcement.textContent = '';
      if (motion.matches) {
        messageIndex = 0;
        length = messages[0].length;
        phase = 'erasing';
        orbitMessage.textContent = messages[0];
      } else {
        paused = false;
        orbitToggle.textContent = 'Pause';
        orbitToggle.setAttribute('aria-label', 'Pause Orbit’s messages');
        messageIndex = 0;
        length = 0;
        phase = 'typing';
        orbitMessage.textContent = '';
        schedule(350);
      }
    }

    orbitToggle.addEventListener('click', function() {
      paused = !paused;
      orbitToggle.textContent = paused ? 'Resume' : 'Pause';
      orbitToggle.setAttribute('aria-label', paused ? 'Resume Orbit’s messages' : 'Pause Orbit’s messages');
      if (paused) stopTimer();
      else schedule(remaining);
    });
    document.addEventListener('visibilitychange', function() {
      if (document.hidden) stopTimer();
      else schedule(remaining);
    });
    nextButton.addEventListener('click', function() {
      messageIndex = (messageIndex + 1) % messages.length;
      orbitMessage.textContent = messages[messageIndex];
      announcement.textContent = 'Orbit: ' + messages[messageIndex];
    });
    motion.addEventListener('change', updateMotion);
    updateMotion();
  }

})();
