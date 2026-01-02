// Load and display a random quote
let lastQuoteId = null;

async function loadQuote(pageType) {
    try {
        // Add timestamp, page type, and last quote ID to get a different quote
        const timestamp = new Date().getTime();
        const page = pageType || 'default';
        const randomParam = Math.random(); // Additional randomness
        const url = `/api/quotes/random?t=${timestamp}&page=${page}&r=${randomParam}`;

        const response = await fetch(url, {
            cache: 'no-cache', // Disable caching
            headers: {
                'Cache-Control': 'no-cache',
                'Pragma': 'no-cache'
            }
        });

        if (response.ok) {
            const quote = await response.json();

            // If we got the same quote and it's not the only quote, try again
            if (lastQuoteId && quote.id === lastQuoteId) {
                console.log('Got same quote, fetching another...');
                setTimeout(() => loadQuote(pageType), 100);
                return;
            }

            lastQuoteId = quote.id;
            updateQuoteWithAnimation(quote);
        }
    } catch (error) {
        console.error('Error loading quote:', error);
        updateQuoteWithAnimation({
            text: 'The journey of a thousand miles begins with a single step.',
            author: 'Lao Tzu'
        });
    }
}

// ...existing code...


// Update quote with fade animation
function updateQuoteWithAnimation(quote) {
    const quoteText = document.getElementById('quoteText');
    const quoteAuthor = document.getElementById('quoteAuthor');

    if (!quoteText || !quoteAuthor) return;

    // Fade out
    quoteText.style.transition = 'opacity 0.5s ease';
    quoteAuthor.style.transition = 'opacity 0.5s ease';
    quoteText.style.opacity = '0';
    quoteAuthor.style.opacity = '0';

    // Update content and fade in
    setTimeout(() => {
        quoteText.textContent = `"${quote.text}"`;
        quoteAuthor.textContent = `- ${quote.author}`;
        quoteText.style.opacity = '1';
        quoteAuthor.style.opacity = '1';
    }, 500);
}

// Auto-rotate quotes every 10 seconds
let quoteRotationInterval = null;
let currentPageType = 'default';

function startQuoteRotation(pageType) {
    currentPageType = pageType || 'default';

    // Clear any existing interval
    if (quoteRotationInterval) {
        clearInterval(quoteRotationInterval);
    }

    // Load initial quote
    loadQuote(currentPageType);

    // Set up rotation every 10 seconds (10000 milliseconds)
    quoteRotationInterval = setInterval(() => {
        loadQuote(currentPageType);
    }, 10000);
}

// Stop quote rotation (useful when page is hidden)
function stopQuoteRotation() {
    if (quoteRotationInterval) {
        clearInterval(quoteRotationInterval);
        quoteRotationInterval = null;
    }
}

// Pause rotation when page is hidden, resume when visible
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        stopQuoteRotation();
    } else {
        startQuoteRotation(currentPageType);
    }
});

// Clean up on page unload
window.addEventListener('beforeunload', () => {
    stopQuoteRotation();
});

