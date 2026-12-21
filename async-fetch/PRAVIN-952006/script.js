const form = document.getElementById("search-form");
const input = document.getElementById("username-input");
const searchBtn = document.getElementById("search-btn");

const loadingSection = document.getElementById("loading");
const loadingText = document.getElementById("loading-text");
const errorSection = document.getElementById("error");
const errorTitle = document.getElementById("error-title");
const errorMessage = document.getElementById("error-message");
const profileCard = document.getElementById("profile-card");

const avatarEl = document.getElementById("avatar");
const displayNameEl = document.getElementById("display-name");
const usernameHandleEl = document.getElementById("username-handle");
const bioEl = document.getElementById("bio");
const reposCountEl = document.getElementById("repos-count");
const followersCountEl = document.getElementById("followers-count");
const profileLinkEl = document.getElementById("profile-link");

function hideAllStates() {
  loadingSection.classList.add("hidden");
  errorSection.classList.add("hidden");
  profileCard.classList.add("hidden");
}

function showLoading(username) {
  hideAllStates();
  loadingText.textContent = `Fetching profile for "${username}"...`;
  loadingSection.classList.remove("hidden");
  searchBtn.disabled = true;
}

function showError(title, message) {
  hideAllStates();
  errorTitle.textContent = title;
  errorMessage.textContent = message;
  errorSection.classList.remove("hidden");
}

function renderProfile(user) {
  hideAllStates();

  avatarEl.src = user.avatar_url || "";
  avatarEl.alt = `${user.login}'s GitHub avatar`;
  displayNameEl.textContent = user.name || user.login;
  usernameHandleEl.textContent = `@${user.login}`;

  if (user.bio) {
    bioEl.textContent = user.bio;
    bioEl.classList.remove("empty");
  } else {
    bioEl.textContent = "No bio provided.";
    bioEl.classList.add("empty");
  }

  reposCountEl.textContent = String(user.public_repos ?? 0);
  followersCountEl.textContent = String(user.followers ?? 0);
  profileLinkEl.href = user.html_url || "#";

  profileCard.classList.remove("hidden");
}

async function fetchGitHubProfile(username) {
  showLoading(username);

  try {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}`
    );

    if (response.status === 404) {
      showError(
        "User Not Found (404)",
        `We couldn't find a GitHub account matching "${username}". Double-check the spelling and try again.`
      );
      return;
    }

    if (response.status === 403) {
      showError(
        "Rate Limit Reached (403)",
        "GitHub API rate limit exceeded. Please wait a bit before trying again."
      );
      return;
    }

    if (!response.ok) {
      showError(
        `Request Failed (${response.status})`,
        "GitHub returned an unexpected response. Please try again later."
      );
      return;
    }

    const data = await response.json();
    renderProfile(data);
  } catch (_err) {
    showError(
      "Network Error",
      "Could not reach the GitHub API. Check your internet connection and try again."
    );
  } finally {
    searchBtn.disabled = false;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const username = input.value.trim();

  if (!username) {
    showError("Empty Username", "Please enter a GitHub username before searching.");
    input.focus();
    return;
  }

  fetchGitHubProfile(username);
});
