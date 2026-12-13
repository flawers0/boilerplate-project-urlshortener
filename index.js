require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});

// Import the dns module for hostname verification
const dns = require("dns");

// Middleware to parse POST form bodies (put this above your routes)
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// In-memory storage for shortened URLs
const urlDatabase = [];

// 1. POST a URL to shorten it
app.post("/api/shorturl", function (req, res) {
  const originalUrl = req.body.url;

  let parsedUrl;
  try {
    parsedUrl = new URL(originalUrl);
  } catch (err) {
    return res.json({ error: "invalid url" });
  }

  // Must start with http:// or https://
  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    return res.json({ error: "invalid url" });
  }

  // Verify the hostname exists via DNS lookup
  dns.lookup(parsedUrl.hostname, function (err) {
    if (err) {
      return res.json({ error: "invalid url" });
    }

    // Reuse existing short_url if already added, otherwise push new one
    let existingIndex = urlDatabase.indexOf(originalUrl);
    if (existingIndex === -1) {
      urlDatabase.push(originalUrl);
      existingIndex = urlDatabase.length - 1;
    }

    res.json({
      original_url: originalUrl,
      short_url: existingIndex + 1
    });
  });
});

// 2. GET /api/shorturl/<short_url> to redirect to original URL
app.get("/api/shorturl/:short_url", function (req, res) {
  const shortId = Number(req.params.short_url);
  const originalUrl = urlDatabase[shortId - 1];

  if (!originalUrl) {
    return res.json({ error: "No short URL found for the given input" });
  }

  res.redirect(originalUrl);
});

app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
