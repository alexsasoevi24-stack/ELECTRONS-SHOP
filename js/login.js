const card = document.getElementById("authCard");
const loginBox = card?.querySelector(".form-box.login");
const registerBox = card?.querySelector(".form-box.register");
const loginInfo = card?.querySelector(".info-content.login");
const registerInfo = card?.querySelector(".info-content.register");

let pendingRegisterEmail = "";

function setAuthMode(isRegister) {
  if (!card) return;

  card.classList.toggle("active", isRegister);

  if (loginBox) {
    loginBox.hidden = isRegister;
    loginBox.inert = isRegister;
  }
  if (registerBox) {
    registerBox.hidden = !isRegister;
    registerBox.inert = !isRegister;
  }
  if (loginInfo) {
    loginInfo.setAttribute("aria-hidden", String(isRegister));
  }
  if (registerInfo) {
    registerInfo.setAttribute("aria-hidden", String(!isRegister));
  }
}

function showAuthMessage(container, text, isError = false, msgKey = "") {
  if (!container) return;
  let msgEl = container.querySelector(".auth-msg");
  if (!msgEl) {
    msgEl = document.createElement("p");
    msgEl.className = "auth-msg";
    msgEl.style.marginTop = "0.75rem";
    msgEl.style.fontSize = "0.9rem";
    msgEl.style.wordBreak = "break-word";
    container.appendChild(msgEl);
  }
  msgEl.dataset.i18nKey = msgKey;
  msgEl.dataset.i18nError = isError ? "1" : "0";
  const translated = msgKey && window.LANG?.t ? window.LANG.t(msgKey) : text;
  const prefix =
    isError && window.LANG?.t ? `${window.LANG.t("login.errorPrefix")}: ` : "";
  msgEl.textContent = msgKey ? `${prefix}${translated}` : text;
  msgEl.style.color = isError ? "#e03131" : "#2b8a3e";
}

document.getElementById("toRegister")?.addEventListener("click", (e) => {
  e.preventDefault();
  setAuthMode(true);
});

document.getElementById("toLogin")?.addEventListener("click", (e) => {
  e.preventDefault();
  const verifyBox = document.getElementById("verifyBox");
  const registerForm = document.getElementById("registerForm");
  if (verifyBox) verifyBox.hidden = true;
  if (registerForm) registerForm.hidden = false;
  setAuthMode(false);
});

setAuthMode(false);

async function callShopApi(path, method, body) {
  if (typeof shopRequest === "function") {
    return shopRequest(path, { method, body });
  }

  const baseUrl =
    typeof SHOP_BASE_URL !== "undefined"
      ? SHOP_BASE_URL
      : "https://shopapi.stepacademy.ge";
  const apiKey =
    typeof SHOP_API_KEY !== "undefined"
      ? SHOP_API_KEY
      : "ad376716-e97a-4af2-b5df-f2c887cd5dc4";

  const headers = {
    "X-STEP-KEY": apiKey,
    "Content-Type": "application/json",
  };
  const token = localStorage.getItem("accessToken");
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const rawText = await res.text();
  let data = {};
  try {
    data = rawText ? JSON.parse(rawText) : {};
  } catch {
    data = { message: rawText };
  }

  if (!res.ok || data?.isSuccess === false) {
    const err = new Error(
      data?.error?.message ||
        data?.message ||
        data?.detail ||
        `HTTP ${res.status}`,
    );
    err.status = res.status;
    throw err;
  }

  return data;
}

document.getElementById("loginForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const identifier =
    document.getElementById("loginUsername")?.value.trim() || "";
  const password = document.getElementById("loginPassword")?.value || "";

  if (!identifier || !password) {
    showAuthMessage(form, "შეავსე ორივე ველი.", true, "login.fillBoth");
    return;
  }

  const submitBtn = form.querySelector(".btn-submit");
  if (submitBtn) submitBtn.disabled = true;

  try {
    const payload = identifier.includes("@")
      ? { email: identifier, password }
      : { username: identifier, password };

    const data = await callShopApi("/api/auth/login", "POST", payload);
    const token =
      data?.data?.accessToken || data?.accessToken || data?.data?.token;

    if (!token) {
      throw new Error("accessToken პასუხში ვერ მოიძებნა");
    }

    localStorage.setItem("accessToken", token);
    showAuthMessage(form, "წარმატებით შეხვედი!", false, "login.success");
    setTimeout(() => {
      window.location.href = "index.html";
    }, 500);
  } catch (err) {
    console.error("login error:", err);
    showAuthMessage(
      form,
      err.message || "შესვლა ვერ მოხერხდა.",
      true,
      "login.fail",
    );
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
});

document
  .getElementById("registerForm")
  ?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const username = document.getElementById("regUsername")?.value.trim() || "";
    const email = document.getElementById("regEmail")?.value.trim() || "";
    const password = document.getElementById("regPassword")?.value || "";

    if (!username || !email.includes("@") || password.length < 6) {
      showAuthMessage(
        form,
        "შეამოწმე username, ელფოსტა და პაროლი (მინ. 6 სიმბოლო).",
        true,
        "login.regValidation",
      );
      return;
    }

    const submitBtn = form.querySelector(".btn-submit");
    if (submitBtn) submitBtn.disabled = true;

    const payloads = [
      { username, email, password },
      { userName: username, email, password },
      { firstName: username, lastName: "User", email, password },
    ];

    try {
      let lastError = null;
      let succeeded = false;

      for (const payload of payloads) {
        try {
          await callShopApi("/api/auth/register", "POST", payload);
          succeeded = true;
          break;
        } catch (err) {
          lastError = err;
          if (err.status === 409) break;
        }
      }

      if (!succeeded) {
        throw lastError || new Error("რეგისტრაცია ვერ მოხერხდა.");
      }

      pendingRegisterEmail = email;
      form.reset();

      const verifyBox = document.getElementById("verifyBox");
      if (verifyBox) {
        form.hidden = true;
        verifyBox.hidden = false;
        showAuthMessage(
          verifyBox,
          "რეგისტრაცია გაიარა! თუ ელფოსტაზე კოდი მოვიდა, ჩაწერე და დაადასტურე.",
          false,
          "login.regVerifySent",
        );
      } else {
        showAuthMessage(
          form,
          "რეგისტრაცია წარმატებულია! ახლა შედი.",
          false,
          "login.regSuccess",
        );
        setTimeout(() => setAuthMode(false), 800);
      }
    } catch (err) {
      console.error("register error:", err);
      showAuthMessage(
        form,
        `შეცდომა (${err.status || ""}): ${err.message}`,
        true,
        "login.regFail",
      );
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

document.getElementById("verifyForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const verifyBox = document.getElementById("verifyBox");
  const code = document.getElementById("verifyCode")?.value.trim() || "";

  if (!code || !pendingRegisterEmail) {
    showAuthMessage(
      verifyBox,
      "ჩაწერე დადასტურების კოდი.",
      true,
      "login.enterCode",
    );
    return;
  }

  const submitBtn = form.querySelector(".btn-submit");
  if (submitBtn) submitBtn.disabled = true;

  try {
    await callShopApi("/api/auth/verify-email", "PUT", {
      email: pendingRegisterEmail,
      code,
    });

    showAuthMessage(
      verifyBox,
      "ელფოსტა დადასტურდა! გადავდივართ შესვლაზე...",
      false,
      "login.verifySuccess",
    );
    form.reset();
    setTimeout(() => {
      if (verifyBox) verifyBox.hidden = true;
      document.getElementById("registerForm").hidden = false;
      setAuthMode(false);
    }, 900);
  } catch (err) {
    console.error("verify error:", err);
    showAuthMessage(
      verifyBox,
      `ვერიფიკაციის შეცდომა: ${err.message}`,
      true,
      "login.verifyError",
    );
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
});