const Database = require('better-sqlite3');
const crypto = require('crypto');

const db = new Database('./local.db');

// Find Session6 New user
const users = db.prepare('SELECT id, email, name FROM users').all();
console.log('Users in database:', users);

// Find the Session6 New user
const session6User = users.find(u => u.name === 'Session6 New' || u.email === 'session6new@test.com');

if (session6User) {
  console.log('\nFound Session6 New user:', session6User);

  // Add a post for this user
  const postId = crypto.randomUUID();
  const stmt = db.prepare('INSERT INTO posts (id, user_id, image_url, caption, created_at) VALUES (?, ?, ?, ?, ?)');
  stmt.run(postId, session6User.id, '/uploads/e58e750f-b486-4016-b045-9d0fdb82df3e.png', 'My own test post for like testing!', new Date().toISOString());

  console.log('Post created with ID:', postId);

  // Verify
  const posts = db.prepare('SELECT * FROM posts WHERE user_id = ?').all(session6User.id);
  console.log('Posts for this user:', posts);
} else {
  console.log('Session6 New user not found!');
}

db.close();
