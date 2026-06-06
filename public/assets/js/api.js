// File: public/assets/js/api.js
const INSTA_API_BASE = '/api/instagram';

async function fetchProfile(username) {
    try {
        const res = await fetch(`${INSTA_API_BASE}?username=${encodeURIComponent(username)}&type=profile`);
        if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.error || `Failed to fetch profile: ${res.status}`);
        }
        return await res.json();
    } catch (error) {
        console.error("API Error in fetchProfile:", error);
        throw error;
    }
}

async function fetchPosts(username) {
    try {
        const res = await fetch(`${INSTA_API_BASE}?username=${encodeURIComponent(username)}&type=posts`);
        if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.error || `Failed to fetch posts: ${res.status}`);
        }
        return await res.json();
    } catch (error) {
        console.error("API Error in fetchPosts:", error);
        throw error;
    }
}

async function fetchStories(username) {
    try {
        const res = await fetch(`${INSTA_API_BASE}?username=${encodeURIComponent(username)}&type=stories`);
        if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.error || `Failed to fetch stories: ${res.status}`);
        }
        return await res.json();
    } catch (error) {
        console.error("API Error in fetchStories:", error);
        throw error;
    }
}

async function fetchReels(username) {
    try {
        const res = await fetch(`${INSTA_API_BASE}?username=${encodeURIComponent(username)}&type=reels`);
        if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.error || `Failed to fetch reels: ${res.status}`);
        }
        return await res.json();
    } catch (error) {
        console.error("API Error in fetchReels:", error);
        throw error;
    }
}

async function fetchHighlights(username) {
    try {
        const res = await fetch(`${INSTA_API_BASE}?username=${encodeURIComponent(username)}&type=highlights`);
        if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.error || `Failed to fetch highlights: ${res.status}`);
        }
        return await res.json();
    } catch (error) {
        console.error("API Error in fetchHighlights:", error);
        throw error;
    }
}
