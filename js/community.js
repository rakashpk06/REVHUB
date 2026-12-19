
document.addEventListener("DOMContentLoaded", () => {

    const STORAGE_KEY = "revhub_community_posts";
    const LIKES_KEY = "revhub_community_likes";

    const feed = document.getElementById("communityFeed");
    const modal = document.getElementById("postModal");
    const form = document.getElementById("communityPostForm");

    let activeFilter = "All";

    const samplePosts = [
        {
            id: 101,
            author: "REVHUB EDITORIAL",
            initials: "RH",
            title: "Why the Evo IX MR remains a JDM legend",
            content: "Lightweight engineering, a legendary 4G63T engine and rally-inspired performance. The Evolution IX MR remains an icon among Mitsubishi enthusiasts.",
            category: "JDM",
            date: "Featured post",
            likes: 24,
            owner: false
        },
        {
            id: 102,
            author: "GARAGE CULTURE",
            initials: "GC",
            title: "Project builds are more than horsepower",
            content: "Suspension, braking, handling and reliability matter just as much as peak power. Build a car that performs as a complete package.",
            category: "Builds",
            date: "Featured post",
            likes: 18,
            owner: false
        },
        {
            id: 103,
            author: "PERFORMANCE TALK",
            initials: "PT",
            title: "AWD vs RWD: What's your preference?",
            content: "Different drivetrains offer different experiences. What do you prefer for a weekend performance machine, and why?",
            category: "Discussion",
            date: "Featured post",
            likes: 12,
            owner: false
        }
    ];

    function loadPosts() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved !== null) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed)) return parsed;
            }
        } catch (error) {
            console.error("Post loading error:", error);
        }
        return [...samplePosts];
    }

    let posts = loadPosts();

    function loadLikes() {
        try {
            const saved = JSON.parse(localStorage.getItem(LIKES_KEY) || "[]");
            return Array.isArray(saved) ? saved : [];
        } catch {
            return [];
        }
    }

    let likedPosts = loadLikes();

    function savePosts() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
            return true;
        } catch {
            alert("Unable to save post.");
            return false;
        }
    }

    function showToast(message) {
        const old = document.querySelector(".community-toast");
        if (old) old.remove();

        const toast = document.createElement("div");
        toast.className = "community-toast";
        toast.textContent = message;

        toast.style.cssText = `
            position:fixed;
            right:20px;
            bottom:20px;
            z-index:3000;
            padding:14px 19px;
            background:#202328;
            border:1px solid #f36b3f;
            color:white;
            border-radius:6px;
            font-size:11px;
        `;

        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 2500);
    }

    function renderPosts() {
        feed.replaceChildren();

        const filtered = posts.filter(post =>
            activeFilter === "All" || post.category === activeFilter
        );

        document.getElementById("postCount").textContent =
            String(posts.length).padStart(2, "0");

        document.getElementById("communityEmpty").hidden =
            filtered.length !== 0;

        filtered.forEach(post => {

            const article = document.createElement("article");
            article.className = "community-post";

            const header = document.createElement("div");
            header.className = "community-post-header";

            const avatar = document.createElement("div");
            avatar.className = "community-avatar";
            avatar.textContent = post.initials;

            const user = document.createElement("div");
            user.className = "community-post-user";

            const author = document.createElement("strong");
            author.textContent = post.author;

            const date = document.createElement("span");
            date.textContent = post.date;

            user.append(author, date);

            const tag = document.createElement("span");
            tag.className = "community-post-tag";
            tag.textContent = post.category.toUpperCase();

            header.append(avatar, user, tag);

            const title = document.createElement("h3");
            title.textContent = post.title;

            const content = document.createElement("p");
            content.textContent = post.content;

            const footer = document.createElement("div");
            footer.className = "community-post-footer";

            const likeButton = document.createElement("button");
            likeButton.className = "community-action";

            const liked = likedPosts.includes(post.id);

            if (liked) likeButton.classList.add("liked");

            const heart = document.createElement("i");
            heart.setAttribute("data-lucide", "heart");

            const likeText = document.createElement("span");
            likeText.textContent = `${post.likes || 0} Likes`;

            likeButton.append(heart, likeText);

            likeButton.addEventListener("click", () => {

                if (likedPosts.includes(post.id)) {
                    likedPosts = likedPosts.filter(id => id !== post.id);
                    post.likes = Math.max(0, (post.likes || 0) - 1);
                } else {
                    likedPosts.push(post.id);
                    post.likes = (post.likes || 0) + 1;
                }

                localStorage.setItem(LIKES_KEY, JSON.stringify(likedPosts));
                savePosts();
                renderPosts();

            });

            const saveButton = document.createElement("button");
            saveButton.className = "community-action";

            const saveIcon = document.createElement("i");
            saveIcon.setAttribute("data-lucide", "bookmark");

            const saveText = document.createElement("span");
            saveText.textContent = "Save";

            saveButton.append(saveIcon, saveText);

            saveButton.addEventListener("click", () => {
                showToast("Post saved feature coming soon.");
            });

            footer.append(likeButton, saveButton);

            if (post.owner === true) {

                const deleteButton = document.createElement("button");
                deleteButton.className = "community-action delete-post";

                const trash = document.createElement("i");
                trash.setAttribute("data-lucide", "trash-2");

                deleteButton.appendChild(trash);

                deleteButton.addEventListener("click", () => {

                    if (!confirm("Delete this post?")) return;

                    posts = posts.filter(item => item.id !== post.id);
                    likedPosts = likedPosts.filter(id => id !== post.id);

                    localStorage.setItem(LIKES_KEY, JSON.stringify(likedPosts));
                    savePosts();
                    renderPosts();

                    showToast("Post deleted.");

                });

                footer.appendChild(deleteButton);
            }

            article.append(header, title, content, footer);
            feed.appendChild(article);

        });

        if (window.lucide) lucide.createIcons();
    }

    // Open and close modal

    document.getElementById("openPostModal").addEventListener("click", () => {
        modal.hidden = false;
        document.getElementById("postTitle").focus();
    });

    modal.querySelectorAll("[data-close-post]").forEach(button => {
        button.addEventListener("click", closeModal);
    });

    function closeModal() {
        modal.hidden = true;
        form.reset();
    }

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !modal.hidden) closeModal();
    });

    // Publish post

    form.addEventListener("submit", event => {

        event.preventDefault();

        const title = document.getElementById("postTitle").value.trim();
        const category = document.getElementById("postCategory").value;
        const content = document.getElementById("postContent").value.trim();

        if (!title || !content) return;

        const newPost = {
            id: Date.now(),
            author: "REVHUB MEMBER",
            initials: "RP",
            title,
            content,
            category,
            date: new Date().toLocaleDateString(),
            likes: 0,
            owner: true
        };

        posts.unshift(newPost);

        if (!savePosts()) {
            posts.shift();
            return;
        }

        activeFilter = "All";

        document.querySelectorAll(".community-category").forEach(button => {
            button.classList.toggle("active", button.dataset.filter === "All");
        });

        closeModal();
        renderPosts();
        showToast("Your post has been published!");

    });

    // Category filtering

    document.querySelectorAll(".community-category").forEach(button => {

        button.addEventListener("click", () => {

            activeFilter = button.dataset.filter;

            document.querySelectorAll(".community-category").forEach(item => {
                item.classList.toggle("active", item === button);
            });

            renderPosts();

        });

    });

    // Popular topics

    document.querySelectorAll("[data-topic]").forEach(button => {

        button.addEventListener("click", () => {

            activeFilter = button.dataset.topic;

            document.querySelectorAll(".community-category").forEach(item => {
                item.classList.toggle("active", item.dataset.filter === activeFilter);
            });

            renderPosts();

            feed.scrollIntoView({ behavior: "smooth" });

        });

    });

    renderPosts();

    console.log("REVHUB Community initialized.");

});
