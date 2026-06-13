/**
 * Task 01 - Responsive Landing Page JS Logic
 * Contains interactive navigation, scrollspy, reveal animations, and particle background.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // ==========================================================================
    // NAVBAR SCROLL EFFECT
    // ==========================================================================
    const header = document.getElementById('main-header');
    
    const handleNavbarScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };
    
    // Check initial scroll position on load
    handleNavbarScroll();
    window.addEventListener('scroll', handleNavbarScroll, { passive: true });

    // ==========================================================================
    // MOBILE HAMBURGER MENU TOGGLE
    // ==========================================================================
    const menuToggle = document.getElementById('menu-toggle');
    const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');
    const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
    const mobileCtaBtn = document.getElementById('mob-cta-btn');

    const toggleMobileMenu = () => {
        const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
        menuToggle.setAttribute('aria-expanded', !isExpanded);
        menuToggle.classList.toggle('active');
        
        if (!isExpanded) {
            mobileMenuOverlay.classList.add('open');
            mobileMenuOverlay.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden'; // Stop page scrolling under menu
        } else {
            mobileMenuOverlay.classList.remove('open');
            mobileMenuOverlay.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        }
    };

    menuToggle.addEventListener('click', toggleMobileMenu);

    // Close menu when clicking a link or CTA
    const closeMobileMenu = () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.classList.remove('active');
        mobileMenuOverlay.classList.remove('open');
        mobileMenuOverlay.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    };

    mobileNavItems.forEach(item => {
        item.addEventListener('click', closeMobileMenu);
    });

    if (mobileCtaBtn) {
        mobileCtaBtn.addEventListener('click', closeMobileMenu);
    }

    // Close mobile menu if window is resized to desktop size
    window.addEventListener('resize', () => {
        if (window.innerWidth >= 992) {
            closeMobileMenu();
        }
    });

    // ==========================================================================
    // INTERSECTION OBSERVER - SCROLLSPY (ACTIVE NAV LINK HIGHLIGHT)
    // ==========================================================================
    const sections = document.querySelectorAll('section');
    const navItems = document.querySelectorAll('.nav-item');

    const scrollspyOptions = {
        root: null, // Viewport
        rootMargin: '-20% 0px -50% 0px', // Trigger when sections occupy middle viewport
        threshold: 0
    };

    const scrollspyObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const activeId = entry.target.getAttribute('id');
                
                // Highlight Desktop Navigation
                navItems.forEach(item => {
                    const href = item.getAttribute('href');
                    if (href === `#${activeId}`) {
                        item.classList.add('active');
                        item.setAttribute('aria-current', 'page');
                    } else {
                        item.classList.remove('active');
                        item.removeAttribute('aria-current');
                    }
                });

                // Highlight Mobile Navigation
                mobileNavItems.forEach(item => {
                    const href = item.getAttribute('href');
                    if (href === `#${activeId}`) {
                        item.classList.add('active');
                    } else {
                        item.classList.remove('active');
                    }
                });
            }
        });
    }, scrollspyOptions);

    sections.forEach(section => {
        scrollspyObserver.observe(section);
    });

    // ==========================================================================
    // INTERSECTION OBSERVER - SCROLL REVEAL ANIMATIONS
    // ==========================================================================
    const revealElements = document.querySelectorAll('.reveal-element');

    const revealOptions = {
        root: null,
        rootMargin: '0px 0px -80px 0px', // Trigger slightly before element enters screen
        threshold: 0.05
    };

    // Stagger items helper in lists/grids
    const applyStaggerDelay = () => {
        const grids = document.querySelectorAll('.features-grid, .services-grid');
        grids.forEach(grid => {
            const items = grid.querySelectorAll('.reveal-element');
            items.forEach((item, index) => {
                item.classList.add(`reveal-delay-${(index % 3) + 1}`);
            });
        });
    };
    applyStaggerDelay();

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-visible');
                observer.unobserve(entry.target); // Reveal only once
            }
        });
    }, revealOptions);

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });

    // ==========================================================================
    // PARTICLE BACKGROUND SYSTEM (HTML5 CANVAS)
    // ==========================================================================
    const canvas = document.getElementById('particle-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particles = [];
        let animationFrameId;

        // Interaction state
        const mouse = {
            x: null,
            y: null,
            radius: 120 // Interaction boundary radius
        };

        // Track screen size
        const setCanvasSize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            initParticles();
        };

        // Dynamic particle counts depending on width (performance focus)
        const getParticleCount = () => {
            if (window.innerWidth < 768) return 30;
            if (window.innerWidth < 1200) return 60;
            return 90;
        };

        // Track mouse movement
        window.addEventListener('mousemove', (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        });

        window.addEventListener('mouseleave', () => {
            mouse.x = null;
            mouse.y = null;
        });

        // Particle Class definition
        class Particle {
            constructor() {
                this.reset();
                // Randomize starting location on load
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
            }

            reset() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.radius = Math.random() * 1.5 + 1;
                // Speeds
                this.vx = (Math.random() - 0.5) * 0.4;
                this.vy = (Math.random() - 0.5) * 0.4;
                this.baseAlpha = Math.random() * 0.4 + 0.15;
                this.alpha = this.baseAlpha;
            }

            update() {
                // Constrain speeds inside canvas boundaries
                this.x += this.vx;
                this.y += this.vy;

                // Screen boundaries bounce/wrap with clamping to prevent getting stuck
                if (this.x < 0) {
                    this.x = 0;
                    this.vx = Math.abs(this.vx);
                } else if (this.x > canvas.width) {
                    this.x = canvas.width;
                    this.vx = -Math.abs(this.vx);
                }
                
                if (this.y < 0) {
                    this.y = 0;
                    this.vy = Math.abs(this.vy);
                } else if (this.y > canvas.height) {
                    this.y = canvas.height;
                    this.vy = -Math.abs(this.vy);
                }

                // Interactive repulsion force from user mouse cursor
                if (mouse.x !== null && mouse.y !== null) {
                    const dx = this.x - mouse.x;
                    const dy = this.y - mouse.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < mouse.radius) {
                        const force = (mouse.radius - distance) / mouse.radius;
                        const angle = Math.atan2(dy, dx);
                        
                        // Push away gently
                        this.x += Math.cos(angle) * force * 1.5;
                        this.y += Math.sin(angle) * force * 1.5;
                        this.alpha = Math.min(0.8, this.baseAlpha + force * 0.4);
                    } else {
                        // Slowly interpolate back to original opacity
                        if (this.alpha > this.baseAlpha) {
                            this.alpha -= 0.01;
                        }
                    }
                } else {
                    if (this.alpha > this.baseAlpha) {
                        this.alpha -= 0.01;
                    }
                }
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 255, 255, ${this.alpha})`;
                ctx.fill();
            }
        }

        // Initialize particles
        const initParticles = () => {
            particles = [];
            const count = getParticleCount();
            for (let i = 0; i < count; i++) {
                particles.push(new Particle());
            }
        };

        // Draw connecting networks (constellation nodes)
        const drawConnections = () => {
            const maxDistance = 110;
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const p1 = particles[i];
                    const p2 = particles[j];
                    const dx = p1.x - p2.x;
                    const dy = p1.y - p2.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < maxDistance) {
                        // Dynamic opacity based on distance
                        const opacity = (1 - distance / maxDistance) * 0.12;
                        ctx.beginPath();
                        ctx.moveTo(p1.x, p1.y);
                        ctx.lineTo(p2.x, p2.y);
                        // Subtle gradient stroke style between points
                        ctx.strokeStyle = `rgba(139, 92, 246, ${opacity})`;
                        ctx.lineWidth = 0.8;
                        ctx.stroke();
                    }
                }
            }
        };

        // Core animation loop
        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Render and update nodes
            particles.forEach(particle => {
                particle.update();
                particle.draw();
            });

            // Render networks
            drawConnections();

            animationFrameId = requestAnimationFrame(animate);
        };

        // Setup resize support with basic debounce/throttle check
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                setCanvasSize();
            }, 150);
        });

        // Start system
        setCanvasSize();
        animate();
    }
});
