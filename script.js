/* ---------- MathJax helper ---------- */
async function typeset(node) {
  try {
    if (window.MathJax && window.MathJax.typesetPromise) {
      await window.MathJax.typesetPromise([node]);
    }
  } catch (e) {
    console.warn("MathJax typeset error", e);
  }
}

/* ---------- UI & navigation ---------- */
function showSection(id) {
  // hide all sections
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active-section'));
  // set active
  const el = document.getElementById(id);
  if (el) el.classList.add('active-section');

  // update active nav button
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const matching = document.querySelector(`.nav-btn[data-target="${id}"]`);
  if (matching) matching.classList.add('active');

  // Handle back button visibility and top title
  const backBtn = document.getElementById('backBtn');
  const topTitle = document.getElementById('topTitle');
  if (id === 'landing') {
    if (backBtn) backBtn.style.display = 'none';
    topTitle.textContent = 'Calculus Helper';
  } else {
    if (backBtn) backBtn.style.display = 'inline-flex';
    const titleMap = { exponents: 'Law of Exponents', derivatives: 'Rules of Derivatives', polynomials: 'Polynomials & Trinomials' };
    topTitle.textContent = titleMap[id] || 'Tool';
  }
}

/* ---------- Step node builder ---------- */
function makeStep(title, text, lawClass = '') {
  const wrap = document.createElement('div');
  wrap.className = 'step-item';
   if (lawClass) wrap.classList.add(lawClass);
  const icon = document.createElement('div');
  icon.className = 'step-icon';
  icon.innerHTML = '<i class="fa-solid fa-book-open"></i>';
  const cont = document.createElement('div');
  cont.className = 'step-content';
  cont.innerHTML = `<div class="step-title">${title}</div><div class="step-text">${text}</div>`;
  wrap.appendChild(icon);
  wrap.appendChild(cont);
  return wrap;
}
function renderSteps(container, nodes) {
  container.innerHTML = '';
  nodes.forEach(n => container.appendChild(n));
  typeset(container);
}



/* ---------- ENHANCED EXPONENTS SOLVER (clear, preset loader, solver) ---------- */
function clearExp() {
  const i = document.getElementById('expInput');
  const c = document.getElementById('expSteps');
  if (i) i.value = '';
  if (c) c.innerHTML = '';
}
function loadExpPreset(v) {
  const i = document.getElementById('expInput');
  if (i) i.value = v || '';
}

function escapeTex(s) {
  return (s||'').replace(/&/g,'\\&').replace(/</g,'\\lt ').replace(/>/g,'\\gt ');
}

function makeStep(title, tex, cls="") {
  const cssMap = {
    zero: "zero-exponent",
    identity: "identity",
    negative: "negative",
    powerPower: "power-power",
    product: "product",
    quotient: "quotient",
    powerProduct: "power-product",
    powerQuotient: "power-quotient",
    addsub: "addsub"
  };
  const cssCls = cssMap[cls] || "";

  return `
    <div class="step-item ${cssCls}">
      <div class="step-content">
        <div class="step-title">${title}:</div>
        <div class="step-text">\\(${tex}\\)</div>
      </div>
    </div>
  `;
}



function renderSteps(container, steps) {
  container.innerHTML = steps.join("\n");
  if (window.MathJax && window.MathJax.typesetPromise) {
    window.MathJax.typesetPromise([container]);
  }
}
function solveExponent() {
  const raw = document.getElementById('expInput')?.value?.trim();
  const law = document.getElementById('expOperation')?.value;
  const container = document.getElementById('expSteps');
  if (!container) return;
  if (!raw) {
    alert('Enter an expression like x^2 * x^3, (x^2)^3, or 2x^3+5x^3');
    return;
  }

  const steps = [];
  const n = raw.replace(/\s+/g, '');

  // Step 1: Show Given
steps.push(makeStep('Given', `${escapeTex(raw)}`));

switch(law) {
  case 'zero': // a^0 = 1
    steps.push(makeStep('Rule used', `Zero Exponent Rule`, 'zero'));
    steps.push(makeStep('Explanation', `Any nonzero base raised to 0 is equal to 1.`, 'zero'));
    steps.push(makeStep('Final Answer', `1`, 'zero'));
    break;

  case 'identity': // a^1 = a
    steps.push(makeStep('Rule used', `Identity Exponent Rule`, 'identity'));
    steps.push(makeStep('Explanation', `Any base raised to 1 is the base itself.`, 'identity'));
    steps.push(makeStep('Final Answer', `${n.replace(/\^1$/, '')}`, 'identity'));
    break;

  case 'negative': // a^-n = 1/a^n
    let neg = n.match(/^([A-Za-z0-9]+)\^-(\d+)$/);
    if (neg) {
      const base = neg[1], exp = neg[2];
      steps.push(makeStep('Rule used', `Negative Exponent Rule`, 'negative'));
      steps.push(makeStep('Explanation', `A negative exponent indicates reciprocal. For example, a^{-n} = 1 / a^n`, 'negative'));
      steps.push(makeStep('Step-by-Step', `\\(${base}^{-${exp}} = \\frac{1}{${base}^{${exp}}}\\)`, 'negative'));
      steps.push(makeStep('Final Answer', `\\frac{1}{${base}^{${exp}}}`, 'negative'));
    }
    break;

  case 'powerPower': // (a^m)^n = a^(m*n)
    let pp = n.match(/^\(?([A-Za-z0-9]+)\^(-?\d+)\)?\^(-?\d+)$/);
    if (pp) {
      const base = pp[1], m = Number(pp[2]), nn = Number(pp[3]);
      steps.push(makeStep('Rule used', `Power of a Power Rule`, 'powerPower'));
      steps.push(makeStep('Explanation', `When a power is raised to another power, multiply the exponents: (a^m)^n = a^{m*n}`, 'powerPower'));
      steps.push(makeStep('Step-by-Step', `${m} \\times ${nn} = ${m*nn}`, 'powerPower'));
      steps.push(makeStep('Final Answer', `${base}^{${m*nn}}`, 'powerPower'));
    }
    break;

  case 'product': // a^m * a^n = a^(m+n)
  case 'quotient': // a^m / a^n = a^(m-n)
    let pq = n.match(/^([A-Za-z0-9]+)\^(-?\d+)([\*\/])([A-Za-z0-9]+)\^(-?\d+)$/);
    if (pq) {
      const base1 = pq[1], exp1 = Number(pq[2]), op = pq[3], base2 = pq[4], exp2 = Number(pq[5]);
      if (op === '*') {
        steps.push(makeStep('Rule used', `Product of Powers Rule`, 'product'));
        steps.push(makeStep('Explanation', `When multiplying the same base, add the exponents: a^m * a^n = a^(m+n)`, 'product'));
        steps.push(makeStep('Step-by-Step', `${exp1} + ${exp2} = ${exp1 + exp2}`, 'product'));
        steps.push(makeStep('Final Answer', `${base1}^{${exp1 + exp2}}`, 'product'));
      } else {
        steps.push(makeStep('Rule used', `Quotient of Powers Rule`, 'quotient'));
        steps.push(makeStep('Explanation', `When dividing the same base, subtract the exponents: a^m / a^n = a^(m-n)`, 'quotient'));
        steps.push(makeStep('Step-by-Step', `${exp1} - ${exp2} = ${exp1 - exp2}`, 'quotient'));
        steps.push(makeStep('Final Answer', `${base1}^{${exp1 - exp2}}`, 'quotient'));
      }
    }
    break;

  case 'powerProduct': // (ab)^n = a^n b^n
    let ppd = n.match(/^\(?([A-Za-z0-9]+)([A-Za-z0-9]+)\)?\^(\d+)$/);
    if (ppd) {
      const a = ppd[1], b = ppd[2], nn = ppd[3];
      steps.push(makeStep('Rule used', `Power of a Product Rule`, 'powerProduct'));
      steps.push(makeStep('Explanation', `(ab)^n = a^n * b^n`, 'powerProduct'));
      steps.push(makeStep('Step-by-Step', `(${a}${b})^{${nn}} = ${a}^{${nn}} * ${b}^{${nn}}`, 'powerProduct'));
      steps.push(makeStep('Final Answer', `${a}^{${nn}} ${b}^{${nn}}`, 'powerProduct'));
    }
    break;

  case 'powerQuotient': // (a/b)^n = a^n / b^n
    let pq2 = n.match(/^\(?([A-Za-z0-9]+)\/([A-Za-z0-9]+)\)?\^(\d+)$/);
    if (pq2) {
      const a = pq2[1], b = pq2[2], nn = pq2[3];
      steps.push(makeStep('Rule used', `Power of a Quotient Rule`, 'powerQuotient'));
      steps.push(makeStep('Explanation', `(a/b)^n = a^n / b^n`, 'powerQuotient'));
      steps.push(makeStep('Step-by-Step', `(${a}/${b})^{${nn}} = \\frac{${a}^{${nn}}}{${b}^{${nn}}}`, 'powerQuotient'));
      steps.push(makeStep('Final Answer', `\\frac{${a}^{${nn}}}{${b}^{${nn}}}`, 'powerQuotient'));
    }
    break;

  case 'addsub': // like terms 2x^3+5x^3
    let addsub = n.match(/^(\d*)x\^(\d+)([+-])(\d*)x\^(\d+)$/);
    if (addsub) {
      const c1 = addsub[1] === "" ? 1 : Number(addsub[1]);
      const p1 = Number(addsub[2]);
      const op = addsub[3];
      const c2 = addsub[4] === "" ? 1 : Number(addsub[4]);
      const p2 = Number(addsub[5]);
      if (p1 !== p2) {
        steps.push(makeStep('Note', `Exponents differ: cannot combine like terms.`, 'addsub'));
      } else {
        steps.push(makeStep('Rule used', `Combining Like Terms`, 'addsub'));
        steps.push(makeStep('Explanation', `Add/Subtract coefficients while keeping the exponent the same.`, 'addsub'));
        steps.push(makeStep('Step-by-Step', `${c1} ${op} ${c2} = ${op === '+' ? c1 + c2 : c1 - c2}`, 'addsub'));
        steps.push(makeStep('Final Answer', `${op === '+' ? c1 + c2 : c1 - c2}x^{${p1}}`, 'addsub'));
      }
    }
    break;

  default:
    steps.push(makeStep('Unsupported format', `${escapeTex(raw)}`));
}


  renderSteps(container, steps);
}


/* ---------- FIXED DERIVATIVES (Rules 1–5 Fully Working + Shadow Examples) ---------- */

// ✅ Auto-clear when changing rules or typing
function clearDerivative() {
  const i = document.getElementById('functionInput');
  const c = document.getElementById('derivSteps');
  if (i) i.value = '';
  if (c) c.innerHTML = '';
}
document.getElementById('ruleSelect')?.addEventListener('change', clearDerivative);
document.getElementById('functionInput')?.addEventListener('input', () => {
  const c = document.getElementById('derivSteps');
  if (c) c.innerHTML = '';
});

// ✅ Example filler (placeholder style – “shadow text”)
function fillRuleExample(val) {
  const input = document.getElementById('functionInput');
  const ex = {
    "1": "7",
    "2": "x^4",
    "3": "5x^3",
    "4": "x^3 + 2x - 1",
    "5": "(x^3 - 3x^2)(x^2 + 4x + 2)"
  };
  if (input) {
    input.placeholder = ex[val] || '';
    input.value = ''; // clear actual input
  }
}

// ✅ Unified term regex (supports negative, multi-digit, and “power” keyword)
const TERM_REGEX = /^([+-]?)(\d*(?:\.\d+)?)?(x)?(?:\^?\s*(-?\d+)|\s*power\s*(-?\d+))?$/i;

function solveDerivativeRule() {
  const rule = document.getElementById('ruleSelect')?.value;
  const raw = document.getElementById('functionInput')?.value?.trim();
  const container = document.getElementById('derivSteps');
  if (!container) return;
  if (!rule) return alert('Choose a rule (1–5).');
  if (!raw) return alert('Enter a function or expression.');

  container.innerHTML = ""; // clear steps

  function addStep(title, tex) {
    const div = document.createElement("div");
    div.innerHTML = `<b>${title}:</b> \\(${tex}\\)`;
    container.appendChild(div);
  }

  addStep("Function", raw);

  // RULE 1 – Constant
  if (rule === '1') {
    addStep("Rule 1 — Constant Rule", "If f(x) = c (a constant), then f'(x) = 0.");
    addStep("Result", `${raw} → f'(x) = 0`);
    return MathJax.typesetPromise([container]);
  }

if (rule === '2') {
  addStep("Rule 2 — Power Rule", "d/dx[x^n] = n * x^{n-1}, n ∈ ℤ");

  // Split into terms
  const terms = raw.replace(/\s+/g, '').match(/[+\-]?[^+\-]+/g) || [];

  // For each term, identify coefficient & power
  terms.forEach(term => {
    const m = term.match(/^([+-]?)(\d*(?:\.\d+)?)?x?(?:\^(-?\d+))?$/);

    // apply derivative directly
    // (n * coefficient) * x^(n-1)
  });
}

// RULE 2 – Power Rule (Same Structure Style as Rule 3)
if (rule === '2') {
  addStep("Rule 2 — Power Rule", "d/dx[x^n] = n * x^{n-1}, n ∈ ℤ");

  // Match pattern like x^3, -x^2, x^-5, or just x
  const m = raw.replace(/\s+/g, '').match(/^([+-]?)(x)(?:\^(-?\d+))?$/);
  if (m) {
    const sign = m[1] === '-' ? -1 : 1;
    const varPart = m[2];
    const power = m[3] ? Number(m[3]) : 1;

    // Step 1 — Decompose
    addStep("Decompose", `${raw} = ${sign === -1 ? '-' : ''}${varPart}${power !== 1 && power !== 0 ? "^{"+power+"}" : ""}`);

    // Step 2 — Apply Power Rule
    addStep("Apply Power Rule", `d/dx(${varPart}${power !== 1 && power !== 0 ? "^{"+power+"}" : ""}) = ${power}x^{${power - 1}}`);

    // Step 3 — Simplify
    const newCoef = sign * power;
    const newPower = power - 1;
    let result = '';
    if (newPower === 0) result = `${newCoef}`;
    else if (newPower === 1) result = `${newCoef}x`;
    else result = `${newCoef}x^${newPower}`;

    // Clean coefficient display
    if (newCoef === 1 && newPower !== 0) result = result.replace(/^1x/, 'x');
    if (newCoef === -1 && newPower !== 0) result = result.replace(/^-1x/, '-x');

    addStep("Final Answer", `f'(x) = ${result}`);
  } else {
    addStep("Note", "Supports only simple powers like x^3, -x^4, x^-2, or x.");
  }

  return MathJax.typesetPromise([container]);
}


  // RULE 3 – Constant Multiple
  if (rule === '3') {
    addStep("Rule 3 — Constant Multiple", "d/dx[c*f(x)] = c * f'(x)");

    const m = raw.replace(/\s+/g, '').match(TERM_REGEX);
    if (m) {
      const sign = m[1] === '-' ? -1 : 1;
      const c = m[2] === '' && m[3] ? 1 * sign : Number(m[2] || 1) * sign;
      const varPart = m[3] ? "x" : "";
      const power = m[4] ? Number(m[4]) : (m[5] ? Number(m[5]) : (varPart ? 1 : 0));
      addStep("Decompose", `${raw} = ${c} * ${varPart}${power !== 1 && power !== 0 ? `^{${power}}` : ""}`);
      addStep("Differentiate inside", `d/dx(${varPart}${power !== 1 && power !== 0 ? `^{${power}}` : ""}) = ${power}x^{${power - 1}}`);
      addStep("Multiply constant", `${c} * ${power}x^{${power - 1}} = ${c * power}x^{${power - 1}}`);
    } else {
      addStep("Note", "Supports simple forms like 5x^3 or x power 2.");
    }
    return MathJax.typesetPromise([container]);
  }

  // RULE 4 – Sum/Difference
  if (rule === '4') {
    addStep("Rule 4 — Sum/Difference", "d/dx(u ± v) = du/dx ± dv/dx");

    const terms = raw.replace(/\s+/g, '').match(/[+-]?[^+-]+/g) || [];
    addStep("Split terms", terms.map(t => `(${t})`).join(", "));

    const derivParts = [];

    terms.forEach(term => {
      const m = term.match(TERM_REGEX);
      if (!m) return addStep(`Unsupported term`, term);
      const sign = m[1] === '-' ? -1 : 1;
      const coef = m[2] === '' && m[3] ? 1 * sign : Number(m[2] || 1) * sign;
      const power = m[4] ? Number(m[4]) : (m[5] ? Number(m[5]) : (m[3] ? 1 : 0));

      if (!m[3] || power === 0) {
        addStep(`Derivative of ${term}`, "Constant → 0");
        derivParts.push("0");
      } else {
        const newCoef = coef * power;
        const newPower = power - 1;
        const derivTerm = newPower === 0 ? `${newCoef}` : `${newCoef}x^{${newPower}}`;
        addStep(`Derivative of ${term}`, `d/dx(${term}) = ${derivTerm}`);
        derivParts.push(derivTerm);
      }
    });

    const final = derivParts.filter(t => t !== '0').join(' + ').replace(/\+\s-/g, '- ');
    addStep("Final Derivative", `f'(x) = ${final || '0'}`);

    return MathJax.typesetPromise([container]);
  }

  // RULE 5 – Product Rule
  if (rule === '5') {
    derivativeProductRule(raw, "derivSteps");
  }
}

// ✅ PRODUCT RULE + Helper Functions
function derivativeProductRule(input, containerId) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";

  function addStep(title, tex) {
    const div = document.createElement("div");
    div.innerHTML = `<b>${title}:</b> \\(${tex}\\)`;
    container.appendChild(div);
  }

  const match = input.match(/^\((.+)\)\((.+)\)$/);
  if (!match) {
    container.innerHTML = "⚠️ Please enter product like (x^3+2x)(2x-1)";
    return;
  }

  const f = match[1];
  const g = match[2];

  addStep("Function", `y = (${f})(${g})`);
  addStep("Identify f and g", `f(x) = ${f}, \\; g(x) = ${g}`);

  const dfTerms = deriveTerms(f);
  const dgTerms = deriveTerms(g);
  addStep("Derivatives", `f'(x) = ${formatTerms(dfTerms)}, \\; g'(x) = ${formatTerms(dgTerms)}`);

  addStep("Apply product rule", `y' = f'g + fg'`);

  const firstProductSteps = multiplyTermsStep(dfTerms, parseTerms(g));
  const secondProductSteps = multiplyTermsStep(parseTerms(f), dgTerms);

  addStep("Expand f'g", firstProductSteps.join(" + "));
  addStep("Expand fg'", secondProductSteps.join(" + "));

  const finalAns = combineTerms(firstProductSteps.concat(secondProductSteps).map(parseTermString));
  addStep("Final Simplified Answer", `y' = ${formatTerms(finalAns)}`);

  if (window.MathJax) MathJax.typesetPromise([container]);
}

// ---- Helper Functions ----
function parseTerms(poly) {
  const terms = poly.replace(/\s+/g, '').match(/[+-]?[^+-]+/g) || [];
  return terms.map(term => {
    const m = term.match(TERM_REGEX);
    if (!m) return { coef: 0, pow: 0 };
    const sign = m[1] === '-' ? -1 : 1;
    const coef = m[2] === '' && m[3] ? 1 * sign : Number(m[2] || 1) * sign;
    const pow = m[4] ? Number(m[4]) : (m[5] ? Number(m[5]) : (m[3] ? 1 : 0));
    return { coef, pow };
  });
}

function deriveTerms(poly) {
  const terms = parseTerms(poly);
  return terms.map(t => (t.pow === 0 ? { coef: 0, pow: 0 } : { coef: t.coef * t.pow, pow: t.pow - 1 }))
              .filter(t => t.coef !== 0);
}

function multiplyTermsStep(terms1, terms2) {
  const result = [];
  for (let a of terms1) {
    for (let b of terms2) {
      const coef = a.coef * b.coef;
      const pow = a.pow + b.pow;
      result.push(formatSingleTerm(coef, pow));
    }
  }
  return result;
}

function parseTermString(str) {
  const m = str.match(TERM_REGEX);
  if (!m) return null;
  const sign = m[1] === '-' ? -1 : 1;
  const coef = m[2] === '' && m[3] ? 1 * sign : Number(m[2] || 1) * sign;
  const pow = m[4] ? Number(m[4]) : (m[5] ? Number(m[5]) : (m[3] ? 1 : 0));
  return { coef, pow };
}

function combineTerms(terms) {
  const result = {};
  for (let t of terms) result[t.pow] = (result[t.pow] || 0) + t.coef;
  return Object.keys(result).map(k => ({ pow: Number(k), coef: result[k] }))
               .sort((a, b) => b.pow - a.pow)
               .filter(t => t.coef !== 0);
}

function formatTerms(terms) {
  if (!terms.length) return "0";
  return terms.map((t, i) => {
    const sign = t.coef >= 0 ? (i === 0 ? '' : '+') : '';
    return `${sign}${formatSingleTerm(t.coef, t.pow)}`;
  }).join(' ');
}

// ✅ Fixed: supports large exponents (x^70, x^834) + negative powers
function formatSingleTerm(coef, pow) {
  if (pow === 0) return `${coef}`;
  if (pow === 1) return coef === 1 ? 'x' : coef === -1 ? '-x' : `${coef}x`;
  return coef === 1 ? `x^{${pow}}`
       : coef === -1 ? `-x^{${pow}}`
       : `${coef}x^{${pow}}`;
}


// ⚠️ Dapat naa ni sila: parsePolynomial() ug formatPolynomial()
// Ex: parsePolynomial("2x^2+3x+1") → {2:2, 1:3, 0:1}
// Ex: formatPolynomial({2:2,1:3,0:1}) → "2x^2+3x+1"

/* ---------- Solve Polynomial ---------- */
function solvePolynomial() {
  const raw1 = document.getElementById('poly1')?.value.trim();
  const raw2 = document.getElementById('poly2')?.value.trim();
  const op = document.getElementById('polyOperation')?.value;
  const container = document.getElementById('polySteps');
  if (!container) return;
  if (!raw1 || !raw2) return alert('Enter both polynomials (example: 2x^2+3x+1).');

  const map1 = parsePolynomial(raw1);
  const map2 = parsePolynomial(raw2);
  const steps = [];

 steps.push(makeStep('Step 1 (Inputs)', `P1: \\(${escapeTex(raw1)}\\), P2: \\(${escapeTex(raw2)}\\)`));
steps.push(makeStep('Step 2 (Parsed)', `P1 → ${escapeTex(formatPolynomial(map1))}, P2 → ${escapeTex(formatPolynomial(map2))}`));


  if (op === 'add' || op === 'sub') {
    const powers = new Set([...Object.keys(map1), ...Object.keys(map2)].map(k => Number(k)));
    const result = {};
    powers.forEach(p => {
      const a = map1[p] || 0;
      const b = map2[p] || 0;
      result[p] = op === 'add' ? a + b : a - b;
      steps.push(makeStep(`Combine x^${p}`, `${a} ${op==='add' ? '+' : '-'} (${b}) = ${result[p]}`));
    });
    steps.push(makeStep('Final result', `\\(${escapeTex(formatPolynomial(result))}\\)`));
    return renderSteps(container, steps);
  }

  if (op === 'mul') {
    const result = {};
    Object.keys(map1).forEach(k1 => {
      Object.keys(map2).forEach(k2 => {
        const p = Number(k1) + Number(k2);
        const termProduct = (map1[k1]||0)*(map2[k2]||0);
        result[p] = (result[p] || 0) + termProduct;
        steps.push(makeStep('Partial product', `${map1[k1]}x^${k1} * ${map2[k2]}x^${k2} = ${termProduct}x^${p}`));
      });
    });
    steps.push(makeStep('Combine like terms', `Final: \\(${escapeTex(formatPolynomial(result))}\\)`));
    return renderSteps(container, steps);
  }

  if (op === 'div') {
  const dividend = {...map1};
  const divisor = {...map2};
  const result = {};
  const divisorDeg = Math.max(...Object.keys(divisor).map(Number));
  const divisorLead = divisor[divisorDeg];

  let dividendDeg = Math.max(...Object.keys(dividend).map(Number));

  while (dividendDeg >= divisorDeg) {
    const leadCoef = dividend[dividendDeg];
    const qPow = dividendDeg - divisorDeg;
    const qCoef = leadCoef / divisorLead;
    result[qPow] = (result[qPow] || 0) + qCoef;

    steps.push(makeStep(
      'Divide leading terms',
      `${leadCoef}x^${dividendDeg} ÷ ${divisorLead}x^${divisorDeg} = ${qCoef}x^${qPow}`
    ));

    // subtract qTerm * divisor from dividend
    Object.keys(divisor).forEach(k => {
      const p = Number(k) + qPow;
      const subCoef = (divisor[k] || 0) * qCoef;
      dividend[p] = (dividend[p] || 0) - subCoef;
    });

    // remove zero terms
    Object.keys(dividend).forEach(k => {
      if (Math.abs(dividend[k]) < 1e-10) delete dividend[k];
    });

    dividendDeg = Object.keys(dividend).length ? Math.max(...Object.keys(dividend).map(Number)) : -1;

    steps.push(makeStep('Subtract', `New dividend → ${escapeTex(formatPolynomial(dividend))}`));
  }

  steps.push(makeStep('Quotient', `\\(${escapeTex(formatPolynomial(result))}\\)`));
  if (Object.keys(dividend).length) {
    steps.push(makeStep('Remainder', `\\(${escapeTex(formatPolynomial(dividend))}\\)`));
  }
  return renderSteps(container, steps);
}


  // Parse polynomial string into a map {power: coefficient}
function parsePolynomial(str) {
  const terms = str.replace(/\s+/g, '').match(/[+-]?[^+-]+/g) || [];
  const map = {};
  terms.forEach(term => {
    // Match coefficient ug power
    const m = term.match(/^([+-]?\d*)(x(?:\^(\d+))?)?$/);
    if (m) {
      let coef = m[1];
      coef = (coef === '' || coef === '+') ? 1 : (coef === '-' ? -1 : Number(coef));
      const pow = m[3] ? Number(m[3]) : (m[2] ? 1 : 0);
      map[pow] = (map[pow] || 0) + coef;
    }
  });
  return map;
}

// Format polynomial map {power: coefficient} into string
function formatPolynomial(map) {
  const keys = Object.keys(map).map(Number).sort((a, b) => b - a);
  if (keys.length === 0) return '0';
  let result = '';
  keys.forEach((p, i) => {
    const c = map[p];
    if (!c) return;
    const sign = c > 0 ? (i === 0 ? '' : '+') : '-';
    const absC = Math.abs(c);
    if (p === 0) {
      result += `${sign}${absC}`;
    } else if (p === 1) {
      result += `${sign}${absC === 1 ? '' : absC}x`;
    } else {
      result += `${sign}${absC === 1 ? '' : absC}x^${p}`;
    }
  });
  return result;
}

}





/* ---------- Init/UX ---------- */
document.addEventListener('DOMContentLoaded', () => {
  // show landing
  showSection('landing');
  // attach mobile nav fallback (if any)
  document.querySelectorAll('.info-card').forEach(card => {
    card.addEventListener('keypress', (e) => { if (e.key === 'Enter') card.click(); });
  });
});
