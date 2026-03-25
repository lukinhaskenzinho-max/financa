document.addEventListener('DOMContentLoaded', () => {

  // === 1. Metrics Simulation (Latency & TPS) ===
  const latencyDisplay = document.getElementById('latency-display');
  const tpsDisplay = document.getElementById('tps-display');
  const streamContainer = document.getElementById('stream-container');

  function updateMetrics() {
    // Latency usually very low (under 200ms)
    // Fluctuate between 135 and 155
    const baseLatency = 142;
    const variation = Math.floor(Math.random() * 20) - 10;
    const currentLatency = baseLatency + variation;
    latencyDisplay.textContent = currentLatency + 'ms';

    if (currentLatency > 150) {
      latencyDisplay.className = 'metric-value text-neon-yellow';
    } else {
      latencyDisplay.className = 'metric-value text-neon-green';
    }

    // TPS Fluctuation
    const baseTps = 12450;
    const tpsVariation = Math.floor(Math.random() * 1000) - 500;
    const currentTps = (baseTps + tpsVariation).toLocaleString('en-US');
    tpsDisplay.textContent = currentTps;
  }

  setInterval(updateMetrics, 800);

  // Pipeline stream visual effect
  setInterval(() => {
    const particle = document.createElement('div');
    particle.className = 'stream-particle';
    particle.style.top = Math.random() * 80 + '%';
    const duration = Math.random() * 1 + 0.5; // 0.5s to 1.5s
    particle.style.animationDuration = duration + 's';
    streamContainer.appendChild(particle);

    setTimeout(() => {
      particle.remove();
    }, duration * 1000);
  }, 100);

  // === 2. Phone Clock ===
  const phoneTime = document.getElementById('phone-time');
  function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    phoneTime.textContent = `${hours}:${minutes}`;
  }
  updateClock();
  setInterval(updateClock, 60000);


  // === 3. Scatter Chart Simulation & Risk Slider ===
  const canvas = document.getElementById('scatter-chart');
  const ctx = canvas.getContext('2d');
  const slider = document.getElementById('risk-slider');
  const sliderFeedback = document.getElementById('slider-feedback');
  
  const statApproved = document.getElementById('stat-approved');
  const statBlocks = document.getElementById('stat-blocks');
  const statFalsePos = document.getElementById('stat-false-pos');

  // Colors
  const COLOR_GREEN = '#00ff66';
  const COLOR_RED = '#ff003c';
  const COLOR_YELLOW = '#ffcc00'; // False positive

  let dots = [];
  const MAX_DOTS = 100;

  function initChart() {
    dots = [];
    for(let i=0; i<MAX_DOTS; i++) {
        dots.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            age: Math.random() * 100,
            speedX: (Math.random() - 0.5) * 0.5,
            type: 'approved' // default
        });
    }
  }

  function updateChartConfig() {
    const aggressiveness = parseInt(slider.value); // 1 to 100
    
    // Default balanced values at 50
    let appRate = 98.5;
    let blockRate = 1.2;
    let fpRate = 0.3;

    if (aggressiveness > 50) {
        // More aggressive: More blocks, higher false positive
        const factor = (aggressiveness - 50) / 50; // 0 to 1
        appRate = 98.5 - (factor * 5); // Drops to ~93.5%
        blockRate = 1.2 + (factor * 2); // Rises to ~3.2%
        fpRate = 0.3 + (factor * 3); // Rises to ~3.3%
        sliderFeedback.innerHTML = `<span style="color:var(--neon-red)">Alto Rigor: Aumentando Falsos Positivos. Risco de atrito no checkout.</span>`;
    } else if (aggressiveness < 50) {
        // Less aggressive: More approvals, lower false pos, higher fraud passing
        const factor = (50 - aggressiveness) / 50; // 0 to 1
        appRate = 98.5 + (factor * 1); // Rises to ~99.5%
        fpRate = 0.3 - (factor * 0.2); // Drops to ~0.1%
        blockRate = 1.2 - (factor * 0.8); // Drops to ~0.4%
        sliderFeedback.innerHTML = `<span style="color:var(--neon-yellow)">Alta Conversão: Risco maior de aprovação de fraudes.</span>`;
    } else {
        sliderFeedback.innerHTML = `Risco Equilibrado: Otimizado para conversão.`;
    }

    statApproved.textContent = appRate.toFixed(1) + '%';
    statBlocks.textContent = blockRate.toFixed(1) + '%';
    statFalsePos.textContent = fpRate.toFixed(1) + '%';

    // Update dots colors based on rates
    dots.forEach(dot => {
        const rand = Math.random() * 100;
        if (rand < appRate) {
            dot.type = 'approved';
        } else if (rand < appRate + blockRate) {
            dot.type = 'blocked';
        } else {
            dot.type = 'false_positive';
        }
    });

    return { aggressiveness, fpRate };
  }

  function drawChart() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw axes
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    ctx.lineTo(canvas.width, canvas.height);
    ctx.moveTo(0, 0);
    ctx.lineTo(0, canvas.height);
    ctx.stroke();

    dots.forEach(dot => {
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, 3, 0, Math.PI * 2);
        
        if (dot.type === 'approved') {
            ctx.fillStyle = COLOR_GREEN;
            ctx.globalAlpha = 0.6;
        } else if (dot.type === 'blocked') {
            ctx.fillStyle = COLOR_RED;
            ctx.globalAlpha = 0.9;
        } else {
            ctx.fillStyle = COLOR_YELLOW;
            ctx.globalAlpha = 0.9;
        }
        
        ctx.fill();
        ctx.globalAlpha = 1;

        // Move slightly
        dot.x += dot.speedX;
        if (dot.x < 0) dot.x = canvas.width;
        if (dot.x > canvas.width) dot.x = 0;
    });

    requestAnimationFrame(drawChart);
  }

  slider.addEventListener('input', updateChartConfig);
  
  initChart();
  updateChartConfig();
  drawChart();


  // === 4. Terminal & Notification Simulation ===
  const terminalBody = document.getElementById('terminal-body');
  const pushNotification = document.getElementById('push-notification');
  const pushContent = document.getElementById('push-content');
  const btnSimulate = document.getElementById('btn-simulate');

  function addLog(message, type = 'normal') {
    const log = document.createElement('div');
    log.className = 'log-line';
    
    const time = new Date().toISOString().split('T')[1].slice(0, 12); // HH:mm:ss.SSS
    
    let colorClass = '';
    if (type === 'error') colorClass = 'log-red';
    if (type === 'success') colorClass = 'log-green';
    if (type === 'warning') colorClass = 'log-yellow';

    log.innerHTML = `<span style="color:#666">[${time}]</span> <span class="${colorClass}">${message}</span>`;
    terminalBody.appendChild(log);

    // Keep only last 8 logs
    if (terminalBody.children.length > 8) {
        terminalBody.removeChild(terminalBody.firstChild);
    }
  }

  function triggerFakeEvent() {
    const config = updateChartConfig();
    const isFalsePositive = Math.random() < (config.fpRate / 100) * 10; // Boosted probability for demo

    pushNotification.classList.remove('hidden');

    if (config.aggressiveness > 70 && isFalsePositive) {
        // False positive trigger
        addLog(`[ALERTA] Risco Suspeito (Score 82). Regra Agressiva.`, 'warning');
        addLog(`-> AÇÃO: BLOQUEIO PREVENTIVO`, 'warning');
        addLog(`[AUDIT] Possível Falso Positivo. Cliente Histórico OK.`, 'warning');

        pushContent.innerHTML = `
            <strong>Transação Negada</strong>
            <p>Sua compra de R$ 150,00 foi recusada por segurança. Confirme no app.</p>
        `;
    } else {
        // Normal block
        addLog(`[ALERTA] Fraude Detectada (Score 99). Dispositivo Desconhecido.`, 'error');
        addLog(`-> AÇÃO: BLOQUEIO IMEDIATO`, 'error');
        addLog(`[WEBHOOK] Notificação Push enviada ao cliente em 118ms.`, 'success');

        pushContent.innerHTML = `
            <strong>Tentativa de compra suspeita</strong>
            <p>Bloqueamos uma transação de R$ 4.599,00 na "Apple Store". Foi você?</p>
        `;
    }

    // Hide push after 5 seconds
    setTimeout(() => {
        pushNotification.classList.add('hidden');
    }, 5000);
  }

  btnSimulate.addEventListener('click', () => {
    addLog('Iniciando simulação de tráfego injetado...', 'success');
    setTimeout(triggerFakeEvent, 1000);
  });

  // Random events loop roughly every 8-12 seconds
  setInterval(() => {
    triggerFakeEvent();
  }, Math.random() * 4000 + 8000);

});
