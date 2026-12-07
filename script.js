// Task 3:
const accessKey = "cHDtI3fsVphGig2lRmNegOllgcxiG1evz-MfyD1W768";
const apiUrl = "https://api.unsplash.com/search/photos";

const searchText = document.getElementById("search-text");
const searchResults = document.getElementById("search-results");
const statusText = document.getElementById("status");
const btnXHR = document.getElementById("xhr-search");
const btnFetch = document.getElementById("fetch-search");
const btnAsync = document.getElementById("async-search");

function buildUrl(keyword) {
    return apiUrl + "?query=" + keyword + "&per_page=12";
}

function canSearch(keyword) {
    searchResults.innerHTML = "";
    if (accessKey === "YOUR_ACCESS_KEY") {
        showError("Add your Unsplash Access Key at the top of script.js.");
        return false;
    }
    if (!keyword) {
        showError("Please type a word to search for.");
        return false;
    }
    statusText.style.color = "#333";
    statusText.innerText = "Loading...";
    return true;
}

function showError(text) {
    statusText.style.color = "#c62828";
    statusText.innerText = text;
}

function showImages(data, method) {
    if (data.errors) {
        showError("Error: " + data.errors[0]);
        return;
    }

    const photos = data.results;
    if (photos.length === 0) {
        showError("No images found.");
        return;
    }

    statusText.style.color = "#2e7d32";
    statusText.innerText = photos.length + " images loaded using " + method + ".";

    photos.forEach(photo => {
        const figure = document.createElement("figure");

        const link = document.createElement("a");
        link.href = photo.links.html;
        link.target = "_blank";

        const img = document.createElement("img");
        img.src = photo.urls.small;
        img.alt = photo.alt_description ? photo.alt_description : "Unsplash photo";
        link.appendChild(img);

        const caption = document.createElement("figcaption");
        caption.innerText = "Photo by " + photo.user.name + " on Unsplash";

        figure.appendChild(link);
        figure.appendChild(caption);
        searchResults.appendChild(figure);
    });
}

function searchUsingXHR(keyword) {
    if (!canSearch(keyword)) {
        return;
    }
    const xhr = new XMLHttpRequest();
    xhr.onreadystatechange = function () {
        if (xhr.readyState != 4) return;
        if (xhr.status === 200) {
            showImages(JSON.parse(xhr.responseText), "XHR");
        } else {
            showError("Request failed with status " + xhr.status + ".");
        }
    };
    xhr.open("GET", buildUrl(keyword), true);
    xhr.setRequestHeader("Authorization", "Client-ID " + accessKey);
    xhr.send();
}

function searchUsingFetch(keyword) {
    if (!canSearch(keyword)) {
        return;
    }
    fetch(buildUrl(keyword), {
        headers: { Authorization: "Client-ID " + accessKey }
    })
        .then(response => response.json())
        .then(data => showImages(data, "fetch with promises"))
        .catch(error => showError("Request failed: " + error.message));
}

async function searchUsingAsyncAwait(keyword) {
    if (!canSearch(keyword)) {
        return;
    }
    const response = await fetch(buildUrl(keyword), {
        headers: { Authorization: "Client-ID " + accessKey }
    });
    const data = await response.json();
    showImages(data, "fetch with async/await");
}

btnXHR.addEventListener("click", function () {
    searchUsingXHR(searchText.value);
});

btnFetch.addEventListener("click", function () {
    searchUsingFetch(searchText.value);
});

btnAsync.addEventListener("click", function () {
    searchUsingAsyncAwait(searchText.value).catch(error => {
        showError("Request failed: " + error.message);
    });
});

searchText.addEventListener("keyup", function (event) {
    if (event.key === "Enter") {
        searchUsingAsyncAwait(searchText.value).catch(error => {
            showError("Request failed: " + error.message);
        });
    }
});
