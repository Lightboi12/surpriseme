const $ = id => document.getElementById(id);

const state = {
  occasion: "christmas",
  theme: "holly",
  link: ""
};

const RECENT_KEY = "surpriseme_recent_ai_wishes";

function getRecentWishes() {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveRecentWish(message) {
  const recent = getRecentWishes();
  recent.unshift(message);
  localStorage.setItem(RECENT_KEY, JSON.stringify(recent.slice(0, 5)));
}

function normalizeMessage(message) {
  return message.toLowerCase().replace(/[^a-z0-9]/g, "");
}

const templates = {
  christmas: {
    warm: "May your Christmas be filled with warmth, laughter and the people who make life beautiful. I hope this season brings you peace, sweet memories and countless reasons to smile. Merry Christmas! 🎄✨",
    romantic: "You make every season brighter, and I’m grateful to have you in my life. May your Christmas be as beautiful, warm and special as the happiness you bring me. Merry Christmas, my love. ❤️",
    funny: "May your Christmas be full of food, laughter, gifts and absolutely no stressful family questions! Eat well, laugh loudly and save me some treats. Merry Christmas! 😂🎅",
    prayerful: "May God’s love surround you this Christmas. May your home be filled with peace, your heart with gratitude and the coming days with favour, good health and renewed hope. Merry Christmas. 🙏",
    professional: "Wishing you and your loved ones a joyful Christmas and a peaceful holiday season. Thank you for being part of this year. May the season bring happiness and renewed success."
  },

  newyear: {
    warm: "As a new year begins, I wish you fresh hope, beautiful opportunities and the courage to chase every good thing your heart desires. May this year bring you more reasons to smile. Happy New Year! 🎆",
    romantic: "Another year, another chance to make beautiful memories with you. I’m grateful for every moment we share, and I can’t wait for all that is ahead. Here’s to us. Happy New Year, my love. ❤️",
    funny: "New year, fresh goals, bigger dreams… and hopefully better money management! 😂 May your problems be small, your wins be huge and your food never finish. Happy New Year!",
    prayerful: "May God guide your steps in this new year, bless the work of your hands and fill your days with peace, strength and favour. May every month bring a testimony. Happy New Year. 🙏",
    professional: "Wishing you a successful and fulfilling New Year. May the year ahead bring meaningful progress, rewarding opportunities and continued growth. Thank you for your support."
  }
};

function toast(s) {
  let t = $("toast");
  t.textContent = s;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 3000);
}

function render() {
  let x = state.occasion === "christmas";

  document.body.classList.toggle("christmas", x);
  document.body.classList.toggle("newyear", !x);

  $("cardOccasion").textContent = x
    ? "A SEASON OF JOY"
    : "CHEERS TO NEW BEGINNINGS";

  $("cardTitle").textContent = x
    ? "Merry Christmas"
    : "Happy New Year";

  $("cardArt").textContent = x ? "🎄" : "🎆";

  $("cardTo").textContent =
    "To " + ($("toName").value.trim() || "someone special");

  $("cardFrom").innerHTML = "With love, <b></b>";

  $("cardFrom").querySelector("b").textContent =
    $("fromName").value.trim() || "Your name";

  $("cardMessage").textContent =
    $("message").value ||
    "May your days be filled with warmth, laughter and the people who make life beautiful. Wishing you a season full of little joys and lovely memories.";

  $("charCount").textContent = $("message").value.length + " / 900";

  $("greetingCard").className = "greeting-card " + state.theme;

  $("seasonDecoration").innerHTML = x
    ? '<div class="decor-tree tree-left"><div class="tree-star">★</div><div class="tree-top"></div><div class="tree-mid"></div><div class="tree-low"></div><div class="tree-trunk"></div><div class="tree-lights"></div></div><div class="season-greeting">MERRY & BRIGHT</div><div class="decor-tree tree-right"><div class="tree-star">★</div><div class="tree-top"></div><div class="tree-mid"></div><div class="tree-low"></div><div class="tree-trunk"></div><div class="tree-lights"></div></div>'
    : '<div class="decor-tree tree-left"><div class="tree-star">✦</div><div class="tree-top"></div><div class="tree-mid"></div><div class="tree-low"></div><div class="tree-trunk"></div><div class="tree-lights"></div></div><div class="season-greeting">HELLO, NEW YEAR!</div><div class="decor-tree tree-right"><div class="tree-star">✦</div><div class="tree-top"></div><div class="tree-mid"></div><div class="tree-low"></div><div class="tree-trunk"></div><div class="tree-lights"></div></div>';
}

function setOccasion(v) {
  state.occasion = v;

  document.querySelectorAll(".occasion").forEach(b =>
    b.classList.toggle("active", b.dataset.occasion === v)
  );

  $("message").value = "";
  $("sharePanel").hidden = true;

  render();
}

function personalise(s) {
  let to = $("toName").value.trim();
  let from = $("fromName").value.trim();

  return (to ? "Dear " + to + ",\n\n" : "") +
    s +
    (from ? "\n\nWith love,\n" + from : "");
}

function useTemplate() {
  $("message").value = personalise(
    templates[state.occasion][$("tone").value] ||
    templates[state.occasion].warm
  );

  render();
  toast("Template added — make it your own!");
}

async function generateWish() {
  let b = $("generateBtn");

  b.disabled = true;
  b.textContent = "Creating your wish…";

  try {
    const previous = getRecentWishes();

    const response = await fetch("/api/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        occasion: state.occasion,
        tone: $("tone").value,
        relationship: $("relationship").value,
        to: $("toName").value.trim(),
        from: $("fromName").value.trim(),
        previous: previous
      })
    });

    let data;

    try {
      data = await response.json();
    } catch {
      throw new Error("The AI server returned an invalid response.");
    }

    if (!response.ok) {
      throw new Error(data.error || "AI generation failed. Please try again.");
    }

    if (!data.message || typeof data.message !== "string") {
      throw new Error("The AI returned an empty greeting.");
    }

    const newMessage = data.message.trim();

    if (newMessage.length < 10) {
      throw new Error("The AI returned an incomplete greeting. Please try again.");
    }

    const normalized = normalizeMessage(newMessage);

    const duplicate = previous.some(
      old => normalizeMessage(old) === normalized
    );

    if (duplicate) {
      throw new Error(
        "The AI repeated a previous greeting. Please generate again."
      );
    }

    saveRecentWish(newMessage);

    $("message").value = personalise(newMessage);

    render();

    toast("Your original AI greeting is ready! ✨");

  } catch (error) {
    console.error("SurpriseMe AI error:", error);

    toast(error.message || "Something went wrong. Please try again.");

  } finally {
    b.disabled = false;
    b.textContent = "✨ Generate a wish";
  }
}

function createLink() {
  if (!$("message").value.trim()) {
    useTemplate();
  }

  let d = {
    o: state.occasion,
    t: state.theme,
    f: $("fromName").value.trim(),
    n: $("toName").value.trim(),
    m: $("message").value
  };

  state.link = location.origin + location.pathname +
    "?g=" +
    btoa(unescape(encodeURIComponent(JSON.stringify(d))))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

  $("sharePanel").hidden = false;

  $("whatsappLink").href =
    "https://wa.me/?text=" +
    encodeURIComponent("I made a greeting for you 💌 " + state.link);

  $("sharePanel").scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });

  toast("Your greeting link is ready!");
}

async function copyLink() {
  try {
    await navigator.clipboard.writeText(state.link);
    toast("Link copied!");
  } catch (e) {
    let a = document.createElement("textarea");
    a.value = state.link;
    document.body.appendChild(a);
    a.select();
    document.execCommand("copy");
    a.remove();

    toast("Link copied!");
  }
}

function loadShared() {
  let q = new URLSearchParams(location.search).get("g");

  if (!q) return;

  try {
    let d = JSON.parse(
      decodeURIComponent(
        escape(
          atob(q.replace(/-/g, "+").replace(/_/g, "/"))
        )
      )
    );

    if (!["christmas", "newyear"].includes(d.o) ||
        typeof d.m !== "string") return;

    state.occasion = d.o;

    state.theme = ["holly", "gold", "berry", "snow"].includes(d.t)
      ? d.t
      : "holly";

    $("fromName").value = d.f || "";
    $("toName").value = d.n || "";
    $("message").value = d.m;

    document.querySelectorAll(".occasion").forEach(b =>
      b.classList.toggle("active", b.dataset.occasion === state.occasion)
    );

    document.querySelectorAll(".swatch").forEach(b =>
      b.classList.toggle("selected", b.dataset.theme === state.theme)
    );

    render();
    toast("A greeting was shared with you!");

  } catch (e) {
    console.warn(e);
  }
}

document.querySelectorAll(".occasion").forEach(b =>
  b.addEventListener("click", () => setOccasion(b.dataset.occasion))
);

document.querySelectorAll(".swatch").forEach(b =>
  b.addEventListener("click", () => {
    state.theme = b.dataset.theme;

    document.querySelectorAll(".swatch").forEach(x =>
      x.classList.toggle("selected", x === b)
    );

    render();
  })
);

["fromName", "toName", "message"].forEach(id =>
  $(id).addEventListener("input", render)
);

$("generateBtn").addEventListener("click", generateWish);
$("templateBtn").addEventListener("click", useTemplate);
$("createLinkBtn").addEventListener("click", createLink);
$("copyLinkBtn").addEventListener("click", copyLink);

$("emojiBtn").addEventListener("click", () => {
  $("message").value +=
    ($("message").value ? " " : "") + "✨";

  render();
});

$("year").textContent = new Date().getFullYear();

loadShared();
render();


// NEW YEAR FIREWORKS ENGINE

(() => {
  const canvas = $("celebrationCanvas");
  const ctx = canvas.getContext("2d");

  let w = 0;
  let h = 0;
  let dpr = 1;

  let rockets = [];
  let sparks = [];
  let lastLaunch = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    w = window.innerWidth;
    h = window.innerHeight;

    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);

    canvas.style.width = w + "px";
    canvas.style.height = h + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener("resize", resize);
  resize();

  function launch() {
    rockets.push({
      x: Math.random() * w,
      y: h + 8,
      vx: (Math.random() - 0.5) * 1.8,
      vy: -(7 + Math.random() * 3),
      target: Math.max(70, h * (0.18 + Math.random() * 0.42)),
      hue: Math.floor(Math.random() * 360),
      trail: []
    });
  }

  function explode(r) {
    const count = 90 + Math.floor(Math.random() * 55);

    for (let i = 0; i < count; i++) {
      const a = Math.PI * 2 * i / count;
      const s = 1.1 + Math.random() * 4.1;

      sparks.push({
        x: r.x,
        y: r.y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: 55 + Math.random() * 35,
        max: 90,
        hue: r.hue,
        size: 1 + Math.random() * 2.2
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);

    if (document.body.classList.contains("newyear")) {
      const now = performance.now();

      if (now - lastLaunch > 550) {
        launch();
        lastLaunch = now;
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];

        r.trail.push({ x: r.x, y: r.y });

        if (r.trail.length > 8) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.075;

        ctx.strokeStyle = "rgba(255,225,150,.75)";
        ctx.lineWidth = 2;

        ctx.beginPath();

        r.trail.forEach((p, j) =>
          j ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)
        );

        ctx.lineTo(r.x, r.y);
        ctx.stroke();

        ctx.fillStyle = "#fff4c2";

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.target || r.vy >= -1) {
          explode(r);
          rockets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];

        p.x += p.vx;
        p.y += p.vy;

        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.025;

        p.life--;

        ctx.globalAlpha = Math.max(0, p.life / p.max);

        ctx.fillStyle =
          `hsl(${p.hue},100%,${60 + Math.random() * 20}%)`;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        if (p.life <= 0) {
          sparks.splice(i, 1);
        }
      }

      ctx.globalAlpha = 1;

    } else {
      rockets.length = 0;
      sparks.length = 0;
    }

    requestAnimationFrame(draw);
  }
// OCCASIONAL ADVERTISEMENT POPUPS

(() => {
  const popup = $("promoPopup");
  const close = $("closePromo");

  if (!popup || !close) return;

  const promos = [
    {
      title: "Make every moment memorable",
      text: "Create and share a thoughtful greeting with someone special."
    },
    {
      title: "Spread a little seasonal joy",
      text: "Surprise someone you care about with a personalised greeting."
    },
    {
      title: "Your next celebration starts here",
      text: "Explore greeting styles and make a moment worth remembering."
    }
  ];

  let index = 0;
  let shown = 0;
  let timer;

  if (sessionStorage.getItem("surpriseme_promo_closed")) return;

  function showAd() {
    if (shown >= 2) return;

    const promo = promos[index % promos.length];

    $("promoTitle").textContent = promo.title;
    $("promoText").textContent = promo.text;

    popup.hidden = false;

    shown++;
    index++;

    if (shown < 2) {
      timer = setTimeout(() => {
        popup.hidden = true;
        timer = setTimeout(showAd, 90000);
      }, 18000);
    }
  }

  close.addEventListener("click", () => {
    popup.hidden = true;
    sessionStorage.setItem("surpriseme_promo_closed", "1");
    clearTimeout(timer);
  });

  timer = setTimeout(showAd, 45000);
})();
  requestAnimationFrame(draw);
})();
