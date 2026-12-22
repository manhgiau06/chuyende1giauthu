import { query, queryOne } from '@/lib/db';

export const CHARACTER_SLOTS = [
  'background',
  'aura',
  'hair',
  'outfit',
  'accessory',
  'weapon',
  'pet',
];

export const SLOT_TO_COLUMN = {
  background: 'equipped_background_id',
  aura: 'equipped_aura_id',
  hair: 'equipped_hair_id',
  outfit: 'equipped_outfit_id',
  accessory: 'equipped_accessory_id',
  weapon: 'equipped_weapon_id',
  pet: 'equipped_pet_id',
};

export const VALID_BASE_MODELS = new Set(['male', 'female', 'cat']);
export const VALID_RARITIES = new Set(['common', 'rare', 'epic', 'legendary', 'mythic']);

export const DEFAULT_CHARACTER_ITEMS = [
  // 1. BACKGROUNDS (5)
  {
    name: 'Thư Viện Tri Thức',
    slot: 'background',
    rarity: 'common',
    price_stones: 0,
    asset_key: 'bg_library_warm',
    color_primary: '#6366F1',
    color_secondary: '#C084FC',
    description: 'Không gian kệ sách ấm áp ngập tràn tri thức và ánh đèn thư viện.',
  },
  {
    name: 'Làng Lá Hoàng Hôn',
    slot: 'background',
    rarity: 'rare',
    price_stones: 50,
    asset_key: 'bg_konoha_sunset',
    color_primary: '#F97316',
    color_secondary: '#FACC15',
    description: 'Bầu trời hoàng hôn cam rực rỡ cùng những chiếc lá bay trong gió.',
  },
  {
    name: 'Đại Hải Trình',
    slot: 'background',
    rarity: 'epic',
    price_stones: 120,
    asset_key: 'bg_grand_line',
    color_primary: '#0284C7',
    color_secondary: '#38BDF8',
    description: 'Biển xanh vô tận, mây trắng cuộn trào và ánh nắng phiêu lưu.',
  },
  {
    name: 'Cung Điện Trăng Tím',
    slot: 'background',
    rarity: 'legendary',
    price_stones: 220,
    asset_key: 'bg_purple_moon',
    color_primary: '#7C3AED',
    color_secondary: '#E879F9',
    description: 'Trăng rằm tím huyền bí tỏa ánh sáng ngân hà và mưa sao băng.',
  },
  {
    name: 'Lâu Đài Nhật Thực',
    slot: 'background',
    rarity: 'mythic',
    price_stones: 380,
    asset_key: 'bg_eclipse_citadel',
    color_primary: '#E11D48',
    color_secondary: '#F59E0B',
    description: 'Vầng nhật thực đỏ huyết uy nghi dành cho các bậc Chí Tôn.',
  },

  // 2. AURAS (5)
  {
    name: 'Ánh Sáng Tân Binh',
    slot: 'aura',
    rarity: 'common',
    price_stones: 0,
    asset_key: 'aura_soft_spark',
    color_primary: '#93C5FD',
    color_secondary: '#E0E7FF',
    description: 'Những đốm sáng dịu nhẹ tỏa quanh nhân vật tân binh.',
  },
  {
    name: 'Hoa Anh Đào Bay',
    slot: 'aura',
    rarity: 'rare',
    price_stones: 60,
    asset_key: 'aura_sakura_petals',
    color_primary: '#F472B6',
    color_secondary: '#FBCFE8',
    description: 'Cánh hoa anh đào xoay nhẹ đầy thơ mộng quanh nhân vật.',
  },
  {
    name: 'Vòng Pháp Trận Kim Quang',
    slot: 'aura',
    rarity: 'epic',
    price_stones: 140,
    asset_key: 'aura_magic_circle',
    color_primary: '#F59E0B',
    color_secondary: '#FDE047',
    description: 'Pháp trận cổ ngữ hoàng kim xoay chậm phát sáng sau lưng.',
  },
  {
    name: 'Đôi Cánh Thiên Thần',
    slot: 'aura',
    rarity: 'legendary',
    price_stones: 260,
    asset_key: 'aura_angel_wings',
    color_primary: '#38BDF8',
    color_secondary: '#FFFFFF',
    description: 'Đôi cánh lông vũ ánh sáng tinh khiết vỗ nhẹ uyển chuyển.',
  },
  {
    name: 'Hỏa Long Lôi Thần',
    slot: 'aura',
    rarity: 'mythic',
    price_stones: 450,
    asset_key: 'aura_thunder_dragon',
    color_primary: '#FB7185',
    color_secondary: '#FBBF24',
    description: 'Hào quang Hỏa Long kết hợp Lôi Điện bùng cháy dữ dội.',
  },

  // 3. HAIRS (5)
  {
    name: 'Tóc Nâu Học Viện',
    slot: 'hair',
    rarity: 'common',
    price_stones: 0,
    asset_key: 'hair_academy_brown',
    color_primary: '#6B4226',
    color_secondary: '#9C6644',
    description: 'Kiểu tóc nâu tự nhiên, gọn gàng chuẩn học sinh thư viện.',
  },
  {
    name: 'Tóc Vàng Shonen Nhọn',
    slot: 'hair',
    rarity: 'rare',
    price_stones: 55,
    asset_key: 'hair_shonen_gold',
    color_primary: '#F59E0B',
    color_secondary: '#FDE047',
    description: 'Mái tóc vàng nhọn đầy nhiệt huyết chuẩn nhân vật chính Shonen.',
  },
  {
    name: 'Tóc Bạc Pháp Sư',
    slot: 'hair',
    rarity: 'epic',
    price_stones: 130,
    asset_key: 'hair_frieren_silver',
    color_primary: '#CBD5E1',
    color_secondary: '#F8FAFC',
    description: 'Mái tóc bạc dài buộc hai bên thanh tao như đại pháp sư.',
  },
  {
    name: 'Tóc Đen Kiếm Sĩ',
    slot: 'hair',
    rarity: 'legendary',
    price_stones: 210,
    asset_key: 'hair_swordsman_black',
    color_primary: '#1E293B',
    color_secondary: '#475569',
    description: 'Mái tóc đen lãng tử phất phơ cùng khí chất kiếm khách.',
  },
  {
    name: 'Tóc Tím Tinh Vân',
    slot: 'hair',
    rarity: 'mythic',
    price_stones: 320,
    asset_key: 'hair_imperial_violet',
    color_primary: '#8B5CF6',
    color_secondary: '#F472B6',
    description: 'Mái tóc dài sắc tím ngân hà lấp lánh ánh sao huyền thoại.',
  },

  // 4. OUTFITS (5)
  {
    name: 'Đồng Phục Học Viện Sách',
    slot: 'outfit',
    rarity: 'common',
    price_stones: 0,
    asset_key: 'outfit_library_uniform',
    color_primary: '#3B82F6',
    color_secondary: '#1E3A8A',
    description: 'Sơ mi trắng phối áo gile xanh navy và cà vạt đỏ thanh lịch.',
  },
  {
    name: 'Haori Diệt Quỷ Caro',
    slot: 'outfit',
    rarity: 'rare',
    price_stones: 75,
    asset_key: 'outfit_demon_haori',
    color_primary: '#10B981',
    color_secondary: '#0F172A',
    description: 'Áo choàng Haori họa tiết ô vuông xanh ngọc - đen huyền thoại.',
  },
  {
    name: 'Áo Khoác Hải Tặc Đỏ',
    slot: 'outfit',
    rarity: 'epic',
    price_stones: 150,
    asset_key: 'outfit_pirate_coat',
    color_primary: '#EF4444',
    color_secondary: '#F59E0B',
    description: 'Áo khoác thuyền trưởng đỏ rực cài khuy vàng và đai lưng vàng.',
  },
  {
    name: 'Áo Choàng Hokage Lửa',
    slot: 'outfit',
    rarity: 'legendary',
    price_stones: 260,
    asset_key: 'outfit_hokage_cloak',
    color_primary: '#F8FAFC',
    color_secondary: '#EF4444',
    description: 'Chiến bào trắng tinh khôi viền ngọn lửa đỏ rực biểu tượng thủ lĩnh.',
  },
  {
    name: 'Giáp Kiếm Sĩ Đen',
    slot: 'outfit',
    rarity: 'mythic',
    price_stones: 420,
    asset_key: 'outfit_berserk_armor',
    color_primary: '#18181B',
    color_secondary: '#A855F7',
    description: 'Bộ hắc giáp chiến thần khảm đường vân năng lượng tím phát sáng.',
  },

  // 5. ACCESSORIES (5)
  {
    name: 'Kính Học Giả Tri Thức',
    slot: 'accessory',
    rarity: 'common',
    price_stones: 0,
    asset_key: 'acc_scholar_glasses',
    color_primary: '#64748B',
    color_secondary: '#E2E8F0',
    description: 'Cặp kính tròn gọng mảnh toát lên vẻ uyên bác, ham đọc.',
  },
  {
    name: 'Mũ Rơm Huyền Thoại',
    slot: 'accessory',
    rarity: 'rare',
    price_stones: 65,
    asset_key: 'acc_straw_hat',
    color_primary: '#FACC15',
    color_secondary: '#DC2626',
    description: 'Chiếc mũ rơm vàng thắt dải ruy băng đỏ biểu tượng của ước mơ.',
  },
  {
    name: 'Mặt Nạ Cáo Kitsune',
    slot: 'accessory',
    rarity: 'epic',
    price_stones: 135,
    asset_key: 'acc_kitsune_mask',
    color_primary: '#F8FAFC',
    color_secondary: '#EF4444',
    description: 'Mặt nạ hồ ly lễ hội Nhật Bản đeo nghiêng bên mái cực ngầu.',
  },
  {
    name: 'Tai Mèo Ánh Sáng',
    slot: 'accessory',
    rarity: 'legendary',
    price_stones: 200,
    asset_key: 'acc_neon_cat_ears',
    color_primary: '#C084FC',
    color_secondary: '#F472B6',
    description: 'Đôi tai mèo công nghệ phát sáng neon tím hồng đáng yêu.',
  },
  {
    name: 'Vương Miện Chí Tôn',
    slot: 'accessory',
    rarity: 'mythic',
    price_stones: 360,
    asset_key: 'acc_supreme_crown',
    color_primary: '#FBBF24',
    color_secondary: '#F43F5E',
    description: 'Vương miện hoàng kim nạm hồng ngọc tỏa hào quang Đế Vương.',
  },

  // 6. WEAPONS (5)
  {
    name: 'Cuốn Sách Tri Thức',
    slot: 'weapon',
    rarity: 'common',
    price_stones: 0,
    asset_key: 'weapon_magic_book',
    color_primary: '#6366F1',
    color_secondary: '#FDE047',
    description: 'Quyển cổ thư phát sáng chứa đựng muôn vàn câu chuyện kỳ thú.',
  },
  {
    name: 'Katana Nichirin',
    slot: 'weapon',
    rarity: 'rare',
    price_stones: 70,
    asset_key: 'weapon_katana_nichirin',
    color_primary: '#38BDF8',
    color_secondary: '#0F172A',
    description: 'Thanh nhật luân kiếm ánh lam sắc lạnh cắt đôi màn đêm.',
  },
  {
    name: 'Quyền Trượng Ánh Sao',
    slot: 'weapon',
    rarity: 'epic',
    price_stones: 155,
    asset_key: 'weapon_star_staff',
    color_primary: '#A855F7',
    color_secondary: '#FDE047',
    description: 'Gậy phép đính viên ngọc mặt trăng phát ra bụi sao lấp lánh.',
  },
  {
    name: 'Đại Kiếm Diệt Rồng',
    slot: 'weapon',
    rarity: 'legendary',
    price_stones: 270,
    asset_key: 'weapon_dragon_slayer',
    color_primary: '#94A3B8',
    color_secondary: '#EF4444',
    description: 'Thanh đại kiếm thép khổng lồ mang sức nặng chấn động.',
  },
  {
    name: 'Phiến Hỏa Phượng Hoàng',
    slot: 'weapon',
    rarity: 'mythic',
    price_stones: 400,
    asset_key: 'weapon_phoenix_fan',
    color_primary: '#F97316',
    color_secondary: '#FACC15',
    description: 'Bảo phiến kết tinh từ lông phượng hoàng bừng cháy rực rỡ.',
  },

  // 7. PETS (5)
  {
    name: 'Chim Sẻ Tri Thức',
    slot: 'pet',
    rarity: 'common',
    price_stones: 0,
    asset_key: 'pet_book_bird',
    color_primary: '#38BDF8',
    color_secondary: '#FEF08A',
    description: 'Chú chim nhỏ thông minh luôn đồng hành mỗi khi bạn lật trang.',
  },
  {
    name: 'Mèo Thần Thư Viện',
    slot: 'pet',
    rarity: 'rare',
    price_stones: 80,
    asset_key: 'pet_library_cat',
    color_primary: '#F8FAFC',
    color_secondary: '#F59E0B',
    description: 'Linh miêu trắng đeo chuông vàng mang lại may mắn và linh thạch.',
  },
  {
    name: 'Cáo Chín Đuôi Mini',
    slot: 'pet',
    rarity: 'epic',
    price_stones: 170,
    asset_key: 'pet_mini_kitsune',
    color_primary: '#FB923C',
    color_secondary: '#FEF3C7',
    description: 'Tiểu hồ ly cam tinh nghịch với chùm đuôi phát ánh sáng ấm áp.',
  },
  {
    name: 'Rồng Lửa Bảo Hộ',
    slot: 'pet',
    rarity: 'legendary',
    price_stones: 290,
    asset_key: 'pet_baby_dragon',
    color_primary: '#EF4444',
    color_secondary: '#FBBF24',
    description: 'Tiểu Hỏa Long vỗ cánh bay cạnh chủ nhân với ánh lửa uy phong.',
  },
  {
    name: 'Tinh Linh Ngân Hà',
    slot: 'pet',
    rarity: 'mythic',
    price_stones: 460,
    asset_key: 'pet_galaxy_spirit',
    color_primary: '#C084FC',
    color_secondary: '#38BDF8',
    description: 'Linh hồn tinh cầu pha lê xoay quanh dải sao lấp lánh tối thượng.',
  },

  // =========================================================================
  // EXPANSION PACK (+35 MÓN MỚI — TỔNG 70 VẬT PHẨM / 10 MÓN MỖI LỚP)
  // =========================================================================

  // +5 BACKGROUNDS
  {
    name: 'Đền Thờ Hoa Anh Đào',
    slot: 'background',
    rarity: 'rare',
    price_stones: 70,
    asset_key: 'bg_sakura_shrine',
    color_primary: '#EC4899',
    color_secondary: '#FBCFE8',
    description: 'Cổng Torii đỏ thẫm giữa rừng hoa anh đào nở rộ mùa xuân.',
  },
  {
    name: 'Tokyo Neon 2099',
    slot: 'background',
    rarity: 'epic',
    price_stones: 150,
    asset_key: 'bg_cyber_tokyo',
    color_primary: '#06B6D4',
    color_secondary: '#EC4899',
    description: 'Thành phố tương lai rực rỡ bảng hiệu đèn neon hồng - xanh cyan.',
  },
  {
    name: 'Đảo Trên Mây Skypiea',
    slot: 'background',
    rarity: 'epic',
    price_stones: 180,
    asset_key: 'bg_sky_island',
    color_primary: '#38BDF8',
    color_secondary: '#FDE047',
    description: 'Hòn đảo nổi bồng bềnh trên biển mây vàng cùng cầu vồng rực rỡ.',
  },
  {
    name: 'Cung Điện Băng Giá',
    slot: 'background',
    rarity: 'legendary',
    price_stones: 280,
    asset_key: 'bg_frozen_palace',
    color_primary: '#22D3EE',
    color_secondary: '#A5F3FC',
    description: 'Đỉnh núi băng pha lê lấp lánh dưới dải cực quang xanh ngọc.',
  },
  {
    name: 'Ngai Vàng Vũ Trụ',
    slot: 'background',
    rarity: 'mythic',
    price_stones: 480,
    asset_key: 'bg_cosmos_throne',
    color_primary: '#6366F1',
    color_secondary: '#F472B6',
    description: 'Dải ngân hà xoáy ốc cùng tinh vân & hành tinh tỏa sáng tối thượng.',
  },

  // +5 AURAS
  {
    name: 'Lốc Xoáy Phong Thần',
    slot: 'aura',
    rarity: 'rare',
    price_stones: 85,
    asset_key: 'aura_emerald_wind',
    color_primary: '#10B981',
    color_secondary: '#6EE7B7',
    description: 'Luồng gió ngọc lục bảo và lá xanh xoáy tròn đầy sức sống.',
  },
  {
    name: 'Bông Tuyết Băng Đế',
    slot: 'aura',
    rarity: 'epic',
    price_stones: 165,
    asset_key: 'aura_frost_crystals',
    color_primary: '#38BDF8',
    color_secondary: '#E0F2FE',
    description: 'Vòng tinh thể băng tuyết xoay đều tỏa hàn khí tinh khiết.',
  },
  {
    name: 'Hắc Viêm Ám Ảnh',
    slot: 'aura',
    rarity: 'legendary',
    price_stones: 290,
    asset_key: 'aura_shadow_flames',
    color_primary: '#7C3AED',
    color_secondary: '#38BDF8',
    description: 'Ngọn lửa bóng tối tím lam bùng lên chuẩn Hoàng Đế Bóng Đêm.',
  },
  {
    name: 'Đôi Cánh Ác Quỷ',
    slot: 'aura',
    rarity: 'legendary',
    price_stones: 320,
    asset_key: 'aura_demon_wings',
    color_primary: '#9F1239',
    color_secondary: '#FB7185',
    description: 'Đôi cánh dơi hắc ám viền đỏ rực đầy quyền uy và bí ẩn.',
  },
  {
    name: 'Thánh Quang Cửu Thiên',
    slot: 'aura',
    rarity: 'mythic',
    price_stones: 520,
    asset_key: 'aura_celestial_halo',
    color_primary: '#FBBF24',
    color_secondary: '#FEF08A',
    description: 'Vòng thánh quang đa tầng kết hợp đôi cánh vàng rực tối thượng.',
  },

  // +5 HAIRS
  {
    name: 'Tóc Hồng Hoa Đào',
    slot: 'hair',
    rarity: 'rare',
    price_stones: 75,
    asset_key: 'hair_sakura_pink',
    color_primary: '#F472B6',
    color_secondary: '#FBCFE8',
    description: 'Mái tóc bob hồng phấn ngọt ngào đậm chất anime học đường.',
  },
  {
    name: 'Tóc Đỏ Rực Lửa',
    slot: 'hair',
    rarity: 'epic',
    price_stones: 145,
    asset_key: 'hair_crimson_flame',
    color_primary: '#DC2626',
    color_secondary: '#FB923C',
    description: 'Mái tóc đỏ rực chuyển sắc cam nóng bỏng của chiến binh lửa.',
  },
  {
    name: 'Tóc Xanh Biển Buộc Chùm',
    slot: 'hair',
    rarity: 'epic',
    price_stones: 160,
    asset_key: 'hair_ocean_twin',
    color_primary: '#06B6D4',
    color_secondary: '#67E8F9',
    description: 'Tóc hai chùm xanh dương dài bồng bềnh chuẩn Idol Anime.',
  },
  {
    name: 'Tóc Trắng Tuyết Dài',
    slot: 'hair',
    rarity: 'legendary',
    price_stones: 240,
    asset_key: 'hair_snow_long',
    color_primary: '#F1F5F9',
    color_secondary: '#BAE6FD',
    description: 'Mái tóc bạch kim dài thướt tha ánh lam băng đầy thanh thoát.',
  },
  {
    name: 'Tóc Vàng Siêu Xayda',
    slot: 'hair',
    rarity: 'mythic',
    price_stones: 390,
    asset_key: 'hair_gold_super',
    color_primary: '#FACC15',
    color_secondary: '#FEF9C3',
    description: 'Mái tóc dựng đứng hoàng kim bùng nổ sức mạnh huyền thoại.',
  },

  // +5 OUTFITS
  {
    name: 'Đồng Phục Thủy Thủ Anime',
    slot: 'outfit',
    rarity: 'rare',
    price_stones: 80,
    asset_key: 'outfit_sailor_school',
    color_primary: '#2563EB',
    color_secondary: '#F43F5E',
    description: 'Áo thủy thủ cổ xanh viền trắng phối nơ đỏ cực đáng yêu.',
  },
  {
    name: 'Áo Choàng Mây Đỏ',
    slot: 'outfit',
    rarity: 'epic',
    price_stones: 175,
    asset_key: 'outfit_ninja_akatsuki',
    color_primary: '#0F172A',
    color_secondary: '#EF4444',
    description: 'Áo choàng đen cổ cao in họa tiết đám mây đỏ cực ngầu.',
  },
  {
    name: 'Áo Choàng Pháp Sư Frieren',
    slot: 'outfit',
    rarity: 'epic',
    price_stones: 190,
    asset_key: 'outfit_mage_robe',
    color_primary: '#F8FAFC',
    color_secondary: '#F59E0B',
    description: 'Áo choàng pháp sư trắng tinh khôi viền chỉ vàng thanh lịch.',
  },
  {
    name: 'Chiến Giáp Samurai Đỏ',
    slot: 'outfit',
    rarity: 'legendary',
    price_stones: 310,
    asset_key: 'outfit_samurai_crimson',
    color_primary: '#B91C1C',
    color_secondary: '#FBBF24',
    description: 'Bộ giáp võ sĩ đạo sơn son thếp vàng mang khí phách tướng quân.',
  },
  {
    name: 'Giáp Công Nghệ Neon',
    slot: 'outfit',
    rarity: 'mythic',
    price_stones: 460,
    asset_key: 'outfit_cyber_mech',
    color_primary: '#0F172A',
    color_secondary: '#22D3EE',
    description: 'Chiến giáp tương lai tích hợp lõi năng lượng cyan & hồng neon.',
  },

  // +5 ACCESSORIES
  {
    name: 'Băng Trán Nhẫn Giả',
    slot: 'accessory',
    rarity: 'rare',
    price_stones: 70,
    asset_key: 'acc_ninja_headband',
    color_primary: '#1E3A8A',
    color_secondary: '#CBD5E1',
    description: 'Băng đeo trán kim loại khắc biểu tượng nhẫn giả tinh anh.',
  },
  {
    name: 'Kính Thực Tế Ảo Neon',
    slot: 'accessory',
    rarity: 'epic',
    price_stones: 150,
    asset_key: 'acc_cyber_visor',
    color_primary: '#06B6D4',
    color_secondary: '#EC4899',
    description: 'Kính visor tương lai phát sáng tia quét xanh cyan cực chất.',
  },
  {
    name: 'Vòng Thánh Quang',
    slot: 'accessory',
    rarity: 'epic',
    price_stones: 180,
    asset_key: 'acc_angel_halo',
    color_primary: '#FDE047',
    color_secondary: '#FEF9C3',
    description: 'Vòng ánh sáng hoàng kim lơ lửng tỏa hào quang trên đỉnh đầu.',
  },
  {
    name: 'Mũ Phù Thủy Tinh Tú',
    slot: 'accessory',
    rarity: 'legendary',
    price_stones: 250,
    asset_key: 'acc_witch_hat',
    color_primary: '#4C1D95',
    color_secondary: '#FBBF24',
    description: 'Mũ phù thủy chóp nhọn màu tím thẫm đính khóa vàng & ngôi sao.',
  },
  {
    name: 'Sừng Quỷ Vương Phát Sáng',
    slot: 'accessory',
    rarity: 'mythic',
    price_stones: 410,
    asset_key: 'acc_oni_horns',
    color_primary: '#DC2626',
    color_secondary: '#F59E0B',
    description: 'Đôi sừng Quỷ Vương rực lửa toát lên uy áp bá chủ.',
  },

  // +5 WEAPONS
  {
    name: 'Cuộn Bí Kíp Nhẫn Thuật',
    slot: 'weapon',
    rarity: 'rare',
    price_stones: 80,
    asset_key: 'weapon_scroll_ninja',
    color_primary: '#FEF3C7',
    color_secondary: '#DC2626',
    description: 'Cuộn giấy mật thuật cổ xưa buộc dây đỏ phong ấn bí kỹ.',
  },
  {
    name: 'Lưỡi Hái Tử Thần',
    slot: 'weapon',
    rarity: 'epic',
    price_stones: 185,
    asset_key: 'weapon_scythe_reaper',
    color_primary: '#1E1B4B',
    color_secondary: '#C084FC',
    description: 'Lưỡi hái hắc ám cong vút viền ánh tím đầy uy lực.',
  },
  {
    name: 'Cung Ánh Sáng Tinh Linh',
    slot: 'weapon',
    rarity: 'legendary',
    price_stones: 285,
    asset_key: 'weapon_holy_bow',
    color_primary: '#38BDF8',
    color_secondary: '#FDE047',
    description: 'Cây cung tinh linh phát sáng mũi tên năng lượng xuyên màn đêm.',
  },
  {
    name: 'Đinh Ba Hải Vương',
    slot: 'weapon',
    rarity: 'legendary',
    price_stones: 310,
    asset_key: 'weapon_trident_sea',
    color_primary: '#FBBF24',
    color_secondary: '#06B6D4',
    description: 'Đinh ba hoàng kim gắn ngọc biển sâu hiệu triệu sóng thần.',
  },
  {
    name: 'Thánh Kiếm Excalibur',
    slot: 'weapon',
    rarity: 'mythic',
    price_stones: 470,
    asset_key: 'weapon_excalibur_gold',
    color_primary: '#FACC15',
    color_secondary: '#FFFFFF',
    description: 'Bảo kiếm hoàng kim tối thượng tỏa vầng thánh quang chói lọi.',
  },

  // +5 PETS
  {
    name: 'Chó Shiba Quàng Khăn',
    slot: 'pet',
    rarity: 'rare',
    price_stones: 90,
    asset_key: 'pet_shiba_inu',
    color_primary: '#F59E0B',
    color_secondary: '#EF4444',
    description: 'Bé chó Shiba Nhật Bản quàng khăn đỏ siêu thân thiện.',
  },
  {
    name: 'Cú Tuyết Đưa Thư',
    slot: 'pet',
    rarity: 'epic',
    price_stones: 160,
    asset_key: 'pet_snow_owl',
    color_primary: '#F8FAFC',
    color_secondary: '#FBBF24',
    description: 'Chú cú trắng ma thuật chuyên giao thư từ học viện phép thuật.',
  },
  {
    name: 'Vua Slime Pha Lê',
    slot: 'pet',
    rarity: 'epic',
    price_stones: 195,
    asset_key: 'pet_slime_king',
    color_primary: '#38BDF8',
    color_secondary: '#FACC15',
    description: 'Bé Slime xanh lam trong suốt đội vương miện vàng cực đáng yêu.',
  },
  {
    name: 'Phượng Hoàng Lửa Nhỏ',
    slot: 'pet',
    rarity: 'legendary',
    price_stones: 330,
    asset_key: 'pet_phoenix_chick',
    color_primary: '#F97316',
    color_secondary: '#FDE047',
    description: 'Tiểu Phượng Hoàng lửa vỗ đôi cánh vàng rực hồi sinh nhiệt huyết.',
  },
  {
    name: 'Hắc Lang Bóng Tối',
    slot: 'pet',
    rarity: 'mythic',
    price_stones: 490,
    asset_key: 'pet_shadow_wolf',
    color_primary: '#312E81',
    color_secondary: '#22D3EE',
    description: 'Chiến lang bóng đêm mắt xanh cyan tỏa luồng ma khí tím huyền bí.',
  },
];

let schemaReadyPromise = null;

export async function ensureVirtualCharacterSchema() {
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      try {
        await query(`
          CREATE TABLE IF NOT EXISTS virtual_character_items (
            id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
            name VARCHAR(150) NOT NULL,
            slot VARCHAR(32) NOT NULL,
            rarity VARCHAR(32) NOT NULL DEFAULT 'common',
            price_stones INT NOT NULL DEFAULT 0,
            asset_key VARCHAR(100) NOT NULL,
            image_url VARCHAR(500) NULL DEFAULT NULL,
            color_primary VARCHAR(32) NULL DEFAULT '#6366F1',
            color_secondary VARCHAR(32) NULL DEFAULT '#C084FC',
            description VARCHAR(300) NULL DEFAULT NULL,
            is_active TINYINT(1) NOT NULL DEFAULT 1,
            created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (id),
            KEY idx_vci_slot_active (slot, is_active)
          ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
      } catch {
        // SQLite fallback syntax if local MySQL is offline
        await query(`
          CREATE TABLE IF NOT EXISTS virtual_character_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            slot TEXT NOT NULL,
            rarity TEXT NOT NULL DEFAULT 'common',
            price_stones INTEGER NOT NULL DEFAULT 0,
            asset_key TEXT NOT NULL,
            image_url TEXT DEFAULT NULL,
            color_primary TEXT DEFAULT '#6366F1',
            color_secondary TEXT DEFAULT '#C084FC',
            description TEXT DEFAULT NULL,
            is_active INTEGER NOT NULL DEFAULT 1,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
          )
        `);
      }

      try {
        await query(`
          CREATE TABLE IF NOT EXISTS user_virtual_characters (
            id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
            user_id BIGINT UNSIGNED NOT NULL,
            nickname VARCHAR(60) NOT NULL DEFAULT 'Hộ Pháp Tri Thức',
            base_model VARCHAR(20) NOT NULL DEFAULT 'male',
            skin_tone VARCHAR(20) NOT NULL DEFAULT '#FDE2C8',
            equipped_background_id BIGINT UNSIGNED NULL DEFAULT NULL,
            equipped_aura_id BIGINT UNSIGNED NULL DEFAULT NULL,
            equipped_hair_id BIGINT UNSIGNED NULL DEFAULT NULL,
            equipped_outfit_id BIGINT UNSIGNED NULL DEFAULT NULL,
            equipped_accessory_id BIGINT UNSIGNED NULL DEFAULT NULL,
            equipped_weapon_id BIGINT UNSIGNED NULL DEFAULT NULL,
            equipped_pet_id BIGINT UNSIGNED NULL DEFAULT NULL,
            created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (id),
            UNIQUE KEY uq_uvc_user_id (user_id)
          ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
      } catch {
        await query(`
          CREATE TABLE IF NOT EXISTS user_virtual_characters (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL UNIQUE,
            nickname TEXT NOT NULL DEFAULT 'Hộ Pháp Tri Thức',
            base_model TEXT NOT NULL DEFAULT 'male',
            skin_tone TEXT NOT NULL DEFAULT '#FDE2C8',
            equipped_background_id INTEGER DEFAULT NULL,
            equipped_aura_id INTEGER DEFAULT NULL,
            equipped_hair_id INTEGER DEFAULT NULL,
            equipped_outfit_id INTEGER DEFAULT NULL,
            equipped_accessory_id INTEGER DEFAULT NULL,
            equipped_weapon_id INTEGER DEFAULT NULL,
            equipped_pet_id INTEGER DEFAULT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
          )
        `);
      }

      // Idempotent seed: insert any missing default items by asset_key (safe on existing DBs)
      const existingRows = await query('SELECT asset_key FROM virtual_character_items');
      const existingKeys = new Set(existingRows.map((r) => r.asset_key));
      const missingItems = DEFAULT_CHARACTER_ITEMS.filter((item) => !existingKeys.has(item.asset_key));
      if (missingItems.length > 0) {
        const now = new Date();
        for (const item of missingItems) {
          await query(
            `INSERT INTO virtual_character_items
              (name, slot, rarity, price_stones, asset_key, image_url, color_primary, color_secondary, description, is_active, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?, 1, ?, ?)`,
            [
              item.name,
              item.slot,
              item.rarity,
              item.price_stones,
              item.asset_key,
              item.color_primary,
              item.color_secondary,
              item.description,
              now,
              now,
            ]
          );
        }
      }
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}

export function formatCharacterItem(row) {
  if (!row) return null;
  return {
    id: Number(row.id),
    name: row.name,
    slot: row.slot,
    rarity: row.rarity || 'common',
    price_stones: Number(row.price_stones || 0),
    asset_key: row.asset_key,
    image_url: row.image_url || null,
    color_primary: row.color_primary || '#6366F1',
    color_secondary: row.color_secondary || '#C084FC',
    description: row.description || '',
    is_active: Boolean(row.is_active),
  };
}

export async function getStarterDefaultsMap() {
  const freeRows = await query(
    'SELECT * FROM virtual_character_items WHERE is_active = 1 AND price_stones = 0 ORDER BY id ASC'
  );
  const bySlot = {};
  for (const r of freeRows) {
    if (!bySlot[r.slot]) bySlot[r.slot] = formatCharacterItem(r);
  }
  return bySlot;
}

export async function getOrCreateUserCharacter(user) {
  await ensureVirtualCharacterSchema();
  let row = await queryOne('SELECT * FROM user_virtual_characters WHERE user_id = ? LIMIT 1', [user.id]);
  if (!row) {
    const starters = await getStarterDefaultsMap();
    const now = new Date();
    const defaultNick = (user.name || 'Hộ Pháp Tri Thức').slice(0, 60);
    await query(
      `INSERT INTO user_virtual_characters
        (user_id, nickname, base_model, skin_tone,
         equipped_background_id, equipped_aura_id, equipped_hair_id,
         equipped_outfit_id, equipped_accessory_id, equipped_weapon_id, equipped_pet_id,
         created_at, updated_at)
       VALUES (?, ?, 'male', '#FDE2C8', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user.id,
        defaultNick,
        starters.background?.id || null,
        starters.aura?.id || null,
        starters.hair?.id || null,
        starters.outfit?.id || null,
        starters.accessory?.id || null,
        starters.weapon?.id || null,
        starters.pet?.id || null,
        now,
        now,
      ]
    );
    row = await queryOne('SELECT * FROM user_virtual_characters WHERE user_id = ? LIMIT 1', [user.id]);
  }
  return row;
}

export async function hydrateCharactersForUsers(userRows) {
  if (!userRows || userRows.length === 0) return {};
  await ensureVirtualCharacterSchema();

  const userIds = [...new Set(userRows.map((u) => Number(u.id)).filter(Boolean))];
  if (userIds.length === 0) return {};

  const placeholders = userIds.map(() => '?').join(',');
  const [charRows, allItemsRows] = await Promise.all([
    query(`SELECT * FROM user_virtual_characters WHERE user_id IN (${placeholders})`, userIds),
    query('SELECT * FROM virtual_character_items ORDER BY id ASC'),
  ]);

  const itemById = {};
  const starterBySlot = {};
  for (const raw of allItemsRows) {
    const formatted = formatCharacterItem(raw);
    itemById[formatted.id] = formatted;
    if (formatted.is_active && formatted.price_stones === 0 && !starterBySlot[formatted.slot]) {
      starterBySlot[formatted.slot] = formatted;
    }
  }

  const charByUserId = {};
  for (const c of charRows) {
    charByUserId[Number(c.user_id)] = c;
  }

  const result = {};
  for (const u of userRows) {
    const uid = Number(u.id);
    const c = charByUserId[uid];
    if (c) {
      result[uid] = {
        user_id: uid,
        nickname: c.nickname || u.name || 'Hộ Pháp Tri Thức',
        base_model: VALID_BASE_MODELS.has(c.base_model) ? c.base_model : 'male',
        skin_tone: c.skin_tone || '#FDE2C8',
        equipped: {
          background: c.equipped_background_id ? itemById[Number(c.equipped_background_id)] || null : null,
          aura: c.equipped_aura_id ? itemById[Number(c.equipped_aura_id)] || null : null,
          hair: c.equipped_hair_id ? itemById[Number(c.equipped_hair_id)] || null : null,
          outfit: c.equipped_outfit_id ? itemById[Number(c.equipped_outfit_id)] || null : null,
          accessory: c.equipped_accessory_id ? itemById[Number(c.equipped_accessory_id)] || null : null,
          weapon: c.equipped_weapon_id ? itemById[Number(c.equipped_weapon_id)] || null : null,
          pet: c.equipped_pet_id ? itemById[Number(c.equipped_pet_id)] || null : null,
        },
      };
    } else {
      // Friendly deterministic starter showcase for users who haven't customized yet
      const models = ['male', 'female', 'cat'];
      result[uid] = {
        user_id: uid,
        nickname: u.name || 'Hộ Pháp Tri Thức',
        base_model: models[uid % models.length],
        skin_tone: '#FDE2C8',
        equipped: {
          background: starterBySlot.background || null,
          aura: starterBySlot.aura || null,
          hair: starterBySlot.hair || null,
          outfit: starterBySlot.outfit || null,
          accessory: starterBySlot.accessory || null,
          weapon: starterBySlot.weapon || null,
          pet: starterBySlot.pet || null,
        },
      };
    }
  }
  return result;
}
