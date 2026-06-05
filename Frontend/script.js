// --- 1. Terminal Typing Simulation Mechanism ---
const stringsToType = ["Scalable Software Systems.", "Stunning UI/UX Interfaces.", "Next-Gen Web Experiences."];
let stringIndex = 0;
let charIndex = 0;
let isDeleting = false;
const typingSpeed = 100;
const eraseSpeed = 50;
const holdDelay = 2000;

function typeEffect() {
    const targetElement = document.getElementById("typing-text");
    if (!targetElement) return;

    const currentString = stringsToType[stringIndex];
    
    if (isDeleting) {
        targetElement.textContent = currentString.substring(0, charIndex - 1);
        charIndex--;
    } else {
        targetElement.textContent = currentString.substring(0, charIndex + 1);
        charIndex++;
    }

    if (!isDeleting && charIndex === currentString.length) {
        setTimeout(() => isDeleting = true, holdDelay);
    } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        stringIndex = (stringIndex + 1) % stringsToType.length;
    }

    setTimeout(typeEffect, isDeleting ? eraseSpeed : typingSpeed);
}

// --- 2. Interactive Particle Node Web System ---
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');

let particlesArray = [];
const numberOfParticles = 65;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 1.5 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.4;
        this.speedY = (Math.random() - 0.5) * 0.4;
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;

        if (this.x > canvas.width || this.x < 0) this.speedX *= -1;
        if (this.y > canvas.height || this.y < 0) this.speedY *= -1;
    }
    draw() {
        ctx.fillStyle = 'rgba(0, 242, 254, 0.25)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function initParticles() {
    particlesArray = [];
    for (let i = 0; i < numberOfParticles; i++) {
        particlesArray.push(new Particle());
    }
}

function connectParticles() {
    let opacityValue = 1;
    for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a; b < particlesArray.length; b++) {
            let dx = particlesArray[a].x - particlesArray[b].x;
            let dy = particlesArray[a].y - particlesArray[b].y;
            let distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 150) {
                opacityValue = 1 - (distance / 150);
                ctx.strokeStyle = `rgba(79, 172, 254, ${opacityValue * 0.12})`;
                ctx.lineWidth = 0.8;
                ctx.beginPath();
                ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                ctx.stroke();
            }
        }
    }
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
        particlesArray[i].draw();
    }
    connectParticles();
    requestAnimationFrame(animateParticles);
}

// --- 3. Dynamic Section Navigation Highlighting ---
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-links a');

function activeMenuTracker() {
    let currentSectionId = "";
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        if (pageYOffset >= sectionTop - 120) {
            currentSectionId = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').includes(currentSectionId)) {
            link.classList.add('active');
        }
    });
}

// --- 4. Live API Data Transmission Gateway ---
document.getElementById('contact-form')?.addEventListener('submit', async (e) => {
    e.preventDefault(); // Prevents the webpage from refreshing
    
    const submitBtn = e.target.querySelector('button');
    const originalText = submitBtn.textContent;
    
    // UI Visual status transmission indicator
    submitBtn.textContent = "TRANSMITTING...";
    submitBtn.disabled = true;

    // Collect data packets from form inputs
    const payload = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        message: document.getElementById('message').value
    };

    try {
        // Send payload data directly to your Node.js server pipeline
        const response = await fetch('http://localhost:5000/api/transmit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (response.ok) {
            alert(`📡 System Response: ${data.message}\nTransaction ID: ${data.transactionId}`);
            e.target.reset(); // Clear input boxes automatically on success
        } else {
            alert(`⚠️ Routing Interrupted: ${data.error}`);
        }
    } catch (error) {
        alert("🚨 Critical Connection Failure: Could not reach the Node.js backend pipeline.");
    } finally {
        // Restore button state
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
});

// Initialize components when the DOM is ready
document.addEventListener("DOMContentLoaded", () => {
    typeEffect();
    initParticles();
    animateParticles();
    window.addEventListener('scroll', activeMenuTracker);
});