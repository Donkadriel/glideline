/* Search results: sorting, filtering and the empty state. */

const list = document.querySelector("[data-trips]");

if (list) {
  initResults(list);
}

function initResults(list) {
  const form = document.querySelector("[data-filters]");
  const empty = document.querySelector("[data-empty]");
  const sort = document.querySelector("[data-sort]");
  const trips = Array.from(list.children);

  const sortTrigger = sort.querySelector(".sort__trigger");
  const sortLabel = sort.querySelector(".sort__label");
  const sortMenu = sort.querySelector(".sort__menu");
  const sortOptions = Array.from(sort.querySelectorAll(".sort__option"));

  /* ---------- Sorting ---------- */

  const comparators = {
    "price-asc": (a, b) => Number(a.dataset.price) - Number(b.dataset.price),
    "price-desc": (a, b) => Number(b.dataset.price) - Number(a.dataset.price),
    departure: (a, b) =>
      Number(a.dataset.departure) - Number(b.dataset.departure),
    rating: (a, b) => Number(b.dataset.rating) - Number(a.dataset.rating),
  };

  function openSort() {
    sortMenu.hidden = false;
    sortTrigger.setAttribute("aria-expanded", "true");
  }

  function closeSort({ focusTrigger = false } = {}) {
    sortMenu.hidden = true;
    sortTrigger.setAttribute("aria-expanded", "false");

    if (focusTrigger) {
      sortTrigger.focus();
    }
  }

  function applySort(value) {
    const compare = comparators[value];
    if (!compare) {
      return;
    }

    [...trips].sort(compare).forEach((trip) => list.append(trip));
  }

  sortTrigger.addEventListener("click", () => {
    if (sortMenu.hidden) {
      openSort();
    } else {
      closeSort();
    }
  });

  sortOptions.forEach((option) => {
    option.addEventListener("click", () => {
      sortOptions.forEach((item) =>
        item.setAttribute(
          "aria-selected",
          String(item === option),
        ),
      );

      sortLabel.textContent = option.textContent.trim();
      applySort(option.dataset.sortValue);
      closeSort({ focusTrigger: true });
    });
  });

  document.addEventListener("pointerdown", (event) => {
    if (!sortMenu.hidden && !sort.contains(event.target)) {
      closeSort();
    }
  });

  sort.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !sortMenu.hidden) {
      event.preventDefault();
      closeSort({ focusTrigger: true });
    }
  });

  /* ---------- Filtering ---------- */

  const PRICE_RANGES = {
    "10-15": [10000, 14999],
    "15-20": [15000, 19999],
    "20-plus": [20000, Infinity],
  };

  const DEPARTURE_WINDOWS = {
    morning: [0, 719], // before 12:00
    afternoon: [720, 1079], // 12:00 – 17:59
    evening: [1080, 1439], // 18:00 onwards
  };

  function checkedValues(name) {
    return Array.from(
      form.querySelectorAll(`input[name="${name}"]:checked`),
    ).map((input) => input.value);
  }

  function matchesPrice(trip) {
    const selected = checkedValues("price");
    if (!selected.length) {
      return true;
    }

    const price = Number(trip.dataset.price);

    return selected.some((value) => {
      const [min, max] = PRICE_RANGES[value] || [0, Infinity];
      return price >= min && price <= max;
    });
  }

  function matchesTime(trip) {
    const selected = checkedValues("time");
    if (!selected.length) {
      return true;
    }

    const departure = Number(trip.dataset.departure);

    return selected.some((value) => {
      const [min, max] = DEPARTURE_WINDOWS[value] || [0, 1439];
      return departure >= min && departure <= max;
    });
  }

  function matchesBusType(trip) {
    const selected = checkedValues("bus-type");
    if (!selected.length) {
      return true;
    }

    return selected.includes(trip.dataset.busType);
  }

  function applyFilters() {
    let visible = 0;

    trips.forEach((trip) => {
      const show =
        matchesPrice(trip) &&
        matchesTime(trip) &&
        matchesBusType(trip);

      trip.hidden = !show;
      visible += show ? 1 : 0;
    });

    empty.hidden = visible > 0;
  }

  form.addEventListener("change", applyFilters);

  /* Reset fires before the fields are cleared, so defer one tick. */
  form.addEventListener("reset", () => {
    window.setTimeout(applyFilters, 0);
  });
}
