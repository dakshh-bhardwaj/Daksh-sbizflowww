const express = require("express");

const app = express();
const db = require("./database/db");
const cors = require("cors");

//FOR BILL CREATION
const fs = require('fs');
const PDFDocument = require('pdfkit');
const path = require('path');


const { addTransaction, getTransactions } = require("./controllers/authController");

app.use(cors());
app.use(express.json());

// Transaction routes
app.get("/api/auth/transactions", getTransactions); // Fetch all transactions
app.post("/api/auth/transactions", addTransaction); // Add a new transaction

// SKU items routes
app.get("/api/sku-items", (req, res) => {
  db.query("SELECT * FROM sku_items", (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Failed to fetch SKU items" });
    }
    res.json(results);
  });
});

app.post("/api/sku-items", (req, res) => {
  const { name, quantity, price } = req.body;
  const query = "INSERT INTO sku_items (name, quantity, price) VALUES (?, ?, ?)";
  db.query(query, [name, quantity, price], (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Failed to add SKU item" });
    }
    res.status(201).json({ id: results.insertId, name, quantity, price });
  });
});

app.put("/api/sku-items/:id", (req, res) => {
  const { id } = req.params;
  const { quantity, price } = req.body;
  const query = "UPDATE sku_items SET quantity = ?, price = ? WHERE id = ?";
  db.query(query, [quantity, price, id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Failed to update SKU item" });
    }
    if (results.affectedRows === 0) {
      return res.status(404).json({ error: "SKU item not found" });
    }
    res.json({ message: "SKU item updated successfully" });
  });
});

app.post('/api/bills', (req, res) => {
  const { customerName, items, total } = req.body;

  const doc = new PDFDocument();
  const timestamp = Date.now(); // Use timestamp or a unique value for the filename
  const fileName = `bill_${timestamp}.pdf`; // Generate the filename
  const filePath = path.join(__dirname, 'bills', fileName); // Create the full file path

  // Create the "bills" folder if it doesn't exist
  if (!fs.existsSync(path.join(__dirname, 'bills'))) {
    fs.mkdirSync(path.join(__dirname, 'bills'));
  }

  // Pipe the PDF into a file
  doc.pipe(fs.createWriteStream(filePath));

  // Company Header
  doc
    .fontSize(20)
    .text('Company Name', { align: 'center' })
    .fontSize(12)
    .text('Address: Area, City, State, ZIP', { align: 'center' })
    .text('Phone: +91 987654321 | Email: support@company.com', { align: 'center' })
    .moveDown();

  // Bill Title
  doc
    .fontSize(18)
    .text('Invoice', { align: 'center', underline: true })
    .moveDown();

  // Customer Details
  doc
    .fontSize(12)
    .text(`Customer Name: ${customerName}`)
    .text(`Date: ${new Date().toLocaleDateString()}`)
    .moveDown();

  // Table Header
  doc
    .fontSize(12)
    .text('Item', 50, doc.y, { width: 200, continued: true })
    .text('Price', 250, doc.y, { width: 100, align: 'right', continued: true })
    .text('Quantity', 350, doc.y, { width: 100, align: 'right', continued: true })
    .text('Total', 450, doc.y, { width: 100, align: 'right' })
    .moveDown(0.5);

  // Horizontal Line
  doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();

  // Table Rows
  items.forEach((item) => {
    const price = parseFloat(item.price) || 0;
    const quantity = parseFloat(item.quantity) || 0;
    const itemTotal = price * quantity;

    doc
      .fontSize(12)
      .text(item.name, 50, doc.y, { width: 200, continued: true })
      .text(price.toFixed(2), 250, doc.y, { width: 100, align: 'right', continued: true })
      .text(quantity, 350, doc.y, { width: 100, align: 'right', continued: true })
      .text(itemTotal.toFixed(2), 450, doc.y, { width: 100, align: 'right' })
      .moveDown();
  });

  // Horizontal Line
  doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke().moveDown();

  // Total Amount
  doc
    .fontSize(14)
    .text('Total Amount: ₹' + total.toFixed(2), { align: 'right' })
    .moveDown();

  // Footer
  doc
    .fontSize(10)
    .text('Thank you for your business!', { align: 'center' })
    .text('This is a system-generated invoice.', { align: 'center' });

  // Finalize the PDF
  doc.end();

  // Save the filename and other details in the database
  const query = "INSERT INTO bills (customer_name, items, total_amount, url) VALUES (?, ?, ?, ?)";
  db.query(query, [customerName, JSON.stringify(items), total, `/bills/${fileName}`], (err, results) => {
    if (err) {
      console.error('Error saving bill to the database:', err);
      return res.status(500).json({ error: 'Failed to save the bill' });
    }

    // Respond with the bill URL
    res.json({ message: 'Bill created successfully', url: `/bills/${fileName}` });
  });
});


// Fetch previously created bills from the database
app.get('/api/bills', (req, res) => {
  const query = "SELECT id, customer_name, total_amount, url, created_at FROM bills ORDER BY created_at DESC";

  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching bills:', err);
      return res.status(500).json({ error: 'Failed to fetch bills' });
    }

    // Format the response to include the correct URL for the bill PDF
    const bills = results.map(bill => ({
      id: bill.id,
      customer_name: bill.customer_name,
      total_amount: bill.total_amount,
      created_at: bill.created_at,
      url: bill.url // Include the URL stored in the database
    }));

    res.json(bills); // Return the bills with the URLs
  });
});
app.use('/bills', express.static(path.join(__dirname, 'bills')));



// Backend API for least-selling items
app.get('/api/least-selling-items', async (req, res) => {
  try {
    // SQL query to find the least selling items
    const query = `
      SELECT 
        item_name, 
        SUM(quantity) AS total_quantity
      FROM 
        transactions
      GROUP BY 
        item_name
      ORDER BY 
        total_quantity ASC
      LIMIT 5;
    `;

    console.log('Executing SQL query for least-selling items:', query); // Log the query

    // Execute the query
    db.query(query, (err, results) => {
      if (err) {
        console.error('Error executing least-selling items query:', err); // Log the error
        return res.status(500).json({ error: 'Error fetching least-selling items' });
      }

      console.log('Least-selling items result:', results); // Log the results
      res.json(results); // Send the result as the response
    });
  } catch (error) {
    console.error('Unexpected error fetching least-selling items:', error); // Log unexpected errors
    res.status(500).json({ error: 'Unexpected error fetching least-selling items' });
  }
});

// Backend API for top-selling items
app.get('/api/top-selling-items', async (req, res) => {
  try {
    // SQL query to find the top-selling items
    const query = `
      SELECT 
        item_name, 
        SUM(quantity) AS total_quantity
      FROM 
        transactions
      GROUP BY 
        item_name
      ORDER BY 
        total_quantity DESC
      LIMIT 5;
    `;

    console.log('Executing SQL query for top-selling items:', query); // Log the query

    // Execute the query
    db.query(query, (err, results) => {
      if (err) {
        console.error('Error executing top-selling items query:', err); // Log the error
        return res.status(500).json({ error: 'Error fetching top-selling items' });
      }

      console.log('Top-selling items result:', results); // Log the results
      res.json(results); // Send the result as the response
    });
  } catch (error) {
    console.error('Unexpected error fetching top-selling items:', error); // Log unexpected errors
    res.status(500).json({ error: 'Unexpected error fetching top-selling items' });
  }
});

// Backend API for sales trends
app.get('/api/sales-trends', async (req, res) => {
  try {
    // SQL query to get monthly sales trends
    const query = `
      SELECT 
        MONTH(date) AS month, 
        SUM(amount) AS total_sales
      FROM 
        transactions
      GROUP BY 
        MONTH(date)
      ORDER BY 
        month ASC;
    `;

    console.log('Executing SQL query for sales trends:', query); // Log the query

    // Execute the query
    db.query(query, (err, results) => {
      if (err) {
        console.error('Error executing sales trends query:', err); // Log the error
        return res.status(500).json({ error: 'Error fetching sales trends' });
      }

      // Map results to ensure numeric values for `total_sales`
      const processedResults = results.map(row => ({
        month: row.month,
        total_sales: Number(row.total_sales), // Convert `total_sales` to a number
      }));

      console.log('Sales trends result:', processedResults); // Log the processed results
      res.json(processedResults); // Send the result as the response
    });
  } catch (error) {
    console.error('Unexpected error fetching sales trends:', error); // Log unexpected errors
    res.status(500).json({ error: 'Unexpected error fetching sales trends' });
  }
});

//Backend API for low stock items
app.get('/api/low-stock-items', (req, res) => {
  try {
    // SQL query to fetch items with low stock (quantity < 10)
    const query = `
          SELECT name, quantity
          FROM sku_items
          WHERE quantity < 10
          ORDER BY quantity ASC;
      `;

    console.log('Executing SQL query for low-stock items:', query); // Log the query

    // Execute the query
    db.query(query, (err, results) => {
      if (err) {
        console.error('Error executing low-stock items query:', err); // Log any query errors
        return res.status(500).json({ error: 'Error fetching low-stock items' });
      }

      console.log('Low-stock items query result:', results); // Log the results
      res.status(200).json(results); // Respond with the results
    });
  } catch (error) {
    console.error('Unexpected error fetching low-stock items:', error); // Log unexpected errors
    res.status(500).json({ error: 'Unexpected error fetching low-stock items' });
  }
});


// ================================
// LIVE BUSINESS NEWS API
// ================================
const https = require('https');
const xml2js = require('xml2js');

// Cache for news (5 min TTL)
let newsCache = { data: null, timestamp: 0 };
const NEWS_CACHE_TTL = 5 * 60 * 1000; // 5 minutes

function fetchRSS(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => resolve(data));
      res.on('error', reject);
    }).on('error', reject);
  });
}

app.get('/api/news', async (req, res) => {
  try {
    // Return cache if fresh
    if (newsCache.data && (Date.now() - newsCache.timestamp) < NEWS_CACHE_TTL) {
      return res.json(newsCache.data);
    }

    // Fetch Google News RSS - Business section
    const rssUrl = 'https://news.google.com/rss/topics/CAAqJggKIiBDQkFTRWdvSUwyMHZNRGx6TVdZU0FtVnVHZ0pKVGlnQVAB?hl=en-IN&gl=IN&ceid=IN:en';
    const xml = await fetchRSS(rssUrl);

    // Parse XML
    const parser = new xml2js.Parser({ explicitArray: false });
    const result = await parser.parseStringPromise(xml);

    const items = result.rss.channel.item;
    const newsItems = (Array.isArray(items) ? items : [items]).slice(0, 15).map((item) => ({
      title: item.title || '',
      link: item.link || '',
      pubDate: item.pubDate || '',
      source: item.source ? (item.source._ || item.source) : 'Google News',
    }));

    // Update cache
    newsCache = { data: newsItems, timestamp: Date.now() };

    res.json(newsItems);
  } catch (error) {
    console.error('Error fetching news:', error);
    // Return stale cache if available
    if (newsCache.data) {
      return res.json(newsCache.data);
    }
    res.status(500).json({ error: 'Failed to fetch news' });
  }
});


// ================================
// ANALYTICS / CHARTS DATA API
// ================================
app.get('/api/analytics', async (req, res) => {
  try {
    // Monthly revenue trend
    const [monthlyRevenue] = await db.promise().query(`
      SELECT 
        DATE_FORMAT(date, '%Y-%m') as month,
        SUM(amount) as revenue,
        COUNT(*) as transaction_count,
        SUM(quantity) as units_sold
      FROM transactions 
      GROUP BY DATE_FORMAT(date, '%Y-%m')
      ORDER BY month ASC
    `);

    // Top selling items
    const [topItems] = await db.promise().query(`
      SELECT item_name, SUM(quantity) as total_qty, SUM(amount) as total_revenue
      FROM transactions 
      GROUP BY item_name 
      ORDER BY total_qty DESC 
      LIMIT 8
    `);

    // Inventory levels
    const [inventory] = await db.promise().query(`
      SELECT name, quantity, price, (quantity * price) as stock_value
      FROM sku_items 
      ORDER BY quantity ASC
    `);

    // Revenue by item (for pie/doughnut chart)
    const [revenueByItem] = await db.promise().query(`
      SELECT item_name, SUM(amount) as revenue
      FROM transactions 
      GROUP BY item_name 
      ORDER BY revenue DESC 
      LIMIT 6
    `);

    // Summary stats
    const [totalRevenue] = await db.promise().query('SELECT SUM(amount) as total FROM transactions');
    const [totalItems] = await db.promise().query('SELECT COUNT(*) as count FROM sku_items');
    const [lowStock] = await db.promise().query('SELECT COUNT(*) as count FROM sku_items WHERE quantity < 10');
    const [totalTransactions] = await db.promise().query('SELECT COUNT(*) as count FROM transactions');

    res.json({
      monthlyRevenue,
      topItems,
      inventory,
      revenueByItem,
      summary: {
        totalRevenue: totalRevenue[0]?.total || 0,
        totalItems: totalItems[0]?.count || 0,
        lowStockCount: lowStock[0]?.count || 0,
        totalTransactions: totalTransactions[0]?.count || 0,
      }
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics data' });
  }
});


module.exports = app;

