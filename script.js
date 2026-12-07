(() => {
  "use strict";

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* -------------------------------------------------------
     Header, mobile navigation, active section
     ------------------------------------------------------- */

  const header = $(".site-header");
  const menuToggle = $(".menu-toggle");
  const mobileMenu = $("#mobile-menu");
  const mobileLinks = mobileMenu ? $$("a", mobileMenu) : [];
  const navLinks = $$(".desktop-nav a[href^='#']");
  const sections = navLinks
    .map((link) => document.getElementById(link.getAttribute("href").slice(1)))
    .filter(Boolean);

  const setMenu = (open) => {
    if (!menuToggle || !mobileMenu) return;

    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    mobileMenu.classList.toggle("is-open", open);
    mobileMenu.inert = !open;
    mobileMenu.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("menu-open", open);
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
    });

    mobileLinks.forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("click", (event) => {
      if (
        mobileMenu.classList.contains("is-open") &&
        !mobileMenu.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setMenu(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && mobileMenu.classList.contains("is-open")) {
        setMenu(false);
        menuToggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 1180) setMenu(false);
    });

    setMenu(false);
  }

  const syncHeaderState = () => {
    if (!header) return;

    header.classList.toggle("is-scrolled", window.scrollY > 8);

    const offset = header.offsetHeight + 120;
    let currentId = "";

    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= offset) {
        currentId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const isCurrent = link.getAttribute("href") === `#${currentId}`;
      link.classList.toggle("is-active", isCurrent);
      if (isCurrent) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  syncHeaderState();
  window.addEventListener("scroll", syncHeaderState, { passive: true });
  window.addEventListener("resize", syncHeaderState);

  /* -------------------------------------------------------
     Scroll reveal
     ------------------------------------------------------- */

  const revealNodes = $$("[data-reveal]");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealNodes.forEach((node) => node.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -36px" }
    );

    revealNodes.forEach((node) => revealObserver.observe(node));
  }

  /* -------------------------------------------------------
     Toast + shared helpers
     ------------------------------------------------------- */

  const toast = $("#toast");
  let toastTimer;

  const showToast = (message) => {
    if (!toast) return;

    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2800);
  };

  const priceFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });

  const formatPrice = (value) => priceFormatter.format(value).replace(/\u00A0/g, " ");

  /* -------------------------------------------------------
     Product catalog
     ------------------------------------------------------- */

  const products = [
    {
      id: "earbuds-pro",
      name: "Wireless ANC Earbuds Pro",
      category: "electronics",
      categoryLabel: "Electronics",
      badge: "EL",
      spec: "Bluetooth 5.3 · 32h Battery",
      price: 2499,
      unit: "Free delivery",
      image: "assets/category-electronics.jpg",
      imageAlt: "Wireless ANC earbuds in a compact white charging case next to a smartphone",
      description:
        "True wireless earbuds with hybrid active noise cancellation, crisp voice clarity, and a pocket-sized USB-C charging case.",
      features: [
        "Up to 32 hours total playback with case",
        "IPX4 splash and sweat resistance",
        "Dual-mic call clarity with fast pairing",
      ],
    },
    {
      id: "usbc-cable",
      name: "Fast-Charge USB-C Cable",
      category: "electronics",
      categoryLabel: "Electronics",
      badge: "EL",
      spec: "1.5 m · 60W Power Delivery",
      price: 399,
      unit: "1-year warranty",
      image: "assets/product-usb-cable.jpg",
      imageAlt: "Minimalist white USB-C charging cable close-up on a clean white surface",
      description:
        "Reinforced 60W USB-C to USB-C cable engineered for rapid phone, tablet, and laptop charging plus stable data transfer.",
      features: [
        "Supports up to 60W USB-C Power Delivery",
        "Flexible strain-relief collar tested for 15,000 bends",
        "1.5-meter tangle-resistant matte jacket",
      ],
    },
    {
      id: "cotton-tees",
      name: "Cotton Crewneck Tees (3-Pack)",
      category: "fashion",
      categoryLabel: "Fashion",
      badge: "FA",
      spec: "100% Combed Cotton · 200 GSM",
      price: 1499,
      unit: "Pack of 3",
      image: "assets/category-fashion.jpg",
      imageAlt: "Three neatly folded cotton crewneck t-shirts in slate blue, sand, and cobalt blue",
      description:
        "Breathable heavyweight cotton crewnecks pre-washed for a soft handfeel, clean ribbed collar, and all-day comfort.",
      features: [
        "Includes Cobalt, Warm Sand, and Sky Blue tees",
        "Pre-shrunk 200 GSM breathable combed cotton",
        "Reinforced shoulder seams that hold their shape",
      ],
    },
    {
      id: "canvas-tote",
      name: "Organic Canvas Everyday Tote",
      category: "fashion",
      categoryLabel: "Fashion",
      badge: "FA",
      spec: "16 oz Duck Canvas · 15\" Laptop Fit",
      price: 999,
      unit: "Free delivery",
      image: "assets/product-tote.jpg",
      imageAlt: "Structured cream organic cotton canvas tote bag with navy webbing handles and base",
      description:
        "Structured 16 oz heavy cotton tote with reinforced navy handles, brass rivets, and an interior slip pocket for daily commutes.",
      features: [
        "Fits up to a 15-inch laptop and daily carry",
        "Double-layered navy base for upright standing",
        "Heavy-duty organic unbleached cotton canvas",
      ],
    },
    {
      id: "steel-flask",
      name: "Insulated Steel Flask",
      category: "home-kitchen",
      categoryLabel: "Home & Kitchen",
      badge: "HK",
      spec: "750 ml · Matte Stainless Steel",
      price: 899,
      unit: "Leak-proof cap",
      image: "assets/product-bottle.jpg",
      imageAlt: "Sleek matte silver insulated stainless steel water bottle with loop cap",
      description:
        "Double-wall vacuum insulated stainless steel bottle that keeps drinks icy cold for 24 hours or piping hot for 12 hours.",
      features: [
        "Food-grade 18/8 BPA-free stainless steel",
        "Sweat-free brushed exterior finish",
        "Wide mouth fits standard ice cubes effortlessly",
      ],
    },
    {
      id: "pantry-jars",
      name: "Airtight Glass Pantry Jars (Set of 6)",
      category: "home-kitchen",
      categoryLabel: "Home & Kitchen",
      badge: "HK",
      spec: "Borosilicate Glass · Clamp Lids",
      price: 1299,
      unit: "Set of 6",
      image: "assets/hero-pantry.jpg",
      imageAlt: "Clear glass clamp-lid pantry jars filled with grains, lentils, cocoa, and seeds",
      description:
        "Clear borosilicate glass storage jars with silicone-gasket clamp lids that lock out moisture and keep dry goods fresh.",
      features: [
        "Includes six assorted 500 ml to 1200 ml jars",
        "Food-safe silicone seal preserves crispness",
        "Dishwasher-safe thick glass bodies",
      ],
    },
    {
      id: "rolled-oats",
      name: "Organic Whole Rolled Oats",
      category: "groceries",
      categoryLabel: "Groceries",
      badge: "GR",
      spec: "1 kg · High Fiber Whole Grain",
      price: 349,
      unit: "1 kg pack",
      image: "assets/product-oats.jpg",
      imageAlt: "Overhead view of whole rolled oats inside an open pantry jar",
      description:
        "Naturally sweet, stone-steamed whole rolled oats rich in soluble fiber — ideal for warm breakfast bowls, overnight oats, and baking.",
      features: [
        "100% single-origin organic wholegrain oats",
        "Zero added sugar, preservatives, or fillers",
        "Cooks creamy in under 5 minutes",
      ],
    },
    {
      id: "market-basket",
      name: "Fresh Harvest Pantry Tote",
      category: "groceries",
      categoryLabel: "Groceries",
      badge: "GR",
      spec: "Weekly Produce & Dip Assortment",
      price: 699,
      unit: "Same-day fresh",
      image: "assets/category-groceries.jpg",
      imageAlt: "Woven cotton market bag holding crisp cucumbers, fresh herbs, lemon, and artisanal dip jar",
      description:
        "Curated weekly grocery bundle pairing crisp farm-fresh greens, herbs, citrus, and small-batch plant-based dips in a reusable net bag.",
      features: [
        "Hand-picked morning harvest produce",
        "Includes reusable woven cotton market bag",
        "Small-batch herbed dip jar sealed for freshness",
      ],
    },
    {
      id: "hand-wash",
      name: "Botanical Gentle Hand & Body Wash",
      category: "personal-care",
      categoryLabel: "Personal Care",
      badge: "PC",
      spec: "500 ml · Sulfate-Free",
      price: 449,
      unit: "500 ml pump",
      image: "assets/product-hand-wash.jpg",
      imageAlt: "Minimalist white pump bottle of botanical hand wash resting on textured linen fabric",
      description:
        "pH-balanced botanical cleanser enriched with oat amino acids and aloe extract to clean thoroughly without stripping skin moisture.",
      features: [
        "Free from sulfates, parabens, and synthetic dyes",
        "Mild cedar and white tea botanical aroma",
        "Recyclable 500 ml lockable pump bottle",
      ],
    },
    {
      id: "skincare-kit",
      name: "Daily Barrier Skincare Kit",
      category: "personal-care",
      categoryLabel: "Personal Care",
      badge: "PC",
      spec: "4-Piece Routine · All Skin Types",
      price: 1899,
      unit: "4-piece set",
      image: "assets/category-personal-care.jpg",
      imageAlt: "Curated four-piece daily skincare collection arranged on minimalist display blocks",
      description:
        "Complete morning and evening skincare routine featuring a milky jelly cleanser, daily SPF shield, lip salve, and gentle exfoliating toner.",
      features: [
        "Dermatologist-tested non-comedogenic formulas",
        "Broad-spectrum invisible daily sun protection",
        "Travel-friendly sizes ready for everyday use",
      ],
    },
    {
      id: "linen-notebook",
      name: "Linen Notebook & Brass Clips Set",
      category: "stationery",
      categoryLabel: "Stationery",
      badge: "ST",
      spec: "A5 · 120 GSM Ivory Paper",
      price: 549,
      unit: "Gift boxed",
      image: "assets/category-stationery.jpg",
      imageAlt: "Lavender linen hardcover notebook with brass binder clips, pencil, and sticky notes",
      description:
        "Lay-flat linen hardcover notebook with bleed-resistant 120 GSM archival pages, paired with solid brass binder clips and sticky tabs.",
      features: [
        "192 dotted and ruled ivory pages (120 GSM)",
        "Thread-bound spine opens flat at 180°",
        "Includes 3 solid brass binder clips and matte pencil",
      ],
    },
    {
      id: "fountain-pen-set",
      name: "Matte Fountain Pen & Brass Set",
      category: "stationery",
      categoryLabel: "Stationery",
      badge: "ST",
      spec: "Fine Nib · 15 cm Brass Ruler & Pad",
      price: 1199,
      unit: "3-piece desk set",
      image: "assets/product-pen.jpg",
      imageAlt: "Matte black anodized fountain pen uncapped beside a brushed brass ruler and cream memo pad",
      description:
        "Precision-weighted anodized aluminum fountain pen paired with a solid brushed brass 15 cm ruler and thick cream archival writing pad.",
      features: [
        "Smooth Japanese steel fine nib with ink converter",
        "Solid 2 mm brushed brass metric & imperial ruler",
        "50-sheet glued archival cream writing pad",
      ],
    },
  ];

  const productById = new Map(products.map((product) => [product.id, product]));

  /* -------------------------------------------------------
     Marketplace rendering, filters, and sorting
     ------------------------------------------------------- */

  const productGrid = $("#product-grid");
  const productCount = $("#product-count");
  const productSearch = $("#product-search");
  const productSort = $("#product-sort");
  const marketEmpty = $("#market-empty");
  const clearFiltersButton = $("#clear-filters");
  const filterPills = $$("[data-filter]");
  const cart = new Set();

  const state = {
    category: "all",
    query: "",
    sort: "featured",
  };

  const productMediaMarkup = (product) => `
    <span class="product-art product-art--photo">
      <img
        class="product-photo"
        src="${product.image}"
        alt="${product.imageAlt}"
        loading="lazy">
      <span class="product-country">${product.badge}</span>
      <span class="product-instant"><i aria-hidden="true"></i>In stock</span>
    </span>
  `;

  const productCard = (product) => {
    const inCart = cart.has(product.id);
    return `
      <article class="product-card">
        <button
          class="product-media"
          type="button"
          data-quick-view="${product.id}"
          aria-label="View details for ${product.name}">
          ${productMediaMarkup(product)}
        </button>
        <div class="product-body">
          <div class="product-heading">
            <h3>${product.name}</h3>
            <span class="product-category">${product.categoryLabel}</span>
          </div>
          <p class="product-sub">${product.spec}</p>
          <p class="product-desc">${product.description}</p>
          <div class="product-foot">
            <div class="price">
              <strong>${formatPrice(product.price)}</strong>
              <span>${product.unit}</span>
            </div>
            <div class="product-actions">
              <button
                class="icon-button product-view"
                type="button"
                data-quick-view="${product.id}"
                aria-label="Quick view ${product.name}">
                <svg class="icon" aria-hidden="true"><use href="#icon-arrow-up-right"></use></svg>
              </button>
              <button
                class="product-add${inCart ? " is-added" : ""}"
                type="button"
                data-add-to-cart="${product.id}"
                aria-label="${inCart ? `${product.name} is already in your cart` : `Add ${product.name} to cart`}">
                <svg class="icon" aria-hidden="true"><use href="#icon-${inCart ? "check" : "bag"}"></use></svg>
                <span>${inCart ? "Added" : "Add"}</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
  };

  const getVisibleProducts = () => {
    let visible = products.filter((product) => {
      const matchesCategory = state.category === "all" || product.category === state.category;
      const haystack = [
        product.name,
        product.categoryLabel,
        product.spec,
        product.description,
        product.unit,
      ]
        .join(" ")
        .toLowerCase();
      const matchesQuery = !state.query || haystack.includes(state.query);
      return matchesCategory && matchesQuery;
    });

    if (state.sort === "price-low") {
      visible = visible.sort((a, b) => a.price - b.price);
    } else if (state.sort === "price-high") {
      visible = visible.sort((a, b) => b.price - a.price);
    } else if (state.sort === "name") {
      visible = visible.sort((a, b) => a.name.localeCompare(b.name));
    }

    return visible;
  };

  const updateFilterControls = () => {
    filterPills.forEach((pill) => {
      const isActive = pill.dataset.filter === state.category;
      pill.classList.toggle("is-active", isActive);
      pill.setAttribute("aria-pressed", String(isActive));
    });

    if (clearFiltersButton) {
      clearFiltersButton.hidden =
        state.category === "all" && !state.query && state.sort === "featured";
    }

    if (productSort) productSort.value = state.sort;
  };

  const renderProducts = () => {
    if (!productGrid) return;

    const visible = getVisibleProducts();
    productGrid.innerHTML = visible.map(productCard).join("");
    productGrid.hidden = visible.length === 0;

    if (marketEmpty) marketEmpty.hidden = visible.length > 0;

    if (productCount) {
      productCount.textContent = `Showing ${visible.length} ${visible.length === 1 ? "product" : "products"}`;
    }

    updateFilterControls();
  };

  const setCategory = (category) => {
    state.category = category;
    renderProducts();
  };

  const clearFilters = () => {
    state.category = "all";
    state.query = "";
    state.sort = "featured";
    if (productSearch) productSearch.value = "";
    if (productSort) productSort.value = "featured";
    renderProducts();
  };

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      setCategory(pill.dataset.filter || "all");
    });
  });

  if (productSearch) {
    productSearch.addEventListener("input", () => {
      state.query = productSearch.value.trim().toLowerCase();
      renderProducts();
    });
  }

  if (productSort) {
    productSort.addEventListener("change", () => {
      state.sort = productSort.value;
      renderProducts();
    });
  }

  $$("[data-clear-filters]").forEach((button) => {
    button.addEventListener("click", clearFilters);
  });

  $$("[data-filter-jump]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      setCategory(link.dataset.filterJump || "all");
      const marketplace = $("#marketplace");
      if (marketplace) marketplace.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    });
  });

  $$("[data-footer-filter]").forEach((link) => {
    link.addEventListener("click", () => {
      setCategory(link.dataset.footerFilter || "all");
    });
  });

  renderProducts();

  /* -------------------------------------------------------
     Cart
     ------------------------------------------------------- */

  const cartDialog = $("#cart-dialog");
  const cartItems = $("#cart-items");
  const cartEmpty = $("[data-cart-empty]");
  const cartTotal = $("[data-cart-total]");
  const checkoutButton = $("[data-checkout]");
  const cartCountNodes = $$("[data-cart-count]");

  const syncDialogLock = () => {
    const anyOpen = $$("dialog").some((dialog) => dialog.open);
    document.body.classList.toggle("dialog-open", anyOpen);
  };

  const popCartCount = () => {
    cartCountNodes.forEach((node) => {
      node.classList.remove("pop");
      void node.offsetWidth;
      node.classList.add("pop");
      window.setTimeout(() => node.classList.remove("pop"), 460);
    });
  };

  const renderCart = () => {
    const items = Array.from(cart).map((id) => productById.get(id)).filter(Boolean);
    const total = items.reduce((sum, product) => sum + product.price, 0);

    cartCountNodes.forEach((node) => {
      node.textContent = String(items.length);
    });

    if (cartTotal) cartTotal.textContent = formatPrice(total);
    if (checkoutButton) checkoutButton.disabled = items.length === 0;
    if (cartEmpty) cartEmpty.hidden = items.length > 0;

    if (cartItems) {
      cartItems.innerHTML = items
        .map(
          (product) => `
            <div class="cart-item">
              <span class="cart-item-thumb">
                <img src="${product.image}" alt="${product.name}" width="44" height="44">
              </span>
              <span class="cart-item-copy">
                <strong>${product.name}</strong>
                <span>${product.categoryLabel} · ${product.spec}</span>
                <span>${product.unit}</span>
              </span>
              <span class="cart-item-side">
                <strong>${formatPrice(product.price)}</strong>
                <button class="cart-remove" type="button" data-remove-from-cart="${product.id}" aria-label="Remove ${product.name} from cart">Remove</button>
              </span>
            </div>
          `
        )
        .join("");
    }
  };

  const openCart = () => {
    if (!cartDialog) return;
    renderCart();
    if (!cartDialog.open) cartDialog.showModal();
    syncDialogLock();
  };

  const closeCart = () => {
    if (cartDialog && cartDialog.open) cartDialog.close();
  };

  const addToCart = (id) => {
    const product = productById.get(id);
    if (!product) return;

    if (cart.has(id)) {
      showToast(`${product.name} is already in your cart.`);
      return;
    }

    cart.add(id);
    renderProducts();
    renderCart();
    popCartCount();
    showToast(`${product.name} added to your cart.`);
  };

  $$("[data-cart-open]").forEach((button) => {
    button.addEventListener("click", openCart);
  });

  $$("[data-cart-close]").forEach((button) => {
    button.addEventListener("click", closeCart);
  });

  $$("[data-cart-browse]").forEach((button) => {
    button.addEventListener("click", () => {
      closeCart();
      const marketplace = $("#marketplace");
      if (marketplace) marketplace.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    });
  });

  if (cartDialog) {
    cartDialog.addEventListener("click", (event) => {
      const rect = cartDialog.getBoundingClientRect();
      const outside =
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom;
      if (outside) closeCart();
    });

    cartDialog.addEventListener("close", syncDialogLock);
  }

  if (cartItems) {
    cartItems.addEventListener("click", (event) => {
      const removeButton = event.target.closest("[data-remove-from-cart]");
      if (!removeButton) return;

      cart.delete(removeButton.dataset.removeFromCart);
      renderProducts();
      renderCart();
      popCartCount();
      showToast("Item removed from your cart.");
    });
  }

  if (checkoutButton) {
    checkoutButton.addEventListener("click", () => {
      if (cart.size === 0) return;
      showToast("Checkout is not connected in this demo storefront.");
    });
  }

  /* -------------------------------------------------------
     Quick view
     ------------------------------------------------------- */

  const quickDialog = $("#quick-dialog");
  const quickContent = $("#quick-content");

  const openQuickView = (id) => {
    const product = productById.get(id);
    if (!product || !quickDialog || !quickContent) return;

    quickContent.innerHTML = `
      <div class="quick-layout">
        <div class="quick-media">
          <div class="quick-photo-frame">
            <img src="${product.image}" alt="${product.imageAlt}">
          </div>
        </div>
        <div class="quick-content">
          <span class="quick-category">${product.categoryLabel}</span>
          <h2 id="quick-title">${product.name}</h2>
          <p class="quick-sub">${product.spec} · ${product.unit}</p>
          <p class="quick-description">${product.description}</p>
          <ul class="quick-features">
            ${product.features
              .map(
                (feature) => `
                  <li>
                    <svg class="icon" aria-hidden="true"><use href="#icon-check"></use></svg>
                    ${feature}
                  </li>
                `
              )
              .join("")}
          </ul>
          <div class="quick-price-row">
            <div class="quick-price">
              <strong>${formatPrice(product.price)}</strong>
              <span>${product.unit}</span>
            </div>
            <button
              class="btn btn-primary"
              type="button"
              data-add-to-cart="${product.id}">
              <span>${cart.has(product.id) ? "In your cart" : "Add to cart"}</span>
              <svg class="icon" aria-hidden="true"><use href="#icon-${cart.has(product.id) ? "check" : "bag"}"></use></svg>
            </button>
          </div>
        </div>
      </div>
    `;

    if (!quickDialog.open) quickDialog.showModal();
    syncDialogLock();
  };

  const closeQuickView = () => {
    if (quickDialog && quickDialog.open) quickDialog.close();
  };

  $$("[data-quick-close]").forEach((button) => {
    button.addEventListener("click", closeQuickView);
  });

  if (quickDialog) {
    quickDialog.addEventListener("click", (event) => {
      const rect = quickDialog.getBoundingClientRect();
      const outside =
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom;
      if (outside) closeQuickView();
    });

    quickDialog.addEventListener("close", syncDialogLock);
  }

  /* -------------------------------------------------------
     Delegated product actions
     ------------------------------------------------------- */

  document.addEventListener("click", (event) => {
    const quickButton = event.target.closest("[data-quick-view]");
    if (quickButton) {
      openQuickView(quickButton.dataset.quickView);
      return;
    }

    const addButton = event.target.closest("[data-add-to-cart]");
    if (addButton) {
      const id = addButton.dataset.addToCart;
      const fromQuickView = Boolean(quickDialog && quickDialog.contains(addButton));
      addToCart(id);

      if (fromQuickView && quickDialog && quickDialog.open) {
        quickDialog.close();
        openCart();
      }
    }
  });

  /* -------------------------------------------------------
     Newsletter, placeholders, year
     ------------------------------------------------------- */

  $$("[data-newsletter]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      showToast("You're on the list. New arrivals will land in your inbox.");
      form.reset();
    });
  });

  $$("[data-placeholder-link]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
    });
  });

  $$("[data-current-year]").forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });
})();
