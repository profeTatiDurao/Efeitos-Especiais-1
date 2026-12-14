document.addEventListener('DOMContentLoaded', () => {
    const progress = { 1: 0, 2: 0, 3: 0 };

    // 0. VERIFICA SE A URL JÁ CONTÉM UM LINK DE ENTREGA (MODO CORREÇÃO DO PROFESSOR)
    checkDeliveryParam();

    // 1. NAVEGAÇÃO ENTRE ABAS
    const tabBtns = document.querySelectorAll('.tab-btn');
    const panels = document.querySelectorAll('.activity-panel');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            panels.forEach(p => p.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(btn.dataset.target).classList.add('active');
        });
    });

    // Permite testar o brilho ::before com toque no celular na Atividade 2
    const simBtn2 = document.getElementById('simBtn2');
    simBtn2.addEventListener('click', () => {
        simBtn2.classList.remove('shine-active');
        void simBtn2.offsetWidth; // Reinicia animação
        simBtn2.classList.add('shine-active');
    });

    // 2. SISTEMA DE ARRASTAR COM POINTER EVENTS (TOQUE NO DEDO + MOUSE)
    const pieces = document.querySelectorAll('.drag-piece');
    pieces.forEach(piece => {
        piece.addEventListener('pointerdown', startDrag);
    });

    function startDrag(e) {
        const piece = e.currentTarget;
        e.preventDefault();

        const rect = piece.getBoundingClientRect();
        const offsetX = e.clientX - rect.left;
        const offsetY = e.clientY - rect.top;

        const placeholder = document.createElement('div');
        placeholder.style.height = `${rect.height}px`;
        placeholder.style.borderRadius = '8px';
        placeholder.style.background = 'rgba(255,255,255,0.03)';
        piece.parentNode.insertBefore(placeholder, piece);

        piece.style.width = `${rect.width}px`;
        piece.classList.add('dragging');
        movePiece(e.clientX, e.clientY);

        function movePiece(clientX, clientY) {
            piece.style.left = `${clientX - offsetX}px`;
            piece.style.top = `${clientY - offsetY}px`;

            document.querySelectorAll('.drop-zone').forEach(zone => {
                const zRect = zone.getBoundingClientRect();
                const isOver = clientX >= zRect.left && clientX <= zRect.right &&
                               clientY >= zRect.top && clientY <= zRect.bottom;
                zone.classList.toggle('highlight', isOver && !zone.classList.contains('filled'));
            });
        }

        function onPointerMove(moveEvent) {
            movePiece(moveEvent.clientX, moveEvent.clientY);
        }

        function onPointerUp(upEvent) {
            document.removeEventListener('pointermove', onPointerMove);
            document.removeEventListener('pointerup', onPointerUp);

            piece.classList.remove('dragging');
            piece.style.position = '';
            piece.style.left = '';
            piece.style.top = '';
            piece.style.width = '';

            let matchedZone = null;
            document.querySelectorAll('.drop-zone').forEach(zone => {
                zone.classList.remove('highlight');
                const zRect = zone.getBoundingClientRect();
                const isOver = upEvent.clientX >= zRect.left && upEvent.clientX <= zRect.right &&
                               upEvent.clientY >= zRect.top && upEvent.clientY <= zRect.bottom;
                if (isOver && !zone.classList.contains('filled')) {
                    matchedZone = zone;
                }
            });

            if (matchedZone) {
                if (matchedZone.dataset.accept === piece.dataset.id) {
                    matchedZone.textContent = piece.textContent;
                    matchedZone.classList.add('filled');
                    placeholder.remove();
                    piece.remove();

                    const actNum = matchedZone.dataset.act;
                    progress[actNum]++;
                    updateSimulation(actNum, matchedZone.dataset.accept);
                } else {
                    placeholder.replaceWith(piece);
                    showToast('Ops! Essa propriedade pertence a outro lugar.', true);
                }
            } else {
                placeholder.replaceWith(piece);
            }
        }

        document.addEventListener('pointermove', onPointerMove);
        document.addEventListener('pointerup', onPointerUp);
    }

    // 3. ATUALIZA O PREVIEW AO VIVO
    function updateSimulation(actNum, pieceId) {
        document.getElementById(`status${actNum}`).textContent =
            `Progresso: ${progress[actNum]} / 3 blocos encaixados`;

        if (progress[actNum] === 3) {
            document.querySelector(`.tab-btn[data-target="act${actNum}"]`).classList.add('completed-tab');
        }

        // Atividade 1: Gradiente
        if (actNum === '1') {
            const bg = document.getElementById('simBg1');
            if (pieceId === 'grad-color') bg.style.background = 'linear-gradient(45deg, #6a11cb, #2575fc, #ff416c)';
            if (pieceId === 'grad-size') bg.style.backgroundSize = '200% 200%';
            if (pieceId === 'grad-anim') bg.style.animation = 'gradientShift 6s ease infinite';
            if (progress[1] === 3) showToast('Atividade 1 concluída! Gradiente animado ativo.');
        }

        // Atividade 2: Brilho ::before
        if (actNum === '2') {
            if (pieceId === 'btn-overflow') simBtn2.classList.add('has-overflow');
            if (pieceId === 'btn-content') simBtn2.classList.add('has-content');
            if (pieceId === 'btn-shine') simBtn2.classList.add('has-shine');

            if (progress[2] === 3) {
                document.getElementById('btnHint2').textContent = 'Pronto! Passe o mouse ou toque no botão para ver o reflexo atravessar!';
                simBtn2.click(); // Dispara uma demonstração automática
                showToast('Atividade 2 concluída! Efeito ::before ativado.');
            }
        }

        // Atividade 3: Bolhas JS
        if (actNum === '3') {
            const msg = document.getElementById('bubbleMsg3');
            if (progress[3] === 1) msg.textContent = 'Elemento div criado na memória...';
            if (progress[3] === 2) msg.textContent = 'Tamanhos calculados! Falta adicionar na tela.';
            if (progress[3] === 3) {
                msg.textContent = '15 bolhas geradas dinamicamente!';
                spawnBubbles();
                showToast('Atividade 3 concluída! Bolhas JS ativadas.');
            }
        }
    }

    function spawnBubbles() {
        const container = document.getElementById('simBubbles3');
        container.innerHTML = '';
        for (let i = 0; i < 15; i++) {
            const el = document.createElement('div');
            el.classList.add('floating-element');
            const size = Math.random() * 45 + 15;
            el.style.width = `${size}px`;
            el.style.height = `${size}px`;
            el.style.left = `${Math.random() * 95}%`;
            el.style.animationDuration = `${Math.random() * 6 + 4}s`;
            el.style.animationDelay = `${Math.random() * 2}s`;
            container.appendChild(el);
        }
    }

    // 4. GERADOR DE LINK DE ENTREGA COM VALIDAÇÃO DAS RESPOSTAS
    document.getElementById('generateLinkBtn').addEventListener('click', () => {
        const nameInput = document.getElementById('studentName');
        const name = nameInput.value.trim();

        if (!name) {
            showToast('Por favor, digite seu nome completo antes de gerar o link.', true);
            nameInput.focus();
            return;
        }

        const totalAcertos = progress[1] + progress[2] + progress[3];
        const tudoCompleto = (progress[1] === 3 && progress[2] === 3 && progress[3] === 3);

        // Monta o pacote de dados do aluno
        const payload = {
            aluno: name,
            a1: progress[1],
            a2: progress[2],
            a3: progress[3],
            ok: tudoCompleto,
            data: new Date().toLocaleString('pt-BR')
        };

        // Codifica em Base64 seguro para URL (suporta acentos)
        const encoded = btoa(encodeURIComponent(JSON.stringify(payload)));
        const baseUrl = window.location.origin + window.location.pathname;
        const finalUrl = `${baseUrl}?entrega=${encoded}`;

        const resultBox = document.getElementById('generatedResult');
        const summary = document.getElementById('resultSummary');
        const urlInput = document.getElementById('deliveryUrlInput');

        resultBox.style.display = 'block';
        urlInput.value = finalUrl;

        if (tudoCompleto) {
            summary.innerHTML = `<i class="fas fa-check-circle"></i> Parabéns, ${name}! Todas as 3 atividades (9/9 blocos) foram preenchidas corretamente!`;
            summary.style.color = '#00f281';
        } else {
            summary.innerHTML = `<i class="fas fa-exclamation-triangle"></i> Atenção, ${name}: você completou ${totalAcertos} de 9 blocos. Complete todas as abas antes de enviar ou copie o link parcial abaixo:`;
            summary.style.color = '#fdcb6e';
        }
    });

    // Botão Copiar Link
    document.getElementById('copyLinkBtn').addEventListener('click', () => {
        const urlInput = document.getElementById('deliveryUrlInput');
        urlInput.select();
        navigator.clipboard.writeText(urlInput.value).then(() => {
            showToast('Link copiado! Agora cole na tarefa para entregar.');
        });
    });

    // Decodifica o link quando o professor abrir
    function checkDeliveryParam() {
        const params = new URLSearchParams(window.location.search);
        const token = params.get('entrega');
        if (!token) return;

        try {
            const data = JSON.parse(decodeURIComponent(atob(token)));
            const reportBox = document.getElementById('teacherReport');
            const statusGeral = data.ok
                ? '<span style="color:#00f281;">100% CONCLUÍDA (Todas corretas)</span>'
                : '<span style="color:#fdcb6e;">PARCIAL (Faltaram blocos)</span>';

            reportBox.style.display = 'block';
            reportBox.innerHTML = `
                <h3><i class="fas fa-clipboard-check"></i> Comprovante de Entrega do Aluno</h3>
                <p><strong>Aluno:</strong> ${escapeHtml(data.aluno)} &nbsp;|&nbsp; <strong>Status:</strong> ${statusGeral}</p>
                <p style="font-size:0.85rem; color:#aaa; margin-top:4px;">Gerado em: ${escapeHtml(data.data)}</p>
                <div class="report-grid">
                    <div class="report-item">Atividade 1 (Gradiente): <strong>${data.a1}/3</strong> ${data.a1 === 3 ? '✅' : '⚠️'}</div>
                    <div class="report-item">Atividade 2 (Brilho ::before): <strong>${data.a2}/3</strong> ${data.a2 === 3 ? '✅' : '⚠️'}</div>
                    <div class="report-item">Atividade 3 (Bolhas JS): <strong>${data.a3}/3</strong> ${data.a3 === 3 ? '✅' : '⚠️'}</div>
                </div>
            `;
        } catch (err) {
            console.error('Link de entrega inválido.');
        }
    }

    function escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, m => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[m]));
    }

    function showToast(text, isError = false) {
        const toast = document.getElementById('feedbackToast');
        toast.textContent = text;
        toast.classList.toggle('error', isError);
        toast.classList.add('show');
        clearTimeout(toast.timer);
        toast.timer = setTimeout(() => toast.classList.remove('show'), 2800);
    }
});
