/* ==========================================================================
   gates-demo.js: interactive NOT / AND / OR / XOR demo (Projects page)
   Toggle inputs A and B; the LED shows the output of the selected gate and
   the matching row of its truth table is highlighted. The gate is chosen
   with the tabs (js/components/tabs.js fires "tabchange").
   ========================================================================== */

const GATES = {
  not: (a) => !a,
  and: (a, b) => a && b,
  or: (a, b) => a || b,
  xor: (a, b) => a !== b,
};

export function initGatesDemo(root = document) {
  root.querySelectorAll(".gates").forEach((section) => {
    const board = section.querySelector("[data-gates-demo]");
    const tablist = section.querySelector('[role="tablist"]');
    if (!board || !tablist) return;

    const inputA = board.querySelector('[data-input="a"]');
    const inputB = board.querySelector('[data-input="b"]');
    const output = board.querySelector("[data-output]");
    const led = board.querySelector(".led");
    const status = board.querySelector("[data-gate-status]");

    const selected = tablist.querySelector('[aria-selected="true"]');
    let gate = selected ? selected.dataset.gate : "not";
    let a = false;
    let b = false;

    function update() {
      const single = gate === "not";
      const out = GATES[gate](a, b);

      inputA.setAttribute("aria-pressed", String(a));
      inputB.setAttribute("aria-pressed", String(b));
      inputA.querySelector(".gate-bit").textContent = a ? "1" : "0";
      inputB.querySelector(".gate-bit").textContent = b ? "1" : "0";
      inputB.disabled = single;

      output.textContent = out ? "1" : "0";
      led.classList.toggle("is-on", out);

      // Highlight the matching truth-table row
      section.querySelectorAll(".truth-table tr.is-active").forEach((row) => row.classList.remove("is-active"));
      const key = single ? `${+a}` : `${+a}${+b}`;
      section.querySelector(`#gate-${gate} tr[data-row="${key}"]`)?.classList.add("is-active");

      status.textContent = `${gate.toUpperCase()}: A = ${+a}${single ? "" : `, B = ${+b}`}, output ${+out}.`;
    }

    inputA.addEventListener("click", () => {
      a = !a;
      update();
    });
    inputB.addEventListener("click", () => {
      b = !b;
      update();
    });
    tablist.addEventListener("tabchange", (event) => {
      gate = event.detail.tab.dataset.gate;
      update();
    });

    board.hidden = false;
    update();
  });
}
