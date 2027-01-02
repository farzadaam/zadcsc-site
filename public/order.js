// order page (/o/<token>): the print button (no inline script, so the page can keep a strict CSP)
const b = document.getElementById("pr");
if (b) b.onclick = () => window.print();
