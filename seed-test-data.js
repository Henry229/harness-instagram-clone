const Database = require('better-sqlite3');
const { randomUUID } = require('crypto');

const db = new Database('./local.db');

// Get the user we created
const users = db.prepare('SELECT * FROM users').all();
console.log('Users in DB:', users);

if (users.length > 0) {
  const userId = users[0].id;

  // Insert test posts
  const insertPost = db.prepare(`
    INSERT INTO posts (id, user_id, image_url, caption, created_at)
    VALUES (?, ?, ?, ?, ?)
  `);

  const posts = [
    {
      id: randomUUID(),
      imageUrl: '/uploads/test-photo.png',
      caption: 'My first test post! 📸',
      createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(), // 1 hour ago
    },
    {
      id: randomUUID(),
      imageUrl: '/uploads/test-photo.png',
      caption: 'Beautiful day! ☀️',
      createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 min ago
    },
    {
      id: randomUUID(),
      imageUrl: '/uploads/test-photo.png',
      caption: 'Just testing the app 🚀',
      createdAt: new Date().toISOString(), // now
    },
  ];

  for (const post of posts) {
    try {
      insertPost.run(post.id, userId, post.imageUrl, post.caption, post.createdAt);
      console.log('Inserted post:', post.caption);
    } catch (err) {
      console.log('Post may already exist:', err.message);
    }
  }

  console.log('\nAll posts in DB:');
  const allPosts = db.prepare('SELECT * FROM posts ORDER BY created_at DESC').all();
  console.log(allPosts);
} else {
  console.log('No users found. Please create a user first.');
}

db.close();
