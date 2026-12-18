const card = document.getElementById("authCard");
const loginBox = card.querySelector(".form-box.login");
const registerBox = card.querySelector(".form-box.register");
const loginInfo = card.querySelector(".info-content.login");
const registerInfo = card.querySelector(".info-content.register");

function setAuthMode(isRegister) {
  card.classList.toggle("active", isRegister);
  loginBox.inert = isRegister;
  registerBox.inert = !isRegister;
  loginInfo.setAttribute("aria-hidden", String(isRegister));
  registerInfo.setAttribute("aria-hidden", String(!isRegister));
}

document
  .getElementById("toRegister")
  .addEventListener("click", () => setAuthMode(true));
document
  .getElementById("toLogin")
  .addEventListener("click", () => setAuthMode(false));

document.getElementById("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  e.target.reset();
});

document.getElementById("registerForm").addEventListener("submit", (e) => {
  e.preventDefault();
  e.target.reset();
  setAuthMode(false);
});
