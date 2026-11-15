/* emsouza.github.io — comportamento do site (tema, copiar links, metadados) */
(function () {
  "use strict";

  var root = document.documentElement;
  var themeToggle = document.querySelector(".theme-toggle");
  var mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function readStoredTheme() {
    try {
      return window.localStorage.getItem("theme");
    } catch (error) {
      return null;
    }
  }

  function storeTheme(theme) {
    try {
      window.localStorage.setItem("theme", theme);
    } catch (error) {
      /* localStorage indisponível: o tema vale só para esta página */
    }
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);

    if (themeToggle) {
      var next = theme === "dark" ? "claro" : "escuro";
      themeToggle.setAttribute("aria-label", "Ativar tema " + next);
      themeToggle.setAttribute("title", "Ativar tema " + next);
      themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
    }
  }

  applyTheme(root.getAttribute("data-theme") === "dark" ? "dark" : "light");

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      storeTheme(next);
      applyTheme(next);
    });
  }

  mediaQuery.addEventListener("change", function (event) {
    if (!readStoredTheme()) {
      applyTheme(event.matches ? "dark" : "light");
    }
  });

  /* Copiar links do update site ------------------------------------------- */

  var liveRegion = null;

  function announce(message) {
    if (!liveRegion) {
      liveRegion = document.createElement("p");
      liveRegion.className = "visually-hidden";
      liveRegion.setAttribute("role", "status");
      liveRegion.setAttribute("aria-live", "polite");
      document.body.appendChild(liveRegion);
    }
    liveRegion.textContent = message;
  }

  function legacyCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();

    var copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }

    document.body.removeChild(area);
    return copied;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(
        function () {
          return true;
        },
        function () {
          return legacyCopy(text);
        }
      );
    }

    return Promise.resolve(legacyCopy(text));
  }

  document.querySelectorAll(".copy-btn[data-copy]").forEach(function (button) {
    var original = button.textContent;

    button.addEventListener("click", function () {
      var value = button.getAttribute("data-copy");
      if (!value) return;

      copyText(value).then(function (copied) {
        if (!copied) {
          announce("Não foi possível copiar. Selecione o endereço e copie manualmente.");
          return;
        }

        button.textContent = "Copiado!";
        button.classList.add("is-copied");
        announce("Endereço do update site copiado.");

        window.setTimeout(function () {
          button.textContent = original;
          button.classList.remove("is-copied");
        }, 2200);
      });
    });
  });

  /* Ano no rodapé --------------------------------------------------------- */

  document.querySelectorAll("[data-year]").forEach(function (element) {
    element.textContent = String(new Date().getFullYear());
  });

  /* Metadados das builds publicadas -------------------------------------- */

  var formatDate = new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" });

  function showValue(selector, value) {
    if (!value) return;
    document.querySelectorAll(selector).forEach(function (element) {
      element.textContent = value;
      element.removeAttribute("hidden");
    });
  }

  fetch("/updates/manifest.json", { cache: "no-store" })
    .then(function (response) {
      if (!response.ok) throw new Error("manifest indisponível");
      return response.json();
    })
    .then(function (manifest) {
      if (manifest.generatedAt) {
        var date = new Date(manifest.generatedAt);
        if (!Number.isNaN(date.getTime())) {
          showValue("[data-updated-at]", formatDate.format(date));
        }
      }

      if (manifest.pathtools && manifest.pathtools.version) {
        showValue('[data-update-version="pathtools"]', manifest.pathtools.version);
      }

      if (manifest.wildflyTools && manifest.wildflyTools.releases) {
        Object.keys(manifest.wildflyTools.releases).forEach(function (release) {
          var build = manifest.wildflyTools.releases[release];
          if (build && build.version) {
            showValue('[data-wildfly-version="' + release + '"]', build.version);
          }
        });
      }

      document.querySelectorAll("[data-updates-meta]").forEach(function (element) {
        element.removeAttribute("hidden");
      });
    })
    .catch(function () {
      /* Sem manifesto (por exemplo, pré-visualização local): mantém oculto. */
    });
})();
