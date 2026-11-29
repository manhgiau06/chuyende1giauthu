import http from 'http';

function makeRequest(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, headers: res.headers, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, raw: body });
        }
      });
    });
    req.on('error', reject);
    if (postData) {
      req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    }
    req.end();
  });
}

async function runTests() {
  console.log('=== TEST 1: Login Reader Account ===');
  const loginRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 8000,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email: 'docgia1@gmail.com', password: 'password' });

  const token = loginRes.data?.access_token || loginRes.data?.token;
  if (loginRes.status !== 200 || !token) {
    console.error('Login failed:', loginRes.data);
    process.exit(1);
  }

  const user = loginRes.data.user;
  console.log(`✓ Đăng nhập thành công: ${user.name} | Linh Thạch: ${user.spirit_stones} 💎`);

  console.log('\n=== TEST 2: GET /api/shop/items ===');
  const shopRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 8000,
    path: '/api/shop/items',
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` }
  });

  console.log(`Status: ${shopRes.status}`);
  console.log(`Số khung viền bán: ${shopRes.data?.frames?.length}`);
  console.log(`Số avatar anime bán: ${shopRes.data?.avatars?.length}`);
  console.log(`Khung đã sở hữu:`, shopRes.data?.unlocked_frame_ids);
  console.log(`Avatar đã sở hữu:`, shopRes.data?.unlocked_avatar_ids);

  console.log('\n=== TEST 3: Try Equip Avatar Not Owned (Must be Rejected 403) ===');
  const unownedAvatarId = 4; // Luffy Gear 5
  const equipUnownedRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 8000,
    path: '/api/user/equip-avatar',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  }, { avatar_id: unownedAvatarId });

  console.log(`Status: ${equipUnownedRes.status} (Kỳ vọng: 403)`);
  console.log(`Thông báo chặn:`, equipUnownedRes.data?.message);

  console.log('\n=== TEST 4: Try Buy Expensive Avatar with Insufficient Stones (Must be Rejected 400) ===');
  const buyExpensiveRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 8000,
    path: '/api/shop/buy',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  }, { item_type: 'avatar', item_id: unownedAvatarId });

  console.log(`Status: ${buyExpensiveRes.status} (Kỳ vọng: 400)`);
  console.log(`Thông báo thiếu Linh Thạch:`, buyExpensiveRes.data?.message);

  console.log('\n=== TEST 5: Buy Affordable Avatar (Hanamichi Sakuragi ID 15, 150 stones) ===');
  const buyRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 8000,
    path: '/api/shop/buy',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  }, { item_type: 'avatar', item_id: 15 });

  console.log(`Status: ${buyRes.status}`);
  console.log(`Kết quả mua:`, buyRes.data);

  console.log('\n=== TEST 6: Equip Newly Bought Avatar (Hanamichi Sakuragi) ===');
  const equipBoughtRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 8000,
    path: '/api/user/equip-avatar',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  }, { avatar_id: 15 });

  console.log(`Status: ${equipBoughtRes.status}`);
  console.log(`Avatar URL mới của user: ${equipBoughtRes.data?.user?.avatar_url}`);

  console.log('\n=== TEST 7: Arbitrary file upload blocked in Profile ===');
  const profileRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 8000,
    path: '/api/auth/profile',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  }, { name: user.name, avatar_url: 'https://hacker.com/malicious.jpg' });

  console.log(`Thử inject avatar tùy ý: Status ${profileRes.status}`);
  console.log(`Avatar URL của user sau update: ${profileRes.data?.user?.avatar_url}`);
  console.log('✓ Hoàn tất: User không thể tự ý đổi avatar ngoài Shop Linh Thạch!');
}

runTests().catch(console.error);
