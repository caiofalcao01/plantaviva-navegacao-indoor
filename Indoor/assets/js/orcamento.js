const $ = id => document.getElementById(id);
        $("qf").onsubmit = ev => {
            ev.preventDefault(); let ok = 1; const em = $("em").value;
            $("eme").textContent = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em) ? "" : (ok = 0, "Informe um e-mail válido.");
            $("cse").textContent = $("cs").checked ? "" : (ok = 0, "O consentimento é necessário para gerar o resumo.");
            if (!ok) {($("eme").textContent ? $("em") : $("cs")).focus(); return } if ($("hp").value !== "") return;
            const pi = +$("pi").value || 1, en = +$("en").value || 1, tv = [1, 2, 3].filter(i => $("va" + i).checked).length, qr = en + pi * (1 + tv), t = $("tp").value, d3 = $("d3").checked;
            let plano, precoOriginal, precoPromocional, beneficio;
            if (d3 || pi > 3) {
                plano = pi > 3 ? "Enterprise com maquete 3D" : "Pro 2D + Maquete 3D";
                precoOriginal = pi > 3 ? "R$ 90.000" : "R$ 42.000";
                precoPromocional = pi > 3 ? "R$ 55.000" : "R$ 25.000";
                beneficio = pi > 3 ? "Hospedagem dedicada, controle por administrador, API sob escopo e ensaio físico prioritário." : "Maquete 3D modelada sob medida, validação visual da cena e todas as vantagens do plano Essencial.";
            } else {
                plano = "Essencial 2D";
                precoOriginal = "R$ 20.000";
                precoPromocional = "R$ 12.000";
                beneficio = "Mapa por piso, grafo de rotas, QR Code, rota sem escadas, painel operacional e histórico de auditoria.";
            }
            const risco = /Hospital|Universidade|Aeroporto|Feira/.test(t) ? "Expansão: somente o formato de shopping foi validado; recomendamos piloto técnico antes da implantação." : "Modelo validado como demonstração de shopping.";
            const s = $("sum"); s.hidden = 0; s.innerHTML = `
                <span class="tag offer-tag">Oferta reservada para sua demonstração</span>
                <h3>Plano recomendado: ${plano}</h3>
                <p class="offer-copy">A PlantaViva foi preparada para transformar a orientação do seu estabelecimento em uma experiência simples, acessível e atualizável.</p>
                <div class="offer-price">
                    <span class="old-price">Valor de referência: ${precoOriginal}</span>
                    <strong>Condição promocional: ${precoPromocional}</strong>
                    <small>Implantação inicial sob validação técnica do local</small>
                </div>
                <h4>Por que escolher a PlantaViva</h4>
                <ul class="offer-benefits">
                    <li><b>Instalação inteligente:</b> funciona sem beacons, GPS interno ou rastreamento contínuo do visitante.</li>
                    <li><b>Experiência acessível:</b> rotas sem escadas e orientação clara por piso.</li>
                    <li><b>Operação atualizável:</b> interdições e mudanças no ambiente podem ser refletidas no mapa.</li>
                    <li><b>Implementação completa:</b> ${beneficio}</li>
                    <li><b>Suporte durante a implantação:</b> levantamento técnico, treinamento e ensaio físico no local.</li>
                </ul>
                <h4>Resumo do seu projeto</h4>
                <ul>
                    <li><b>Perfil:</b> ${t}, ${pi} piso(s), ${en} entrada(s), ${tv} tipo(s) de acesso vertical.</li>
                    <li><b>QR Codes estimados:</b> ${qr}. Quantidade final confirmada em visita técnica.</li>
                    <li><b>Escopo:</b> levantamento, grafo e âncoras${d3 ? ", modelagem 3D" : ""}, publicação, teste físico e treinamento.</li>
                    <li><b>Validação necessária:</b> leitura óptica do QR, caminhada das rotas e testes com leitor de tela.</li>
                    <li><b>Observação:</b> ${risco}</li>
                </ul>
                <div class="offer-priority">
                    <strong>Solicite prioridade na implantação</strong>
                    <p>Clientes com demonstração agendada recebem análise inicial da planta, orientação comercial e avaliação da melhor estratégia de implantação.</p>
                </div>
                <div class="row">
                    <a class="btn cta" href="contato.html">Solicitar demonstração prioritária</a>
                    <a class="btn" href="https://wa.me/5511994140706" id="whatsapp-orcamento" target="_blank" rel="noopener noreferrer">Falar no WhatsApp</a>
                </div>
                <p class="note">Estimativa comercial ilustrativa. O preço final será confirmado após levantamento do local. Resumo gerado no seu navegador; nenhum dado foi enviado.</p>`;
            s.focus();
            const mensagem = [
                "Olá! Solicitei um orçamento da PlantaViva.",
                `Tenho interesse no plano ${plano}.`,
                `Estabelecimento: ${t}.`,
                `Pisos: ${pi}. Entradas: ${en}. Acessos verticais: ${tv}.`,
                `Maquete 3D: ${d3 ? "sim" : "não"}.`,
                `QR Codes estimados: ${qr}.`,
                `Condição promocional exibida: ${precoPromocional}.`,
                "Gostaria de agendar uma demonstração prioritária e validar o investimento."
            ].join("\n");
            const whatsapp = $("whatsapp-orcamento");
            whatsapp.href = "https://wa.me/5511994140706?text=" + encodeURIComponent(mensagem);
        };
