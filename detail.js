/**
 * Harry Potter Characters App - Detail Page JavaScript
 * 
 * This file handles:
 * - Getting character index from URL parameters
 * - Fetching individual character data from the API
 * - Displaying character details
 */

// ============================================
// API Configuration
// ============================================
const API_BASE_URL = 'https://potterapi-fedeperin.vercel.app/en';

// ============================================
// DOM Elements
// ============================================
const characterDetail = document.getElementById('characterDetail');
const loadingSpinner = document.getElementById('loading');
const errorMessage = document.getElementById('errorMessage');

// Character info elements
const characterImage = document.getElementById('characterImage');
const characterName = document.getElementById('characterName');
const houseBadge = document.getElementById('houseBadge');
const species = document.getElementById('species');
const gender = document.getElementById('gender');
const dateOfBirth = document.getElementById('dateOfBirth');
const yearOfBirth = document.getElementById('yearOfBirth');
const ancestry = document.getElementById('ancestry');
const eyeColour = document.getElementById('eyeColour');
const hairColour = document.getElementById('hairColour');
const patronus = document.getElementById('patronus');
const actor = document.getElementById('actor');

// Wand elements
const wandWood = document.getElementById('wandWood');
const wandCore = document.getElementById('wandCore');
const wandLength = document.getElementById('wandLength');

// ============================================
// URL Parameter Functions
// ============================================

/**
 * Get character index from URL query parameters
 * @returns {string|null} Character index or null if not found
 */
function getCharacterIndexFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('index');
}

// ============================================
// API Functions
// ============================================

/**
 * Fetch character details by index
 * @param {string} index - Character index
 * @returns {Promise<Object>} Character data object
 */
async function fetchCharacterByIndex(index) {
    try {
        // Fetch all characters and find by index
        const response = await fetch(`${API_BASE_URL}/characters`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch character');
        }
        
        const characters = await response.json();
        
        // Find character by index
        const character = characters.find(char => char.index == index);
        
        if (!character) {
            throw new Error('Character not found');
        }
        
        console.log('Character data:', character); // Debug
        return character;
    } catch (error) {
        console.error('Error fetching character:', error);
        throw error;
    }
}

// ============================================
// Display Functions
// ============================================

/**
 * Display character details on the page
 * @param {Object} character - Character data object
 */
function displayCharacterDetails(character) {
    // Set page title
    document.title = `${character.fullName || character.nickname} - Harry Potter Characters`;
    
    // Character image
    if (character.image) {
        characterImage.src = character.image;
        characterImage.alt = character.fullName || character.nickname;
    } else {
        // Placeholder image
        characterImage.src = 'https://via.placeholder.com/400x500?text=No+Image';
        characterImage.alt = 'No image available';
    }
    
    // Character name
    characterName.textContent = character.fullName || character.nickname || 'Unknown';
    
    // House badge
    if (character.hogwartsHouse) {
        houseBadge.textContent = character.hogwartsHouse;
        houseBadge.className = `badge ${getHouseBadgeClass(character.hogwartsHouse)}`;
    } else {
        houseBadge.textContent = 'Unknown House';
        houseBadge.className = 'badge bg-secondary';
    }
    
    // Character details
    species.textContent = formatValue(character.species);
    gender.textContent = formatValue(character.gender);
    dateOfBirth.textContent = formatValue(character.birthdate);
    yearOfBirth.textContent = formatValue(character.yearOfBirth);
    ancestry.textContent = formatValue(character.ancestry);
    eyeColour.textContent = formatValue(character.eyeColor || character.eyeColour);
    hairColour.textContent = formatValue(character.hairColor || character.hairColour);
    patronus.textContent = formatValue(character.patronus);
    actor.textContent = formatValue(character.interpretedBy || character.actor);
    
    // Wand details
    if (character.wand) {
        wandWood.textContent = formatValue(character.wand.wood);
        wandCore.textContent = formatValue(character.wand.core);
        wandLength.textContent = character.wand.length ? `${character.wand.length} inches` : 'Unknown';
    } else {
        wandWood.textContent = 'Unknown';
        wandCore.textContent = 'Unknown';
        wandLength.textContent = 'Unknown';
    }
}

// ============================================
// Utility Functions
// ============================================

/**
 * Show loading spinner
 */
function showLoading() {
    loadingSpinner.classList.remove('d-none');
    characterDetail.classList.add('d-none');
}

/**
 * Hide loading spinner and show content
 */
function hideLoading() {
    loadingSpinner.classList.add('d-none');
    characterDetail.classList.remove('d-none');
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

/**
 * Format value for display (handle empty/null values)
 * @param {any} value - Value to format
 * @returns {string} Formatted value or 'Unknown'
 */
function formatValue(value) {
    if (value === null || value === undefined || value === '') {
        return 'Unknown';
    }
    return value;
}

// ============================================
// Initialize Detail Page
// ============================================

/**
 * Initialize the detail page
 */
async function init() {
    showLoading();
    
    // Get character index from URL
    const characterIndex = getCharacterIndexFromURL();
    
    if (!characterIndex) {
        showError('No character specified. Please go back and select a character.');
        return;
    }
    
    try {
        // Fetch character data
        const character = await fetchCharacterByIndex(characterIndex);
        
        // Display character details
        displayCharacterDetails(character);
        
        hideLoading();
    } catch (error) {
        showError('Failed to load character details. Please try again later.');
    }
}

// Run initialization when DOM is loaded
document.addEventListener('DOMContentLoaded', init);