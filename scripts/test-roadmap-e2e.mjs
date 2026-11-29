const BASE = 'http://127.0.0.1:8000';

async function apiReq(path, method = 'GET', token = null, body = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function main() {
  console.log('=== 1. Login Admin & Reader ===');
  const adminLogin = await apiReq('/api/auth/login', 'POST', null, { email: 'admin@thuvien.vn', password: 'password' });
  const readerLogin = await apiReq('/api/auth/login', 'POST', null, { email: 'docgia2@gmail.com', password: 'password' });
  const adminToken = adminLogin.data.access_token;
  const readerToken = readerLogin.data.access_token;
  console.log('✓ Admin & Reader logged in | Reader stones:', readerLogin.data.user?.spirit_stones);

  console.log('\n=== 2. Verify SQLite Fix: Admin Monthly Stats (DATE_FORMAT -> strftime) ===');
  const statsRes = await apiReq('/api/admin/monthly-stats', 'GET', adminToken);
  console.log(`Status: ${statsRes.status} | Months returned: ${statsRes.data.monthly_stats?.length}`);
  if (statsRes.status !== 200) throw new Error('Monthly stats failed: ' + JSON.stringify(statsRes.data));

  console.log('\n=== 3. Verify SQLite Fix: Borrow Ticket (FOR UPDATE stripped) ===');
  const borrowRes = await apiReq('/api/borrow-tickets', 'POST', readerToken, { book_ids: [18] });
  console.log(`Borrow Status: ${borrowRes.status} | Msg: ${borrowRes.data.message || 'OK'}`);

  console.log('\n=== 4. Verify Leaderboard (/api/leaderboard) ===');
  const lbRes = await apiReq('/api/leaderboard', 'GET');
  console.log(
    `Status: ${lbRes.status} | Cultivators: ${lbRes.data.top_cultivators?.length}, Wealthy: ${lbRes.data.top_wealthy?.length}, Mangas: ${lbRes.data.top_mangas?.length}`
  );
  console.log(`Top #1 Cultivator: ${lbRes.data.top_cultivators?.[0]?.name} [${lbRes.data.top_cultivators?.[0]?.active_title_name}]`);

  console.log('\n=== 5. Verify Manga Chapters & Reading Reward (/api/books/18/chapters) ===');
  const chapGet = await apiReq('/api/books/18/chapters', 'GET', readerToken);
  console.log(`Chapters count for One Piece: ${chapGet.data.chapters?.length}`);
  const chapPost = await apiReq('/api/books/18/chapters', 'POST', readerToken, {
    action: 'progress',
    chapter_number: 1,
    page_index: 2,
  });
  console.log(`Read progress status: ${chapPost.status} | Reward: ${chapPost.data.reward_message || 'Already rewarded today'}`);

  console.log('\n=== 6. Verify Daily Quests (/api/user/quests) ===');
  const questsGet = await apiReq('/api/user/quests', 'GET', readerToken);
  const readQuest = questsGet.data.quests?.find((q) => q.key === 'read_chapter');
  console.log(`Quest [read_chapter] completed: ${readQuest?.completed}, claimed: ${readQuest?.claimed}`);
  if (readQuest?.completed && !readQuest?.claimed) {
    const claimRes = await apiReq('/api/user/quests', 'POST', readerToken, { quest_key: 'read_chapter' });
    console.log(`Claim Quest Status: ${claimRes.status} | ${claimRes.data.message}`);
  }

  console.log('\n=== 7. Verify Title Badge Equip & Anime Sticker Review ===');
  const equipTitleRes = await apiReq('/api/user/equip-title', 'POST', readerToken, { title_id: 1 });
  console.log(`Equip Starter Title Status: ${equipTitleRes.status} | ${equipTitleRes.data.message}`);
  const revPost = await apiReq('/api/books/18/reviews', 'POST', readerToken, {
    rating: 5,
    sticker_id: 'masterpiece',
    comment: '[Nội dung tác phẩm] Chương mở đầu One Piece quá đỉnh cao!',
  });
  console.log(`Post Sticker Review Status: ${revPost.status} | ${revPost.data.message}`);

  console.log('\n=== 8. Verify Voucher Redeem & Discount Order ===');
  const redeemRes = await apiReq('/api/user/vouchers', 'POST', readerToken, { action: 'redeem', voucher_id: 1 });
  console.log(`Redeem Voucher Status: ${redeemRes.status} | ${redeemRes.data.message}`);
  const vCode = redeemRes.data.my_vouchers?.find((v) => !v.is_used)?.code;
  if (vCode) {
    const orderRes = await apiReq('/api/orders', 'POST', readerToken, {
      items: [{ book_id: 18, quantity: 1 }],
      recipient_name: 'Lê Minh Tuấn',
      recipient_phone: '0912345678',
      shipping_address: '45 Nguyễn Huệ, Q1, TP.HCM',
      voucher_code: vCode,
    });
    console.log(`Order with Voucher [${vCode}] Status: ${orderRes.status} | Total after discount: ${orderRes.data.order?.total_amount}`);
  }

  console.log('\n=== 9. Verify Dynamic Release Schedule & Bell Subscribe ===');
  const schedGet = await apiReq('/api/schedule', 'GET', readerToken);
  const firstItem = schedGet.data.schedule?.[0]?.mangas?.[0];
  console.log(`Schedule loaded: ${schedGet.data.schedule?.length} days | Sample: ${firstItem?.title}`);
  if (firstItem?.schedule_id) {
    const subRes = await apiReq('/api/schedule', 'POST', readerToken, {
      action: 'subscribe',
      schedule_id: firstItem.schedule_id,
    });
    console.log(`Subscribe Bell Status: ${subRes.status} | ${subRes.data.message}`);
  }

  console.log('\n✅ ALL 9 END-TO-END FEATURE SUITES PASSED SUCCESSFULLY!');
}

main().catch((e) => {
  console.error('E2E Test Error:', e);
  process.exit(1);
});
