const $ = id => document.getElementById(id), NS = "http://www.w3.org/2000/svg";
        const N = {
            T_ENT: ["Entrada Principal", "T", 50, 150, 1], T_C: ["Térreo Central", "T", 300, 150, 1], T_AC: ["Escada/Elevador do Térreo", "T", 550, 150, 1, "x"],
            T_MODA1: ["Loja Moda 01", "T", 150, 60], T_CAFE: ["Café Central", "T", 300, 50], T_ESP: ["Loja Esporte 01", "T", 450, 60], T_BAN: ["Banheiro do Térreo", "T", 150, 240], T_BEL: ["Loja Beleza 01", "T", 450, 240],
            M_C: ["Mezanino Central", "M", 300, 150, 1], M_AC: ["Escada/Elevador do Mezanino", "M", 550, 150, 1, "x"], M_MODA2: ["Loja Moda 02", "M", 150, 60], M_TECH: ["Loja Tech 01", "M", 300, 50], M_FOOD: ["Praça de Alimentação", "M", 450, 60], M_BAN: ["Banheiro do Mezanino", "M", 150, 240]
        };
        const d = (a, b) => Math.max(1, Math.round(Math.hypot(N[a][2] - N[b][2], N[a][3] - N[b][3]) / 10));
        const E = []; const h = (a, b) => E.push({a, b, w: d(a, b), acc: 1, dir: 0, k: "h"});
        [["T_ENT", "T_C"], ["T_C", "T_AC"], ["T_MODA1", "T_C"], ["T_CAFE", "T_C"], ["T_ESP", "T_C"], ["T_BAN", "T_ENT"], ["T_BEL", "T_AC"], ["M_C", "M_AC"], ["M_MODA2", "M_C"], ["M_TECH", "M_C"], ["M_FOOD", "M_AC"], ["M_BAN", "M_C"]].forEach(x => h(...x));
        E.push({a: "T_AC", b: "M_AC", w: 8, acc: 0, dir: 1, k: "esc", up: 1}, {a: "M_AC", b: "T_AC", w: 8, acc: 0, dir: 1, k: "esc", up: 0}, {a: "T_AC", b: "M_AC", w: 6, acc: 1, dir: 0, k: "elev"});
        let S = {ops: {esc: 0, elev: 0, cafe: 0, moda2: 0}, org: "T_ENT", dst: "", acc: 0, route: null, old: null, idx: 0, sync: 0, log: [], t3d: 0, timer: null};
        const OPN = {esc: "Escada rolante", elev: "Elevador", cafe: "Café Central", moda2: "Loja Moda 02"};
        const isStore = k => !N[k][4] && N[k][5] !== "x";
        function status(k, ops) {return k === "T_CAFE" && ops.cafe ? "fechada" : k === "M_MODA2" && ops.moda2 ? "em manutenção" : ""}
        function route(a, b, acc, ops) {
            const adj = {}; Object.keys(N).forEach(k => adj[k] = []);
            E.forEach(e => {if (e.k === "esc" && ops.esc || e.k === "elev" && ops.elev || acc && !e.acc) return; adj[e.a].push([e.b, e]); if (!e.dir) adj[e.b].push([e.a, e])});
            const D = {[a]: 0}, P = {}, q = new Set(Object.keys(N));
            while (q.size) {
                let u = null; q.forEach(k => {if (D[k] !== undefined && (u === null || D[k] < D[u])) u = k}); if (u === null || u === b) break; q.delete(u);
                adj[u].forEach(([v, e]) => {const n = D[u] + e.w; if (D[v] === undefined || n < D[v]) {D[v] = n; P[v] = [u, e]} })
            }
            if (D[b] === undefined) return null; const p = [b], es = []; let c = b; while (c !== a) {es.unshift(P[c][1]); c = P[c][0]; p.unshift(c)} return {p, es, m: D[b]}
        }
        function steps(r) {
            const o = []; let i = 0; while (i < r.es.length) {
                const e = r.es[i]; if (e.k === "esc") o.push(e.up ? "Pegue a escada rolante de subida até o Mezanino." : "Pegue a escada rolante de descida até o Térreo."), i++;
                else if (e.k === "elev") o.push("Use o elevador até o " + (N[r.p[i + 1]][1] === "M" ? "Mezanino" : "Térreo") + "."), i++;
                else {let m = 0, j = i; while (j < r.es.length && r.es[j].k === "h") m += r.es[j].w, j++; o.push("Siga até " + N[r.p[j]][0] + " (cerca de " + m + " m)."); i = j}
            }
            o.push("Você chegou: " + N[r.p[r.p.length - 1]][0] + "."); return o
        }
        function mk(t, a) {const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e}
        function draw() {
            ["T", "M"].forEach(f => {
                const s = $("f" + f); s.innerHTML = "";
                E.filter(e => e.k === "h" && N[e.a][1] === f).forEach(e => s.append(mk("line", {x1: N[e.a][2], y1: N[e.a][3], x2: N[e.b][2], y2: N[e.b][3], stroke: "var(--bd)", "stroke-width": 10, "stroke-linecap": "round"})));
                const seg = (r, col, op, wd) => {
                    if (!r) return; for (let i = 0; i < r.p.length - 1; i++) {
                        const a = N[r.p[i]], b = N[r.p[i + 1]]; if (a[1] === f && b[1] === f) {
                            if (wd > 0) s.append(mk("line", {x1: a[2], y1: a[3], x2: b[2], y2: b[3], stroke: "#fff", "stroke-width": wd + 4, opacity: op}));
                            s.append(mk("line", {x1: a[2], y1: a[3], x2: b[2], y2: b[3], stroke: i < S.idx && r === S.route ? "#9fb3c8" : col, "stroke-width": wd || 5, opacity: op, "stroke-linecap": "round"}))
                        }
                    }
                };
                seg(S.old, "var(--ro)", .3, 5); seg(S.route, "var(--ro)", 1, 5);
                Object.keys(N).filter(k => N[k][1] === f).forEach(k => {
                    const [l, , x, y, , ac] = N[k];
                    if (ac === "x") s.append(mk("path", {d: `M${x - 10} ${y - 10}l20 10-20 10z`, fill: "var(--vi)"}));
                    else if (k === S.dst) s.append(mk("rect", {x: x - 10, y: y - 10, width: 20, height: 20, fill: "var(--de)", stroke: "#fff", "stroke-width": 3}));
                    else s.append(mk("circle", {cx: x, cy: y, r: N[k][4] ? 5 : 7, fill: N[k][4] ? "var(--p)" : "var(--mu)"}));
                    const st = status(k, S.ops); const t = mk("text", {x: Math.min(Math.max(x, 80), 500), y: y + (f === "T" && y > 200 ? 22 : -14), "text-anchor": "middle"}); t.textContent = l + (st ? " (" + st + ")" : ""); s.append(t)
                });
                const cur = S.route ? S.route.p[S.idx] : S.org; const mp = pos(); if (mp.f === f) {if (S.nav && mp.a !== null) {s.append(mk("circle", {cx: mp.x, cy: mp.y, r: 17, fill: "var(--or)", opacity: .25})); s.append(mk("path", {d: "M16 0L-10 -11L-5 0L-10 11Z", fill: "var(--or)", stroke: "#fff", "stroke-width": 2.5, "stroke-linejoin": "round", transform: `translate(${mp.x} ${mp.y}) rotate(${S.ang === undefined ? mp.a : S.ang}) scale(${1 + .1 * Math.sin(performance.now() / 130)})`}))} else s.append(mk("circle", {cx: mp.x, cy: mp.y, r: 10, fill: "var(--or)", stroke: "#fff", "stroke-width": 3}))}
            })
        }
        function render() {
            draw(); const L = $("steps"); L.innerHTML = ""; const st = $("st");
            $("loc").textContent = "Localização: " + (N[S.route ? S.route.p[S.idx] : S.org][1] === "T" ? "Térreo" : "Mezanino") + " · " + N[S.org][0] + " · fonte: " + (S.src || "QR (simulado)") + " · " + new Date().toLocaleTimeString("pt-BR");
            if (S.msg) {st.textContent = S.msg; st.className = "status" + (S.err ? " err" : S.sync ? " sync" : "")}
            if (S.route) {const ss = steps(S.route), a = S.si || 0;["Agora", "Depois", "Em seguida"].forEach((l, i) => {if (ss[a + i]) {const li = document.createElement("li"); if (!i) li.className = "now"; li.textContent = l + ": " + ss[a + i]; L.append(li)} })}
        }
        function say(m, err, sync) {S.msg = m; S.err = err; S.sync = sync}
        function calc(announce) {
            S.fr = 0; S.nav = 0; $("go").textContent = "Iniciar navegação (simulação)"; S.si = 0; S.idx = 0; if (!S.dst || S.dst === S.org) {S.route = null; return }
            const r = route(S.org, S.dst, S.acc, S.ops); S.route = r;
            if (!r) {say(S.acc ? "Não há rota sem escadas até este destino" : "Não há rota até este destino.", 1)}
            else if (announce) say("Rota calculada: cerca de " + r.m + " m" + (S.acc ? ", sem escadas" : "") + ".")
        }
        function fill() {
            const o = $("org"), dd = $("dst"); o.innerHTML = Object.keys(N).filter(k => N[k][4]).map(k => `<option value="${k}">${N[k][0]}</option>`).join("");
            dd.innerHTML = '<option value="">Escolha um destino</option>' + Object.keys(N).filter(isStore).map(k => `<option value="${k}">${N[k][0]} (${N[k][1] === "T" ? "Térreo" : "Mezanino"})</option>`).join("")
        }
        function setDst(k, ok) {const s = status(k, S.ops); if (s && !ok) {$("dm").textContent = N[k][0] + " está " + s + ". Deseja traçar a rota mesmo assim?"; S.pend = k; $("dlg").showModal(); return } S.dst = k; calc(1); render()}
        $("org").onchange = e => {S.org = e.target.value; S.src = "QR (simulado)"; calc(1); render()};
        $("dst").onchange = e => {if (!e.target.value) {S.dst = ""; calc(); render(); return } setDst(e.target.value)};
        $("dy").onclick = () => {$("dlg").close(); setDst(S.pend, 1)}; $("dn").onclick = () => {$("dlg").close(); $("dst").value = S.dst};
        $("acc").onclick = e => {S.acc = +!S.acc; e.target.setAttribute("aria-pressed", !!S.acc); calc(1); render()};
        $("v3d").onclick = e => {S.t3d = +!S.t3d; e.target.setAttribute("aria-pressed", !!S.t3d); $("maps").classList.toggle("t3d", !!S.t3d)};
        $("f3").onclick = () => {S.t3d = 0; $("v3d").setAttribute("aria-pressed", "false"); $("maps").classList.remove("t3d"); say("O 3D não carregou. Exibindo o mapa 2D com a mesma rota e instruções.", 0); render()};
        $("nx").onclick = () => {if (S.route) {S.si = Math.min((S.si || 0) + 1, steps(S.route).length - 1); render()} };
        $("cnl").onclick = () => {S.nav = 0; $("go").textContent = "Iniciar navegação (simulação)"; S.route = null; S.dst = ""; $("dst").value = ""; say("Rota cancelada. A origem foi preservada."); render()};
        $("arr").onclick = () => {
            if (!S.route) return; if (S.sync) {say("Confirmação bloqueada até a nova validação do mapa.", 1); render(); return }
            S.nav = 0; $("go").textContent = "Iniciar navegação (simulação)"; S.org = S.dst; S.src = "chegada confirmada"; S.route = null; S.dst = ""; $("org").value = S.org; $("dst").value = ""; say("Chegada confirmada. O destino virou a nova origem."); render()
        };
        const red = matchMedia("(prefers-reduced-motion:reduce)");
        $("go").onclick = e => {
            if (!S.route) return; if (red.matches) {say("Movimento reduzido ativo: avance pelos passos com “Próximo passo”."); render(); return }
            if (S.timer) {clearInterval(S.timer); S.timer = null; e.target.textContent = "Continuar navegação (simulação)"; return }
            e.target.textContent = "Pausar navegação"; S.timer = setInterval(() => {if (!S.route || S.idx >= S.route.p.length - 1) {clearInterval(S.timer); S.timer = null; e.target.textContent = "Iniciar navegação (simulação)"; return } S.idx++; render()}, 700)
        };
        document.querySelectorAll("[data-op]").forEach(b => b.onclick = () => {
            const k = b.dataset.op, w = $("why").value.trim();
            if (w.length < 3 || w.length > 240) {$("whyh").textContent = "Informe um motivo de 3 a 240 caracteres."; $("why").focus(); return } $("whyh").textContent = "";
            const before = S.ops[k], after = +!before; S.log.unshift({k, before, after, w, t: new Date().toISOString(), id: Date.now()}); S.old = S.route; S.sync = 1;
            say("Sincronizando… (revisão a cada 2 s)", 0, 1); b.setAttribute("aria-pressed", !!after); renderLog(); render();
            setTimeout(() => {
                S.ops[k] = after; S.sync = 0; const was = S.old; calc(0); S.old = null;
                if (S.dst && status(S.dst, S.ops)) say(N[S.dst][0] + " está " + status(S.dst, S.ops) + ". Rota recalculada.");
                else say(S.route ? "Mapa atualizado: rota recalculada, cerca de " + S.route.m + " m." : (S.dst ? (S.acc ? "Não há rota sem escadas até este destino" : "Não há rota até este destino.") : "Mapa atualizado."), !S.route && !!S.dst); render()
            }, 2000)
        });
        function renderLog() {
            const L = $("log"); L.innerHTML = S.log.length ? "" : '<li class="note">Nenhuma alteração.</li>'; S.log.forEach((g, i) => {
                const li = document.createElement("li");
                li.innerHTML = `<span class="mono">${g.t.slice(0, 19)}Z</span> · administrador-demo · ${OPN[g.k]}: ${g.before ? "ativo" : "normal"} → ${g.after ? "ativo" : "normal"} · “${g.w.replace(/</g, "&lt;")}” `;
                const b = document.createElement("button"); b.className = "btn"; b.textContent = "Restaurar"; b.disabled = !!g.done; b.onclick = () => {
                    if (S.log.slice(0, i).some(x => x.k === g.k && !x.done)) {say("Conflito: há alteração posterior em “" + OPN[g.k] + "”. Restaure primeiro a mais recente.", 1); render(); return }
                    if (S.ops[g.k] !== g.after) {say("Conflito: o estado atual difere do registrado.", 1); render(); return }
                    g.done = 1; S.ops[g.k] = g.before; document.querySelector(`[data-op="${g.k}"]`).setAttribute("aria-pressed", !!g.before); calc(0); say("Alteração restaurada."); renderLog(); render()
                }; li.append(b); L.append(li)
            })
        }
        Object.assign(N, {T_MODA1: ["Loja Moda 01", "T", 150, 96], T_CAFE: ["Café Central", "T", 300, 96], T_ESP: ["Loja Esporte 01", "T", 450, 96], T_BAN: ["Banheiro do Térreo", "T", 150, 204], T_BEL: ["Loja Beleza 01", "T", 450, 204], M_MODA2: ["Loja Moda 02", "M", 150, 96], M_TECH: ["Loja Tech 01", "M", 300, 96], M_FOOD: ["Praça de Alimentação", "M", 450, 96], M_BAN: ["Banheiro do Mezanino", "M", 150, 204], JT1: ["", "T", 150, 150, 0, "x"], JT3: ["", "T", 450, 150, 0, "x"], MJ1: ["", "M", 150, 150, 0, "x"], MJ3: ["", "M", 450, 150, 0, "x"]});
        E.length = 0;[["T_ENT", "JT1"], ["JT1", "T_C"], ["T_C", "JT3"], ["JT3", "T_AC"], ["T_MODA1", "JT1"], ["T_CAFE", "T_C"], ["T_ESP", "JT3"], ["T_BAN", "JT1"], ["T_BEL", "JT3"], ["MJ1", "M_C"], ["M_C", "MJ3"], ["MJ3", "M_AC"], ["M_MODA2", "MJ1"], ["M_TECH", "M_C"], ["M_FOOD", "MJ3"], ["M_BAN", "MJ1"]].forEach(x => h(...x));
        E.push({a: "T_AC", b: "M_AC", w: 8, acc: 0, dir: 1, k: "esc", up: 1}, {a: "M_AC", b: "T_AC", w: 8, acc: 0, dir: 1, k: "esc", up: 0}, {a: "T_AC", b: "M_AC", w: 14, acc: 1, dir: 0, k: "elev"});
        function draw() {
            const COL = k => /BAN/.test(k) ? "#e4e4ea" : /MODA/.test(k) ? "#f6dde6" : /CAFE|FOOD/.test(k) ? "#fbe5bf" : /ESP/.test(k) ? "#d7e7f8" : /BEL/.test(k) ? "#eddcf4" : "#d5ebeb";
            const tx = (s, x, y, t, st) => {const e = mk("text", {x, y, "text-anchor": "middle", style: st || "font-weight:600"}); e.textContent = t; s.append(e)};
            ["T", "M"].forEach(f => {
                const s = $("f" + f); s.innerHTML = "";
                s.append(mk("rect", {x: 8, y: 8, width: 584, height: 284, rx: 18, fill: "var(--sf)", stroke: "#9db3ab", "stroke-width": 3}));
                s.append(mk("rect", {x: 8, y: 120, width: 584, height: 60, fill: "var(--se)"}));
                const ks = Object.keys(N).filter(k => N[k][1] === f);
                ks.filter(isStore).forEach(k => {
                    const [l, , x, y] = N[k], top = y < 150, st = status(k, S.ops);
                    s.append(mk("rect", {x: x - 62, y: top ? 20 : 180, width: 124, height: 100, rx: 8, fill: st ? "#e3e3e3" : COL(k), stroke: "var(--sf)", "stroke-width": 3}));
                    const w = l.split(" "), m = Math.max(1, Math.floor(w.length / 2)), y0 = top ? 46 : 234;
                    [w.slice(0, m).join(" "), w.slice(m).join(" ")].forEach((t, i) => t && tx(s, x, y0 + i * 16, t));
                    if (st) tx(s, x, y0 + 32, st, "fill:var(--da);font-weight:700;font-size:11px");
                    s.append(mk("circle", {cx: x, cy: y, r: 5, fill: "var(--p)"}))
                });
                ks.filter(k => N[k][4] && !k.endsWith("_AC")).forEach(k => {const x = N[k][2]; s.append(mk("circle", {cx: x, cy: 150, r: 5, fill: "var(--p)", stroke: "#fff", "stroke-width": 2})); tx(s, x, 172, k.endsWith("_ENT") ? "Entrada" : "Centro", "font-size:11px;fill:var(--mu)")});
                s.append(mk("rect", {x: 514, y: 122, width: 72, height: 56, rx: 10, fill: "var(--vi)", opacity: .12, stroke: "var(--vi)"})); tx(s, 550, 172, "Acessos", "font-size:11px;fill:var(--vi);font-weight:700");
                const seg = (r, col, op) => {
                    if (!r) return; for (let i = 0; i < r.p.length - 1; i++) {
                        const a = N[r.p[i]], b = N[r.p[i + 1]]; if (a[1] === f && b[1] === f) {
                            const q = {x1: a[2], y1: a[3], x2: b[2], y2: b[3], "stroke-linecap": "round", opacity: op};
                            s.append(mk("line", {...q, stroke: "#fff", "stroke-width": 9})); s.append(mk("line", {...q, stroke: i < S.idx && r === S.route ? "#9fb3c8" : col, "stroke-width": 5}))
                        }
                    }
                };
                seg(S.old, "var(--ro)", .3); seg(S.route, "var(--ro)", 1);
                s.append(mk("path", {d: "M540 140l20 10-20 10z", fill: "var(--vi)"}));
                if (S.dst && N[S.dst][1] === f) s.append(mk("rect", {x: N[S.dst][2] - 10, y: N[S.dst][3] - 10, width: 20, height: 20, fill: "var(--de)", stroke: "#fff", "stroke-width": 3}));
                const mp = pos(); if (mp.f === f) {if (S.nav && mp.a !== null) {s.append(mk("circle", {cx: mp.x, cy: mp.y, r: 17, fill: "var(--or)", opacity: .25})); s.append(mk("path", {d: "M16 0L-10 -11L-5 0L-10 11Z", fill: "var(--or)", stroke: "#fff", "stroke-width": 2.5, "stroke-linejoin": "round", transform: "translate(" + mp.x + " " + mp.y + ") rotate(" + (S.ang === undefined ? mp.a : S.ang) + ") scale(" + (1 + .1 * Math.sin(performance.now() / 130)) + ")"}))} else s.append(mk("circle", {cx: mp.x, cy: mp.y, r: 10, fill: "var(--or)", stroke: "#fff", "stroke-width": 3}))}
            })
        }
        fill(); $("org").value = S.org; render();

        const COL3 = k => /BAN/.test(k) ? 0xb8bfca : /MODA/.test(k) ? 0xf1a9c6 : /CAFE|FOOD/.test(k) ? 0xf6c66d : /ESP/.test(k) ? 0x82b6ec : /BEL/.test(k) ? 0xc9a0e2 : 0x66c9c2;
        let cab, R3, sc, cam, grp, rg, mv, legs, ring, pin, raf, th = -.5, ph = .95, rad = 95, tg, lOps, lRt, lDs, hd = 0;
        const box = document.createElement('div'); box.id = 'c3d'; box.hidden = true; $('maps').after(box);
        const OFF = {T: [0, 0, 10], M: [0, 13, -10]};
        const P3 = (f, X, Y, dy) => new THREE.Vector3((X - 300) / 10 + OFF[f][0], OFF[f][1] + (dy || 0), (Y - 150) / 10 + OFF[f][2]);
        const at = (p, x, y, z) => p.clone().add(new THREE.Vector3(x, y, z));
        const M3 = (c, o) => new THREE.MeshStandardMaterial(Object.assign({color: c, roughness: .6}, o || {}));
        function bx(w, h, d, c, p, o, P) {const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M3(c, o)); m.position.copy(p); m.receiveShadow = true; m.castShadow = !(o && o.transparent); (P || grp).add(m); return m}
        function cyl(a, b, r, m) {const d = new THREE.Vector3().subVectors(b, a), g = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 12), m); g.position.copy(a).addScaledVector(d, .5); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); g.castShadow = true; return g}
        function lab(L, p, c, s) {const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = 'rgba(255,255,255,.94)'; x.beginPath(); x.roundRect ? x.roundRect(8, 14, 240, 100, 26) : x.rect(8, 14, 240, 100); x.fill(); x.fillStyle = c || '#14332e'; x.font = 'bold 28px IBM Plex Sans,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; L.forEach((t, i) => x.fillText(t, 128, 64 + (i - (L.length - 1) / 2) * 34)); const sp = new THREE.Sprite(new THREE.SpriteMaterial({map: new THREE.CanvasTexture(cv), depthTest: false, transparent: true})); sp.scale.set(s || 8.5, (s || 8.5) / 2, 1); sp.position.copy(p); sp.renderOrder = 9; grp.add(sp)}
        function buildWorld() {
            while (grp.children.length) grp.remove(grp.children[0]);
            const g0 = new THREE.Mesh(new THREE.CircleGeometry(95, 64), M3(0xdce8e0, {roughness: 1})); g0.rotation.x = -Math.PI / 2; g0.position.y = -1.6; g0.receiveShadow = true; grp.add(g0);
            ['T', 'M'].forEach(f => {
                bx(62, 1, 32, 0xf4f0e6, P3(f, 300, 150, -.5)); bx(62.8, .5, 32.8, 0x14332e, P3(f, 300, 150, -1.2)); bx(58, .05, 6, 0xe3dcc8, P3(f, 300, 150, .03));
                bx(62, 1.4, .5, 0x14332e, P3(f, 300, -10, .7)); bx(62, .5, .5, 0x14332e, P3(f, 300, 310, .25)); bx(.5, 1.4, 32, 0x14332e, P3(f, -10, 150, .7)); bx(.5, 1.4, 32, 0x14332e, P3(f, 610, 150, .7));
                [225, 375].forEach(X => {const p = P3(f, X, 128, 0); bx(1.1, .7, 1.1, 0x8a6a4a, at(p, 0, .35, 0)); const s = new THREE.Mesh(new THREE.SphereGeometry(.9, 14, 10), M3(0x3f9a62)); s.position.copy(at(p, 0, 1.4, 0)); s.castShadow = true; grp.add(s)});
                Object.keys(N).filter(k => N[k][1] === f && isStore(k)).forEach(k => {
                    const [l, , X, Y] = N[k], top = Y < 150, st = status(k, S.ops), s = top ? 1 : -1, cp = P3(f, X, top ? 70 : 230, 0), c = st ? 0xb4b4b4 : COL3(k), dk = new THREE.Color(c).offsetHSL(0, 0, -.18);
                    bx(12.4, .2, 10, c, at(cp, 0, .1, 0), {roughness: .9});
                    bx(12.4, 2.8, .3, c, at(cp, 0, 1.4, -s * 4.85)); bx(.3, 2.8, 10, c, at(cp, -6.1, 1.4, 0)); bx(.3, 2.8, 10, c, at(cp, 6.1, 1.4, 0)); bx(12.4, .8, .3, dk, at(cp, 0, 2.4, s * 4.85));
                    [-1, 1].forEach(q => bx(4.7, 1.9, .1, 0xbfe6f0, at(cp, q * 3.85, .95, s * 4.85), {transparent: true, opacity: .3, roughness: .1}));
                    bx(5.5, .9, 1.2, dk, at(cp, 0, .65, -s * 3.2)); bx(1.2, 1.6, 3.5, dk, at(cp, -4.5, 1, -s * .5));
                    const w = l.split(' '), m = Math.max(1, Math.floor(w.length / 2)), L = [w.slice(0, m).join(' '), w.slice(m).join(' ')].filter(Boolean); if (st) L.push(st); lab(L, at(cp, 0, 5.4, 0), st ? '#a3332c' : null)
                });
                bx(7.2, .08, 5.6, 0x5b3cc4, P3(f, 550, 150, .08), {transparent: true, opacity: .35});
                bx(3.6, .08, 3.6, 0x5b3cc4, new THREE.Vector3(28, OFF[f][1] + .08, 0), {transparent: true, opacity: .35});
                lab([f === 'T' ? 'TÉRREO' : 'MEZANINO'], P3(f, 300, 330, 1.5), '#14332e', 9)
            });
            const a = P3('T', 550, 150, .2), b = P3('M', 550, 150, .2), L = a.distanceTo(b), R = new THREE.Group(), ec = S.ops.esc ? 0xb93a2e : 0x8a94a0;
            R.position.copy(a).add(b).multiplyScalar(.5); R.lookAt(b); grp.add(R);
            const add = (w, h, d, c, x, y, z) => {const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M3(c)); m.position.set(x, y, z); m.castShadow = true; R.add(m)};
            add(2.4, .4, L, ec, 0, 0, 0); for (let i = 0; i < 22; i++)add(2.2, .12, .5, 0x3a4450, 0, .26, -L / 2 + (i + .5) * L / 22); add(.2, .9, L, 0x14332e, -1.3, .5, 0); add(.2, .9, L, 0x14332e, 1.3, .5, 0);
            const H = OFF.M[1] + 4; bx(3.6, H, 3.6, 0xcfeeee, new THREE.Vector3(28, H / 2, 0), {transparent: true, opacity: .16, roughness: .1});
            [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]].forEach(q => bx(.18, H, .18, 0x5b3cc4, new THREE.Vector3(28 + q[0], H / 2, q[1]))); bx(3.9, .3, 3.9, 0x5b3cc4, new THREE.Vector3(28, H + .15, 0));
            cab = bx(2.7, 3, 2.7, S.ops.elev ? 0xb93a2e : 0x7fd6d0, new THREE.Vector3(28, 1.5, 0), {transparent: true, opacity: .45, roughness: .1});
            lab(S.ops.elev ? ['Elevador', 'interditado'] : ['Elevador'], new THREE.Vector3(28, H + 3.4, 0), S.ops.elev ? '#a3332c' : '#5b3cc4', 8);
            lab(S.ops.esc ? ['Escada rolante', 'interditada'] : ['Escada rolante'], R.position.clone().add(new THREE.Vector3(0, 4, 0)), S.ops.esc ? '#a3332c' : '#5b3cc4', 9)
        }
        function eP(r, i) {const A = N[r.p[i]], B = N[r.p[i + 1]], a = P3(A[1], A[2], A[3]), b = P3(B[1], B[2], B[3]); return r.es[i].k === 'elev' ? [a, new THREE.Vector3(28, a.y, 0), new THREE.Vector3(28, b.y, 0), b] : [a, b]}
        function pathPts(r, dy) {const A = N[r.p[0]], o = [P3(A[1], A[2], A[3])]; r.es.forEach((e, i) => o.push(...eP(r, i).slice(1))); return o.map(p => p.clone().setY(p.y + dy))}
        function along(ps, t, vw) {const L = []; let tot = 0; for (let i = 1; i < ps.length; i++) {const a = ps[i - 1], b = ps[i], l = Math.hypot(b.x - a.x, b.z - a.z) + Math.abs(b.y - a.y) * vw; L.push(l); tot += l} let q = t * tot; for (let i = 0; i < L.length; i++) {if (q <= L[i] || i === L.length - 1) return ps[i].clone().lerp(ps[i + 1], Math.min(1, q / (L[i] || 1))); q -= L[i]} return ps[ps.length - 1].clone()}
        function buildRoute() {
            while (rg.children.length) rg.remove(rg.children[0]); pin = null; const r = S.route; if (!r) return; const m = M3(0x2a74ff, {emissive: 0x1f5fc9, emissiveIntensity: .9}), pts = pathPts(r, .55);
            pts.forEach((p, i) => {const s = new THREE.Mesh(new THREE.SphereGeometry(.4, 12, 10), m); s.position.copy(p); rg.add(s); if (i) rg.add(cyl(pts[i - 1], p, .32, m))});
            const d = pts[pts.length - 1], rm = M3(0xb93a2e, {emissive: 0xb93a2e, emissiveIntensity: .4}); pin = new THREE.Group(); pin.userData.y = d.y + 3.4; pin.position.set(d.x, pin.userData.y, d.z);
            const hd2 = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 14), rm), tip = new THREE.Mesh(new THREE.ConeGeometry(.95, 2.2, 18), rm); hd2.position.y = 1.4; tip.rotation.x = Math.PI; tip.position.y = .1; pin.add(hd2, tip); rg.add(pin);
            const rr = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.1, 32), new THREE.MeshBasicMaterial({color: 0xb93a2e, transparent: true, opacity: .6, side: THREE.DoubleSide})); rr.rotation.x = -Math.PI / 2; rr.position.set(d.x, d.y + .1, d.z); rg.add(rr)
        }
        function size() {const w = box.clientWidth || 600, h = Math.min(620, Math.max(380, w * .66)); R3.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix()}
        function loop(t) {
            raf = requestAnimationFrame(loop);
            if (JSON.stringify(S.ops) !== lOps) {lOps = JSON.stringify(S.ops); buildWorld()}
            if (S.route !== lRt || S.dst !== lDs) {lRt = S.route; lDs = S.dst; buildRoute()}
            const r = S.route; let p; if (!r) {const n = N[S.org]; p = P3(n[1], n[2], n[3])} else if (S.idx >= r.es.length) {const n = N[r.p[r.p.length - 1]]; p = P3(n[1], n[2], n[3])} else {p = along(eP(r, S.idx), S.fr || 0, r.es[S.idx].k === 'elev' ? 3 : 1)}
            const dx = p.x - mv.position.x, dz = p.z - mv.position.z; if (dx * dx + dz * dz > 1e-6) {const a = Math.atan2(dx, dz); hd += (((a - hd + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * .2}
            const wk = S.nav && !S.paused && r && S.idx < r.es.length; mv.position.copy(p); mv.rotation.y = hd; if (wk) mv.position.y += Math.abs(Math.sin(t / 110)) * .15;
            legs[0].rotation.x = wk ? Math.sin(t / 110) * .7 : 0; legs[1].rotation.x = wk ? -Math.sin(t / 110) * .7 : 0; ring.scale.setScalar(1 + .08 * Math.sin(t / 300));
            if (cab) {const rd = Math.abs(mv.position.x - 28) < .05, ty = (rd ? mv.position.y : (mv.position.y > OFF.M[1] / 2 ? OFF.M[1] : 0)) + 1.5; cab.position.y += (ty - cab.position.y) * (rd ? .5 : .08)}
            if (pin) {pin.position.y = pin.userData.y + Math.sin(t / 300) * .4; pin.rotation.y = t / 700}
            tg.lerp(S.nav ? mv.position : new THREE.Vector3(0, 5.5, 0), .06); const k = cam.aspect < 1.3 ? 1.3 / cam.aspect : 1, d = rad * k;
            cam.position.set(tg.x + d * Math.sin(ph) * Math.sin(th), tg.y + d * Math.cos(ph), tg.z + d * Math.sin(ph) * Math.cos(th)); cam.lookAt(tg); R3.render(sc, cam)
        }
        function start3() {
            if (!R3) {
                R3 = new THREE.WebGLRenderer({antialias: true}); R3.setPixelRatio(Math.min(devicePixelRatio, 2)); R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap;
                sc = new THREE.Scene(); sc.background = new THREE.Color(0xe6eee9); sc.fog = new THREE.Fog(0xe6eee9, 150, 330); cam = new THREE.PerspectiveCamera(40, 1.6, .1, 500); grp = new THREE.Group(); rg = new THREE.Group(); sc.add(grp, rg);
                sc.add(new THREE.HemisphereLight(0xffffff, 0xb8c4be, .85)); const dl = new THREE.DirectionalLight(0xffffff, .85); dl.position.set(40, 90, 60); dl.castShadow = true; dl.shadow.mapSize.set(2048, 2048); const sh = dl.shadow.camera; sh.left = -50; sh.right = 50; sh.top = 50; sh.bottom = -50; sh.near = 10; sh.far = 240; dl.shadow.bias = -.0004; sc.add(dl); tg = new THREE.Vector3(0, 5.5, 0);
                mv = new THREE.Group(); const g = (geo, c, x, y, z) => {const m = new THREE.Mesh(geo, M3(c)); m.position.set(x, y, z); m.castShadow = true; return m};
                const nose = g(new THREE.ConeGeometry(.25, .6, 8), 0xe8a54b, 0, 3.4, .6); nose.rotation.x = Math.PI / 2;
                mv.add(g(new THREE.CylinderGeometry(.55, .65, 1.7, 14), 0x1d7a4c, 0, 2.15, 0), g(new THREE.SphereGeometry(.5, 16, 12), 0xf2d3b1, 0, 3.45, 0), nose);
                legs = [-.28, .28].map(x => {const q = new THREE.Group(); q.position.set(x, 1.3, 0); q.add(g(new THREE.BoxGeometry(.4, 1.3, .4), 0x14332e, 0, -.65, 0)); mv.add(q); return q});
                ring = new THREE.Mesh(new THREE.TorusGeometry(1.4, .12, 8, 32), M3(0x1d7a4c, {emissive: 0x1d7a4c, emissiveIntensity: .6})); ring.rotation.x = Math.PI / 2; ring.position.y = .15; mv.add(ring); mv.scale.setScalar(1.1); sc.add(mv);
                const c = R3.domElement; c.tabIndex = 0; c.setAttribute('aria-label', 'Maquete 3D do shopping. Arraste para girar, roda do mouse ou + e - para aproximar, setas do teclado para girar.'); c.style.cssText = 'width:100%;border-radius:10px;display:block;touch-action:none'; box.append(c);
                const hint = document.createElement('p'); hint.className = 'note'; hint.textContent = 'Arraste para girar · roda do mouse ou + e − para aproximar · setas do teclado giram a vista.'; box.append(hint);
                let dr = null; c.onpointerdown = e => {dr = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId)}; c.onpointermove = e => {if (!dr) return; th -= (e.clientX - dr[0]) * .008; ph = Math.min(1.45, Math.max(.2, ph - (e.clientY - dr[1]) * .006)); dr = [e.clientX, e.clientY]}; c.onpointerup = () => dr = null;
                c.onwheel = e => {e.preventDefault(); rad = Math.min(150, Math.max(30, rad + e.deltaY * .06))};
                c.onkeydown = e => {const k = e.key; if (k === 'ArrowLeft') th -= .15; else if (k === 'ArrowRight') th += .15; else if (k === 'ArrowUp') ph = Math.max(.2, ph - .1); else if (k === 'ArrowDown') ph = Math.min(1.45, ph + .1); else if (k === '+') rad = Math.max(30, rad - 8); else if (k === '-') rad = Math.min(150, rad + 8); else return; e.preventDefault()};
                addEventListener('resize', () => {if (!box.hidden) size()})
            }
            box.hidden = false; $('maps').style.display = 'none'; size(); lOps = null; lRt = undefined; cancelAnimationFrame(raf); loop(0)
        }
        function ld(u) {return new Promise((ok, no) => {const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => no(new Error('rede')); document.head.append(s); setTimeout(() => no(new Error('tempo')), 12000)})}
        async function load3() {if (window.THREE) return; try {await ld('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js')} catch (e) {await ld('https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js')} if (!window.THREE) throw new Error('rede')}
        function gl() {try {const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl'))} catch (e) {return false} }
        function off3() {S.t3d = 0; cancelAnimationFrame(raf); box.hidden = true; $('maps').style.display = ''; const b = $('v3d'); b.setAttribute('aria-pressed', 'false'); b.textContent = 'Ver em 3D'; render()}
        $('v3d').textContent = 'Ver em 3D';
        $('v3d').onclick = async e => {
            if (S.t3d) {off3(); return }
            say('Carregando o 3D…', 0, 1); render();
            try {if (!gl()) throw new Error('webgl'); await load3(); start3(); S.t3d = 1; e.target.setAttribute('aria-pressed', 'true'); e.target.textContent = 'Voltar ao 2D'; say('Vista 3D ativa. A rota e as instruções são as mesmas do 2D.'); render()}
            catch (x) {console.error(x); off3(); say(x && x.message === 'webgl' ? 'Este navegador está sem WebGL (aceleração de hardware desligada), então o 3D não roda. Exibindo o 2D.' : x && (x.message === 'rede' || x.message === 'tempo') ? 'Não consegui baixar a biblioteca 3D (rede ou bloqueio do navegador). Exibindo o 2D. Tente de novo.' : 'Erro ao iniciar o 3D: ' + (x && x.message) + '. Exibindo o 2D.', 1); render()}
        };
        $('f3').onclick = () => {off3(); say('O 3D não carregou. Exibindo o mapa 2D com a mesma rota e instruções.', 0); render()};
        function pos() {
            const r = S.route; if (!r) {const n = N[S.org]; return {f: n[1], x: n[2], y: n[3], a: null}}
            const A = N[r.p[Math.min(S.idx, r.p.length - 1)]]; if (S.idx >= r.es.length) return {f: A[1], x: A[2], y: A[3], a: null};
            const B = N[r.p[S.idx + 1]], e = r.es[S.idx], t = S.fr || 0;
            if (e.k === "h") return {f: A[1], x: A[2] + (B[2] - A[2]) * t, y: A[3] + (B[3] - A[3]) * t, a: Math.atan2(B[3] - A[3], B[2] - A[2]) * 180 / Math.PI};
            const n = t < .5 ? A : B; return {f: n[1], x: n[2], y: n[3], a: B[1] === "M" ? -90 : 90}
        }
        function stepAt(r, k) {let i = 0, n = 0; while (i < r.es.length) {if (r.es[i].k !== "h") {if (k <= i) return n; i++; n++} else {let j = i; while (j < r.es.length && r.es[j].k === "h") j++; if (k < j) return n; i = j; n++} } return n}
        function tick(ts) {
            if (!S.nav || S.paused || !S.route) return; const dt = Math.min((ts - S.last) / 1000, .1); S.last = ts; const r = S.route;
            {const sg = r.es[S.idx]; S.fr += dt * 75 / (sg.k === "h" ? sg.w * 10 : sg.k === "elev" ? 420 : 160); while (S.idx < r.es.length && S.fr >= 1) {S.fr -= 1; S.idx++} const pa = pos(); if (pa.a !== null) {const c = S.ang === undefined ? pa.a : S.ang, dg = ((pa.a - c + 540) % 360) - 180; S.ang = c + dg * Math.min(1, dt * 8)} }
            if (S.idx >= r.es.length) {S.idx = r.es.length; S.fr = 0; S.nav = 0; $("go").textContent = "Iniciar navegação (simulação)"; S.si = stepAt(r, r.es.length); say("Você chegou ao destino (simulação). Confirme em “Cheguei ao destino”."); render(); return }
            const ns = stepAt(r, S.idx); if (ns !== S.si) {S.si = ns; render()} else draw(); requestAnimationFrame(tick)
        }
        $("go").onclick = e => {
            if (!S.route) {say("Escolha um destino antes de iniciar a navegação.", 1); render(); return }
            if (S.nav && !S.paused) {S.paused = 1; e.target.textContent = "Continuar navegação (simulação)"; return }
            if (S.nav && S.paused) {S.paused = 0; S.last = performance.now(); e.target.textContent = "Pausar navegação"; requestAnimationFrame(tick); return }
            S.nav = 1; S.paused = 0; S.idx = 0; S.fr = 0; S.ang = undefined; S.last = performance.now(); e.target.textContent = "Pausar navegação"; say("Navegação iniciada. Modo demonstração — posição simulada."); render(); requestAnimationFrame(tick)
        };
