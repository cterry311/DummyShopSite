const express = require('express');
const app = express();

const port = process.env.PORT || 3000;
app.use(express.static('public'));
app.use(express.urlencoded({extended: true}));
app.use(express.json());
app.set('view engine', 'ejs');

// Turn a string into a stable non-negative integer hash so the same
// item text always produces the same "random" values.
function hashString(text) {
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
        hash = (hash * 31 + text.charCodeAt(i)) | 0;
    }
    return Math.abs(hash);
}

// Title-case the raw slug so it reads like a product name on the page.
function prettifyName(raw) {
    const cleaned = decodeURIComponent(raw)
        .replace(/[-_]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    return cleaned
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

// Build a full listing description deterministically from the item text.
function buildListing(rawItem) {
    const name = prettifyName(rawItem) || 'Mystery Item';
    const hash = hashString(name.toLowerCase());

    // Price between $4.99 and $504.99, always ending in .99.
    const dollars = 4 + (hash % 500);
    const price = `${dollars}.99`;

    const conditions = ['New', 'Like New', 'Refurbished', 'Used - Good', 'Open Box'];
    const brands = ['Acme', 'Globex', 'Initech', 'Umbrella', 'Soylent', 'Hooli', 'Wonka'];
    const colors = ['Black', 'White', 'Silver', 'Blue', 'Red', 'Green', 'Graphite'];

    const condition = conditions[hash % conditions.length];
    const brand = brands[(hash >> 3) % brands.length];
    const color = colors[(hash >> 6) % colors.length];
    const rating = (3 + (hash % 20) / 10).toFixed(1); // 3.0 - 4.9
    const reviews = 12 + (hash % 4988);                // 12 - 4999
    const stock = 1 + (hash % 250);                    // 1 - 250
    const sku = `SKU-${(hash % 1000000).toString().padStart(6, '0')}`;

    return { name, price, condition, brand, color, rating, reviews, stock, sku };
}

// Home page.
app.get('/', (req, res) => {
    const sampleItems = []
    const sampleVerbs = [
        'Electric',
        'Exploding',
        'Green',
        'Fluffy',
        'Orange',
        'Digital',
        'Spiky',
        'Happy',
        'Gargantuan',
        'Tiny',
        'Slow',
        'Fast',
        'Orbital',
        'Annoying'
    ]
    const sampleNouns = [
        'dog',
        'keyboard',
        'Blanket',
        'Mouse',
        'House',
        'Laptop',
        'Orange',
        'Car',
        'Truck',
        'Lazer',
        'Tennis_Racket',
        'Cat'
    ]

    for (let i = 0; i < 12; i++) {
        sampleItems.push(sampleVerbs[Math.floor(Math.random() * sampleVerbs.length)] + '_' + sampleNouns[Math.floor(Math.random() * sampleNouns.length)]);
    }
    res.render('index', { sampleItems });
});

// Listing page. Anything after /listing/ becomes the item.
app.get('/listing/:item', (req, res) => {
    const listing = buildListing(req.params.item);
    res.render('listing', { listing });
});

app.listen(port, () => {
    console.log(`Listening on http://localhost:${port}`);
})

