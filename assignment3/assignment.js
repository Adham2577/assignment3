// 1. Read fiie in chunks and log each chunk

function readFileInChunks(filePath) {
  const readStream = fs.createReadStream(filePath, { encoding: 'utf8', highWaterMark: 64 * 1024 });
  
  readStream.on('data', (chunk) => {
    console.log('New chunk received:');
    console.log(chunk);
    console.log('--- Chunk End ---');
  });
  
  readStream.on('error', (err) => {
    console.error('Error reading file:', err.message);
  });
  
  readStream.on('end', () => {
    console.log('File reading completed');
  });
}

// 2. Copy file using readable and writable streams
function copyFileWithStreams(sourcePath, destPath) {
  const readStream = fs.createReadStream(sourcePath);
  const writeStream = fs.createWriteStream(destPath);
  
  readStream.on('data', (chunk) => {
    writeStream.write(chunk);
  });
  
  readStream.on('error', (err) => {
    console.error('Error reading source file:', err.message);
  });
  
  writeStream.on('error', (err) => {
    console.error('Error writing to destination file:', err.message);
  });
  
  readStream.on('end', () => {
    writeStream.end();
    console.log('File copied using streams');
  });
  
  writeStream.on('finish', () => {
    console.log('Copy operation completed successfully');
  });
}

// 3. Pipeline to read, compress, and write file
function compressFileWithPipeline(sourcePath, destPath) {
  const readStream = fs.createReadStream(sourcePath);
  const gzip = zlib.createGzip();
  const writeStream = fs.createWriteStream(destPath);
  
  pipeline(
    readStream,
    gzip,
    writeStream,
    (err) => {
      if (err) {
        console.error('Pipeline failed:', err.message);
      } else {
        console.log('File compressed successfully');
      }
    }
  );
}

// Helper function to read users from JSON file
function readUsersFromFile() {
  try {
    const data = fs.readFileSync(USERS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
}

// Helper function to write users to JSON file
function writeUsersToFile(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
}

// Helper function to send JSON response
function sendJSONResponse(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

// Helper function to parse request body
function parseBody(req, callback) {
  let body = '';
  req.on('data', chunk => {
    body += chunk.toString();
  });
  req.on('end', () => {
    try {
      const parsedBody = body ? JSON.parse(body) : {};
      callback(null, parsedBody);
    } catch (err) {
      callback(err, null);
    }
  });
}

// Create HTTP server
const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  // GET /user - Get all users
  if (method === 'GET' && pathname === '/user') {
    const users = readUsersFromFile();
    sendJSONResponse(res, 200, users);
  }
  
  // GET /user/id - Get user by ID
  else if (method === 'GET' && pathname.startsWith('/user/')) {
    const id = pathname.split('/')[2];
    const users = readUsersFromFile();
    const user = users.find(u => u.id === id);
    
    if (user) {
      sendJSONResponse(res, 200, user);
    } else {
      sendJSONResponse(res, 404, { error: 'User not found' });
    }
  }
  
  // POST /user - Add new user
  else if (method === 'POST' && pathname === '/user') {
    parseBody(req, (err, body) => {
      if (err) {
        sendJSONResponse(res, 400, { error: 'Invalid JSON' });
        return;
      }
      
      const { name, age, email } = body;
      
      // Validate required fields
      if (!name || !age || !email) {
        sendJSONResponse(res, 400, { error: 'Name, age, and email are required' });
        return;
      }
      
      const users = readUsersFromFile();
      
      // Check if email already exists
      const emailExists = users.some(u => u.email === email);
      if (emailExists) {
        sendJSONResponse(res, 400, { error: 'Email already exists' });
        return;
      }
      
      // Create new user with unique ID
      const newUser = {
        id: Date.now().toString(),
        name,
        age,
        email
      };
      
      users.push(newUser);
      writeUsersToFile(users);
      
      sendJSONResponse(res, 201, { message: 'User created successfully', user: newUser });
    });
  }
  
  // PATCH /user/id - Update user by ID
  else if (method === 'PATCH' && pathname.startsWith('/user/')) {
    const id = pathname.split('/')[2];
    
    parseBody(req, (err, body) => {
      if (err) {
        sendJSONResponse(res, 400, { error: 'Invalid JSON' });
        return;
      }
      
      const users = readUsersFromFile();
      const userIndex = users.findIndex(u => u.id === id);
      
      if (userIndex === -1) {
        sendJSONResponse(res, 404, { error: 'User not found' });
        return;
      }
      
      // Check if email is being updated and if it already exists
      if (body.email && body.email !== users[userIndex].email) {
        const emailExists = users.some(u => u.email === body.email);
        if (emailExists) {
          sendJSONResponse(res, 400, { error: 'Email already exists' });
          return;
        }
      }
      
      // Update user fields
      users[userIndex] = {
        ...users[userIndex],
        ...body
      };
      
      writeUsersToFile(users);
      sendJSONResponse(res, 200, { message: 'User updated successfully', user: users[userIndex] });
    });
  }
  
  // DELETE /user/id - Delete user by ID
  else if (method === 'DELETE' && pathname.startsWith('/user/')) {
    const id = pathname.split('/')[2];
    const users = readUsersFromFile();
    const userIndex = users.findIndex(u => u.id === id);
    
    if (userIndex === -1) {
      sendJSONResponse(res, 404, { error: 'User not found' });
      return;
    }
    
    const deletedUser = users.splice(userIndex, 1)[0];
    writeUsersToFile(users);
    
    sendJSONResponse(res, 200, { message: 'User deleted successfully', user: deletedUser });
  }
  
  // 404 - Route not found
  else {
    sendJSONResponse(res, 404, { error: 'Route not found' });
  }
});

// Start server
const PORT = 3000;
server.listen(PORT, () => {
  console.log(Server running on http:
});