import axios from 'axios';

// Set default axios configuration for Laravel
axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

// Set timeout for all requests (30 seconds)
axios.defaults.timeout = 30000;

// Get CSRF token from meta tag
const token = document.head.querySelector('meta[name="csrf-token"]');

if (token) {
    axios.defaults.headers.common['X-CSRF-TOKEN'] = token.getAttribute('content');
} else {
    console.error('CSRF token not found: https://laravel.com/docs/csrf#csrf-x-csrf-token');
}

// Set base URL if needed
axios.defaults.baseURL = window.location.origin;

export default axios;
