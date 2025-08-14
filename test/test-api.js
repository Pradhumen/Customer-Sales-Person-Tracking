const jwt = require('jsonwebtoken');

// JWT Secret from .env.local
const JWT_SECRET = '4VOwJToSmalglcuZ30VHjv4cpzOFgAy25ePPa6DKfgDCe6jcbpkQCO0pHfoBRcyICMqiU3+Rf6nnqsRd19xwew==';

// Generate token for sandeep@gmail.com (agent user)
const token = jwt.sign(
  { 
    userId: 'dd41ea57-2253-4de9-b0f7-2166d88c9dbb', // Sandeep's ID from database
    email: 'sandeep@gmail.com', 
    role: 'agent' 
  },
  JWT_SECRET,
  { expiresIn: '24h' }
);

console.log('Generated JWT Token:', token);

// Test token verification
try {
  const decoded = jwt.verify(token, JWT_SECRET);
  console.log('Token verification successful:', decoded);
} catch (error) {
  console.error('Token verification failed:', error);
}

// Test the API
async function testAPI() {
  try {
    const response = await fetch('http://localhost:3000/api/contacts/next', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    const data = await response.json();
    console.log('API Response Status:', response.status);
    console.log('API Response:', data);
  } catch (error) {
    console.error('Error testing API:', error);
  }
}

testAPI();