const axios = require('axios');

async function test() {
  try {
    // First, let's login to get a token. We need credentials, or we can just bypass if we find a way.
    // Wait, the API requires auth. We don't have user credentials.
    // Let's check if the API really requires auth for GET /inventory.
    const res = await axios.get('http://localhost:8080/api/inventory');
    console.log("Success:", res.data);
  } catch (err) {
    console.error("Error Status:", err.response?.status);
    console.error("Error Data:", err.response?.data);
  }
}

test();
