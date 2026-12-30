(() => {
  const profileInfo = document.getElementById("profileInfo");
  const editForm = document.getElementById("editProfileForm");
  const passForm = document.getElementById("changePasswordForm");
  const msgEl = document.getElementById("profileMsg");

  const avatarEl = document.getElementById("profileAvatar");
  const fullNameEl = document.getElementById("profileFullName");
  const emailEl = document.getElementById("profileEmail");
  const phoneEl = document.getElementById("profilePhone");
  const addressEl = document.getElementById("profileAddress");
  const ageEl = document.getElementById("profileAge");

  const firstNameInput = document.getElementById("firstNameInput");
  const lastNameInput = document.getElementById("lastNameInput");
  const emailInput = document.getElementById("emailInput");
  const phoneInput = document.getElementById("phoneInput");
  const addressInput = document.getElementById("addressInput");
  const ageInput = document.getElementById("ageInput");
  const pictureInput = document.getElementById("pictureInput");

  const PROFILE_MAP_KEY = "shop_profile_overrides_v1";
  const PROFILE_LAST_KEY = "shop_profile_last_saved_v1";

  let currentUser = {};

  function setSectionVisible(el, visible) {
    if (!el) return;
    el.hidden = !visible;
    el.style.display = visible ? "" : "none";
  }

  function showProfileView() {
    setSectionVisible(profileInfo, true);
    setSectionVisible(editForm, false);
    setSectionVisible(passForm, false);
  }

  function showEditView() {
    setSectionVisible(profileInfo, false);
    setSectionVisible(editForm, true);
    setSectionVisible(passForm, false);
  }

  function showPassView() {
    setSectionVisible(profileInfo, false);
    setSectionVisible(editForm, false);
    setSectionVisible(passForm, true);
  }

  function setProfileMsg(text, isError = false) {
    if (!msgEl) return;
    msgEl.textContent = text;
    msgEl.style.color = isError ? "#e03131" : "#2b8a3e";
    msgEl.hidden = !text;
    msgEl.style.display = text ? "" : "none";
  }

  function getProfilePicture(user) {
    return (
      user?.picture ||
      user?.profilePicture ||
      user?.avatar ||
      user?.imageUrl ||
      user?.photo ||
      ""
    );
  }

  function extractUserObject(res) {
    if (!res || typeof res !== "object") return {};
    return res?.data?.user || res?.data || res?.user || res;
  }

  function normalizeUserKey(user) {
    const raw =
      user?.id ??
      user?.userId ??
      user?.email ??
      user?.username ??
      user?.userName ??
      "";
    return String(raw).trim().toLowerCase();
  }

  function readOverridesMap() {
    try {
      const raw = localStorage.getItem(PROFILE_MAP_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function readLastSavedOverride() {
    try {
      const raw = localStorage.getItem(PROFILE_LAST_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function findOverrideForUser(user) {
    const map = readOverridesMap();
    const keys = [
      user?.id,
      user?.userId,
      user?.email,
      user?.username,
      user?.userName,
    ]
      .map((k) =>
        String(k ?? "")
          .trim()
          .toLowerCase(),
      )
      .filter(Boolean);

    for (const key of keys) {
      if (map[key]) return map[key];
    }

    const last = readLastSavedOverride();
    if (!last) return null;

    const lastKey = normalizeUserKey(last);
    if (!lastKey || keys.includes(lastKey)) return last;
    return null;
  }

  function saveOverrideForUser(user) {
    const phoneVal = user.phoneNumber ?? user.phone ?? "";
    const payload = {
      id: user.id ?? user.userId ?? null,
      firstName: user.firstName ?? "",
      lastName: user.lastName ?? "",
      email: user.email ?? "",
      username: user.username ?? user.userName ?? "",
      phoneNumber: phoneVal,
      phone: phoneVal,
      address: user.address ?? "",
      age: user.age ?? null,
      picture: getProfilePicture(user),
      updatedAt: Date.now(),
    };

    try {
      const map = readOverridesMap();
      const keys = [payload.id, payload.email, payload.username]
        .map((k) =>
          String(k ?? "")
            .trim()
            .toLowerCase(),
        )
        .filter(Boolean);

      for (const key of keys) {
        map[key] = payload;
      }
      localStorage.setItem(PROFILE_MAP_KEY, JSON.stringify(map));
      localStorage.setItem(PROFILE_LAST_KEY, JSON.stringify(payload));
    } catch {}
  }

  function mergeUserWithOverride(apiUser, override) {
    if (!override) return { ...apiUser };

    const merged = { ...apiUser };
    const fields = [
      "firstName",
      "lastName",
      "email",
      "phoneNumber",
      "phone",
      "address",
      "age",
      "picture",
    ];

    for (const field of fields) {
      const ov = override[field];
      if (ov !== undefined && ov !== null && String(ov).trim() !== "") {
        merged[field] = ov;
      }
    }

    if (merged.phoneNumber && !merged.phone) merged.phone = merged.phoneNumber;
    if (merged.phone && !merged.phoneNumber) merged.phoneNumber = merged.phone;
    if (merged.picture && !merged.profilePicture) {
      merged.profilePicture = merged.picture;
    }

    return merged;
  }

  function fillEditInputs(user) {
    if (firstNameInput) {
      firstNameInput.value =
        user.firstName || user.username || user.userName || "";
    }
    if (lastNameInput) lastNameInput.value = user.lastName || "";
    if (emailInput) emailInput.value = user.email || "";
    if (phoneInput) phoneInput.value = user.phoneNumber || user.phone || "";
    if (addressInput) addressInput.value = user.address || "";
    if (ageInput) ageInput.value = user.age ?? "";
    if (pictureInput) pictureInput.value = getProfilePicture(user);
  }

  function renderProfile(user) {
    currentUser = { ...user };
    const first = user.firstName || user.username || user.userName || "";
    const last = user.lastName || "";

    if (fullNameEl) {
      fullNameEl.textContent = `${first} ${last}`.trim() || "მომხმარებელი";
    }
    if (emailEl) emailEl.textContent = user.email || "—";
    if (phoneEl) {
      phoneEl.textContent =
        user.phoneNumber || user.phone || "არ არის მითითებული";
    }
    if (addressEl) {
      addressEl.textContent = user.address || "არ არის მითითებული";
    }
    if (ageEl) {
      ageEl.textContent =
        user.age !== null && user.age !== undefined && user.age !== ""
          ? String(user.age)
          : "არ არის მითითებული";
    }

    const pic = getProfilePicture(user);
    if (avatarEl) {
      if (pic) {
        avatarEl.src = pic;
        avatarEl.hidden = false;
        avatarEl.style.display = "";
      } else {
        avatarEl.hidden = true;
        avatarEl.style.display = "none";
      }
    }

    fillEditInputs(currentUser);
    if (window.LANG && typeof window.LANG.apply === "function") {
      window.LANG.apply();
    }
  }

  async function rawProfileRequest(
    path,
    { method = "GET", body, isFormData = false } = {},
  ) {
    const baseUrl =
      typeof SHOP_BASE_URL !== "undefined"
        ? SHOP_BASE_URL
        : "https://shopapi.stepacademy.ge";
    const apiKey =
      typeof SHOP_API_KEY !== "undefined"
        ? SHOP_API_KEY
        : "ad376716-e97a-4af2-b5df-f2c887cd5dc4";
    const token = localStorage.getItem("accessToken");

    const headers = { "X-STEP-KEY": apiKey };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (!isFormData && body !== undefined) {
      headers["Content-Type"] = "application/json";
    }

    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
    });

    if (res.status === 401) {
      localStorage.removeItem("accessToken");
      window.location.href = "login.html";
      const err = new Error("ავტორიზაციის ვადა ამოიწურა (401)");
      err.status = 401;
      throw err;
    }

    const rawText = await res.text();
    let data = {};
    try {
      data = rawText ? JSON.parse(rawText) : {};
    } catch {
      data = { message: rawText };
    }

    if (!res.ok || data?.isSuccess === false) {
      const detail =
        data?.error?.message ||
        data?.message ||
        data?.detail ||
        data?.title ||
        (typeof data?.errors === "object" ? JSON.stringify(data.errors) : "") ||
        rawText ||
        `HTTP ${res.status}`;
      const err = new Error(detail);
      err.status = res.status;
      err.rawText = rawText;
      err.data = data;
      throw err;
    }

    return data;
  }

  async function tryRequests(candidates) {
    let firstErr = null;
    for (const req of candidates) {
      try {
        return await rawProfileRequest(req.path, req);
      } catch (err) {
        if (!firstErr) firstErr = err;
        if (err?.status === 401) throw err;
        console.warn(
          `[PROFILE TRY FAILED] ${req.method} ${req.path} ->`,
          err?.status,
          err?.message,
        );
      }
    }
    throw firstErr || new Error("მოთხოვნა ვერ შესრულდა.");
  }

  async function loadProfile() {
    if (!localStorage.getItem("accessToken")) {
      window.location.href = "login.html";
      return;
    }

    const savedFallback = readLastSavedOverride();
    if (savedFallback) {
      renderProfile(savedFallback);
    }

    try {
      const res = await tryRequests([
        { path: "/api/users/profile", method: "GET" },
        { path: "/api/auth/profile", method: "GET" },
        { path: "/api/users/me", method: "GET" },
      ]);
      const apiUser = extractUserObject(res);
      const override = findOverrideForUser(apiUser) || savedFallback;
      renderProfile(mergeUserWithOverride(apiUser, override));
    } catch (err) {
      console.error("loadProfile error:", err);
      if (savedFallback) {
        renderProfile(savedFallback);
        setProfileMsg(
          `სერვერთან კავშირი ვერ შედგა (${err.status || ""}), ნაჩვენებია შენახული პროფილი.`,
          true,
        );
      } else {
        if (fullNameEl) fullNameEl.textContent = "პროფილი ვერ ჩაიტვირთა";
        setProfileMsg(err.message || "სცადე თავიდან.", true);
      }
    }
  }

  document.getElementById("editProfileBtn")?.addEventListener("click", () => {
    const saved = findOverrideForUser(currentUser) || readLastSavedOverride();
    fillEditInputs(mergeUserWithOverride(currentUser, saved));
    setProfileMsg("");
    showEditView();
  });

  document.getElementById("cancelEditBtn")?.addEventListener("click", () => {
    fillEditInputs(currentUser);
    showProfileView();
    setProfileMsg("");
  });

  function buildFormData(values) {
    const fd = new FormData();
    Object.entries(values).forEach(([k, v]) => {
      if (v !== null && v !== undefined && v !== "") {
        fd.append(k, String(v));
      }
    });
    return fd;
  }

  editForm?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const firstName = (firstNameInput?.value || "").trim();
    const lastName = (lastNameInput?.value || "").trim();
    const email = (emailInput?.value || "").trim();
    const phoneNumber = (phoneInput?.value || "").trim();
    const address = (addressInput?.value || "").trim();
    const age = ageInput?.value !== "" ? Number(ageInput.value) : null;
    const picture = (pictureInput?.value || "").trim();

    const merged = {
      ...currentUser,
      firstName,
      lastName,
      email,
      phoneNumber,
      phone: phoneNumber,
      address,
      age,
      picture,
    };

    saveOverrideForUser(merged);
    renderProfile(merged);
    showProfileView();
    setProfileMsg("ცვლილებები შენახულია!");

    const payloadPicture = {
      firstName,
      lastName,
      email,
      phoneNumber: phoneNumber || null,
      phone: phoneNumber || null,
      address: address || null,
      age,
      picture: picture || null,
    };
    const payloadProfilePicture = {
      firstName,
      lastName,
      email,
      phoneNumber: phoneNumber || null,
      address: address || null,
      age,
      profilePicture: picture || null,
    };
    const payloadAvatar = {
      firstName,
      lastName,
      email,
      phone: phoneNumber || null,
      address: address || null,
      age,
      avatar: picture || null,
    };

    const endpoints = [
      "/api/users/edit",
      "/api/users/update",
      "/api/users/update-profile",
      "/api/users/edit-profile",
      "/api/users/profile",
    ];

    const candidates = [];
    for (const path of endpoints) {
      candidates.push({ path, method: "PUT", body: payloadPicture });
      candidates.push({ path, method: "PATCH", body: payloadPicture });
      candidates.push({ path, method: "POST", body: payloadPicture });
    }
    candidates.push({
      path: "/api/users/edit",
      method: "PUT",
      body: payloadProfilePicture,
    });
    candidates.push({
      path: "/api/users/edit",
      method: "PUT",
      body: payloadAvatar,
    });
    candidates.push({
      path: "/api/users/edit",
      method: "PUT",
      isFormData: true,
      body: buildFormData({
        FirstName: firstName,
        LastName: lastName,
        Email: email,
        PhoneNumber: phoneNumber,
        Address: address,
        Age: age ?? "",
        Picture: picture,
      }),
    });

    const submitBtn = editForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
      const apiRes = await tryRequests(candidates);
      const returnedUser = extractUserObject(apiRes);
      const finalUser = mergeUserWithOverride(
        { ...merged, ...returnedUser },
        merged,
      );
      saveOverrideForUser(finalUser);
      renderProfile(finalUser);
      setProfileMsg("ცვლილებები შენახულია!");
    } catch (err) {
      console.error("editProfile error:", err);
      setProfileMsg(
        `API-მ უარი თქვა (${err.status || ""}: ${err.message}). ცვლილებები შენახულია და გამოსვლა-შესვლისასაც დარჩება.`,
        true,
      );
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  document.getElementById("togglePassBtn")?.addEventListener("click", () => {
    setProfileMsg("");
    showPassView();
  });

  document.getElementById("cancelPassBtn")?.addEventListener("click", () => {
    passForm?.reset();
    showProfileView();
    setProfileMsg("");
  });

  passForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const currentPassword =
      document.getElementById("currentPasswordInput")?.value || "";
    const newPassword =
      document.getElementById("newPasswordInput")?.value || "";
    const confirmPassword =
      document.getElementById("confirmPasswordInput")?.value || "";

    if (newPassword !== confirmPassword) {
      setProfileMsg("ახალი პაროლები არ ემთხვევა.", true);
      return;
    }

    const bodyA = { currentPassword, newPassword };
    const bodyB = { oldPassword: currentPassword, newPassword };
    const bodyC = {
      currentPassword,
      newPassword,
      confirmPassword,
      email: currentUser.email,
    };

    const submitBtn = passForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
      await tryRequests([
        { path: "/api/users/change-password", method: "PUT", body: bodyA },
        { path: "/api/auth/change-password", method: "PUT", body: bodyA },
        { path: "/api/users/change-password", method: "POST", body: bodyA },
        { path: "/api/users/update-password", method: "PUT", body: bodyB },
        { path: "/api/users/change-password", method: "PUT", body: bodyC },
      ]);

      passForm.reset();
      showProfileView();
      setProfileMsg("პაროლი წარმატებით შეიცვალა!");
    } catch (err) {
      console.error("changePassword error:", err);
      setProfileMsg(
        `პაროლის შეცდომა (${err.status || ""}): ${err.message}`,
        true,
      );
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  document.getElementById("logoutProfileBtn")?.addEventListener("click", () => {
    localStorage.removeItem("accessToken");
    if (typeof syncHeaderAuthState === "function") {
      syncHeaderAuthState();
    }
    window.location.href = "login.html";
  });

  showProfileView();
  loadProfile();
})();
