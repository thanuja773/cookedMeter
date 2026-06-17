document.addEventListener('DOMContentLoaded', () => {
    
    // Inject SVG Gradient for the Gauge
    const svg = document.querySelector('.gauge-svg');
    if(svg) {
        const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
        const linearGradient = document.createElementNS("http://www.w3.org/2000/svg", "linearGradient");
        linearGradient.setAttribute("id", "gradient");
        linearGradient.setAttribute("x1", "0%");
        linearGradient.setAttribute("y1", "0%");
        linearGradient.setAttribute("x2", "100%");
        linearGradient.setAttribute("y2", "0%");
        
        const stop1 = document.createElementNS("http://www.w3.org/2000/svg", "stop");
        stop1.setAttribute("offset", "0%");
        stop1.setAttribute("stop-color", "#8b5cf6"); // Primary
        
        const stop2 = document.createElementNS("http://www.w3.org/2000/svg", "stop");
        stop2.setAttribute("offset", "50%");
        stop2.setAttribute("stop-color", "#f97316"); // Secondary
        
        const stop3 = document.createElementNS("http://www.w3.org/2000/svg", "stop");
        stop3.setAttribute("offset", "100%");
        stop3.setAttribute("stop-color", "#ec4899"); // Tertiary

        linearGradient.appendChild(stop1);
        linearGradient.appendChild(stop2);
        linearGradient.appendChild(stop3);
        defs.appendChild(linearGradient);
        svg.insertBefore(defs, svg.firstChild);
        
        // Apply gradient to fill
        document.querySelector('.gauge-fill').style.stroke = "url(#gradient)";
    }

    // Gauge Initial Animation
    setTimeout(() => {
        const needle = document.querySelector('.gauge-needle');
        const fill = document.querySelector('.gauge-fill');
        const valText = document.getElementById('hero-gauge-val');
        
        // Target: 75%
        // Needle calculation: 0% = -90deg, 100% = 90deg, 75% = 45deg
        needle.style.transform = 'translateX(-50%) rotate(45deg)';
        
        // Fill calculation: length = 251.2
        // 75% of 251.2 is 188.4. Offset = 251.2 - 188.4 = 62.8
        fill.style.strokeDashoffset = '62.8';
        
        // Counter animation for gauge value
        let current = 0;
        const target = 75;
        const interval = setInterval(() => {
            current += 1;
            valText.innerText = current + '%';
            if(current >= target) clearInterval(interval);
        }, 1500 / target);
        
    }, 500);

    // Number Counter Animation
    const counters = document.querySelectorAll('.counter');
    const speed = 200; // lower is slower
    
    const animateCounters = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = +counter.getAttribute('data-target');
                const suffix = counter.getAttribute('data-suffix') || '';
                
                const updateCount = () => {
                    const count = +counter.innerText.replace(/,/g, '').replace(suffix, '');
                    const inc = target / speed;
                    
                    if (count < target) {
                        counter.innerText = Math.ceil(count + inc).toLocaleString() + suffix;
                        setTimeout(updateCount, 10);
                    } else {
                        counter.innerText = target.toLocaleString() + suffix;
                    }
                };
                
                updateCount();
                observer.unobserve(counter);
            }
        });
    };
    
    const counterObserver = new IntersectionObserver(animateCounters, {
        threshold: 0.5
    });
    
    counters.forEach(counter => {
        counterObserver.observe(counter);
    });

    // Quiz Logic
    const questions = [
        {
            q: "How many assignments are pending?",
            options: [
                { text: "0 (I am a liar)", val: 10 },
                { text: "1-3 (Manageable)", val: 30 },
                { text: "4-7 (Danger Zone)", val: 70 },
                { text: "Lost count", val: 100 }
            ]
        },
        {
            q: "What's your current attendance?",
            options: [
                { text: "90%+", val: 10 },
                { text: "75% (Just safe)", val: 40 },
                { text: "50% (Living on the edge)", val: 80 },
                { text: "I don't even know my schedule", val: 100 }
            ]
        },
        {
            q: "How many days until exams?",
            options: [
                { text: "More than a month", val: 10 },
                { text: "A couple of weeks", val: 40 },
                { text: "Next week", val: 70 },
                { text: "Tomorrow 💀", val: 100 }
            ]
        },
        {
            q: "How many internships have you applied for?",
            options: [
                { text: "50+", val: 10 },
                { text: "10-20", val: 30 },
                { text: "1 (Google, obviously)", val: 70 },
                { text: "What's an internship?", val: 100 }
            ]
        },
        {
            q: "How many tabs are currently open on your laptop?",
            options: [
                { text: "Under 5", val: 10 },
                { text: "Around 15", val: 40 },
                { text: "So many I only see icons", val: 80 },
                { text: "Browser crashes hourly", val: 100 }
            ]
        }
    ];

    let currentQuestionIndex = 0;
    let totalScore = 0;

    const quizQuestionEl = document.getElementById('quiz-question');
    const quizResultEl = document.getElementById('quiz-result');
    const resetBtn = document.getElementById('reset-quiz');

    const renderQuestion = () => {
        const q = questions[currentQuestionIndex];
        let html = `<h3>${q.q}</h3><div class="quiz-options">`;
        q.options.forEach((opt, idx) => {
            html += `<button class="quiz-btn" data-val="${opt.val}">${opt.text}</button>`;
        });
        html += `</div>`;
        quizQuestionEl.innerHTML = html;

        // Add event listeners
        document.querySelectorAll('.quiz-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const val = parseInt(e.target.getAttribute('data-val'));
                handleAnswer(val);
            });
        });
    };

    const handleAnswer = (val) => {
        totalScore += val;
        currentQuestionIndex++;

        // Add small animation
        quizQuestionEl.style.opacity = '0';
        setTimeout(() => {
            if(currentQuestionIndex < questions.length) {
                renderQuestion();
                quizQuestionEl.style.opacity = '1';
            } else {
                showResults();
            }
        }, 300);
    };

    const showResults = () => {
        quizQuestionEl.classList.add('hidden');
        quizResultEl.classList.remove('hidden');
        
        const finalPercentage = Math.min(100, Math.round(totalScore / questions.length));
        document.getElementById('final-score').innerText = '0%';
        
        let statusTitle = "";
        let statusDesc = "";
        
        if (finalPercentage < 30) {
            statusTitle = "Thriving 😎";
            statusDesc = "You are doing suspiciously well. Are you even a real student?";
        } else if (finalPercentage < 60) {
            statusTitle = "Medium Rare 😬";
            statusDesc = "The stress is building, but you're still holding it together... barely.";
        } else if (finalPercentage < 85) {
            statusTitle = "Well Done 💀";
            statusDesc = "Warning: Academic disaster imminent. Caffeine levels critical.";
        } else {
            statusTitle = "Legendary Cooked 🔥";
            statusDesc = "You have reached a level of academic danger previously thought impossible.";
        }
        
        document.querySelector('.status-title').innerText = statusTitle;
        document.querySelector('.status-desc').innerText = `"${statusDesc}"`;
        
        // Animate score
        let current = 0;
        const interval = setInterval(() => {
            current += 1;
            document.getElementById('final-score').innerText = current + '%';
            if(current >= finalPercentage) clearInterval(interval);
        }, 20);
    };

    resetBtn.addEventListener('click', () => {
        currentQuestionIndex = 0;
        totalScore = 0;
        quizResultEl.classList.add('hidden');
        quizQuestionEl.classList.remove('hidden');
        renderQuestion();
        quizQuestionEl.style.opacity = '1';
    });

    // Init Quiz
    renderQuestion();

    // Scroll Reveal Animation for Glass Cards
    const cards = document.querySelectorAll('.glass-card');
    const revealCards = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    };
    
    const cardObserver = new IntersectionObserver(revealCards, {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    });
    
    cards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out, box-shadow 0.3s ease, border-color 0.3s ease';
        cardObserver.observe(card);
    });
});
