
let registerMode = false;

function getUsers() {
  return JSON.parse(localStorage.getItem("users") || "{}");
}

function switchAuth() {
  registerMode = !registerMode;

  document.getElementById("authTitle").textContent =
    registerMode ? "إنشاء حساب" : "تسجيل الدخول";

  document.getElementById("authButton").textContent =
    registerMode ? "إنشاء حساب" : "دخول";

  document.getElementById("authButton").onclick =
    registerMode ? register : login;

  document.getElementById("switchText").innerHTML =
    registerMode
      ? 'لديك حساب؟ <span onclick="switchAuth()">تسجيل الدخول</span>'
      : 'ليس لديك حساب؟ <span onclick="switchAuth()">إنشاء حساب</span>';

  document.getElementById("error").textContent = "";
}

function register() {
  const name = document.getElementById("username").value.trim();
  const pass = document.getElementById("password").value;

  const users = getUsers();

  if (!name || !pass) {
    return showError("املأ جميع الحقول");
  }

  if (pass.length < 6) {
    return showError("كلمة المرور 6 أحرف على الأقل");
  }

  if (users[name]) {
    return showError("اسم المستخدم مستخدم");
  }

  users[name] = pass;

  localStorage.setItem("users", JSON.stringify(users));
  localStorage.setItem("currentUser", name);

  openApp();
}

function login() {
  const name = document.getElementById("username").value.trim();
  const pass = document.getElementById("password").value;

  const users = getUsers();

  if (users[name] && users[name] === pass) {
    localStorage.setItem("currentUser", name);
    openApp();
  } else {
    showError("بيانات الدخول غير صحيحة");
  }
}

function showError(message) {
  document.getElementById("error").textContent = message;
}

function openApp() {
  document.getElementById("auth").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");

  document.getElementById("profileName").textContent =
    "@" + localStorage.getItem("currentUser");

  loadPosts();
}

function logout() {
  localStorage.removeItem("currentUser");
  location.reload();
}

function getPosts() {
  return JSON.parse(localStorage.getItem("posts") || "[]");
}

function publishPost() {
  const text = document.getElementById("postText").value.trim();
  const file = document.getElementById("postImage").files[0];

  if (!text && !file) {
    return alert("اكتب منشور أو اختر صورة");
  }

  const save = image => {
    const posts = getPosts();

    posts.unshift({
      user: localStorage.getItem("currentUser"),
      text: text,
      image: image,
      likes: [],
      comments: []
    });

    try {
      localStorage.setItem("posts", JSON.stringify(posts));
    } catch {
      alert("الصورة كبيرة على مساحة التخزين");
      return;
    }

    document.getElementById("postText").value = "";
    document.getElementById("postImage").value = "";

    loadPosts();
  };

  if (file) {
    const reader = new FileReader();
    reader.onload = () => save(reader.result);
    reader.readAsDataURL(file);
  } else {
    save("");
  }
}

function likePost(index) {
  const posts = getPosts();
  const user = localStorage.getItem("currentUser");

  if (posts[index].likes.includes(user)) {
    posts[index].likes =
      posts[index].likes.filter(x => x !== user);
  } else {
    posts[index].likes.push(user);
  }

  localStorage.setItem("posts", JSON.stringify(posts));
  loadPosts();
}

function addComment(index) {
  const input = document.getElementById("comment-" + index);
  const text = input.value.trim();

  if (!text) return;

  const posts = getPosts();

  posts[index].comments.push({
    user: localStorage.getItem("currentUser"),
    text: text
  });

  localStorage.setItem("posts", JSON.stringify(posts));
  loadPosts();
}

function loadPosts() {
  const posts = getPosts();
  const container = document.getElementById("posts");
  const current = localStorage.getItem("currentUser");

  container.innerHTML = "";

  document.getElementById("myPosts").textContent =
    "منشوراتك: " + posts.filter(p => p.user === current).length;

  posts.forEach((post, index) => {
    const card = document.createElement("div");
    card.className = "post";

    const user = document.createElement("div");
    user.className = "user";
    user.textContent = "👤 Anonymous @" + post.user;

    const content = document.createElement("p");
    content.textContent = post.text;

    card.append(user, content);

    if (post.image) {
      const img = document.createElement("img");
      img.src = post.image;
      card.appendChild(img);
    }

    const actions = document.createElement("div");
    actions.className = "actions";

    const like = document.createElement("button");
    like.textContent =
      (post.likes.includes(current) ? "❤️ " : "♡ ") +
      post.likes.length;
    like.onclick = () => likePost(index);

    const commentButton = document.createElement("button");
    commentButton.textContent = "💬 " + post.comments.length;

    actions.append(like, commentButton);
    card.appendChild(actions);

    post.comments.forEach(comment => {
      const div = document.createElement("div");
      div.className = "comment";
      div.textContent = "Anonymous @" + comment.user + ": " + comment.text;
      card.appendChild(div);
    });

    const input = document.createElement("input");
    input.id = "comment-" + index;
    input.placeholder = "اكتب تعليقك...";

    const send = document.createElement("button");
    send.textContent = "إرسال";
    send.onclick = () => addComment(index);

    card.append(input, send);
    container.appendChild(card);
  });
}

function showPage(name) {
  document.getElementById("home").classList.add("hidden");
  document.getElementById("profile").classList.add("hidden");

  document.getElementById(name).classList.remove("hidden");
}

const savedUser = localStorage.getItem("currentUser");

if (savedUser && getUsers()[savedUser]) {
  openApp();
}
