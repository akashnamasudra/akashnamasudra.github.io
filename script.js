// =========================================================
// SCRIPT.JS — shared by all 3 pages
// =========================================================


// ---------- 1. Navbar turns solid black when you scroll ----------
const navbar = document.querySelector(".navbar");

window.addEventListener("scroll", function () {
  if (window.scrollY > 50) {
    navbar.classList.add("solid");
  } else {
    navbar.classList.remove("solid");
  }
});


// ---------- 1b. 3-line menu: open / close ----------
const menuToggle = document.getElementById("menuToggle");
const sideMenu = document.getElementById("sideMenu");

if (menuToggle && sideMenu) {
  function setMenu(open) {
    sideMenu.classList.toggle("open", open);
    menuToggle.classList.toggle("open", open);
    menuToggle.setAttribute("aria-expanded", open);
  }

  // click the 3 lines -> open or close
  menuToggle.addEventListener("click", function (e) {
    e.stopPropagation();
    setMenu(!sideMenu.classList.contains("open"));
  });

  // click anywhere else on the page -> close
  document.addEventListener("click", function (e) {
    if (!sideMenu.contains(e.target)) setMenu(false);
  });

  // press Escape -> close
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setMenu(false);
  });
}


// ---------- 2. Left / right arrows on every row ----------
document.querySelectorAll(".row").forEach(function (row) {
  const track = row.querySelector(".row-track");
  const left = row.querySelector(".arrow.left");
  const right = row.querySelector(".arrow.right");

  if (left) {
    left.addEventListener("click", function () {
      track.scrollLeft -= track.clientWidth * 0.8;
    });
  }
  if (right) {
    right.addEventListener("click", function () {
      track.scrollLeft += track.clientWidth * 0.8;
    });
  }
});


// ---------- 3. Popup when you click a card ----------
// Each card has data-title, data-meta and data-info in the HTML.
// The popup reads them and shows them.
const modal = document.getElementById("modal");

if (modal) {
  const modalBanner = document.getElementById("modalBanner");
  const modalTitle = document.getElementById("modalTitle");
  const modalMeta = document.getElementById("modalMeta");
  const modalInfo = document.getElementById("modalInfo");

  function openModal(card) {
    // on the grid pages the colour is on the inner .poster
    const pic = card.querySelector(".poster") || card;
    modalTitle.textContent = card.dataset.title || card.textContent.trim();
    modalMeta.textContent = card.dataset.meta || "";
    modalInfo.textContent = card.dataset.info || "";
    // project cards keep their points in a hidden list - copy it into the popup
    const details = card.querySelector(".proj-details");
    if (details) {
      const list = details.cloneNode(true);
      list.style.display = "block";
      modalInfo.textContent = "";
      modalInfo.appendChild(list);
    }
    // copy the card's colour / image onto the popup banner
    let bg = getComputedStyle(pic).backgroundImage;
    if (bg === "none") bg = "linear-gradient(135deg, #4cc9f0, #0b2a4a)"; // default colour for buttons
    modalBanner.style.backgroundImage = bg;
    modal.classList.add("open");
  }

  function closeModal() {
    modal.classList.remove("open");
  }

  // click any card (or any button with data-open="true" inside a card-like element)
  document.querySelectorAll(".card, .pc, .proj, [data-title].btn").forEach(function (el) {
    el.addEventListener("click", function () { openModal(el); });
  });

  document.getElementById("modalClose").addEventListener("click", closeModal);

  // click the dark area outside the box to close
  modal.addEventListener("click", function (e) {
    if (e.target === modal) closeModal();
  });

  // press Escape to close
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeModal();
  });
}


// ---------- 4. Genre buttons + page numbers (Movies and Web Series pages) ----------
// Just keep adding posters in the HTML - they are split into pages automatically.
const ABOUT_PER_PAGE = 12;   // roughly how many posters on one page (change if you like)
// The real number is rounded UP to fill complete rows, so there is never an
// empty gap on the right. E.g. 5 posters per row -> 15 per page, 6 per row -> 12.

const grid = document.getElementById("grid");

if (grid) {
  const chips = document.querySelectorAll(".chip");
  const posters = Array.from(grid.querySelectorAll(".pc"));
  const empty = document.getElementById("empty");
  const pagination = document.getElementById("pagination");
  let genre = "all";
  let page = 1;

  // how many posters fit in one row right now (depends on screen width)
  function postersPerRow() {
    const cols = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
    return Math.max(1, cols);
  }

  // posters per page = full rows only
  function perPage() {
    const cols = postersPerRow();
    return cols * Math.ceil(ABOUT_PER_PAGE / cols);
  }

  function show() {
    const PER_PAGE = perPage();
    // 1. which posters match the chosen genre?
    const matched = posters.filter(function (p) {
      return genre === "all" || p.dataset.genre === genre;
    });

    // 2. how many pages do we need?
    const totalPages = Math.max(1, Math.ceil(matched.length / PER_PAGE));
    if (page > totalPages) page = totalPages;

    // 3. show only the posters for this page
    const start = (page - 1) * PER_PAGE;
    const end = start + PER_PAGE;
    posters.forEach(function (p) { p.classList.add("hide"); });
    matched.slice(start, end).forEach(function (p) { p.classList.remove("hide"); });

    empty.classList.toggle("show", matched.length === 0);
    makeButtons(totalPages);
  }

  // builds:  < Prev  1  2  3  ...  9  Next >
  function makeButtons(totalPages) {
    pagination.innerHTML = "";
    if (totalPages <= 1) return;   // no buttons needed for one page

    function addButton(label, goTo, isActive, isDisabled) {
      const btn = document.createElement("button");
      btn.textContent = label;
      if (isActive) btn.classList.add("active");
      if (isDisabled) btn.disabled = true;
      btn.addEventListener("click", function () {
        page = goTo;
        show();
        grid.scrollIntoView({ behavior: "smooth" });
      });
      pagination.appendChild(btn);
    }

    function addDots() {
      const span = document.createElement("span");
      span.textContent = "...";
      pagination.appendChild(span);
    }

    addButton("‹ Prev", page - 1, false, page === 1);

    for (let i = 1; i <= totalPages; i++) {
      // always show first, last, and the pages next to the current one
      if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) {
        addButton(String(i), i, i === page, false);
      } else if (i === page - 2 || i === page + 2) {
        addDots();
      }
    }

    addButton("Next ›", page + 1, false, page === totalPages);
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (c) { c.classList.remove("active"); });
      chip.classList.add("active");
      genre = chip.dataset.genre;
      page = 1;          // go back to page 1 when the genre changes
      show();
    });
  });

  show();   // run once when the page opens

  // when the window is resized, re-count the rows (keeps the same posters in view)
  let lastPerPage = perPage();
  let resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      const now = perPage();
      if (now !== lastPerPage) {
        const firstShown = (page - 1) * lastPerPage;   // first poster you were looking at
        page = Math.floor(firstShown / now) + 1;
        lastPerPage = now;
        show();
      }
    }, 150);
  });
}


// ---------- 5. Automatic year in the footer ----------
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();
