/* Search card: city dropdowns, date picker, passenger stepper and swap. */

const CITIES = [
  "Aba",
  "Abeokuta",
  "Abuja",
  "Akure",
  "Asaba",
  "Awka",
  "Bauchi",
  "Benin City",
  "Calabar",
  "Enugu",
  "Gombe",
  "Ibadan",
  "Ilorin",
  "Jos",
  "Kaduna",
  "Kano",
  "Katsina",
  "Lafia",
  "Lagos",
  "Lokoja",
  "Maiduguri",
  "Makurdi",
  "Minna",
  "Onitsha",
  "Osogbo",
  "Owerri",
  "Port Harcourt",
  "Sokoto",
  "Umuahia",
  "Uyo",
  "Warri",
  "Yenagoa",
  "Zaria",
];

const MAX_PASSENGERS = 5;

const form = document.querySelector(".search__form");

if (form) {
  initSearch(form);
}

function initSearch(form) {
  const fields = Array.from(form.querySelectorAll(".field"));
  const fromField = form.querySelector('[data-field="from"]');
  const toField = form.querySelector('[data-field="to"]');
  const dateField = form.querySelector('[data-field="date"]');
  const passengerField = form.querySelector('[data-field="passenger"]');
  const status = form.querySelector(".search__status");
  const swapButton = form.querySelector(".search__swap");
  const dateInput = dateField.querySelector(".field__date-input");

  let openField = null;
  let passengerCount = 1;

  const getPanel = (field) => field.querySelector(".field__panel");
  const getControl = (field) => field.querySelector(".field__control");
  const getOptions = (field) =>
    Array.from(field.querySelectorAll(".field__option"));

  /* ---------- Shared panel behaviour ---------- */

  function openPanel(field) {
    if (openField && openField !== field) {
      closePanel(openField);
    }

    getPanel(field).hidden = false;
    getControl(field).setAttribute("aria-expanded", "true");
    openField = field;
  }

  function closePanel(field, { focusControl = false } = {}) {
    if (!field) {
      return;
    }

    getPanel(field).hidden = true;
    getControl(field).setAttribute("aria-expanded", "false");

    if (openField === field) {
      openField = null;
    }

    if (focusControl) {
      getControl(field).focus();
    }
  }

  function focusFirstOption(field) {
    const options = getOptions(field);
    const selected = options.find(
      (option) => option.getAttribute("aria-selected") === "true",
    );
    (selected || options[0])?.focus();
  }

  function openDatePicker(field) {
    const input = field.querySelector(".field__date-input");
    input.focus();

    if (typeof input.showPicker === "function") {
      try {
        input.showPicker();
      } catch (error) {
        /* The picker can be blocked in some embedded contexts. */
      }
    }
  }

  function togglePanel(field) {
    if (!getPanel(field).hidden) {
      closePanel(field);
      return;
    }

    openPanel(field);
    setStatus("");

    if (field === dateField) {
      openDatePicker(field);
    } else if (field === fromField || field === toField) {
      focusFirstOption(field);
    }
  }

  function setStatus(message, isError = false) {
    status.textContent = message;
    status.classList.toggle("search__status--error", isError);
  }

  function setFieldValue(field, value, rawValue = value) {
    const valueElement = field.querySelector(".field__value");
    const control = getControl(field);
    const isEmpty = value === "" || value === null || value === undefined;

    valueElement.textContent = isEmpty
      ? valueElement.dataset.placeholder
      : value;
    control.classList.toggle("is-filled", !isEmpty);
    field.classList.remove("field--invalid");

    const hiddenInput = field.querySelector('input[type="hidden"]');
    if (hiddenInput) {
      hiddenInput.value = isEmpty ? "" : rawValue;
    }
  }

  /* ---------- City fields ---------- */

  function getCity(field) {
    return field.querySelector('input[type="hidden"]').value;
  }

  function selectCity(field, city) {
    getOptions(field).forEach((option) => {
      option.setAttribute(
        "aria-selected",
        String(option.dataset.value === city),
      );
    });
    setFieldValue(field, city);
  }

  [fromField, toField].forEach((field) => {
    const panel = getPanel(field);
    const control = getControl(field);

    panel.innerHTML = CITIES.map(
      (city) =>
        `<button type="button" class="field__option" role="option" aria-selected="false" tabindex="-1" data-value="${city}">${city}</button>`,
    ).join("");

    panel.addEventListener("click", (event) => {
      const option = event.target.closest(".field__option");
      if (!option) {
        return;
      }

      selectCity(field, option.dataset.value);
      closePanel(field, { focusControl: true });
      setStatus("");
    });

    control.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
        return;
      }

      event.preventDefault();
      openPanel(field);

      const options = getOptions(field);
      const currentIndex = options.indexOf(document.activeElement);

      if (currentIndex === -1) {
        if (event.key === "ArrowUp") {
          options[options.length - 1]?.focus();
        } else {
          focusFirstOption(field);
        }
        return;
      }

      const nextIndex =
        currentIndex + (event.key === "ArrowDown" ? 1 : -1);
      (options[nextIndex] || options[currentIndex])?.focus();
    });

    panel.addEventListener("keydown", (event) => {
      const options = getOptions(field);
      const currentIndex = options.indexOf(document.activeElement);

      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const nextIndex =
          currentIndex + (event.key === "ArrowDown" ? 1 : -1);
        (options[nextIndex] || options[currentIndex])?.focus();
        return;
      }

      if (event.key === "Home" || event.key === "End") {
        event.preventDefault();
        (event.key === "Home"
          ? options[0]
          : options[options.length - 1]
        )?.focus();
        return;
      }

      if (
        (event.key === "Enter" || event.key === " ") &&
        currentIndex !== -1
      ) {
        event.preventDefault();
        selectCity(field, options[currentIndex].dataset.value);
        closePanel(field, { focusControl: true });
        setStatus("");
      }
    });
  });

  swapButton.addEventListener("click", () => {
    const fromCity = getCity(fromField);
    const toCity = getCity(toField);

    selectCity(fromField, toCity);
    selectCity(toField, fromCity);
    setStatus("");
  });

  /* ---------- Date field ---------- */

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const latestDate = new Date(today);
  latestDate.setFullYear(latestDate.getFullYear() + 1);

  dateInput.min = toISODate(today);
  dateInput.max = toISODate(latestDate);

  dateInput.addEventListener("change", () => {
    if (!dateInput.value) {
      return;
    }

    setFieldValue(dateField, formatDate(dateInput.value));
    closePanel(dateField, { focusControl: true });
    setStatus("");
  });

  dateField
    .querySelector("[data-close]")
    .addEventListener("click", () =>
      closePanel(dateField, { focusControl: true }),
    );

  /* ---------- Passenger field ---------- */

  const passengerValue = passengerField.querySelector(".stepper__value");
  const passengerPlus = passengerField.querySelector('[data-step="1"]');
  const passengerMinus = passengerField.querySelector('[data-step="-1"]');

  function updatePassengers() {
    const label = `${passengerCount} Passenger${
      passengerCount === 1 ? "" : "s"
    }`;

    passengerValue.textContent = passengerCount;
    passengerMinus.disabled = passengerCount <= 1;
    passengerPlus.disabled = passengerCount >= MAX_PASSENGERS;
    setFieldValue(passengerField, label, String(passengerCount));
  }

  passengerPlus.addEventListener("click", () => {
    if (passengerCount >= MAX_PASSENGERS) {
      return;
    }

    passengerCount += 1;
    updatePassengers();
  });

  passengerMinus.addEventListener("click", () => {
    if (passengerCount <= 1) {
      return;
    }

    passengerCount -= 1;
    updatePassengers();
  });

  // Prefill from saved search (frontend-only continuity)
  const savedSearch = (window.Glideline && window.Glideline.getSearch && window.Glideline.getSearch()) || null;
  if (savedSearch) {
    if (savedSearch.from) selectCity(fromField, savedSearch.from);
    if (savedSearch.to) selectCity(toField, savedSearch.to);
    if (savedSearch.date) {
      dateInput.value = savedSearch.date;
      setFieldValue(dateField, formatDate(savedSearch.date));
    }
    if (savedSearch.passengers) {
      passengerCount = Math.min(MAX_PASSENGERS, Math.max(1, Number(savedSearch.passengers) || 1));
    }
  }

  updatePassengers();

  /* ---------- Open/close + keyboard ---------- */

  fields.forEach((field) => {
    getControl(field).addEventListener("click", () => togglePanel(field));
  });

  document.addEventListener("pointerdown", (event) => {
    if (openField && !openField.contains(event.target)) {
      closePanel(openField);
    }
  });

  form.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !openField) {
      return;
    }

    event.preventDefault();
    closePanel(openField, { focusControl: true });
  });

  form.addEventListener("focusout", (event) => {
    if (!openField || !event.relatedTarget) {
      return;
    }

    if (!openField.contains(event.relatedTarget)) {
      closePanel(openField);
    }
  });

  /* ---------- Submit ---------- */

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const missing = [];
    if (!getCity(fromField)) missing.push(fromField);
    if (!getCity(toField)) missing.push(toField);
    if (!dateInput.value) missing.push(dateField);

    fields.forEach((field) => field.classList.remove("field--invalid"));

    if (missing.length) {
      const messages = {
        from: "Choose your departure city.",
        to: "Choose your destination city.",
        date: "Choose a travel date.",
      };
      const field = missing[0];

      missing.forEach((emptyField) =>
        emptyField.classList.add("field--invalid"),
      );
      setStatus(messages[field.dataset.field], true);
      openPanel(field);

      if (field === dateField) {
        openDatePicker(field);
      } else {
        focusFirstOption(field);
      }
      return;
    }

    const from = getCity(fromField);
    const to = getCity(toField);

    if (from === to) {
      toField.classList.add("field--invalid");
      setStatus("Departure and destination must be different.", true);
      getControl(toField).focus();
      return;
    }

    setStatus(
      `Showing buses from ${from} to ${to} on ${formatDate(
        dateInput.value,
      )} for ${passengerCount} passenger${
        passengerCount === 1 ? "" : "s"
      }.`,
    );

    const searchUrl = new URL("./pages/search.html", window.location.href);
    searchUrl.search = new URLSearchParams({
      from,
      to,
      date: dateInput.value,
      passengers: String(passengerCount),
    }).toString();
    window.location.assign(searchUrl);
  });
}

function toISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
