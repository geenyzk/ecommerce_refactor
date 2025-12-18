/**
 * Layout Manager: Injects Header and Footer
 */
import { getCartCount } from './cart.js';

const injectHeader = () => {
    const header = document.createElement('header');
    header.className = 'fixed w-full top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 transition-all duration-300';

    const currentPath = window.location.pathname.split('/').pop() || 'index.html';

    // Define links
    const links = [
        { name: 'Home', href: 'index.html' },
        { name: 'Shop', href: 'shop.html' },
        { name: 'Games', href: 'games.html' },
        { name: 'About', href: 'about.html' },
        { name: 'Contact', href: 'contact.html' },
    ];

    const navLinksHtml = links.map(link => {
        const isActive = currentPath === link.href;
        return `
            <a href="${link.href}" 
               class="relative text-sm font-medium transition-colors hover:text-indigo-600 ${isActive ? 'text-indigo-600' : 'text-gray-600'} group">
                ${link.name}
                <span class="absolute -bottom-1 left-0 w-0 h-0.5 bg-indigo-600 transition-all duration-300 group-hover:w-full ${isActive ? 'w-full' : ''}"></span>
            </a>
        `;
    }).join('');

    const mobileNavLinksHtml = links.map(link => {
        const isActive = currentPath === link.href;
        return `
            <a href="${link.href}" 
               class="block px-4 py-2 text-lg font-medium transition-colors hover:bg-gray-50 ${isActive ? 'text-indigo-600 bg-indigo-50' : 'text-gray-700'}">
                ${link.name}
            </a>
        `;
    }).join('');

    header.innerHTML = `
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex justify-between items-center h-16">
                <!-- Logo -->
                <div class="flex-shrink-0 flex items-center gap-2 cursor-pointer" onclick="window.location.href='index.html'">
                   <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm tracking-tighter">
                        BF
                   </div>
                   <span class="font-bold text-xl tracking-tight text-gray-900">BYFORCE UK</span>
                </div>

                <!-- Desktop Nav -->
                <nav class="hidden md:flex space-x-8">
                    ${navLinksHtml}
                </nav>

                <!-- Actions -->
                <div class="flex items-center space-x-4">
                    <!-- Cart -->
                    <a href="cart.html" class="relative p-2 text-gray-600 hover:text-indigo-600 transition-colors">
                        <i class="bi bi-cart2 text-xl"></i>
                        <span id="cart-count" class="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center hidden">0</span>
                    </a>
                    
                    <!-- Mobile Menu Button -->
                    <button id="mobile-menu-btn" class="md:hidden p-2 text-gray-600 hover:text-gray-900 focus:outline-none">
                        <i class="bi bi-list text-2xl"></i>
                    </button>
                </div>
            </div>
        </div>

        <!-- Mobile Menu Panel -->
        <div id="mobile-menu" class="hidden md:hidden absolute top-16 left-0 w-full bg-white border-b border-gray-100 shadow-lg origin-top transition-transform duration-200">
            <div class="px-2 pt-2 pb-6 space-y-1">
                ${mobileNavLinksHtml}
            </div>
        </div>
    `;

    document.body.prepend(header);

    // Mobile Menu Toggle Logic
    const btn = document.getElementById('mobile-menu-btn');
    const menu = document.getElementById('mobile-menu');
    if (btn && menu) {
        btn.addEventListener('click', () => {
            menu.classList.toggle('hidden');
            const icon = btn.querySelector('i');
            if (menu.classList.contains('hidden')) {
                icon.classList.remove('bi-x');
                icon.classList.add('bi-list');
            } else {
                icon.classList.remove('bi-list');
                icon.classList.add('bi-x');
            }
        });
    }

    // Refresh Badge
    setTimeout(() => {
        // Dynamic import to avoid circular dependency issues if not careful, 
        // but simple module loading usually handles it. 
        // We'll rely on the valid module graph or just simple event-based updates if needed.
        // For now, cart.js runs on load and updates the badge.
    }, 0);
};

const injectFooter = () => {
    const footer = document.createElement('footer');
    footer.className = 'bg-gray-900 text-white pt-16 pb-8 mt-auto';

    footer.innerHTML = `
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
                <!-- Brand -->
                <div class="space-y-4">
                    <div class="flex items-center gap-2">
                        <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-xl">G</div>
                        <span class="font-bold text-xl tracking-tight">BYFORCE UK</span>
                    </div>
                    <p class="text-gray-400 text-sm leading-relaxed">
                        The ultimate destination for gamers. Get the latest releases, consoles, and accessories at unbeatable prices.
                    </p>
                </div>

                <!-- Quick Links -->
                <div>
                    <h3 class="text-lg font-semibold mb-4">Shop</h3>
                    <ul class="space-y-2 text-gray-400">
                        <li><a href="games.html" class="hover:text-indigo-400 transition-colors">Games</a></li>
                        <li><a href="shop.html" class="hover:text-indigo-400 transition-colors">Accessories</a></li>
                        <li><a href="shop.html" class="hover:text-indigo-400 transition-colors">Consoles</a></li>
                        <li><a href="#" class="hover:text-indigo-400 transition-colors">Deals</a></li>
                    </ul>
                </div>

                <!-- Support -->
                <div>
                    <h3 class="text-lg font-semibold mb-4">Support</h3>
                    <ul class="space-y-2 text-gray-400">
                        <li><a href="contact.html" class="hover:text-indigo-400 transition-colors">Contact Us</a></li>
                        <li><a href="#" class="hover:text-indigo-400 transition-colors">FAQs</a></li>
                        <li><a href="#" class="hover:text-indigo-400 transition-colors">Shipping</a></li>
                        <li><a href="#" class="hover:text-indigo-400 transition-colors">Returns</a></li>
                    </ul>
                </div>

                <!-- Newsletter -->
                <div>
                    <h3 class="text-lg font-semibold mb-4">Stay in the loop</h3>
                    <form class="flex flex-col gap-2" onsubmit="event.preventDefault(); alert('Subscribed!');">
                        <input type="email" placeholder="Enter your email" class="bg-gray-800 text-white px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-gray-700">
                        <button type="submit" class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded transition-colors font-medium">
                            Subscribe
                        </button>
                    </form>
                </div>
            </div>

            <div class="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                <p class="text-gray-500 text-sm">© 2024 BYFORCE UK. All rights reserved.</p>
                <div class="flex space-x-6 text-gray-400">
                    <a href="#" class="hover:text-white transition-colors"><i class="bi bi-twitter"></i></a>
                    <a href="#" class="hover:text-white transition-colors"><i class="bi bi-facebook"></i></a>
                    <a href="#" class="hover:text-white transition-colors"><i class="bi bi-instagram"></i></a>
                    <a href="#" class="hover:text-white transition-colors"><i class="bi bi-github"></i></a>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(footer);
};

// Auto-inject on load
document.addEventListener('DOMContentLoaded', () => {
    injectHeader();
    injectFooter();
    // Add padding to body to account for fixed header
    document.body.classList.add('pt-16', 'flex', 'flex-col', 'min-h-screen');
});
