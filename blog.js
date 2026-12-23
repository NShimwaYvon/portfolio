const API_BASE = "https://portfolio-backend-1-y168.onrender.com/api";
const blogposts = document.getElementById("blogposts");
const searchInput = document.getElementById("searchInput");
const message = document.getElementById("blogmessage");

let allBlogs = [];

function displayBlogs(blogs) {
  blogposts.innerHTML = "";
  if (!blogs || blogs.length === 0) {
    blogposts.innerHTML = "<p>No blog posts available yet.</p>";
    return;
  }

  blogs.forEach(function(post) {
    const blogcard = document.createElement("div");
    blogcard.className = "div21";

    const date = post.created_at ? new Date(post.created_at).toISOString().split("T")[0] : "";
    const authorName = post.author ? post.author.name : "Unknown";

    blogcard.innerHTML = `
      <div class="div212">
        ${post.image_url ? `<img src="${post.image_url}" alt="${post.title}" class="blog-image">` : ""}
        <h2 class="blogtitle2">${post.title}</h2>
        <p>${post.description || ""}</p>
        <p>Category: ${post.category || "-"}</p>
        <p>By: ${authorName}</p>
        <p>Date: ${date}</p>
      </div>
    `;
    blogposts.appendChild(blogcard);
  });
}

async function loadBlogs() {
  try {
    const res = await fetch(`${API_BASE}/blogs`);
    const response = await res.json();
    // Public page: only published
    allBlogs = (response.data || []).filter(function(post) {
      return post.status === "published";
    });
    displayBlogs(allBlogs);
  } catch (err) {
    console.log(err);
    blogposts.innerHTML = "<p>Failed to load blogs. Is backend running?</p>";
  }
}

if (searchInput) {
  searchInput.addEventListener("input", function() {
    const q = searchInput.value.toLowerCase();
    const filtered = allBlogs.filter(function(post) {
      return post.title.toLowerCase().includes(q) || (post.description || "").toLowerCase().includes(q);
    });
    displayBlogs(filtered);
  });
}

loadBlogs();
