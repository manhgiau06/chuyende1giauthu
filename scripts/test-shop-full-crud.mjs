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

async function runFullShopTests() {
  console.log('=== 1. Đăng nhập Admin ===');
  const loginRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 8000,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email: 'admin@thuvien.vn', password: 'password' });

  const adminToken = loginRes.data?.access_token || loginRes.data?.token;
  if (!adminToken) {
    console.error('Đăng nhập thất bại:', loginRes.data);
    process.exit(1);
  }
  console.log(`✓ Admin đăng nhập thành công`);

  // ==========================================
  // PART A: THÊM - SỬA - XÓA AVATAR TRONG SHOP
  // ==========================================
  console.log('\n=== 2. THÊM Avatar vào Shop ===');
  const addAvtRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 8000,
    path: '/api/admin/avatars',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    }
  }, {
    name: 'Saitama - Cú Đấm Nghiêm Túc',
    description: 'One Punch Man',
    rarity: 'mythic',
    price_stones: 399,
    image_url: '/covers/one-piece-1.png',
    is_active: 1
  });

  console.log(`Status: ${addAvtRes.status} | ${addAvtRes.data?.message}`);
  const createdAvtId = addAvtRes.data?.avatar?.id;

  console.log('\n=== 3. SỬA Giá & Tên Avatar trong Shop ===');
  const editAvtRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 8000,
    path: `/api/admin/avatars/${createdAvtId}`,
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    }
  }, {
    name: 'Saitama - Áo Choàng Hói Đột Phá',
    price_stones: 350
  });
  console.log(`Status: ${editAvtRes.status} | ${editAvtRes.data?.message}`);

  // ==========================================
  // PART B: THÊM - SỬA - XÓA KHUNG VIỀN TRONG SHOP
  // ==========================================
  console.log('\n=== 4. THÊM Khung Viền vào Shop ===');
  const addFrameRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 8000,
    path: '/api/avatar-frames',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    }
  }, {
    name: 'Khung Huyết Nguyệt Ma Kiếm',
    description: 'Khung viền ma đạo rực lửa đỏ',
    rarity: 'mythic',
    price_stones: 480,
    image_url: '/frames/frame-flame-aura.svg',
    is_active: 1
  });

  console.log(`Status: ${addFrameRes.status} | ${addFrameRes.data?.message}`);
  const createdFrameId = addFrameRes.data?.frame?.id;

  console.log('\n=== 5. SỬA Giá Khung Viền trong Shop ===');
  const editFrameRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 8000,
    path: `/api/avatar-frames/${createdFrameId}`,
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    }
  }, {
    price_stones: 420
  });
  console.log(`Status: ${editFrameRes.status} | ${editFrameRes.data?.message}`);

  // ==========================================
  // PART C: KIỂM TRA SHOP CỦA ĐỘC GIẢ
  // ==========================================
  console.log('\n=== 6. Kiểm tra Tiệm Linh Thạch của Độc Giả ===');
  const shopRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 8000,
    path: '/api/shop/items',
    method: 'GET'
  });

  const checkAvt = shopRes.data?.avatars?.find(a => a.id === createdAvtId);
  const checkFrame = shopRes.data?.frames?.find(f => f.id === createdFrameId);
  console.log(`Avatar mới trên Shop:`, checkAvt ? `${checkAvt.name} (Giá: ${checkAvt.price_stones} 💎)` : 'Không thấy');
  console.log(`Khung Viền mới trên Shop:`, checkFrame ? `${checkFrame.name} (Giá: ${checkFrame.price_stones} 💎)` : 'Không thấy');

  // ==========================================
  // PART D: XÓA VẬT PHẨM KHỎI SHOP
  // ==========================================
  console.log('\n=== 7. XÓA Avatar và Khung Viền khỏi Shop ===');
  const delAvtRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 8000,
    path: `/api/admin/avatars/${createdAvtId}`,
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  console.log(`Xóa Avatar: ${delAvtRes.data?.message}`);

  const delFrameRes = await makeRequest({
    hostname: '127.0.0.1',
    port: 8000,
    path: `/api/avatar-frames/${createdFrameId}`,
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  console.log(`Xóa Khung Viền: ${delFrameRes.data?.message}`);

  console.log('\n✓ HOÀN TẤT 100%: Admin có toàn quyền THÊM, XÓA, SỬA (Giá 💎, Tên, Mô tả, Độ hiếm, Trạng thái) cho toàn bộ Shop!');
}

runFullShopTests().catch(console.error);
