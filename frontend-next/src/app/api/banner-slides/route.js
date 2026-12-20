import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { parseRequestData, saveUploadedBannerMedia } from '@/lib/helpers';

const CONFIG_KEY = 'hero_banner_slides';
const DEFAULT_AUTO_PLAY_MS = 7500;

export const DEFAULT_BANNER_SLIDES = [
  {
    id: 'video-shonen-legends',
    title: 'Đại Tiệc Siêu Phẩm Shonen & Hành Động',
    highlight: 'One Piece • JoJo Part 7 Màu • Solo Leveling',
    subtitle:
      'Hành trình phiêu lưu bùng nổ từ Đại Hải Trình tới trường đua Steel Ball Run bản màu — hỗ trợ lật xem thử 20 trang đầu sắc nét ngay trên trình đọc 3D.',
    badge: 'Video Trailer • Shonen',
    media_type: 'video',
    media_url: '/banners/trailer-shonen-legends.mp4',
    poster_url: '/banners/poster-shonen-legends.jpg',
    cta_label: 'Xem Siêu Phẩm One Piece',
    cta_url: '',
    book_id: 18,
    is_active: true,
  },
  {
    id: 'video-seinen-classics',
    title: 'Kiệt Tác Seinen & Kiếm Đạo Huyền Thoại',
    highlight: 'Berserk • Vagabond • Attack on Titan',
    subtitle:
      'Những trang vẽ mực đỉnh cao lịch sử manga Nhật Bản — bản in tuyển chọn, có sẵn cả mượn trực tuyến lẫn mua sưu tầm bọc plastic chống ẩm.',
    badge: 'Video Trailer • Seinen Kinh Điển',
    media_type: 'video',
    media_url: '/banners/trailer-seinen-classics.mp4',
    poster_url: '/banners/poster-seinen-classics.jpg',
    cta_label: 'Khám Phá Berserk Tập 1',
    cta_url: '',
    book_id: 52,
    is_active: true,
  },
  {
    id: 'video-fantasy-collection',
    title: 'Thế Giới Kỳ Ảo & Trải Nghiệm Lật Trang 3D',
    highlight: 'Frieren • Dandadan • Record of Ragnarok',
    subtitle:
      'Đắm mình vào các bộ truyện tranh màu và hành động kỳ ảo ăn khách nhất năm — giao nhanh toàn quốc, Freeship tự động đơn từ 200.000đ.',
    badge: 'Video Trailer • Kỳ Ảo',
    media_type: 'video',
    media_url: '/banners/trailer-fantasy-collection.mp4',
    poster_url: '/banners/poster-fantasy-collection.jpg',
    cta_label: 'Đọc Thử Frieren Ngay',
    cta_url: '',
    book_id: 41,
    is_active: true,
  },
];

function isSafeMediaUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeSlide(raw, idx) {
  if (!raw || typeof raw !== 'object') return null;
  const mediaUrl = typeof raw.media_url === 'string' ? raw.media_url.trim() : '';
  if (!isSafeMediaUrl(mediaUrl)) return null;

  const isVideoByExt = /\.(mp4|webm|mov)(\?.*)?$/i.test(mediaUrl);
  const mediaType = raw.media_type === 'video' || (raw.media_type !== 'image' && isVideoByExt) ? 'video' : 'image';
  const posterUrl = typeof raw.poster_url === 'string' && isSafeMediaUrl(raw.poster_url) ? raw.poster_url.trim() : '';
  const ctaUrl = typeof raw.cta_url === 'string' && isSafeMediaUrl(raw.cta_url) ? raw.cta_url.trim() : '';

  return {
    id: String(raw.id || `custom_${Date.now()}_${idx}`).slice(0, 64),
    title: String(raw.title || 'Slide Nổi Bật').trim().slice(0, 140),
    highlight: String(raw.highlight || '').trim().slice(0, 120),
    subtitle: String(raw.subtitle || '').trim().slice(0, 320),
    badge: String(raw.badge || (mediaType === 'video' ? 'Video Giới Thiệu' : 'Bộ Sưu Tập Nổi Bật')).trim().slice(0, 60),
    media_type: mediaType,
    media_url: mediaUrl,
    poster_url: posterUrl,
    cta_label: String(raw.cta_label || 'Khám Phá Ngay').trim().slice(0, 50),
    cta_url: ctaUrl,
    book_id: raw.book_id ? Number(raw.book_id) || null : null,
    is_active: raw.is_active !== false,
  };
}

async function readBannerConfig() {
  try {
    const row = await queryOne('SELECT `value` FROM system_configs WHERE `key` = ? LIMIT 1', [CONFIG_KEY]);
    if (!row || !row.value) {
      return { slides: DEFAULT_BANNER_SLIDES, auto_play_ms: DEFAULT_AUTO_PLAY_MS, is_default: true };
    }
    const parsed = JSON.parse(row.value);
    const rawSlides = Array.isArray(parsed?.slides) ? parsed.slides : Array.isArray(parsed) ? parsed : [];
    const slides = rawSlides.map(sanitizeSlide).filter(Boolean);
    const autoPlay = Number(parsed?.auto_play_ms);
    return {
      slides,
      auto_play_ms: Number.isFinite(autoPlay) && autoPlay >= 2500 && autoPlay <= 20000 ? autoPlay : DEFAULT_AUTO_PLAY_MS,
      is_default: false,
    };
  } catch (err) {
    console.warn('Could not parse hero_banner_slides config:', err.message);
    return { slides: DEFAULT_BANNER_SLIDES, auto_play_ms: DEFAULT_AUTO_PLAY_MS, is_default: true };
  }
}

export async function GET() {
  try {
    const config = await readBannerConfig();
    return NextResponse.json(config);
  } catch (err) {
    console.error('Banner slides GET error:', err);
    return NextResponse.json({ slides: DEFAULT_BANNER_SLIDES, auto_play_ms: DEFAULT_AUTO_PLAY_MS, is_default: true });
  }
}

export async function POST(request) {
  try {
    const { errorResponse } = await requireRole(request, ['admin', 'librarian']);
    if (errorResponse) return errorResponse;

    const { data, isMultipart } = await parseRequestData(request);

    // 1. Handle direct file upload (image or video) for banner slides
    if (isMultipart && data.file) {
      try {
        const uploaded = await saveUploadedBannerMedia(data.file);
        if (!uploaded) {
          return NextResponse.json({ message: 'Vui lòng chọn tệp ảnh hoặc video hợp lệ.' }, { status: 400 });
        }
        return NextResponse.json({
          message: uploaded.media_type === 'video' ? 'Tải lên video banner thành công!' : 'Tải lên ảnh banner thành công!',
          ...uploaded,
        });
      } catch (uploadErr) {
        return NextResponse.json({ message: uploadErr.message || 'Lỗi tải lên tệp media.' }, { status: 400 });
      }
    }

    // 2. Restore built-in default video trailer slides
    if (data.reset_default === true) {
      await query('DELETE FROM system_configs WHERE `key` = ?', [CONFIG_KEY]);
      return NextResponse.json({
        message: 'Đã khôi phục 3 slide Video Trailer mặc định!',
        slides: DEFAULT_BANNER_SLIDES,
        auto_play_ms: DEFAULT_AUTO_PLAY_MS,
        is_default: true,
      });
    }

    // 3. Save full banner slides config into system_configs
    const incomingSlides = Array.isArray(data.slides) ? data.slides : [];
    const sanitizedSlides = incomingSlides.map(sanitizeSlide).filter(Boolean).slice(0, 12);
    const rawAutoPlay = Number(data.auto_play_ms);
    const auto_play_ms =
      Number.isFinite(rawAutoPlay) && rawAutoPlay >= 2500 && rawAutoPlay <= 20000
        ? Math.round(rawAutoPlay)
        : DEFAULT_AUTO_PLAY_MS;

    const payload = JSON.stringify({ slides: sanitizedSlides, auto_play_ms });
    const now = new Date();
    const existing = await queryOne('SELECT id FROM system_configs WHERE `key` = ? LIMIT 1', [CONFIG_KEY]);

    if (existing) {
      await query('UPDATE system_configs SET `value` = ?, updated_at = ? WHERE id = ?', [payload, now, existing.id]);
    } else {
      await query(
        'INSERT INTO system_configs (`key`, `value`, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
        [CONFIG_KEY, payload, 'Cấu hình trình chiếu Banner Ảnh & Video tự động trang chủ', now, now]
      );
    }

    return NextResponse.json({
      message: 'Đã lưu cấu hình Banner Ảnh & Video thành công!',
      slides: sanitizedSlides,
      auto_play_ms,
      is_default: false,
    });
  } catch (err) {
    console.error('Banner slides POST error:', err);
    return NextResponse.json({ message: 'Lỗi lưu cấu hình banner: ' + err.message }, { status: 500 });
  }
}
