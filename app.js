// cup+key list (roc) — progressive enhancement only.
// The page is fully usable with JavaScript disabled.
// Marks external destinations as opening outside this site for assistive
// technology users by adding a shared class used for styling hooks.
document.addEventListener("DOMContentLoaded", function () {
  var links = document.querySelectorAll('a[href^="http"]');
  links.forEach(function (link) {
    if (link.hostname !== window.location.hostname) {
      link.classList.add("external");
    }
  });
});

// cup+key — plans checkout (checkout.html only; no-ops on other pages).
// Static default in the HTML is the $9 plan, so with JavaScript off the
// page degrades to the $9 order summary exactly as the mock-up loads.
document.addEventListener("DOMContentLoaded", function () {
  var form = document.getElementById("checkout-form");
  if (!form) return;

  var PLANS = {
    free: {
      planRow: "$0 — no charge",
      lists: "one a month",
      total: "$0",
      submit: "Complete checkout — free",
      line: "List, one a month — $0",
      confirmPlan: "List, one a month — $0",
      includes: [true, false, false, false, false],
      firstInclude: "List, one a month"
    },
    p9: {
      planRow: "$9 a month",
      lists: "weekly",
      total: "$9 / month",
      submit: "Complete checkout — $9 a month",
      line: "Weekly list — $9 a month",
      confirmPlan: "Weekly list — $9 a month",
      includes: [true, false, false, false, false],
      firstInclude: "Weekly list"
    },
    p25: {
      planRow: "$25 a month",
      lists: "weekly",
      total: "$25 / month",
      submit: "Complete checkout — $25 a month",
      line: "Weekly list — $25 a month",
      confirmPlan: "Weekly list — $25 a month",
      includes: [true, true, true, true, true],
      firstInclude: "Weekly list"
    },
    rochester: {
      planRow: "Rochester — $12/month",
      lists: null,
      total: "$0 — free week",
      submit: "Complete checkout — free week",
      line: "Rochester — $12/month",
      confirmPlan: "Rochester — $12/month",
      confirmTotal: "$0 today — free week, then $12 / month",
      includes: null,
      firstInclude: "Weekly list"
    }
  };

  var INCLUDE_LABELS = [
    "Weekly list",
    "Live alerts",
    "Application tracking",
    "Templates",
    "Find a place in 60 days or less plan"
  ];

  var current = "p9";
  var promoApplied = false;

  var selectedLine = document.getElementById("selected-line");
  var sumPlan = document.getElementById("sum-plan");
  var sumListsRow = document.getElementById("sum-lists-row");
  var sumLists = document.getElementById("sum-lists");
  var sumTotal = document.getElementById("sum-total");
  var includesList = document.getElementById("includes-list");
  var submitBtn = document.getElementById("submit-btn");
  var rochesterPanel = document.getElementById("rochester-panel");
  var rochesterDate = document.getElementById("rochester-date");
  var promoInput = document.getElementById("promo-code");
  var promoApply = document.getElementById("promo-apply");
  var promoStatus = document.getElementById("promo-status");
  var nameInput = document.getElementById("buyer-name");
  var emailInput = document.getElementById("buyer-email");
  var formError = document.getElementById("form-error");
  var confirmation = document.getElementById("confirmation");
  var chooseBtns = document.querySelectorAll(".choose-btn");

  function setPromoStatus(text, isError) {
    promoStatus.textContent = text || "";
    promoStatus.classList.toggle("is-error", !!isError);
  }

  function renderIncludes(plan) {
    includesList.innerHTML = "";
    INCLUDE_LABELS.forEach(function (label, i) {
      var li = document.createElement("li");
      li.textContent = i === 0 ? plan.firstInclude : label;
      li.className = plan.includes[i] ? "inc-yes" : "inc-no";
      includesList.appendChild(li);
    });
  }

  function selectPlan(key, opts) {
    opts = opts || {};
    var plan = PLANS[key];
    if (!plan) return;

    if (promoApplied && key !== "p9") {
      promoApplied = false;
      setPromoStatus(
        "That code applies to the $9 a month plan only. Switch back to that plan and apply it again.",
        true
      );
    }

    current = key;

    // Table column tint and choose buttons.
    document.querySelectorAll("[data-col]").forEach(function (cell) {
      cell.classList.toggle("sel", cell.getAttribute("data-col") === key);
    });
    chooseBtns.forEach(function (btn) {
      var isSel = btn.getAttribute("data-plan") === key;
      btn.classList.toggle("is-selected", isSel);
      btn.setAttribute("aria-pressed", isSel ? "true" : "false");
      var planKey = btn.getAttribute("data-plan");
      if (planKey === "free") btn.textContent = isSel ? "Selected — free" : "Choose free";
      if (planKey === "p9") btn.textContent = isSel ? "Selected — $9 a month" : "Choose $9 a month";
      if (planKey === "p25") btn.textContent = isSel ? "Selected — $25 a month" : "Choose $25 a month";
    });

    // Rochester panel: only when the Rochester plan is placed.
    if (key === "rochester") {
      var d = new Date();
      d.setDate(d.getDate() + 7);
      rochesterDate.textContent = d.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric"
      });
      rochesterPanel.hidden = false;
    } else {
      rochesterPanel.hidden = true;
    }

    // Summary.
    sumPlan.textContent = plan.planRow;
    if (plan.lists) {
      sumListsRow.hidden = false;
      sumLists.textContent = plan.lists;
    } else {
      sumListsRow.hidden = true;
    }
    if (plan.includes) {
      includesList.hidden = false;
      renderIncludes(plan);
    } else {
      includesList.hidden = true;
    }
    sumTotal.textContent = plan.total;
    submitBtn.textContent = plan.submit;
    selectedLine.textContent =
      "Selected plan: " + plan.line + ". Review the order summary to check out.";

    if (!opts.keepError) {
      formError.hidden = true;
      formError.textContent = "";
    }
  }

  chooseBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      selectPlan(btn.getAttribute("data-plan"));
    });
  });

  promoApply.addEventListener("click", function () {
    var code = promoInput.value.trim().toLowerCase();
    if (!code) {
      setPromoStatus("Enter a code first.", true);
      return;
    }
    if (code === "calmhome") {
      if (current === "p9") {
        promoApplied = true;
        setPromoStatus("Code applied: calmhome (Rochester)", false);
      } else {
        promoApplied = false;
        setPromoStatus("That code applies to the $9 a month plan only.", true);
      }
      return;
    }
    promoApplied = false;
    setPromoStatus("Code not recognized. Check the code and try again.", true);
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var name = nameInput.value.trim();
    var email = emailInput.value.trim();
    if (!name) {
      formError.textContent = "Enter your full name.";
      formError.hidden = false;
      nameInput.focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      formError.textContent = "Enter a valid email address.";
      formError.hidden = false;
      emailInput.focus();
      return;
    }
    formError.hidden = true;

    var plan = PLANS[current];
    document.getElementById("confirm-plan").textContent = plan.confirmPlan;
    document.getElementById("confirm-total").textContent =
      plan.confirmTotal || plan.total;
    document.getElementById("confirm-name").textContent = name;
    document.getElementById("confirm-email").textContent = email;
    document.getElementById("confirm-promo").textContent = promoApplied
      ? "Rochester code applied"
      : "None";

    form.hidden = true;
    confirmation.hidden = false;
    document.getElementById("confirmation-heading").focus();
  });

  document.getElementById("start-over").addEventListener("click", function () {
    confirmation.hidden = true;
    form.hidden = false;
    promoApplied = false;
    promoInput.value = "";
    setPromoStatus("", false);
    nameInput.value = "";
    emailInput.value = "";
    selectPlan("p9");
  });

  // Arriving from the landing page places the Rochester plan in the checkout.
  var params = new URLSearchParams(window.location.search);
  if (params.get("plan") === "rochester") {
    selectPlan("rochester");
  }
});
