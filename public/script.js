/* ==========================================================================
   แผนกเทคโนโลยีสารสนเทศ วิทยาลัยอาชีวนครศรีธรรมราช
   Features: Particle Background, IT Terminal Simulator, Skill & Credit Estimator, 3D Tilt, Page Router
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initCanvas();
    initRouter();
    initTerminal();
    initSkillCalculator();
    initTiltEffect();
    initStatsCounter();
    initTechFilter();
    initFormHandlers();
});

/* --- 1. THEME SWITCHER --- */
function initTheme() {
    const themeBtn = document.getElementById('themeToggle');
    const savedTheme = localStorage.getItem('theme') || 'dark';

    if (savedTheme === 'light') {
        document.documentElement.setAttribute('data-theme', 'light');
        if (themeBtn) themeBtn.innerHTML = '☀️';
    } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        if (themeBtn) themeBtn.innerHTML = '🌙';
    }

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';

            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);

            themeBtn.innerHTML = newTheme === 'light' ? '☀️' : '🌙';
            showToast(`เปิดใช้งาน ${newTheme === 'light' ? 'Light Mode' : 'Dark Mode'}`);
        });
    }
}

/* --- 2. CANVAS PARTICLE NETWORK BACKGROUND --- */
function initCanvas() {
    const canvas = document.getElementById('bgCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    const particles = [];
    const particleCount = Math.min(Math.floor(width / 20), 60);
    const mouse = { x: null, y: null, radius: 150 };

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.x;
        mouse.y = e.y;
    });

    for (let i = 0; i < particleCount; i++) {
        particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.8,
            vy: (Math.random() - 0.5) * 0.8,
            radius: Math.random() * 2 + 1,
            color: 'rgba(56, 189, 248, 0.4)'
        });
    }

    function animate() {
        requestAnimationFrame(animate);
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
            let p = particles[i];
            p.x += p.vx;
            p.y += p.vy;

            if (p.x < 0 || p.x > width) p.vx *= -1;
            if (p.y < 0 || p.y > height) p.vy *= -1;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.fill();

            // Connect lines
            for (let j = i + 1; j < particles.length; j++) {
                let p2 = particles[j];
                let dist = Math.hypot(p.x - p2.x, p.y - p2.y);
                if (dist < 120) {
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.strokeStyle = `rgba(56, 189, 248, ${0.2 * (1 - dist / 120)})`;
                    ctx.lineWidth = 0.6;
                    ctx.stroke();
                }
            }

            // Mouse interaction
            if (mouse.x && mouse.y) {
                let mDist = Math.hypot(p.x - mouse.x, p.y - mouse.y);
                if (mDist < mouse.radius) {
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.strokeStyle = `rgba(99, 102, 241, ${0.4 * (1 - mDist / mouse.radius)})`;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        }
    }
    animate();
}

/* --- 3. PAGE ROUTER & TAB SWITCHER --- */
function initRouter() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.page-section');
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');

    function navigateTo(pageId) {
        sections.forEach(sec => {
            if (sec.id === pageId) {
                sec.classList.add('active');
            } else {
                sec.classList.remove('active');
            }
        });

        navLinks.forEach(link => {
            if (link.getAttribute('data-target') === pageId) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        window.location.hash = pageId;
        window.scrollTo({ top: 0, behavior: 'smooth' });

        if (navMenu) navMenu.classList.remove('active');
    }

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = link.getAttribute('data-target');
            if (target) navigateTo(target);
        });
    });

    // Mobile Hamburger Toggle
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }

    // Check URL Hash on load
    const currentHash = window.location.hash.replace('#', '');
    if (currentHash && document.getElementById(currentHash)) {
        navigateTo(currentHash);
    }
}

/* --- 4. IT NVK TERMINAL SIMULATOR --- */
function initTerminal() {
    const terminalBody = document.getElementById('terminalBody');
    const terminalInput = document.getElementById('terminalInput');
    if (!terminalBody || !terminalInput) return;

    const commands = {
        'help': () => `คำสั่งที่ใช้งานได้:<br>
&nbsp;&nbsp;<span style="color:#38bdf8">curriculum</span>&nbsp;- แสดงหลักสูตรที่เปิดสอนในแผนกไอที<br>
&nbsp;&nbsp;<span style="color:#38bdf8">skills</span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- แสดงทักษะความสามารถหลัก (Web, Cloud, Network)<br>
&nbsp;&nbsp;<span style="color:#38bdf8">facilities</span>&nbsp;- แสดงห้องปฏิบัติการคอมพิวเตอร์และอุปกรณ์<br>
&nbsp;&nbsp;<span style="color:#38bdf8">contact</span>&nbsp;&nbsp;&nbsp;&nbsp;- ข้อมูลการติดต่อวิทยาลัยอาชีวนครศรีธรรมราช<br>
&nbsp;&nbsp;<span style="color:#38bdf8">clear</span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- ล้างหน้าจอ Terminal`,

        'curriculum': () => `<span style="color:#10b981">🎓 หลักสูตรที่เปิดสอน (แผนกเทคโนโลยีสารสนเทศ):</span><br>
1. <span style="color:#38bdf8">ปวช. เทคโนโลยีสารสนเทศ</span> (3 ปี) - เน้นการเขียนโปรแกรม เครือข่าย และระบบปฏิบัติการ<br>
2. <span style="color:#38bdf8">ปวส. เทคโนโลยีสารสนเทศ</span> (2 ปี) - เน้น Full-Stack Web Development, Cloud & Docker Solutions`,

        'skills': () => `<span style="color:#a855f7">💻 IT NVK Skill Matrix:</span><br>
- Frontend: HTML5, CSS3, JavaScript (ES6+), Responsive Design<br>
- Backend & DB: Node.js, Express, MySQL, MongoDB<br>
- Cloud & DevOps: Docker, Containerization, Linux Administration, Network Infrastructure`,

        'facilities': () => `<span style="color:#10b981">🖥️ ห้องปฏิบัติการ แผนกเทคโนโลยีสารสนเทศ:</span><br>
- ห้องปฏิบัติการคอมพิวเตอร์ความเร็วสูง 4 ห้อง (200+ เครื่อง)<br>
- ห้องปฏิบัติการระบบเครือข่ายและ CISCO Network Lab<br>
- ห้องปฏิบัติการ Software Development & IoT Studio`,

        'contact': () => `<span style="color:#f59e0b">📍 วิทยาลัยอาชีวนครศรีธรรมราช (Nakhon Si Thammarat Vocational College)</span><br>
แผนกเทคโนโลยีสารสนเทศ อาคารปฏิบัติการคอมพิวเตอร์<br>
โทรศัพท์: 075-356-XXX | อีเมล: it@nvk.ac.th`,

        'clear': () => {
            terminalBody.innerHTML = '';
            return null;
        }
    };

    function appendOutput(html) {
        if (!html) return;
        const line = document.createElement('div');
        line.className = 'terminal-output';
        line.innerHTML = html;
        terminalBody.appendChild(line);
        terminalBody.scrollTop = terminalBody.scrollHeight;
    }

    terminalInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const val = terminalInput.value.trim().toLowerCase();
            if (!val) return;

            // Render prompt line
            const promptLine = document.createElement('div');
            promptLine.className = 'terminal-line';
            promptLine.innerHTML = `<span class="terminal-prompt">student@it-nvk:~$</span> ${terminalInput.value}`;
            terminalBody.appendChild(promptLine);

            if (commands[val]) {
                const res = commands[val]();
                if (res) appendOutput(res);
            } else {
                appendOutput(`<span style="color:#ef4444">zsh: command not found: ${val}. พิมพ์ 'help' เพื่อดูคำสั่ง</span>`);
            }

            terminalInput.value = '';
            terminalBody.scrollTop = terminalBody.scrollHeight;
        }
    });
}

/* --- 5. INTERACTIVE IT SKILL & CREDIT CALCULATOR --- */
function initSkillCalculator() {
    const serversSlider = document.getElementById('serversRange');
    const budgetSlider = document.getElementById('budgetRange');
    const serversVal = document.getElementById('serversVal');
    const budgetVal = document.getElementById('budgetVal');
    const savingsVal = document.getElementById('savingsVal');
    const fillBar = document.getElementById('resultBarFill');

    if (!serversSlider || !budgetSlider) return;

    function updateMath() {
        const semester = parseInt(serversSlider.value);
        const hoursPerWeek = parseInt(budgetSlider.value);

        if (serversVal) serversVal.textContent = `${semester} ภาคเรียน`;
        if (budgetVal) budgetVal.textContent = `${hoursPerWeek} ชม./สัปดาห์`;

        const totalHours = semester * 18 * hoursPerWeek;
        const projectsCompleted = Math.floor(totalHours / 60);
        const skillMastery = Math.min(Math.round((totalHours / 1500) * 100), 100);

        if (savingsVal) {
            savingsVal.textContent = `${totalHours.toLocaleString()} ชม. (${projectsCompleted} โครงงานไอที)`;
        }
        if (fillBar) {
            fillBar.style.width = `${skillMastery}%`;
        }
    }

    serversSlider.addEventListener('input', updateMath);
    budgetSlider.addEventListener('input', updateMath);
    updateMath();
}

/* --- 6. 3D MAGNETIC CARD TILT --- */
function initTiltEffect() {
    const tiltCards = document.querySelectorAll('.tilt-card');

    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -10;
            const rotateY = ((x - centerX) / centerX) * 10;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
        });
    });
}

/* --- 7. ANIMATED STATS COUNTER --- */
function initStatsCounter() {
    const statNumbers = document.querySelectorAll('.stat-number');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const endVal = parseFloat(target.getAttribute('data-count'));
                const suffix = target.getAttribute('data-suffix') || '';

                let startVal = 0;
                const duration = 2000;
                const stepTime = 30;
                const steps = duration / stepTime;
                const increment = endVal / steps;

                const timer = setInterval(() => {
                    startVal += increment;
                    if (startVal >= endVal) {
                        target.textContent = (Number.isInteger(endVal) ? endVal : endVal.toFixed(2)) + suffix;
                        clearInterval(timer);
                    } else {
                        target.textContent = (Number.isInteger(endVal) ? Math.floor(startVal) : startVal.toFixed(1)) + suffix;
                    }
                }, stepTime);

                observer.unobserve(target);
            }
        });
    }, { threshold: 0.5 });

    statNumbers.forEach(num => observer.observe(num));
}

/* --- 8. TECH MATRIX FILTER --- */
function initTechFilter() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const techItems = document.querySelectorAll('.tech-item');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const category = btn.getAttribute('data-filter');

            techItems.forEach(item => {
                if (category === 'all' || item.getAttribute('data-category') === category) {
                    item.style.display = 'block';
                    item.style.opacity = '1';
                } else {
                    item.style.display = 'none';
                    item.style.opacity = '0';
                }
            });
        });
    });
}

/* --- 9. MODAL & FORM HANDLERS --- */
function initFormHandlers() {
    const modalOverlay = document.getElementById('quoteModal');
    const openBtns = document.querySelectorAll('.open-quote-modal');
    const closeBtn = document.getElementById('closeModal');
    const quoteForm = document.getElementById('quoteForm');
    const contactForm = document.getElementById('contactForm');

    openBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (modalOverlay) modalOverlay.classList.add('active');
        });
    });

    if (closeBtn && modalOverlay) {
        closeBtn.addEventListener('click', () => {
            modalOverlay.classList.remove('active');
        });

        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) modalOverlay.classList.remove('active');
        });
    }

    if (quoteForm) {
        quoteForm.addEventListener('submit', (e) => {
            e.preventDefault();
            showToast('✔ ส่งข้อมูลการสมัคร / ติดต่อแผนกเรียบร้อยแล้ว');
            if (modalOverlay) modalOverlay.classList.remove('active');
            quoteForm.reset();
        });
    }

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            showToast('✔ ขอบคุณสำหรับการติดต่อ! ได้รับข้อความเรียบร้อยแล้ว');
            contactForm.reset();
        });
    }
}

/* --- 10. TOAST NOTIFICATION UTILITY --- */
function showToast(msg) {
    let container = document.getElementById('toastContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toastContainer';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = msg;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}
