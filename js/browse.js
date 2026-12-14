// ! -- API ---

const API_BASE = "http://localhost:3001";

// Helper function to fetch data from the API base URL with error handling

async function fetchResource(path) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) {
    throw new Error(`Request failed for ${path} (${res.status} ${res.statusText})`);
  }
  return res.json();
}

// ! --- For populating options --- 

// Populate dietary preference

document.addEventListener('DOMContentLoaded', function() {
    const filtersContainer = document.getElementById('dietary-filters');
    
    if (filtersContainer) {
        // Create select dropdown element
        const select = document.createElement('select');
        select.id = 'dietary-preference';
        select.style.cssText = 'padding: 10px; font-size: 16px; border-radius: 4px; width: 250px;';
        
        // Add options
        const dietaryOptions = [
            { value: '', text: 'Select', icon: '' },
            { value: 'high-protein', text: 'High-Protein', icon: '' },
            { value: 'halal', text: 'Halal', icon: '' },
            { value: 'vegetarian', text: 'Vegetarian', icon: '' },
            { value: 'vegan', text: 'Vegan', icon: '' },
            { value: 'low-carb', text: 'Low-Carb', icon: '' },
            { value: 'low-gi', text: 'Low-GI', icon: '' }
        ];
        
        // Populate the select element
        dietaryOptions.forEach(option => {
            const optgroup = document.createElement('option');
            optgroup.value = option.value;
            optgroup.textContent = option.text;
            select.appendChild(optgroup);
        });
        
        // Add to filters container
        filtersContainer.innerHTML = `${select.outerHTML}`;
        
        // Optional: Add event listener for filtering logic
        select.addEventListener('change', function() {
            const selectedValue = this.value;
            
            if (selectedValue === '') {
                console.log('Showing all dietary options');
                // Code to show all items
            } else {
                console.log(`Filtering for: ${this.options[this.selectedIndex].textContent}`);
                // Add your filtering logic here
            }
        });
        
        // Remove original filtersContainer if it exists
        filtersContainer.parentNode.replaceChild(fieldset, filtersContainer);
    }
});


// ! --- Filter logic ---  

// Filter logic function for calories


// Filter logic functions for price

// Filter logic functions for dietary

function matchesDietaryFilter(dietaryValue, targetDietary) {

  // If no dietary filter is applied, match all items
  if (!targetDietary) return true;
  // trim the string, change it to lowercase 
  const target = String(targetDietary).trim().toLowerCase();

  // Handle comma-separated string format
  if (typeof dietaryValue === "string") {
    return dietaryValue
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .includes(target);
  }
  return false;
}

// Filter logic functions for allergens

// Filter logic function for Cuisine

// Filter logic function for Caterer 

// Exported product filtering function with availability check and dietary filter support

function filterProducts(products, { dietary = "" } = {}) {
  if (!Array.isArray(products)) return [];

  return products.filter((product) => {

    // Skip unavailable products
    if (product.availability === false) return false;

    // Apply dietary filter using the matchesDietaryFilter helper
    return matchesDietaryFilter(product.dietary, dietary);
  });
}

// !--- For displaying products ---  

// --- for testing filtering --- 


// Example function demonstrating product filtering from API and with dietary parameter
async function runFilterExample() {
  try {
    const products = await fetchResource("/api/products");
    const filtered = filterProducts(products, { dietary: "vegetarian" });

    console.log("Total products from API:", products.length);
    console.log("Filtered count (dietary = vegetarian):", filtered.length);
    console.log("Filtered products:", filtered);

    return filtered;
  } catch (err) {
    console.error("Failed to load or filter products:", err);
    throw err;
  }
}

// Execute the example when script runs
runFilterExample();

