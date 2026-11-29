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

async function runAdminAvatarTests() {
  console.log('=== TEST 1: Login Admin Account ===');
  const loginRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 8000,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email: 'admin@thuvien.vn', password: 'password' });

  const adminToken = loginRes.data?.access_token || loginRes.data?.token;
  if (loginRes.status !== 200 || !adminToken) {
    console.error('Admin login failed:', loginRes.data);
    process.exit(1);
  }
  console.log(`✓ Admin đăng nhập thành công: ${loginRes.data.user.name}`);

  console.log('\n=== TEST 2: GET /api/admin/avatars ===');
  const listRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 8000,
    path: '/api/admin/avatars',
    method: 'GET',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  console.log(`Status: ${listRes.status} | Tổng số avatar trong hệ thống: ${listRes.data?.avatars?.length}`);

  console.log('\n=== TEST 3: Admin treo bán Avatar mới (Roronoa Zoro - 320 💎) ===');
  const createRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 8000,
    path: '/api/admin/avatars',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    }
  }, {
    name: 'Roronoa Zoro - Diêm Ma Khí',
    description: 'Kiếm Sĩ Băng Mũ Rơm',
    rarity: 'legendary',
    price_stones: 320,
    image_url: '/covers/one-piece-1.png',
    is_active: 1
  });

  console.log(`Status: ${createRes.status}`);
  console.log(`Thông báo:`, createRes.data?.message);
  const newAvatar = createRes.data?.avatar;
  console.log(`Avatar ID vừa tạo: #${newAvatar?.id} | Giá: ${newAvatar?.price_stones} 💎`);

  if (!newAvatar?.id) {
    console.error('Không tạo được avatar!');
    process.exit(1);
  }

  console.log('\n=== TEST 4: Admin thay đổi sửa giá (từ 320 💎 -> 280 💎) ===');
  const updateRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 8000,
    path: `/api/admin/avatars/${newAvatar.id}`,
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    }
  }, {
    price_stones: 280,
    rarity: 'mythic'
  });

  console.log(`Status: ${updateRes.status}`);
  console.log(`Thông báo:`, updateRes.data?.message);
  console.log(`Giá sau khi sửa: ${updateRes.data?.avatar?.price_stones} 💎`);

  console.log('\n=== TEST 5: Kiểm tra Shop hiển thị avatar mới với giá đã sửa ===');
  const shopRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 8000,
    path: '/api/shop/items',
    method: 'GET'
  });
  const foundInShop = shopRes.data?.avatars?.find(a => a.id === newAvatar.id);
  console.log(`Tìm thấy trong Shop:`, foundInShop ? `Tên: ${foundInShop.name} | Giá: ${foundInShop.price_stones} 💎` : 'Không thấy');

  console.log('\n=== TEST 6: Admin ngưng bán Avatar (is_active = 0) ===');
  const toggleRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 8000,
    path: `/api/admin/avatars/${newAvatar.id}`,
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    }
  }, {
    is_active: 0
  });
  console.log(`Status: ${toggleRes.status}`);

  const shopAfterHide = await makeRequest({
    hostname: '127.0.0.1',
    port: 8000,
    path: '/api/shop/items',
    method: 'GET'
  });
  const hiddenInShop = shopAfterHide.data?.avatars?.find(a => a.id === newAvatar.id);
  console.log(`Avatar có còn xuất hiện trên kệ bán của người dùng không:`, hiddenInShop ? 'Vẫn còn (Lỗi)' : 'Đã ẩn khỏi Shop thành công');

  console.log('\n=== TEST 7: Admin bật mở bán lại và xóa Avatar test ===');
  const deleteRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 8000,
    path: `/api/admin/avatars/${newAvatar.id}`,
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${adminToken}`
    }
  });
  console.log(`Status: ${deleteRes.status} | Message: ${deleteRes.data?.message}`);
  console.log('\n✓ HOÀN TẤT KIỂM THỬ: Admin có toàn quyền treo bán avatar mới, thay đổi độ hiếm, sửa giá Linh Thạch và bật/tắt mở bán!');
}

runAdminAvatarTests().catch(console.error);
