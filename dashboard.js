const API_BASE = "https://portfolio-backend-1-y168.onrender.com/api";
const token = localStorage.getItem("token");
const loggedInUser = JSON.parse(
  localStorage.getItem("loggedInUser") || sessionStorage.getItem("loggedInUser") || "null"
);

if (!token || !loggedInUser) {
  window.location.href = "login.html";
}

const userWelcome = document.getElementById("useragain");
if (loggedInUser && userWelcome) {
  userWelcome.textContent = `welcome, ${loggedInUser.name}`;
}

const logoutBtn = document.getElementById("logout");
if (logoutBtn) {
  logoutBtn.addEventListener("click", function() {
    localStorage.removeItem("token");
    localStorage.removeItem("loggedInUser");
    sessionStorage.removeItem("loggedInUser");
    window.location.href = "index.html";
  });
}

let posts = [];

const postsContainer = document.getElementById("postcontainer");
const newPostBtn = document.getElementById("newpostbtn");
const postform = document.getElementById("postform");
const concelpost = document.getElementById("concelpost");
const postForm1 = document.getElementById("postform1");
const imageInput = document.getElementById("postimage");
const currentImagePreview = document.getElementById("currentImagePreview");
const newImagePreview = document.getElementById("imagePreview");
const currentImageWrap = document.getElementById("currentImageWrap");
let editpostid = null;

function getHeaders() {
  return { Authorization: `Bearer ${token}` };
}

function getPostAuthorId(post) {
  if (post.author_id) return String(post.author_id);
  if (post.user_id) return String(post.user_id);
  if (post.author && post.author.id) return String(post.author.id);
  if (post.author && post.author._id) return String(post.author._id);
  return null;
}

function isMyPost(post) {
  if (!loggedInUser) return false;
  const authorId = getPostAuthorId(post);
  if (!authorId) return true;
  const myId = String(loggedInUser.id || loggedInUser._id || loggedInUser.user_id || "");
  return authorId === myId;
}

function showCurrentImage(url) {
  if (currentImagePreview) {
    if (url) {
      currentImagePreview.src = url;
      currentImagePreview.style.display = "block";
    } else {
      currentImagePreview.src = "";
      currentImagePreview.style.display = "none";
    }
  }
  if (currentImageWrap) {
    currentImageWrap.style.display = url ? "block" : "none";
  }
  if (newImagePreview) {
    newImagePreview.src = "";
    newImagePreview.style.display = "none";
  }
}

function updates() {
  const total = posts.length;
  const published = posts.filter(function(p) { return p.status === "published"; }).length;
  const drafts = posts.filter(function(p) { return p.status === "draft"; }).length;
  document.getElementById("totalpost").textContent = total;
  document.getElementById("publishedpost").textContent = published;
  document.getElementById("draftpost").textContent = drafts;
}

function displayposts() {
  postsContainer.innerHTML = "";
  if (posts.length === 0) {
    postsContainer.innerHTML = `<tr><td colspan="5" style="text-align:center;">No posts yet. Click New Post to create one.</td></tr>`;
    return;
  }
  posts.forEach(function(post) {
    const row = document.createElement("tr");
    const date = post.created_at ? new Date(post.created_at).toISOString().split("T")[0] : "";
    row.innerHTML = `
      <td>${post.title}</td>
      <td>${post.category || "-"}</td>
      <td>${post.status || "draft"}</td>
      <td>${date}</td>
      <td>
        <button class="editbtn" data-id="${post.id}">Edit</button>
        <button class="deletebtn" data-id="${post.id}">Delete</button>
      </td>
    `;
    postsContainer.appendChild(row);

    row.querySelector(".deletebtn").addEventListener("click", async function() {
      if (!confirm("Delete this post?")) return;
      const res = await fetch(`${API_BASE}/blogs/${post.id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });
      if (res.ok) {
        posts = posts.filter(function(p) { return p.id !== post.id; });
        updates();
        displayposts();
      } else {
        alert("Delete failed - you can only delete your own post");
      }
    });

    row.querySelector(".editbtn").addEventListener("click", function() {
      if (!isMyPost(post)) {
        alert("You can only edit your own post");
        return;
      }
      document.getElementById("posttitle").value = post.title;
      document.getElementById("postcat").value = post.category || "";
      document.getElementById("postcont").value = post.description || "";
      document.getElementById("poststatus").value = post.status || "draft";
      editpostid = post.id;
      showCurrentImage(post.image_url || post.image || "");
      if (imageInput) imageInput.value = "";
      postform.style.display = "";
    });
  });
}

async function loadPosts() {
  try {
    const res = await fetch(`${API_BASE}/blogs/mine`, { headers: getHeaders() });
    const response = await res.json();
    if (!res.ok) {
      console.log(response);
      posts = [];
    } else {
      const all = response.data || [];
      posts = all.filter(isMyPost);
    }
  } catch (err) {
    console.log(err);
    posts = [];
  }
  updates();
  displayposts();
}

if (imageInput) {
  imageInput.addEventListener("change", function() {
    const file = imageInput.files && imageInput.files[0];
    if (!file) {
      if (newImagePreview) newImagePreview.style.display = "none";
      return;
    }
    const reader = new FileReader();
    reader.onload = function(e) {
      if (newImagePreview) {
        newImagePreview.src = e.target.result;
        newImagePreview.style.display = "block";
      }
      if (currentImagePreview) currentImagePreview.style.opacity = "0.4";
    };
    reader.readAsDataURL(file);
  });
}

loadPosts();
if (postform) postform.style.display = "none";

if (newPostBtn) {
  newPostBtn.addEventListener("click", function() {
    editpostid = null;
    postForm1.reset();
    showCurrentImage("");
    postform.style.display = "";
  });
}

if (concelpost) {
  concelpost.addEventListener("click", function() {
    postform.style.display = "none";
    postForm1.reset();
    editpostid = null;
    showCurrentImage("");
  });
}

if (postForm1) {
  postForm1.addEventListener("submit", async function(event) {
    event.preventDefault();
    const title = document.getElementById("posttitle").value.trim();
    const category = document.getElementById("postcat").value;
    const content = document.getElementById("postcont").value.trim();
    const status = document.getElementById("poststatus").value;

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", content);
    formData.append("category", category);
    formData.append("status", status);
    if (imageInput && imageInput.files && imageInput.files[0]) {
      formData.append("image", imageInput.files[0]);
    }

    const isEditing = editpostid !== null;
    const url = isEditing ? `${API_BASE}/blogs/${editpostid}` : `${API_BASE}/blogs`;
    const method = isEditing ? "PUT" : "POST";

    const res = await fetch(url, {
      method: method,
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const response = await res.json();
    if (!res.ok) {
      alert(response.message || "Save failed");
      return;
    }
    postForm1.reset();
    postform.style.display = "none";
    editpostid = null;
    showCurrentImage("");
    alert(isEditing ? "Post updated successfully" : "Post saved successfully");
    loadPosts();
  });
}
