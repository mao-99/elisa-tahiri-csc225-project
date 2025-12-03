/**
 * Harry Potter Characters App - Main Page JavaScript
 * 
 * This file handles:
 * - Fetching all characters from the HP-API
 * - Displaying character cards
 * - Search functionality
 * - House filtering
 * - Load More pagination
 */

// ============================================
// API Configuration
// ============================================
const API_BASE_URL = 'https://potterapi-fedeperin.vercel.app/en';

// ============================================
// DOM Elements
// ============================================
const charactersContainer = document.getElementById('charactersContainer');
const loadingSpinner = document.getElementById('loading');
const errorMessage = document.getElementById('errorMessage');
const searchInput = document.getElementById('searchInput');
const houseFilter = document.getElementById('houseFilter');
const loadMoreContainer = document.getElementById('loadMoreContainer');
const loadMoreBtn = document.getElementById('loadMoreBtn');

// ============================================
// State
// ============================================
let allCharacters = [];      // Store all characters from API
let filteredCharacters = []; // Store filtered characters
let currentIndex = 0;        // Track how many characters are displayed
const CHARACTERS_PER_PAGE = 12; // 4 rows x 3 cards

// ============================================
// API Functions
// ============================================

/**
 * Fetch all characters from the API
 * @returns {Promise<Array>} Array of character objects
 */
async function fetchCharacters() {
    try {
        const response = await fetch(`${API_BASE_URL}/characters`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch characters');
        }
        
        const characters = await response.json();
        console.log('Sample character:', characters[0]); // Debug: see structure
        return characters;
    } catch (error) {
        console.error('Error fetching characters:', error);
        throw error;
    }
}

// ============================================
// Display Functions
// ============================================

/**
 * Create a character card HTML element
 * @param {Object} character - Character data object
 * @returns {string} HTML string for the card
 */
function createCharacterCard(character) {
    // Get house badge class
    const badgeClass = getHouseBadgeClass(character.hogwartsHouse);
    
    // Handle missing image
    const imageHTML = character.image 
        ? `<img src="${character.image}" class="card-img-top" alt="${character.fullName || character.nickname}">`
        : `<div class="placeholder-image text-muted d-flex align-items-center justify-content-center" style="height: 300px; background-color: #e9ecef;">
             <i class="bi bi-person-fill" style="font-size: 4rem;"></i>
           </div>`;
    
    // Handle missing house
    const houseHTML = character.hogwartsHouse 
        ? `<span class="badge ${badgeClass}">${character.hogwartsHouse}</span>`
        : `<span class="badge bg-secondary">Unknown House</span>`;

    // Use index for detail page link
    return `
        <div class="col">
            <div class="card character-card h-100" onclick="window.location.href='detail.html?index=${character.index}'">
                ${imageHTML}
                <div class="card-body">
                    <h5 class="card-title">${character.fullName || character.nickname || 'Unknown'}</h5>
                    ${houseHTML}
                </div>
            </div>
        </div>
    `;
}

/**
 * Render characters to the DOM (initial load or after filter)
 * @param {Array} characters - Array of character objects to display
 */
function displayCharacters(characters) {
    // Reset state
    currentIndex = 0;
    filteredCharacters = characters;
    
    // Clear the container
    charactersContainer.innerHTML = '';
    
    // Get first batch of characters
    const charactersToShow = characters.slice(0, CHARACTERS_PER_PAGE);
    currentIndex = charactersToShow.length;
    
    // Create and append cards
    charactersToShow.forEach(character => {
        charactersContainer.innerHTML += createCharacterCard(character);
    });
    
    // Show/hide Load More button
    updateLoadMoreButton();
}

/**
 * Load more characters when button is clicked
 */
function loadMoreCharacters() {
    // Get next batch
    const nextBatch = filteredCharacters.slice(currentIndex, currentIndex + CHARACTERS_PER_PAGE);
    currentIndex += nextBatch.length;
    
    // Append cards
    nextBatch.forEach(character => {
        charactersContainer.innerHTML += createCharacterCard(character);
    });
    
    // Update button visibility
    updateLoadMoreButton();
}

/**
 * Show or hide the Load More button based on remaining characters
 */
function updateLoadMoreButton() {
    if (currentIndex < filteredCharacters.length) {
        loadMoreContainer.classList.remove('d-none');
        const remaining = filteredCharacters.length - currentIndex;
        loadMoreBtn.innerHTML = `<i class="bi bi-chevron-down me-2"></i>Load More (${remaining} remaining)`;
    } else {
        loadMoreContainer.classList.add('d-none');
    }
}

// ============================================
// Filter & Search Functions
// ============================================

/**
 * Filter characters based on search input and house selection
 */
function filterCharacters() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedHouse = houseFilter.value;
    
    let filtered = allCharacters;
    
    // Filter by search term
    if (searchTerm) {
        filtered = filtered.filter(character => {
            const name = (character.fullName || character.nickname || '').toLowerCase();
            return name.includes(searchTerm);
        });
    }
    
    // Filter by house
    if (selectedHouse) {
        filtered = filtered.filter(character => {
            return character.hogwartsHouse === selectedHouse;
        });
    }
    
    displayCharacters(filtered);
}

// ============================================
// Utility Functions
// ============================================

/**
 * Show loading spinner
 */
function showLoading() {
    loadingSpinner.classList.remove('d-none');
    charactersContainer.classList.add('d-none');
    loadMoreContainer.classList.add('d-none');
}

/**
 * Hide loading spinner
 */
function hideLoading() {
    loadingSpinner.classList.add('d-none');
    charactersContainer.classList.remove('d-none');
}

/**
 * Display error message to user
 * @param {string} message - Error message to display
 */
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('d-none');
    loadingSpinner.classList.add('d-none');
}

/**
 * Get house badge class based on house name
 * @param {string} house - House name
 * @returns {string} CSS class for the badge
 */
function getHouseBadgeClass(house) {
    const houseClasses = {
        'Gryffindor': 'badge-gryffindor',
        'Slytherin': 'badge-slytherin',
        'Ravenclaw': 'badge-ravenclaw',
        'Hufflepuff': 'badge-hufflepuff'
    };
    return houseClasses[house] || 'bg-secondary';
}

// ============================================
// Event Listeners
// ============================================

// Search input event listener
searchInput.addEventListener('input', filterCharacters);

// House filter event listener
houseFilter.addEventListener('change', filterCharacters);

// Load More button event listener
loadMoreBtn.addEventListener('click', loadMoreCharacters);

// ============================================
// Initialize App
// ============================================

/**
 * Initialize the application
 */
async function init() {
    showLoading();
    
    try {
        // Fetch characters and store in state
        allCharacters = await fetchCharacters();
        
        // Display characters
        displayCharacters(allCharacters);
        
        hideLoading();
    } catch (error) {
        showError('Failed to load characters. Please try again later.');
    }
}

// Run initialization when DOM is loaded
document.addEventListener('DOMContentLoaded', init);