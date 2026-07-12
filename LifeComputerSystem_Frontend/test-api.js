import axios from 'axios';

async function test() {
  try {
    const loginRes = await axios.post('http://localhost:8080/api/auth/login', {
      username: 'admin',
      password: 'admin123'
    });
    
    const token = loginRes.data.data.token;
    console.log("Logged in!");

    const res = await axios.get('http://localhost:8080/api/inventory', {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log("Success:", res.data);
  } catch (err) {
    console.error("Error Status:", err.response?.status);
    console.error("Error Data:", err.response?.data);
  }
}

test();
